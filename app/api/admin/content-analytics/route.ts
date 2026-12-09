import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { getSearchAnalyticsReport } from "@/lib/searchAnalytics";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const days = Number.parseInt(searchParams.get("days") || "30", 10) || 30;
    const report = await getSearchAnalyticsReport(days);
    return NextResponse.json({ success: true, ...report });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "অ্যানালিটিক্স লোড করা যায়নি";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
