import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";
import { TeacherRoutine } from "@/lib/teacherTypes";

export const dynamic = "force-dynamic";

async function getAuthenticatedRoutineKey(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const userId = session.user.id || session.user.email;
  if (!userId) return null;
  const safeId = String(userId).replace(/[^a-zA-Z0-9_-]/g, "_");
  return `teacher_routines_${safeId}`;
}

export async function GET() {
  try {
    const key = await getAuthenticatedRoutineKey();
    if (!key) {
      return NextResponse.json({
        success: true,
        routines: [],
        requiresLogin: true,
      });
    }

    const saved = await getDbSetting<TeacherRoutine[]>(key, []);
    const sorted = Array.isArray(saved)
      ? [...saved].sort((a, b) =>
          (b.updatedAt || b.createdAt || "").localeCompare(
            a.updatedAt || a.createdAt || ""
          )
        )
      : [];

    return NextResponse.json({
      success: true,
      routines: sorted,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "রুটিন লোড করতে সমস্যা হয়েছে";
    console.error("GET /api/teacher/routines error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const key = await getAuthenticatedRoutineKey();
    if (!key) {
      return NextResponse.json(
        { error: "রুটিন সংরক্ষণ করতে অনুগ্রহ করে আগে লগইন করুন" },
        { status: 401 }
      );
    }

    const body = (await req.json()) as { routine?: Partial<TeacherRoutine> };
    const incoming = body?.routine || (body as Partial<TeacherRoutine>);

    if (!incoming || !incoming.title?.trim()) {
      return NextResponse.json(
        { error: "রুটিনের শিরোনাম আবশ্যক" },
        { status: 400 }
      );
    }

    const existing = await getDbSetting<TeacherRoutine[]>(key, []);
    const list: TeacherRoutine[] = Array.isArray(existing) ? [...existing] : [];
    const now = new Date().toISOString();
    const routineId =
      incoming.id || `rtn-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const existingIdx = list.findIndex((r) => r.id === routineId);
    const savedRoutine: TeacherRoutine = {
      id: routineId,
      routineType: incoming.routineType === "CLASS" ? "CLASS" : "EXAM",
      title: String(incoming.title || "পরীক্ষার রুটিন").trim(),
      subtitle: String(incoming.subtitle || "").trim(),
      classLabel: String(incoming.classLabel || "").trim(),
      institutionName: String(incoming.institutionName || "শিক্ষা প্রতিষ্ঠান").trim(),
      institutionAddress: String(incoming.institutionAddress || "").trim(),
      institutionLogo: incoming.institutionLogo || undefined,
      themeColor: String(incoming.themeColor || "#0f2c59"),
      orientation:
        incoming.orientation === "LANDSCAPE" ? "LANDSCAPE" : "PORTRAIT",
      watermarkText: String(incoming.watermarkText || "").trim(),
      showDateColumn: incoming.showDateColumn !== false,
      showCodeColumn: incoming.showCodeColumn !== false,
      examRows: Array.isArray(incoming.examRows) ? incoming.examRows : [],
      classDays: Array.isArray(incoming.classDays) ? incoming.classDays : [],
      classPeriods: Array.isArray(incoming.classPeriods)
        ? incoming.classPeriods
        : [],
      classGrid:
        incoming.classGrid && typeof incoming.classGrid === "object"
          ? incoming.classGrid
          : {},
      instructions: Array.isArray(incoming.instructions)
        ? incoming.instructions
        : [],
      leftSignatureLabel: String(
        incoming.leftSignatureLabel || "পরীক্ষা নিয়ন্ত্রক / শ্রেণি শিক্ষক"
      ),
      rightSignatureLabel: String(
        incoming.rightSignatureLabel || "প্রধান শিক্ষক / পরিচালক"
      ),
      createdAt:
        existingIdx >= 0 ? list[existingIdx].createdAt || now : now,
      updatedAt: now,
    };

    if (existingIdx >= 0) {
      list[existingIdx] = savedRoutine;
    } else {
      list.unshift(savedRoutine);
    }

    // Keep latest 35 routines per teacher
    await setDbSetting(key, list.slice(0, 35));

    return NextResponse.json({
      success: true,
      routine: savedRoutine,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "রুটিন সংরক্ষণ করা যায়নি";
    console.error("POST /api/teacher/routines error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const key = await getAuthenticatedRoutineKey();
    if (!key) {
      return NextResponse.json(
        { error: "অনুমতি নেই — আগে লগইন করুন" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "রুটিন ID প্রয়োজন" },
        { status: 400 }
      );
    }

    const existing = await getDbSetting<TeacherRoutine[]>(key, []);
    const list = Array.isArray(existing)
      ? existing.filter((r) => r.id !== id)
      : [];
    await setDbSetting(key, list);

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "রুটিন মুছতে সমস্যা হয়েছে";
    console.error("DELETE /api/teacher/routines error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
