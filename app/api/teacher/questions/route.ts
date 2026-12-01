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
    const limit = Math.max(1, Math.min(200, parseInt(searchParams.get('limit') || '50', 10) || 50));

    const collected: StandardQuestion[] = [];
    const seenTexts = new Set<string>();

    const pushUnique = (item: StandardQuestion) => {
      const key = (item.q || '').trim().toLowerCase();
      if (!key || seenTexts.has(key)) return;
      if (!Array.isArray(item.options) || item.options.length < 2) return;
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
          const cleanSub = subject.toLowerCase();
          customList.forEach((cq) => {
            const subOk =
              scope === 'all' ||
              !subject ||
              !cq.subject ||
              cq.subject.toLowerCase().includes(cleanSub) ||
              cleanSub.includes(cq.subject.toLowerCase());
            if (subOk) pushUnique(cq);
          });
        }
      }
    } catch {}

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

    if (subject && scope !== 'all') {
      loadFromChapterTests(subject, classGrade);

      // Also check Quiz Storage (DB + data/questions/class_X_sub_Y.json)
      if (classGrade) {
        try {
          const dbQs = await getQuestionsFromDb(classGrade, 'subject', subject);
          if (Array.isArray(dbQs)) {
            dbQs.forEach((q: RawQuestion, idx: number) => {
              pushUnique({
                id: `quizdb-${classGrade}-${idx}`,
                q: q.q,
                options: Array.isArray(q.options) ? [...q.options] : [],
                ans: typeof q.ans === 'number' ? q.ans : 0,
                explanation: q.explanation,
                context: q.stem,
                romanPoints: Array.isArray(q.items) ? q.items : undefined,
                chapter: q.chapter || subject,
                subject,
                classGrade,
                boardInfo: q.category || 'প্রশ্ন ব্যাংক',
              });
            });
          }
        } catch {}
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
    const cleanSub = subject.toLowerCase();
    const baseSub = subject.split('(')[0].replace(/[১২]ম পত্র|[১২]য় পত্র/g, '').trim().toLowerCase();
    Object.entries(SUBJECT_QUESTIONS).forEach(([subName, qList]) => {
      const lowerKey = subName.toLowerCase();
      const matchesSubject =
        scope === 'all' ||
        !subject ||
        lowerKey === cleanSub ||
        lowerKey.includes(cleanSub) ||
        cleanSub.includes(lowerKey) ||
        (baseSub.length >= 2 && (lowerKey.includes(baseSub) || baseSub.includes(lowerKey)));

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
          subject: subject || subName,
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

    // Prioritize chapter matches first!
    // If scope === 'chapter', strictly return chapter matches (fallback to all if 0).
    // Otherwise put exact chapter matches at the top and top-up from the same subject up to `limit`!
    let ordered = filtered;
    if (chapter && !chapter.includes('সকল অধ্যায়')) {
      const chapterMatches = filtered.filter((q) => doesChapterMatch(q.chapter, chapter));
      const otherMatches = filtered.filter((q) => !doesChapterMatch(q.chapter, chapter));

      if (scope === 'chapter' && chapterMatches.length > 0) {
        ordered = chapterMatches;
      } else {
        ordered = [...chapterMatches, ...otherMatches];
      }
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
    const qData = body.question || body;
    const qText = qData.q;
    const qOpts = qData.options || qData.opts;

    if (!qText || !Array.isArray(qOpts) || qOpts.length < 2) {
      return NextResponse.json({ error: 'সঠিক প্রশ্ন ও অপশন প্রদান করুন' }, { status: 400 });
    }

    const newQuestion: StandardQuestion = {
      id: 'custom-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      q: String(qText).trim(),
      options: qOpts.map((o: any) => String(o).trim()).slice(0, 4),
      ans: typeof qData.ans === 'number' ? qData.ans : 0,
      explanation: qData.explanation?.trim(),
      chapter: qData.chapter?.trim() || 'নিজস্ব তৈরি প্রশ্ন',
      subject: qData.subject?.trim() || 'সাধারণ',
      classGrade: qData.classGrade || 10,
      boardInfo: qData.boardInfo?.trim() || qData.info?.trim() || 'শিক্ষক প্রণীত',
      isCustom: true,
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
