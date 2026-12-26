import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/adminAuth";
import { DEFAULT_APPEARANCE } from "@/lib/appearance";
import {
  getSiteAppearance,
  saveSiteAppearance,
  scanLocalFontFaces,
} from "@/lib/appearanceServer";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [settings, localFonts] = await Promise.all([
      getSiteAppearance(),
      Promise.resolve(scanLocalFontFaces()),
    ]);

    return NextResponse.json(
      {
        success: true,
        settings,
        localFonts,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "থিম সেটিংস লোড করা যায়নি।",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const isReset = Boolean(body?.reset);

    const saved = await saveSiteAppearance(
      isReset ? DEFAULT_APPEARANCE : body || {}
    );

    try {
      revalidatePath("/", "layout");
    } catch {}

    return NextResponse.json({
      success: true,
      message: isReset
        ? "থিম ও ফন্ট ডিফল্ট অবস্থায় ফিরিয়ে আনা হয়েছে!"
        : "ওয়েবসাইটের থিম ও ফন্ট সফলভাবে আপডেট হয়েছে!",
      settings: saved,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "থিম সেটিংস সংরক্ষণ করা যায়নি।",
      },
      { status: 500 }
    );
  }
}
