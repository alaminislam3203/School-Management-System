import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getAffiliateByUserId,
  activateAffiliateForTeacher,
} from "@/lib/affiliateStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "অননুমোদিত প্রবেশ।" },
        { status: 401 }
      );
    }

    const affiliate = await getAffiliateByUserId(session.user.id);
    return NextResponse.json({
      success: true,
      joined: Boolean(affiliate),
      affiliate,
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : "অ্যাফিলিয়েট তথ্য লোড করা যায়নি।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "অননুমোদিত প্রবেশ।" },
        { status: 401 }
      );
    }

    const affiliate = await activateAffiliateForTeacher({
      userId: session.user.id,
      teacherName: session.user.name || "শিক্ষক",
    });

    return NextResponse.json({
      success: true,
      joined: true,
      affiliate,
      message: "অ্যাফিলিয়েট প্রোগ্রাম সফলভাবে চালু হয়েছে!",
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : "অ্যাফিলিয়েট চালু করা যায়নি।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
