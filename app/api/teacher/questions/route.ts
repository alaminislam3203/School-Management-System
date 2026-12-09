import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  FREE_CLASS_QUESTIONS,
  PAID_CLASS_QUESTIONS,
  SUBJECT_QUESTIONS,
  RawQuestion,
} from '@/lib/defaultQuizData';
import {
  resolveSubjectKey,
  getTestsBySubjectKey,
} from '@/lib/allChapterTestsLoader';
import { getQuestionsFromDb } from '@/lib/quizStorage';
import {
  loadCreativeQuestionsFromDisk,
  normalizeQuestionsPayload,
} from '@/lib/creativeQuestionsLoader';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export interface StandardQuestion {
  id: string;
  q: string;
  options: string[];
  ans: number;
  explanation?: string;
  context?: string;
  romanPoints?: string[];
  chapter?: string;
  subject?: string;
  classGrade?: number;
  boardInfo?: string;
  isCustom?: boolean;
  questionType?: 'MCQ' | 'CREATIVE' | 'SHORT' | 'OTHER';
  imageUrl?: string;
  subQuestions?: { label: string; text: string; marks?: number }[];
  marks?: number;
  section?: string;
}

function normalizeChapterToken(str: string): string {
  return (str || '')
    .toLowerCase()
    .replace(/অধ্যায়|অধ্যায়|chapter|unit|পাঠ/gi, '')
    .replace(/[:\-–—.,()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function doesChapterMatch(itemChapter: string | undefined, targetChapter: string): boolean {
  if (!targetChapter || targetChapter.includes('সকল অধ্যায়')) return true;
  if (!itemChapter) return false;
  const a = itemChapter.toLowerCase().trim();
  const b = targetChapter.toLowerCase().trim();
  if (a.includes(b) || b.includes(a)) return true;

  // Match text after colon if present (e.g., "অধ্যায় ১: ভৌতজগৎ" -> "ভৌতজগৎ")
  const bAfterColon = b.includes(':') ? b.split(':').slice(1).join(':').trim() : b;
  if (bAfterColon.length >= 2 && a.includes(bAfterColon)) return true;

  const normA = normalizeChapterToken(a);
  const normB = normalizeChapterToken(b);
  if (normB.length >= 2 && (normA.includes(normB) || normB.includes(normA))) {
    return true;
  }
  return false;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const classGradeParam = searchParams.get('classGrade');
    const classGrade = classGradeParam ? parseInt(classGradeParam, 10) : undefined;
    const subject = searchParams.get('subject')?.trim() || '';
    const chapter = searchParams.get('chapter')?.trim() || '';
    const search = searchParams.get('search')?.toLowerCase().trim() || '';
    const scope = searchParams.get('scope') || 'subject'; // 'chapter' | 'subject' | 'all'
    const questionTypeFilter = (searchParams.get('questionType') || 'MCQ').toUpperCase();
    const limit = Math.max(1, Math.min(200, parseInt(searchParams.get('limit') || '50', 10) || 50));

    const subjectTargets = subject
      ? subject
          .split(/\s*(?:\|\||,)\s*/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const chapterTargets = chapter
      ? chapter
          .split('||')
          .map((c) => c.trim())
          .filter((c) => c && !c.includes('সকল অধ্যায়'))
      : [];

    const collected: StandardQuestion[] = [];
    const seenTexts = new Set<string>();

    const pushUnique = (item: StandardQuestion) => {
      const key = (item.q || item.context || '').trim().toLowerCase();
      if (!key || seenTexts.has(key)) return;
      const isNonMcq = item.questionType && item.questionType !== 'MCQ';
      if (!isNonMcq && (!Array.isArray(item.options) || item.options.length < 2)) return;
      seenTexts.add(key);
      collected.push({
        ...item,
        options: item.options.slice(0, 4),
      });
    };

    // 1. Load custom teacher questions from DB (highest priority)
    try {
      const customStore = await prisma.systemSetting.findUnique({
        where: { key: 'teacher_custom_questions' },
      });
      if (customStore && customStore.value) {
        const customList: StandardQuestion[] = JSON.parse(customStore.value);
        if (Array.isArray(customList)) {
          customList.forEach((cq) => {
            const gradeOk =
              !classGrade ||
              !cq.classGrade ||
              cq.classGrade === classGrade ||
              ((classGrade === 9 || classGrade === 10) &&
                (cq.classGrade === 9 || cq.classGrade === 10));
            const subOk =
              scope === 'all' ||
              subjectTargets.length === 0 ||
              !cq.subject ||
              subjectTargets.some((t) => {
                const ct = t.toLowerCase();
                const cs = cq.subject!.toLowerCase();
                return cs.includes(ct) || ct.includes(cs);
              });
            if (gradeOk && subOk) pushUnique(cq);
          });
        }
      }
    } catch {}

    // 1.5. Load Creative & Short Questions from data/creative-questions/*.json
    if (
      questionTypeFilter === 'CREATIVE' ||
      questionTypeFilter === 'SHORT' ||
      questionTypeFilter === 'COMBINED' ||
      questionTypeFilter === 'ALL'
    ) {
      const diskCreativeList = loadCreativeQuestionsFromDisk({
        classGrade,
        subjects: scope === 'all' ? [] : subjectTargets,
      });
      diskCreativeList.forEach((item) => {
        pushUnique({
          id: item.id,
          q: item.q,
          context: item.context,
          options: item.options,
          ans: item.ans,
          explanation: item.explanation,
          chapter: item.chapter,
          subject: item.subject,
          classGrade: item.classGrade,
          boardInfo: item.boardInfo,
          questionType: item.questionType,
          imageUrl: item.imageUrl,
          subQuestions: item.subQuestions,
          marks: item.marks,
          section: item.section,
        });
      });
    }

    // 2. Load from Unified Chapter Tests Database (allChapterTestsLoader)
    const loadFromChapterTests = (subName: string, grade?: number) => {
      try {
        const key = resolveSubjectKey(subName, null, grade);
        if (!key) return;
        const tests = getTestsBySubjectKey(key, grade);
        if (!Array.isArray(tests)) return;

        tests.forEach((t, tIdx) => {
          const chName = t.ch || t.name || subName;
          const qs = Array.isArray(t.questions) ? t.questions : [];
          qs.forEach((qItem, qIdx) => {
            if (!qItem?.q || !Array.isArray(qItem.options)) return;
            pushUnique({
              id: qItem.id || `ch-${key}-${tIdx}-${qIdx}`,
              q: String(qItem.q).trim(),
              options: qItem.options.map((o) => String(o || '')).slice(0, 4),
              ans: typeof qItem.ans === 'number' ? qItem.ans : 0,
              explanation: qItem.explanation,
              context: qItem.stem,
              romanPoints: Array.isArray(qItem.items) ? qItem.items : undefined,
              chapter: chName,
              subject: subName,
              classGrade: grade || 10,
              boardInfo: t.type || chName || 'NCTB প্রশ্ন ব্যাংক',
            });
          });
        });
      } catch (err) {
        console.warn('Error loading chapter tests for teacher:', err);
      }
    };

    if (subjectTargets.length > 0 && scope !== 'all') {
      for (const targetSub of subjectTargets) {
        loadFromChapterTests(targetSub, classGrade);

        // Also check Quiz Storage (DB + data/questions/class_X_sub_Y.json)
        if (classGrade) {
          try {
            const dbQs = await getQuestionsFromDb(classGrade, 'subject', targetSub);
            if (Array.isArray(dbQs)) {
              dbQs.forEach((q: RawQuestion, idx: number) => {
                pushUnique({
                  id: `quizdb-${classGrade}-${targetSub}-${idx}`,
                  q: q.q,
                  options: Array.isArray(q.options) ? [...q.options] : [],
                  ans: typeof q.ans === 'number' ? q.ans : 0,
                  explanation: q.explanation,
                  context: q.stem,
                  romanPoints: Array.isArray(q.items) ? q.items : undefined,
                  chapter: q.chapter || targetSub,
                  subject: targetSub,
                  classGrade,
                  boardInfo: q.category || 'প্রশ্ন ব্যাংক',
                });
              });
            }
          } catch {}
        }
      }
    } else {
      // Load broad bank when no subject specified or scope === 'all'
      const defaultSubjects = [
        'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)',
        'বাংলা ১ম পত্র',
        'বাংলা ২য় পত্র',
        'পদার্থবিজ্ঞান',
        'রসায়ন',
        'জীববিজ্ঞান',
        'সাধারণ গণিত',
        'উচ্চতর গণিত',
        'বাংলাদেশ ও বিশ্বপরিচয়',
        'সাধারণ বিজ্ঞান',
        'ইসলাম ও নৈতিক শিক্ষা',
      ];
      defaultSubjects.forEach((subName) => loadFromChapterTests(subName, classGrade || 10));
    }

    // 3. Supplement from SUBJECT_QUESTIONS in lib/defaultQuizData.ts
    Object.entries(SUBJECT_QUESTIONS).forEach(([subName, qList]) => {
      const lowerKey = subName.toLowerCase();
      const matchesSubject =
        scope === 'all' ||
        subjectTargets.length === 0 ||
        subjectTargets.some((t) => {
          const cleanSub = t.toLowerCase();
          const baseSub = t
            .split('(')[0]
            .replace(/[১২]ম পত্র|[১২]য় পত্র/g, '')
            .trim()
            .toLowerCase();
          return (
            lowerKey === cleanSub ||
            lowerKey.includes(cleanSub) ||
            cleanSub.includes(lowerKey) ||
            (baseSub.length >= 2 &&
              (lowerKey.includes(baseSub) || baseSub.includes(lowerKey)))
          );
        });

      if (!matchesSubject) return;

      qList.forEach((q: RawQuestion, idx: number) => {
        pushUnique({
          id: `sub-${subName}-${idx}`,
          q: q.q,
          options: q.options ? [...q.options] : [],
          ans: q.ans ?? 0,
          explanation: q.explanation,
          context: q.stem,
          romanPoints: Array.isArray(q.items) ? q.items : undefined,
          chapter: q.chapter || subName,
          subject: subName,
          classGrade: classGrade || 10,
          boardInfo: 'NCTB প্রশ্ন ব্যাংক',
        });
      });
    });

    // 4. Supplement with class-level FREE/PAID questions if we still have very few questions
    if (collected.length < limit) {
      const classGradesToLoad = classGrade ? [classGrade] : [4, 5, 6, 7, 8, 9, 10, 11, 12];
      classGradesToLoad.forEach((cg) => {
        const combined = [
          ...(FREE_CLASS_QUESTIONS[cg] || []),
          ...(PAID_CLASS_QUESTIONS[cg] || []),
        ];
        combined.forEach((q: RawQuestion, idx: number) => {
          pushUnique({
            id: `class-${cg}-${idx}`,
            q: q.q,
            options: q.options ? [...q.options] : [],
            ans: q.ans ?? 0,
            explanation: q.explanation,
            chapter: q.chapter || `${cg}ম শ্রেণি পাঠ্যবই`,
            subject: subject || 'সাধারণ অভীক্ষা',
            classGrade: cg,
            boardInfo: `${cg}ম শ্রেণি মডেল প্রশ্ন`,
          });
        });
      });
    }

    // Apply Search Filter if provided
    let filtered = collected;
    if (search) {
      filtered = filtered.filter(
        (q) =>
          q.q.toLowerCase().includes(search) ||
          q.options.some((opt) => opt.toLowerCase().includes(search)) ||
          (q.chapter && q.chapter.toLowerCase().includes(search)) ||
          (q.subject && q.subject.toLowerCase().includes(search)) ||
          (q.context && q.context.toLowerCase().includes(search))
      );
    }

    // Apply Question Type Filter
    if (questionTypeFilter === 'CREATIVE') {
      filtered = filtered.filter((q) => q.questionType === 'CREATIVE');
    } else if (questionTypeFilter === 'SHORT') {
      filtered = filtered.filter((q) => q.questionType === 'SHORT');
    } else if (questionTypeFilter === 'MCQ') {
      filtered = filtered.filter((q) => !q.questionType || q.questionType === 'MCQ');
    }

    // Prioritize chapter matches first!
    // When multiple subjects are requested, interleave questions across subjects for balanced coverage!
    let ordered = filtered;
    if (chapterTargets.length > 0) {
      const chapterMatches = filtered.filter((q) =>
        chapterTargets.some((ch) => doesChapterMatch(q.chapter, ch))
      );
      const otherMatches = filtered.filter(
        (q) => !chapterTargets.some((ch) => doesChapterMatch(q.chapter, ch))
      );

      if (scope === 'chapter' && chapterMatches.length > 0) {
        ordered = chapterMatches;
      } else {
        ordered = [...chapterMatches, ...otherMatches];
      }
    } else if (subjectTargets.length > 1) {
      const buckets = new Map<string, StandardQuestion[]>();
      ordered.forEach((q) => {
        const key = (q.subject || 'other').toLowerCase();
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key)!.push(q);
      });
      const mixed: StandardQuestion[] = [];
      const lists = Array.from(buckets.values());
      const maxLen = lists.reduce((m, l) => Math.max(m, l.length), 0);
      for (let i = 0; i < maxLen; i++) {
        for (const list of lists) {
          if (i < list.length) mixed.push(list[i]);
        }
      }
      ordered = mixed;
    }

    const results = ordered.slice(0, limit);

    return NextResponse.json({
      success: true,
      totalMatches: ordered.length,
      questions: results,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'প্রশ্ন লোড করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

// POST: Add Custom Question manually by Teacher
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'প্রশ্ন সংরক্ষণ করতে অনুগ্রহ করে আগে লগইন করুন' },
        { status: 401 }
      );
    }

    const body = await req.json();

    // Bulk JSON Import Support (for Creative, Short & MCQ JSON files)
    if (Array.isArray(body?.questions) || Array.isArray(body?.bulkQuestions)) {
      const rawPayload = Array.isArray(body?.bulkQuestions)
        ? { ...body, questions: body.bulkQuestions }
        : body;
      const normalized = normalizeQuestionsPayload(rawPayload, {
        classGrade: body.classGrade ? Number(body.classGrade) : undefined,
        subject: body.subject ? String(body.subject) : undefined,
        chapter: body.chapter ? String(body.chapter) : undefined,
      });

      if (normalized.length === 0) {
        return NextResponse.json(
          { error: 'JSON ফাইলে কোনো বৈধ প্রশ্ন পাওয়া যায়নি' },
          { status: 400 }
        );
      }

      let currentCustom: StandardQuestion[] = [];
      try {
        const setting = await prisma.systemSetting.findUnique({
          where: { key: 'teacher_custom_questions' },
        });
        if (setting && setting.value) {
          currentCustom = JSON.parse(setting.value);
        }
      } catch {}

      const existingKeys = new Set(
        currentCustom.map((item) =>
          `${item.questionType || 'MCQ'}:${(item.q || item.context || '').trim().toLowerCase()}`
        )
      );

      const newItems: StandardQuestion[] = [];
      for (const item of normalized) {
        const dedupeKey = `${item.questionType}:${(item.q || item.context || '').trim().toLowerCase()}`;
        if (!existingKeys.has(dedupeKey)) {
          existingKeys.add(dedupeKey);
          newItems.push({
            ...item,
            isCustom: true,
          });
        }
      }

      const merged = [...newItems, ...currentCustom];
      await prisma.systemSetting.upsert({
        where: { key: 'teacher_custom_questions' },
        update: { value: JSON.stringify(merged) },
        create: { key: 'teacher_custom_questions', value: JSON.stringify(merged) },
      });

      return NextResponse.json({
        success: true,
        importedCount: newItems.length,
        totalProvided: normalized.length,
        questions: normalized,
      });
    }

    const qData = body.question || body;
    const qText = qData.q || qData.context || '';
    const qOpts = qData.options || qData.opts || [];
    const qType: 'MCQ' | 'CREATIVE' | 'SHORT' | 'OTHER' =
      qData.questionType === 'CREATIVE' ||
      qData.questionType === 'SHORT' ||
      qData.questionType === 'OTHER'
        ? qData.questionType
        : 'MCQ';

    if (!String(qText).trim() && !qData.imageUrl) {
      return NextResponse.json({ error: 'সঠিক প্রশ্ন বা ছবি প্রদান করুন' }, { status: 400 });
    }
    if (qType === 'MCQ' && (!Array.isArray(qOpts) || qOpts.length < 2)) {
      return NextResponse.json({ error: 'সঠিক প্রশ্ন ও অপশন প্রদান করুন' }, { status: 400 });
    }

    const newQuestion: StandardQuestion = {
      id: 'custom-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      q: String(qData.q || '').trim(),
      context: qData.context ? String(qData.context).trim() : undefined,
      options: Array.isArray(qOpts)
        ? qOpts.map((o: any) => String(o).trim()).slice(0, 4)
        : [],
      ans: typeof qData.ans === 'number' ? qData.ans : 0,
      explanation: qData.explanation?.trim(),
      chapter: qData.chapter?.trim() || 'নিজস্ব তৈরি প্রশ্ন',
      subject: qData.subject?.trim() || 'সাধারণ',
      classGrade: qData.classGrade || 10,
      boardInfo: qData.boardInfo?.trim() || qData.info?.trim() || 'শিক্ষক প্রণীত',
      isCustom: true,
      questionType: qType,
      imageUrl: typeof qData.imageUrl === 'string' && qData.imageUrl ? qData.imageUrl : undefined,
      subQuestions: Array.isArray(qData.subQuestions) ? qData.subQuestions : undefined,
      marks: typeof qData.marks === 'number' ? qData.marks : undefined,
      section: qData.section ? String(qData.section).trim() : undefined,
    };

    // Save into PostgreSQL SystemSetting store
    let currentCustom: StandardQuestion[] = [];
    try {
      const setting = await prisma.systemSetting.findUnique({
        where: { key: 'teacher_custom_questions' },
      });
      if (setting && setting.value) {
        currentCustom = JSON.parse(setting.value);
      }
    } catch {}

    currentCustom.unshift(newQuestion);

    try {
      await prisma.systemSetting.upsert({
        where: { key: 'teacher_custom_questions' },
        update: { value: JSON.stringify(currentCustom) },
        create: { key: 'teacher_custom_questions', value: JSON.stringify(currentCustom) },
      });
    } catch (err) {
      console.warn('DB save custom question error:', err);
    }

    return NextResponse.json({
      success: true,
      question: newQuestion,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'সার্ভার ত্রুটি' }, { status: 500 });
  }
}
