import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";
import { sanitizePrintHtml } from "@/lib/htmlToPdf";

export interface PublicQuestionItem {
  id: number;
  q: string;
  context?: string;
  romanPoints?: string[];
  opts: string[];
  ans: number;
  isImportant?: boolean;
  info?: string;
  boardInfo?: string;
}

export interface PublicQuestionPaperSnapshot {
  shareId: string;
  institutionName: string;
  institutionColor?: string;
  headerFontSize?: number;
  addressText?: string;
  examName: string;
  className: string;
  subject: string;
  chapter?: string;
  setCode: string;
  timeMinutes: number;
  showClassName: boolean;
  showSubjectName: boolean;
  showChapterName: boolean;
  showSetCode: boolean;
  showExamName: boolean;
  showInstructions: boolean;
  showMarksBox: boolean;
  showSubjectCode: boolean;
  showStudentInfo: boolean;
  showAnswerSheet: boolean;
  showChirbut: boolean;
  columns: 1 | 2 | 3;
  optionStyle: number;
  questions: PublicQuestionItem[];
  updatedAt: string;
}

function sanitizeShareId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
}

function getKey(shareId: string): string {
  return `public_qpdf_${sanitizeShareId(shareId)}`;
}

// Public GET: Anyone scanning the QR code can fetch the question snapshot to auto-download PDF
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawId = (searchParams.get("id") || "").trim();
    const shareId = sanitizeShareId(rawId);

    if (!shareId) {
      return NextResponse.json(
        { success: false, error: "সঠিক প্রশ্নপত্র আইডি পাওয়া যায়নি।" },
        { status: 400 }
      );
    }

    const paper = await getDbSetting<PublicQuestionPaperSnapshot | null>(
      getKey(shareId),
      null
    );

    if (!paper || !Array.isArray(paper.questions) || paper.questions.length === 0) {
      return NextResponse.json(
        { success: false, error: "এই QR কোডের প্রশ্নপত্রটি খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      paper,
    });
  } catch (error: any) {
    console.error("Error in GET /api/public/question-pdf:", error);
    return NextResponse.json(
      { success: false, error: "প্রশ্নপত্র লোড করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}

// Authenticated POST: Teacher's QuestionStudio auto-syncs the latest paper snapshot for the QR code
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "QR কোড সংরক্ষণ করতে লগইন প্রয়োজন।" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const shareId = sanitizeShareId(String(body?.shareId || ""));
    if (!shareId || shareId.length < 4) {
      return NextResponse.json(
        { success: false, error: "সঠিক shareId প্রয়োজন।" },
        { status: 400 }
      );
    }

    const rawQuestions = Array.isArray(body?.questions) ? body.questions : [];
    if (rawQuestions.length === 0) {
      return NextResponse.json(
        { success: false, error: "কমপক্ষে একটি প্রশ্ন থাকতে হবে।" },
        { status: 400 }
      );
    }

    const sanitizedQuestions: PublicQuestionItem[] = rawQuestions
      .slice(0, 200)
      .map((q: any, idx: number) => ({
        id: Number(q?.id) || idx + 1,
        q: String(q?.q || "").trim(),
        context: q?.context ? String(q.context) : undefined,
        romanPoints: Array.isArray(q?.romanPoints)
          ? q.romanPoints.map((r: any) => String(r))
          : undefined,
        opts: Array.isArray(q?.opts)
          ? q.opts.slice(0, 6).map((o: any) => String(o))
          : ["ক", "খ", "গ", "ঘ"],
        ans: typeof q?.ans === "number" ? q.ans : 0,
        isImportant: Boolean(q?.isImportant),
        info: q?.info ? String(q.info) : undefined,
        boardInfo: q?.boardInfo ? String(q.boardInfo) : undefined,
      }));

    const snapshot: PublicQuestionPaperSnapshot = {
      shareId,
      institutionName: String(body?.institutionName || "শিক্ষা নোভা").trim(),
      institutionColor: String(body?.institutionColor || "#0f172a"),
      headerFontSize: Number(body?.headerFontSize) || 19,
      addressText: body?.addressText ? String(body.addressText) : "",
      examName: String(body?.examName || "মডেল টেস্ট পরীক্ষা").trim(),
      className: String(body?.className || "").trim(),
      subject: String(body?.subject || "").trim(),
      chapter: body?.chapter ? String(body.chapter).trim() : "",
      setCode: String(body?.setCode || "ক"),
      timeMinutes: Number(body?.timeMinutes) || sanitizedQuestions.length,
      showClassName: body?.showClassName !== false,
      showSubjectName: body?.showSubjectName !== false,
      showChapterName: Boolean(body?.showChapterName),
      showSetCode: body?.showSetCode !== false,
      showExamName: Boolean(body?.showExamName),
      showInstructions: body?.showInstructions !== false,
      showMarksBox: Boolean(body?.showMarksBox),
      showSubjectCode: Boolean(body?.showSubjectCode),
      showStudentInfo: Boolean(body?.showStudentInfo),
      showAnswerSheet: Boolean(body?.showAnswerSheet),
      showChirbut: Boolean(body?.showChirbut),
      columns: body?.columns === 1 || body?.columns === 3 ? body.columns : 2,
      optionStyle: typeof body?.optionStyle === "number" ? body.optionStyle : 1,
      questions: sanitizedQuestions,
      updatedAt: new Date().toISOString(),
    };

    const saved = await setDbSetting(getKey(shareId), snapshot);
    if (!saved) {
      return NextResponse.json(
        { success: false, error: "প্রশ্নপত্র সিঙ্ক করা যায়নি।" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      shareId,
    });
  } catch (error: any) {
    console.error("Error in POST /api/public/question-pdf:", error);
    return NextResponse.json(
      { success: false, error: "সার্ভার সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
