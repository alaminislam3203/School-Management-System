import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getTeacherInstitution } from "@/lib/teacherStorage";
import {
  listPersonalQuestions,
  createPersonalQuestion,
  updatePersonalQuestion,
  deletePersonalQuestion,
  QuestionVisibility,
  QuestionPubStatus,
  QuestionType,
} from "@/lib/personalDbStore";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "অননুমোদিত প্রবেশ।" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const sourceRaw = (searchParams.get("source") || "my").toLowerCase();
    const source: "my" | "institute" | "community" =
      sourceRaw === "institute" || sourceRaw === "community" ? sourceRaw : "my";

    const inst = await getTeacherInstitution(session.user.id).catch(
      () => null
    );
    const { questions, usingCustomNeon } = await listPersonalQuestions({
      teacherId: session.user.id,
      institutionId: inst?.institutionName || null,
      source,
    });

    return NextResponse.json({
      success: true,
      questions,
      usingCustomNeon,
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : "প্রশ্ন লোড করা যায়নি।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "অননুমোদিত প্রবেশ।" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const classGrade = Number(body?.classGrade || 7);
    const subject = String(body?.subject || "").trim();
    const chapter = String(body?.chapter || "").trim();
    const topic = String(body?.topic || "").trim();
    const qType = (
      ["MCQ", "SHORT", "CQ"].includes(String(body?.qType))
        ? body.qType
        : "MCQ"
    ) as QuestionType;
    const question = String(body?.question || "").trim();
    const options = Array.isArray(body?.options)
      ? body.options.map((o: unknown) => String(o || "").trim())
      : [];
    const correctAnswer = Number(body?.correctAnswer || 0);
    const explanation = String(body?.explanation || "").trim();
    const difficulty = (
      ["Easy", "Medium", "Hard"].includes(String(body?.difficulty))
        ? body.difficulty
        : "Medium"
    ) as "Easy" | "Medium" | "Hard";
    const tags = Array.isArray(body?.tags)
      ? body.tags.map((t: unknown) => String(t || "").trim()).filter(Boolean)
      : String(body?.tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

    const visibility = (
      ["PRIVATE", "INSTITUTE", "PUBLIC"].includes(String(body?.visibility))
        ? body.visibility
        : "PRIVATE"
    ) as QuestionVisibility;

    let pubStatus: QuestionPubStatus = "DRAFT";
    if (visibility === "PUBLIC") {
      pubStatus =
        body?.pubStatus === "PENDING" ? "PENDING" : "DRAFT";
    }

    if (!subject || !chapter || !question) {
      return NextResponse.json(
        {
          success: false,
          error: "বিষয়, অধ্যায় এবং মূল প্রশ্ন অবশ্যই লিখতে হবে।",
        },
        { status: 400 }
      );
    }

    if (
      qType === "MCQ" &&
      (options.length < 4 || options.some((o: string) => !o))
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "MCQ প্রশ্নের জন্য ৪টি অপশনই পূরণ করতে হবে।",
        },
        { status: 400 }
      );
    }

    const inst = await getTeacherInstitution(session.user.id).catch(
      () => null
    );

    const created = await createPersonalQuestion({
      teacherId: session.user.id,
      teacherName: session.user.name || "শিক্ষক",
      institutionId: inst?.institutionName || null,
      institutionName: inst?.institutionName || null,
      classGrade,
      subject,
      chapter,
      topic,
      qType,
      question,
      options,
      correctAnswer,
      explanation,
      difficulty,
      tags,
      visibility,
      pubStatus,
    });

    return NextResponse.json({
      success: true,
      question: created,
      message:
        created.storageSource === "custom_neon"
          ? "প্রশ্নটি আপনার Custom Neon DB-তে সংরক্ষিত হয়েছে!"
          : "প্রশ্নটি আপনার পার্সোনাল ডেটাবেজে সংরক্ষিত হয়েছে!",
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : "প্রশ্ন সংরক্ষণ করা যায়নি।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "অননুমোদিত প্রবেশ।" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const id = String(body?.id || "").trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "প্রশ্ন আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const updated = await updatePersonalQuestion(session.user.id, id, {
      ...(body.classGrade !== undefined
        ? { classGrade: Number(body.classGrade) }
        : {}),
      ...(body.subject !== undefined
        ? { subject: String(body.subject).trim() }
        : {}),
      ...(body.chapter !== undefined
        ? { chapter: String(body.chapter).trim() }
        : {}),
      ...(body.topic !== undefined
        ? { topic: String(body.topic).trim() }
        : {}),
      ...(body.question !== undefined
        ? { question: String(body.question).trim() }
        : {}),
      ...(Array.isArray(body.options) ? { options: body.options } : {}),
      ...(body.correctAnswer !== undefined
        ? { correctAnswer: Number(body.correctAnswer) }
        : {}),
      ...(body.explanation !== undefined
        ? { explanation: String(body.explanation).trim() }
        : {}),
      ...(body.difficulty !== undefined
        ? { difficulty: body.difficulty }
        : {}),
      ...(body.visibility !== undefined
        ? { visibility: body.visibility }
        : {}),
      ...(body.pubStatus !== undefined ? { pubStatus: body.pubStatus } : {}),
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "প্রশ্ন খুঁজে পাওয়া যায়নি বা অনুমতির অভাব।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      question: updated,
      message: "প্রশ্ন সফলভাবে হালনাগাদ হয়েছে!",
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : "প্রশ্ন আপডেট করা যায়নি।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "অননুমোদিত প্রবেশ।" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = (searchParams.get("id") || "").trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "প্রশ্ন আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const ok = await deletePersonalQuestion(session.user.id, id);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: "প্রশ্ন খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "প্রশ্ন মুছে ফেলা হয়েছে।",
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : "প্রশ্ন মুছতে সমস্যা হয়েছে।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
