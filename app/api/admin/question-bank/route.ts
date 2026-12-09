import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  getQuestionBankSets,
  bulkImportQuestionBankSets,
  deleteQuestionBankSet,
} from "@/lib/questionBankStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const sets = await getQuestionBankSets();
    return NextResponse.json({ success: true, sets });
  } catch (err) {
    console.error("[/api/admin/question-bank GET] error:", err);
    return NextResponse.json(
      { error: "প্রশ্নব্যাংক লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const setsInput = Array.isArray(body?.sets)
      ? body.sets
      : Array.isArray(body)
      ? body
      : [body];

    const result = await bulkImportQuestionBankSets(setsInput);
    if (result.addedSets === 0) {
      return NextResponse.json(
        { error: "কোনো বৈধ প্রশ্ন সেট বা JSON প্রশ্ন পাওয়া যায়নি।" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      addedSets: result.addedSets,
      totalQuestionsImported: result.totalQuestionsImported,
      sets: result.sets,
    });
  } catch (err) {
    console.error("[/api/admin/question-bank POST] error:", err);
    return NextResponse.json(
      { error: "বাল্ক আপলোড ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id প্রয়োজন" }, { status: 400 });
    }
    const sets = await deleteQuestionBankSet(id);
    return NextResponse.json({ success: true, sets });
  } catch (err) {
    console.error("[/api/admin/question-bank DELETE] error:", err);
    return NextResponse.json(
      { error: "মুছে ফেলা যায়নি" },
      { status: 500 }
    );
  }
}
