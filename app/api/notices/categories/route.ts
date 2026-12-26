import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";
import {
  DEFAULT_NOTICE_CATEGORIES,
  NoticeCategoryItem,
} from "@/lib/defaultNotices";

export const dynamic = "force-dynamic";

const SETTING_KEY = "notice_categories";

async function checkIsAdmin(): Promise<boolean> {
  const session = await getServerSession(authOptions);
  const adminEmail = (
    process.env.ADMIN_EMAIL || "ncasn2019@gmail.com"
  )
    .toLowerCase()
    .trim();
  const userRole = String(session?.user?.role || "")
    .toUpperCase()
    .trim();
  const userEmail = String(session?.user?.email || "")
    .toLowerCase()
    .trim();
  return userRole === "ADMIN" || userEmail === adminEmail;
}

async function getStoredCategories(): Promise<NoticeCategoryItem[]> {
  try {
    const saved = await getDbSetting<NoticeCategoryItem[] | null>(
      SETTING_KEY,
      null
    );
    if (Array.isArray(saved) && saved.length > 0) {
      return saved.filter(
        (c) => c && typeof c.id === "string" && typeof c.label === "string"
      );
    }
  } catch {}
  return DEFAULT_NOTICE_CATEGORIES;
}

export async function GET() {
  const categories = await getStoredCategories();
  return NextResponse.json({ categories });
}

export async function POST(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json(
        { error: "শুধুমাত্র অ্যাডমিন ক্যাটাগরি তৈরি করতে পারবেন" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const label = String(body?.label || "").trim();
    if (!label) {
      return NextResponse.json(
        { error: "ক্যাটাগরির নাম লিখুন" },
        { status: 400 }
      );
    }

    const current = await getStoredCategories();
    const exists = current.some(
      (c) => c.label.trim().toLowerCase() === label.toLowerCase()
    );
    if (exists) {
      return NextResponse.json(
        { error: "এই নামের ক্যাটাগরি আগে থেকেই আছে" },
        { status: 400 }
      );
    }

    const asciiSlug = label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const id = asciiSlug ? `${asciiSlug}-${Date.now().toString().slice(-4)}` : `cat-${Date.now()}`;

    const updated = [...current, { id, label }];
    await setDbSetting(SETTING_KEY, updated);

    return NextResponse.json({
      message: "নতুন ক্যাটাগরি যুক্ত হয়েছে!",
      categories: updated,
      created: { id, label },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "ক্যাটাগরি তৈরি ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json(
        { error: "শুধুমাত্র অ্যাডমিন ক্যাটাগরি ডিলিট করতে পারবেন" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json(
        { error: "ক্যাটাগরি আইডি প্রয়োজন" },
        { status: 400 }
      );
    }

    const current = await getStoredCategories();
    if (current.length <= 1) {
      return NextResponse.json(
        { error: "অন্তত একটি ক্যাটাগরি থাকতে হবে" },
        { status: 400 }
      );
    }

    const updated = current.filter((c) => c.id !== id);
    await setDbSetting(SETTING_KEY, updated);

    return NextResponse.json({
      message: "ক্যাটাগরি মুছে ফেলা হয়েছে!",
      categories: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "ক্যাটাগরি ডিলিট ব্যর্থ হয়েছে" },
      { status: 500 }
    );
  }
}
