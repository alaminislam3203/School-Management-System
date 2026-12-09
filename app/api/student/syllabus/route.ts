import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";

export const dynamic = "force-dynamic";

export type SyllabusProgressMap = Record<
  string,
  { read: boolean; revised: boolean }
>;

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, classGrade: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const key = `syllabus_progress_${user.id}`;
    const progress = await getDbSetting<SyllabusProgressMap>(key, {});

    return NextResponse.json({
      success: true,
      classGrade: user.classGrade || 7,
      progress: progress && typeof progress === "object" ? progress : {},
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "সিলেবাস তথ্য লোড করা যায়নি";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await req.json();
    const chapterKey = String(body?.chapterKey || "").trim();
    const field = body?.field === "revised" ? "revised" : "read";
    const value = Boolean(body?.value);

    if (!chapterKey) {
      return NextResponse.json({ error: "chapterKey required" }, { status: 400 });
    }

    const key = `syllabus_progress_${user.id}`;
    const current = await getDbSetting<SyllabusProgressMap>(key, {});
    const safeCurrent = current && typeof current === "object" ? current : {};
    const prevItem = safeCurrent[chapterKey] || { read: false, revised: false };
    const nextMap: SyllabusProgressMap = {
      ...safeCurrent,
      [chapterKey]: {
        ...prevItem,
        [field]: value,
      },
    };

    await setDbSetting(key, nextMap);

    return NextResponse.json({
      success: true,
      progress: nextMap,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "সিলেবাস আপডেট করা যায়নি";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
