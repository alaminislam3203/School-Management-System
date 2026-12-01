import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getDbSetting, setDbSetting } from '@/lib/dbSettings';

export const dynamic = 'force-dynamic';

export interface SavedQuestionPaper {
  id: string;
  title: string;
  subject: string;
  className: string;
  classGrade: number;
  chapter?: string;
  type: string;
  tag?: string;
  institutionName?: string;
  isPrivate: boolean;
  questions: any[];
  questionCount: number;
  createdAt: string;
  updatedAt: string;
}

async function getAuthenticatedTeacherKey(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const userId = session.user.id || session.user.email;
  if (!userId) return null;
  const safeId = String(userId).replace(/[^a-zA-Z0-9_-]/g, '_');
  return `teacher_saved_papers_${safeId}`;
}

export async function GET() {
  try {
    const key = await getAuthenticatedTeacherKey();
    if (!key) {
      return NextResponse.json({
        success: true,
        papers: [],
        requiresLogin: true,
      });
    }
    const papers = await getDbSetting<SavedQuestionPaper[]>(key, []);
    const sorted = Array.isArray(papers)
      ? [...papers].sort((a, b) =>
          (b.updatedAt || b.createdAt || '').localeCompare(
            a.updatedAt || a.createdAt || ''
          )
        )
      : [];
    return NextResponse.json({
      success: true,
      papers: sorted,
    });
  } catch (error: any) {
    console.error('GET /api/teacher/my-questions error:', error);
    return NextResponse.json(
      { error: error.message || 'প্রশ্নপত্র লোড করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const key = await getAuthenticatedTeacherKey();
    if (!key) {
      return NextResponse.json(
        { error: 'এই কাজটি করতে অনুগ্রহ করে আগে লগইন করুন' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const incoming = body.paper || body;

    if (!incoming || (!incoming.title && !incoming.subject)) {
      return NextResponse.json(
        { error: 'প্রশ্নপত্রের শিরোনাম বা বিষয় আবশ্যক' },
        { status: 400 }
      );
    }

    const existing = await getDbSetting<SavedQuestionPaper[]>(key, []);
    const list: SavedQuestionPaper[] = Array.isArray(existing) ? [...existing] : [];

    const now = new Date().toISOString();
    const paperId = incoming.id || `paper-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const questionsArr = Array.isArray(incoming.questions) ? incoming.questions : [];

    const existingIdx = list.findIndex((p) => p.id === paperId);
    const savedPaper: SavedQuestionPaper = {
      id: paperId,
      title: String(incoming.title || incoming.examName || 'মডেল টেস্ট').trim(),
      subject: String(incoming.subject || 'সাধারণ').trim(),
      className: String(incoming.className || '৯ম-১০ম শ্রেণি (SSC)').trim(),
      classGrade: Number(incoming.classGrade) || 10,
      chapter: incoming.chapter ? String(incoming.chapter).trim() : '',
      type: String(incoming.type || 'বহুনির্বাচনী').trim(),
      tag: incoming.tag
        ? String(incoming.tag).trim()
        : incoming.chapter
        ? String(incoming.chapter).trim()
        : 'মডেল টেস্ট',
      institutionName: incoming.institutionName
        ? String(incoming.institutionName).trim()
        : '',
      isPrivate: incoming.isPrivate !== undefined ? Boolean(incoming.isPrivate) : true,
      questions: questionsArr,
      questionCount: questionsArr.length || Number(incoming.questionCount) || 0,
      createdAt:
        existingIdx >= 0
          ? list[existingIdx].createdAt || now
          : incoming.createdAt || now,
      updatedAt: now,
    };

    if (existingIdx >= 0) {
      list[existingIdx] = savedPaper;
    } else {
      list.unshift(savedPaper);
    }

    // Keep latest 100 papers per teacher
    const trimmed = list.slice(0, 100);
    await setDbSetting(key, trimmed);

    return NextResponse.json({
      success: true,
      paper: savedPaper,
      papers: trimmed,
    });
  } catch (error: any) {
    console.error('POST /api/teacher/my-questions error:', error);
    return NextResponse.json(
      { error: error.message || 'প্রশ্নপত্র সংরক্ষণ করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const key = await getAuthenticatedTeacherKey();
    if (!key) {
      return NextResponse.json(
        { error: 'এই কাজটি করতে অনুগ্রহ করে আগে লগইন করুন' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { error: 'প্রশ্নপত্রের আইডি প্রয়োজন' },
        { status: 400 }
      );
    }

    const existing = await getDbSetting<SavedQuestionPaper[]>(key, []);
    const list: SavedQuestionPaper[] = Array.isArray(existing) ? existing : [];
    const updated = list.filter((p) => p.id !== id);

    await setDbSetting(key, updated);

    return NextResponse.json({
      success: true,
      papers: updated,
    });
  } catch (error: any) {
    console.error('DELETE /api/teacher/my-questions error:', error);
    return NextResponse.json(
      { error: error.message || 'প্রশ্নপত্র মুছে ফেলতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}
