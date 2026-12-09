import { NextResponse } from "next/server";
import { logSearchQuery, type SearchSourceType } from "@/lib/searchAnalytics";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const query = String(body?.query || "").trim();
    const rawSource = String(body?.source || "SITE_SEARCH").toUpperCase();
    const allowed: SearchSourceType[] = [
      "AI_CHAT",
      "SITE_SEARCH",
      "PDF_SEARCH",
      "QUIZ_SEARCH",
      "COURSE_SEARCH",
    ];
    const source: SearchSourceType = allowed.includes(rawSource as SearchSourceType)
      ? (rawSource as SearchSourceType)
      : "SITE_SEARCH";

    if (query.length >= 2) {
      await logSearchQuery(query, source, body?.userRole || null);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}
