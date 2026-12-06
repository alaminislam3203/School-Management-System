import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  listTeacherApprovalRequests,
  reviewTeacherApprovalRequest,
} from "@/lib/teacherRequests";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "ALL";
    const requests = await listTeacherApprovalRequests(status);
    const pendingCount = requests.filter((r) => r.status === "PENDING").length;
    return NextResponse.json({ requests, pendingCount });
  } catch (err) {
    console.error("[/api/admin/teacher-requests GET] error:", err);
    return NextResponse.json(
      { error: "শিক্ষক অনুমোদন তালিকা লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      id?: string;
      action?: "APPROVE" | "REJECT";
      note?: string;
    };

    if (!body.id || (body.action !== "APPROVE" && body.action !== "REJECT")) {
      return NextResponse.json(
        { error: "সঠিক আবেদন ID এবং অ্যাকশন প্রদান করুন" },
        { status: 400 }
      );
    }

    const result = await reviewTeacherApprovalRequest({
      id: body.id,
      action: body.action,
      adminEmail: auth.admin.email,
      note: body.note,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "আপডেট করা যায়নি" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        body.action === "APPROVE"
          ? "শিক্ষক আবেদন অনুমোদিত হয়েছে এবং ইউজার রোল Teacher-এ আপডেট হয়েছে!"
          : "শিক্ষক আবেদন বাতিল করা হয়েছে।",
      request: result.request,
    });
  } catch (err) {
    console.error("[/api/admin/teacher-requests PATCH] error:", err);
    return NextResponse.json(
      { error: "আবেদন আপডেট করতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}
