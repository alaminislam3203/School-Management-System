import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import {
  FREE_CLASS_QUESTIONS,
  PAID_CLASS_QUESTIONS,
  SUBJECT_QUESTIONS,
  RawQuestion,
} from '@/lib/defaultQuizData';
import prisma from '@/lib/prisma';

export interface StandardQuestion {
  id: string;
  q: string;
  options: string[];
  ans: number;
  explanation?: string;
  chapter?: string;
  subject?: string;
  classGrade?: number;
  boardInfo?: string;
  isCustom?: boolean;
}

// In-memory cache for large JSON files
let cachedIctQuestions: StandardQuestion[] | null = null;

function loadIctQuestions(): StandardQuestion[] {
  if (cachedIctQuestions) return cachedIctQuestions;
  try {
    const ictPath = path.join(process.cwd(), 'data', 'class_11_12', 'ict.json');
    if (fs.existsSync(ictPath)) {
      const raw = fs.readFileSync(ictPath, 'utf-8');
      const data = JSON.parse(raw);
      const list: StandardQuestion[] = [];
      data.forEach((group: any) => {
        const chapter = group.ch || group.type || '';
        if (Array.isArray(group.questions)) {
          group.questions.forEach((qItem: any) => {
            if (qItem.q && Array.isArray(qItem.options)) {
              list.push({
                id: qItem.id || 'hsc-ict-' + list.length,
                q: qItem.q,
                options: qItem.options.slice(0, 4),
                ans: typeof qItem.ans === 'number' ? qItem.ans : 0,
                explanation: qItem.explanation,
                chapter,
                subject: 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)',
                classGrade: 12,
                boardInfo: qItem.boardInfo || 'বোর্ড স্ট্যান্ডার্ড',
              });
            }
          });
        }
      });
      cachedIctQuestions = list;
      return list;
    }
  } catch (err) {
    console.warn('Error loading ICT dataset:', err);
  }
  return [];
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const classGradeParam = searchParams.get('classGrade');
    const classGrade = classGradeParam ? parseInt(classGradeParam, 10) : undefined;
    const subject = searchParams.get('subject')?.trim();
    const chapter = searchParams.get('chapter')?.trim();
    const search = searchParams.get('search')?.toLowerCase().trim();
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const allQuestions: StandardQuestion[] = [];

    // 1. Load from ICT JSON dataset if requested or matching
    if (!subject || subject.includes('তথ্য') || subject.includes('ICT')) {
      const ictList = loadIctQuestions();
      allQuestions.push(...ictList);
    }

    // 2. Load from SUBJECT_QUESTIONS in lib/defaultQuizData.ts
    Object.entries(SUBJECT_QUESTIONS).forEach(([subName, qList]) => {
      qList.forEach((q: RawQuestion, idx: number) => {
        allQuestions.push({
          id: `sub-${subName}-${idx}`,
          q: q.q,
          options: q.options ? [...q.options] : [],
          ans: q.ans ?? 0,
          explanation: q.explanation,
          chapter: q.chapter || subName,
          subject: subName,
          classGrade: 10,
          boardInfo: 'NCTB প্রশ্ন ব্যাংক',
        });
      });
    });

    // 3. Load from FREE_CLASS_QUESTIONS & PAID_CLASS_QUESTIONS
    const classGradesToLoad = classGrade ? [classGrade] : [4, 5, 6, 7, 8, 9, 10, 11, 12];
    classGradesToLoad.forEach((cg) => {
      const freeList = FREE_CLASS_QUESTIONS[cg] || [];
      const paidList = PAID_CLASS_QUESTIONS[cg] || [];
      const combined = [...freeList, ...paidList];
      const seen = new Set<string>();

      combined.forEach((q: RawQuestion, idx: number) => {
        if (!seen.has(q.q)) {
          seen.add(q.q);
          allQuestions.push({
            id: `class-${cg}-${idx}`,
            q: q.q,
            options: q.options ? [...q.options] : [],
            ans: q.ans ?? 0,
            explanation: q.explanation,
            chapter: q.chapter || `${cg}ম শ্রেণি পাঠ্যবই`,
            subject: 'সাধারণ অভীক্ষা',
            classGrade: cg,
            boardInfo: `${cg}ম শ্রেণি মডেল প্রশ্ন`,
          });
        }
      });
    });

    // 4. Load custom questions saved in Database (SystemSetting: "teacher_custom_questions")
    try {
      const customStore = await prisma.systemSetting.findUnique({
        where: { key: 'teacher_custom_questions' },
      });
      if (customStore && customStore.value) {
        const customList: StandardQuestion[] = JSON.parse(customStore.value);
        if (Array.isArray(customList)) {
          allQuestions.unshift(...customList);
        }
      }
    } catch {}

    // Apply Filters
    let filtered = allQuestions;

    if (classGrade) {
      filtered = filtered.filter(
        (q) => !q.classGrade || q.classGrade === classGrade || (classGrade >= 9 && q.classGrade >= 9)
      );
    }

    if (subject) {
      const cleanSub = subject.toLowerCase();
      filtered = filtered.filter(
        (q) => !q.subject || q.subject.toLowerCase().includes(cleanSub) || cleanSub.includes(q.subject.toLowerCase())
      );
    }

    if (chapter) {
      const cleanCh = chapter.toLowerCase();
      filtered = filtered.filter(
        (q) => !q.chapter || q.chapter.toLowerCase().includes(cleanCh) || cleanCh.includes(q.chapter.toLowerCase())
      );
    }

    if (search) {
      filtered = filtered.filter(
        (q) =>
          q.q.toLowerCase().includes(search) ||
          q.options.some((opt) => opt.toLowerCase().includes(search)) ||
          (q.chapter && q.chapter.toLowerCase().includes(search))
      );
    }

    // Limit returned count
    const results = filtered.slice(0, limit);

    return NextResponse.json({
      success: true,
      totalMatches: filtered.length,
      questions: results,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'প্রশ্ন লোড করতে সমস্যা হয়েছে' }, { status: 500 });
  }
}

// POST: Add Custom Question manually by Teacher
export async function POST(req: Request) {
  try {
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
