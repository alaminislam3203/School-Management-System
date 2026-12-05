import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { getDbSetting } from "@/lib/dbSettings";
import {
  getAllTeacherInstitutions,
  getTeacherInstitution,
  saveTeacherInstitution,
  TeacherInstitution,
} from "@/lib/teacherStorage";

export const dynamic = "force-dynamic";

interface EnrichedInstitution extends TeacherInstitution {
  totalStudents: number;
  approvedStudents: number;
  pendingStudents: number;
  savedPaperCount: number;
  hasProfileSetup: boolean;
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const [
      allList,
      instSettings,
      studentSettings,
      paperSettings,
      teacherUsers,
    ] = await Promise.all([
      getAllTeacherInstitutions(),
      prisma.systemSetting
        .findMany({ where: { key: { startsWith: "teacher_inst_" } } })
        .catch(() => []),
      prisma.systemSetting
        .findMany({ where: { key: { startsWith: "teacher_students_" } } })
        .catch(() => []),
      prisma.systemSetting
        .findMany({ where: { key: { startsWith: "teacher_saved_papers_" } } })
        .catch(() => []),
      prisma.user
        .findMany({
          where: { role: "TEACHER" },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            createdAt: true,
          },
        })
        .catch(() => []),
    ]);

    const instMap = new Map<string, EnrichedInstitution>();

    const upsertBase = (raw: TeacherInstitution, hasProfileSetup = true) => {
      if (!raw?.userId) return;
      instMap.set(raw.userId, {
        ...raw,
        totalStudents: 0,
        approvedStudents: 0,
        pendingStudents: 0,
        savedPaperCount: 0,
        hasProfileSetup,
      });
    };

    for (const item of allList) {
      upsertBase(item, true);
    }

    for (const row of instSettings) {
      try {
        const parsed = JSON.parse(row.value) as TeacherInstitution;
        if (parsed?.userId) {
          upsertBase(parsed, true);
        }
      } catch {}
    }

    // Include any TEACHER user who hasn't saved institution profile yet
    for (const u of teacherUsers) {
      if (!instMap.has(u.id)) {
        const nowIso = new Date().toISOString();
        const trialEndIso = new Date(
          Date.now() + 90 * 24 * 60 * 60 * 1000
        ).toISOString();
        upsertBase(
          {
            userId: u.id,
            teacherName: u.name || "শিক্ষক",
            email: u.email,
            phone: u.phone || "",
            institutionName: `${u.name || "শিক্ষক"} এর প্যানেল (প্রোফাইল অসম্পূর্ণ)`,
            institutionEnglishName: "",
            division: "ঢাকা",
            district: "",
            upazila: "",
            address: "",
            officialPhone: u.phone || "",
            isApproved: true,
            trialStartDate: u.createdAt?.toISOString() || nowIso,
            trialEndDate: trialEndIso,
            subscriptionPlan: "FREE_TRIAL",
            createdAt: u.createdAt?.toISOString() || nowIso,
            updatedAt: nowIso,
          },
          false
        );
      }
    }

    // Attach student stats from teacher_students_<teacherId>
    for (const sRow of studentSettings) {
      const teacherId = sRow.key.replace(/^teacher_students_/, "");
      const target = instMap.get(teacherId);
      if (!target) continue;
      try {
        const list = JSON.parse(sRow.value);
        if (Array.isArray(list)) {
          target.totalStudents = list.length;
          target.approvedStudents = list.filter(
            (s: any) => s?.status === "APPROVED"
          ).length;
          target.pendingStudents = list.filter(
            (s: any) => s?.status !== "APPROVED"
          ).length;
        }
      } catch {}
    }

    // Attach saved question papers count
    for (const pRow of paperSettings) {
      const safeTeacherId = pRow.key.replace(/^teacher_saved_papers_/, "");
      const target = instMap.get(safeTeacherId);
      if (!target) continue;
      try {
        const papers = JSON.parse(pRow.value);
        if (Array.isArray(papers)) {
          target.savedPaperCount = papers.length;
        }
      } catch {}
    }

    const institutions = Array.from(instMap.values()).sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0).getTime() -
        new Date(a.updatedAt || a.createdAt || 0).getTime()
    );

    return NextResponse.json({
      success: true,
      institutions,
    });
  } catch (error: any) {
    console.error("Error in GET /api/admin/teachers:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "শিক্ষক ও প্রতিষ্ঠান তালিকা লোড করা যায়নি।",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const userId = String(body?.userId || "").trim();
    const action = String(body?.action || "").trim();

    if (!userId || !action) {
      return NextResponse.json(
        { success: false, error: "userId এবং action আবশ্যক।" },
        { status: 400 }
      );
    }

    let inst = await getTeacherInstitution(userId);
    if (!inst) {
      // Fallback: check all_teacher_institutions or user table
      const all = await getAllTeacherInstitutions();
      inst = all.find((x) => x.userId === userId) || null;
      if (!inst) {
        const u = await prisma.user.findUnique({ where: { id: userId } });
        if (!u) {
          return NextResponse.json(
            { success: false, error: "শিক্ষক বা প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।" },
            { status: 404 }
          );
        }
        const nowIso = new Date().toISOString();
        inst = {
          userId: u.id,
          teacherName: u.name || "শিক্ষক",
          email: u.email,
          phone: u.phone || "",
          institutionName: `${u.name || "শিক্ষক"} এর শিক্ষা প্রতিষ্ঠান`,
          division: "ঢাকা",
          district: "",
          upazila: "",
          address: "",
          officialPhone: u.phone || "",
          isApproved: true,
          trialStartDate: nowIso,
          trialEndDate: new Date(
            Date.now() + 90 * 24 * 60 * 60 * 1000
          ).toISOString(),
          subscriptionPlan: "FREE_TRIAL",
          createdAt: nowIso,
          updatedAt: nowIso,
        };
      }
    }

    const updated: TeacherInstitution = {
      ...inst,
      updatedAt: new Date().toISOString(),
    };

    if (action === "approve") {
      updated.isApproved = true;
      if (updated.subscriptionPlan === "EXPIRED") {
        updated.subscriptionPlan = "FREE_TRIAL";
      }
    } else if (action === "suspend") {
      updated.isApproved = false;
    } else if (action === "set_plan") {
      const plan = String(body?.subscriptionPlan || "").toUpperCase();
      if (
        !["FREE_TRIAL", "MONTHLY", "YEARLY", "EXPIRED"].includes(plan)
      ) {
        return NextResponse.json(
          { success: false, error: "সঠিক সাবস্ক্রিপশন প্ল্যান নির্বাচন করুন।" },
          { status: 400 }
        );
      }
      updated.subscriptionPlan = plan as TeacherInstitution["subscriptionPlan"];
      if (plan === "MONTHLY") {
        updated.isApproved = true;
        updated.trialEndDate = new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString();
      } else if (plan === "YEARLY") {
        updated.isApproved = true;
        updated.trialEndDate = new Date(
          Date.now() + 365 * 24 * 60 * 60 * 1000
        ).toISOString();
      } else if (plan === "FREE_TRIAL") {
        updated.isApproved = true;
        if (new Date(updated.trialEndDate).getTime() < Date.now()) {
          updated.trialEndDate = new Date(
            Date.now() + 90 * 24 * 60 * 60 * 1000
          ).toISOString();
        }
      }
    } else if (action === "extend_trial") {
      const extraDays = Math.min(365, Math.max(1, Number(body?.extraDays) || 30));
      const baseTime = Math.max(
        Date.now(),
        new Date(updated.trialEndDate || Date.now()).getTime()
      );
      updated.trialEndDate = new Date(
        baseTime + extraDays * 24 * 60 * 60 * 1000
      ).toISOString();
      updated.isApproved = true;
      if (updated.subscriptionPlan === "EXPIRED") {
        updated.subscriptionPlan = "FREE_TRIAL";
      }
    } else {
      return NextResponse.json(
        { success: false, error: "অকার্যকর অ্যাকশন।" },
        { status: 400 }
      );
    }

    const ok = await saveTeacherInstitution(updated);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: "ডাটাবেজে সংরক্ষণ করা যায়নি।" },
        { status: 500 }
      );
    }

    // Read quick stats for returned item
    const safeId = userId.replace(/[^a-zA-Z0-9_-]/g, "");
    const [studentsList, papersList] = await Promise.all([
      getDbSetting<any[]>(`teacher_students_${safeId}`, []),
      getDbSetting<any[]>(`teacher_saved_papers_${safeId}`, []),
    ]);

    return NextResponse.json({
      success: true,
      message: "প্রতিষ্ঠানের তথ্য সফলভাবে হালনাগাদ হয়েছে!",
      institution: {
        ...updated,
        totalStudents: Array.isArray(studentsList) ? studentsList.length : 0,
        approvedStudents: Array.isArray(studentsList)
          ? studentsList.filter((s) => s?.status === "APPROVED").length
          : 0,
        pendingStudents: Array.isArray(studentsList)
          ? studentsList.filter((s) => s?.status !== "APPROVED").length
          : 0,
        savedPaperCount: Array.isArray(papersList) ? papersList.length : 0,
      },
    });
  } catch (error: any) {
    console.error("Error in PATCH /api/admin/teachers:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "আপডেট করতে সমস্যা হয়েছে।",
      },
      { status: 500 }
    );
  }
}
