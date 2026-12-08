import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getTeacherNeonConnection,
  connectTeacherNeonDb,
  disconnectTeacherNeonDb,
} from "@/lib/personalDbStore";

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

    const info = await getTeacherNeonConnection(session.user.id);
    return NextResponse.json({
      success: true,
      connected: info.connected,
      maskedUrl: info.maskedUrl || null,
      connectedAt: info.connectedAt || null,
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error
        ? error.message
        : "ডেটাবেজ স্ট্যাটাস লোড করা যায়নি।";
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
    const connectionString = String(body?.connectionString || "").trim();
    if (!connectionString) {
      return NextResponse.json(
        { success: false, error: "Neon DB Connection String দিন।" },
        { status: 400 }
      );
    }

    const res = await connectTeacherNeonDb(session.user.id, connectionString);

    return NextResponse.json({
      success: true,
      connected: true,
      maskedUrl: res.maskedUrl,
      connectedAt: res.connectedAt,
      migratedCount: res.migratedCount,
      message:
        res.migratedCount > 0
          ? `Neon DB সংযুক্ত হয়েছে এবং ${res.migratedCount}টি পূর্বের প্রশ্ন অটো-মাইগ্রেট করা হয়েছে!`
          : "আপনার Custom Neon DB সফলভাবে সংযুক্ত ও অটো-মাইগ্রেট হয়েছে!",
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error
        ? error.message
        : "Neon DB-তে সংযোগ করা যায়নি। Connection String যাচাই করুন।";
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}

export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "অননুমোদিত প্রবেশ।" },
        { status: 401 }
      );
    }

    await disconnectTeacherNeonDb(session.user.id);
    return NextResponse.json({
      success: true,
      connected: false,
      message: "Custom Neon DB ডিসকানেক্ট করা হয়েছে। এখন সেন্ট্রাল ডেটাবেজ সক্রিয়।",
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error
        ? error.message
        : "ডিসকানেক্ট করতে সমস্যা হয়েছে।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
