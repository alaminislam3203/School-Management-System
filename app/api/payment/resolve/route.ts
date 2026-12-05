import { NextResponse } from "next/server";
import {
  PaymentResolveError,
  resolvePaymentTarget,
} from "@/lib/paymentPricing";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const resolved = await resolvePaymentTarget({
      scope: searchParams.get("scope"),
      courseId: searchParams.get("courseId"),
      plan: searchParams.get("plan"),
      packageId: searchParams.get("packageId"),
      mode: searchParams.get("mode"),
      examId: searchParams.get("examId"),
      classGrade: searchParams.get("class"),
      subject: searchParams.get("subject"),
    });

    return NextResponse.json({
      success: true,
      payment: resolved,
    });
  } catch (error: any) {
    if (error instanceof PaymentResolveError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, error: "পেমেন্ট তথ্য যাচাই করা যায়নি।" },
      { status: 500 }
    );
  }
}
