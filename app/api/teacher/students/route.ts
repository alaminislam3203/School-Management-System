import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";
import { getTeacherInstitution } from "@/lib/teacherStorage";

export interface TeacherStudentRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  className: string;
  rollNumber: string;
  note?: string;
  status: "PENDING" | "APPROVED";
  appliedAt: string;
  approvedAt?: string;
  studentUserId?: string;
}

function getStorageKey(teacherId: string): string {
  const safe = teacherId.replace(/[^a-zA-Z0-9_-]/g, "");
  return `teacher_students_${safe}`;
}

function normalizePhone(phone: string): string {
  return phone.replace(/[^0-9+]/g, "").trim();
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const isPublicInfo = searchParams.get("publicInfo") === "true";
    const instituteId = (searchParams.get("instituteId") || "").trim();

    // 1. Public lookup for /join-institute?id=<teacherId>
    if (isPublicInfo) {
      if (!instituteId || instituteId === "preview") {
        return NextResponse.json(
          { success: false, error: "সঠিক প্রতিষ্ঠানের আইডি পাওয়া যায়নি।" },
          { status: 400 }
        );
      }

      const [inst, user] = await Promise.all([
        getTeacherInstitution(instituteId),
        prisma.user
          .findUnique({
            where: { id: instituteId },
            select: { id: true, name: true },
          })
          .catch(() => null),
      ]);

      if (!inst && !user) {
        return NextResponse.json(
          { success: false, error: "এই লিংকটির কোনো প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        institution: {
          id: instituteId,
          institutionName: inst?.institutionName || user?.name || "শিক্ষা প্রতিষ্ঠান",
          institutionEnglishName: inst?.institutionEnglishName || "",
          teacherName: inst?.teacherName || user?.name || "শিক্ষক",
          district: inst?.district || "",
          upazila: inst?.upazila || "",
          address: inst?.address || "",
          institutionLogo: inst?.institutionLogo || "",
        },
      });
    }

    // 2. Teacher Dashboard student list
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({
        success: true,
        students: [] as TeacherStudentRecord[],
        teacherId: "preview",
        institutionName: "",
        requiresLogin: true,
      });
    }

    const teacherId = session.user.id;
    const key = getStorageKey(teacherId);
    const [rawStudents, inst] = await Promise.all([
      getDbSetting<TeacherStudentRecord[]>(key, []),
      getTeacherInstitution(teacherId),
    ]);

    const students = Array.isArray(rawStudents) ? rawStudents : [];

    return NextResponse.json({
      success: true,
      students,
      teacherId,
      institutionName: inst?.institutionName || session.user.name || "আমার প্রতিষ্ঠান",
      requiresLogin: false,
    });
  } catch (error: any) {
    console.error("Error in GET /api/teacher/students:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "শিক্ষার্থী তথ্য লোড করা যায়নি।" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = String(body?.action || "").trim();

    // ─── PUBLIC ACTION: Student submits a join request via QR / Invite Link ───
    if (action === "apply") {
      const instituteId = String(body?.instituteId || "").trim();
      const name = String(body?.name || "").trim();
      const phone = normalizePhone(String(body?.phone || ""));
      const email = String(body?.email || "").trim().toLowerCase();
      const className = String(body?.className || "").trim();
      const rollNumber = String(body?.rollNumber || "").trim();
      const note = String(body?.note || "").trim();

      if (!instituteId || instituteId === "preview") {
        return NextResponse.json(
          { success: false, error: "সঠিক প্রতিষ্ঠানের লিংক পাওয়া যায়নি।" },
          { status: 400 }
        );
      }
      if (!name || name.length < 2) {
        return NextResponse.json(
          { success: false, error: "অনুগ্রহ করে শিক্ষার্থীর পূর্ণ নাম লিখুন।" },
          { status: 400 }
        );
      }
      if (!phone || phone.length < 8) {
        return NextResponse.json(
          { success: false, error: "অনুগ্রহ করে সঠিক মোবাইল নম্বর লিখুন।" },
          { status: 400 }
        );
      }

      // Verify target teacher/institution exists
      const [inst, teacherUser] = await Promise.all([
        getTeacherInstitution(instituteId),
        prisma.user
          .findUnique({
            where: { id: instituteId },
            select: { id: true },
          })
          .catch(() => null),
      ]);

      if (!inst && !teacherUser) {
        return NextResponse.json(
          { success: false, error: "প্রতিষ্ঠানটি খুঁজে পাওয়া যায়নি।" },
          { status: 404 }
        );
      }

      const session = await getServerSession(authOptions);
      const key = getStorageKey(instituteId);
      const existing = await getDbSetting<TeacherStudentRecord[]>(key, []);
      const list = Array.isArray(existing) ? existing : [];

      const duplicate = list.find(
        (item) =>
          (phone && normalizePhone(item.phone) === phone) ||
          (email && item.email && item.email.toLowerCase() === email)
      );

      if (duplicate) {
        if (duplicate.status === "APPROVED") {
          return NextResponse.json(
            {
              success: false,
              error: "আপনি ইতিমধ্যেই এই প্রতিষ্ঠানে অনুমোদিত শিক্ষার্থী হিসেবে যুক্ত আছেন।",
            },
            { status: 409 }
          );
        }
        return NextResponse.json(
          {
            success: false,
            error:
              "আপনার যোগদানের আবেদন ইতিমধ্যেই জমা রয়েছে। শিক্ষকের অনুমোদনের জন্য অপেক্ষা করুন।",
          },
          { status: 409 }
        );
      }

      const newRecord: TeacherStudentRecord = {
        id: `stu_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        name,
        email,
        phone,
        className,
        rollNumber,
        note,
        status: "PENDING",
        appliedAt: new Date().toISOString(),
        studentUserId: session?.user?.id || undefined,
      };

      const updated = [newRecord, ...list];
      const saved = await setDbSetting(key, updated);
      if (!saved) {
        return NextResponse.json(
          { success: false, error: "আবেদন সংরক্ষণ করা সম্ভব হয়নি। আবার চেষ্টা করুন।" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "আপনার যোগদানের আবেদন সফলভাবে জমা হয়েছে!",
        student: newRecord,
      });
    }

    // ─── TEACHER-ONLY ACTIONS (Requires Login) ───
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "এই কাজটি করতে অনুগ্রহ করে আগে লগইন করুন।" },
        { status: 401 }
      );
    }

    const teacherId = session.user.id;
    const key = getStorageKey(teacherId);
    const existing = await getDbSetting<TeacherStudentRecord[]>(key, []);
    const list = Array.isArray(existing) ? existing : [];

    if (action === "approve") {
      const studentId = String(body?.studentId || "").trim();
      const idx = list.findIndex((item) => item.id === studentId);
      if (idx === -1) {
        return NextResponse.json(
          { success: false, error: "আবেদনটি খুঁজে পাওয়া যায়নি।" },
          { status: 404 }
        );
      }

      const updated = list.map((item) =>
        item.id === studentId
          ? {
              ...item,
              status: "APPROVED" as const,
              approvedAt: new Date().toISOString(),
            }
          : item
      );

      await setDbSetting(key, updated);
      return NextResponse.json({
        success: true,
        message: "শিক্ষার্থীকে সফলভাবে অনুমোদন দেওয়া হয়েছে।",
        students: updated,
      });
    }

    if (action === "reject" || action === "remove") {
      const studentId = String(body?.studentId || "").trim();
      const updated = list.filter((item) => item.id !== studentId);
      await setDbSetting(key, updated);
      return NextResponse.json({
        success: true,
        message:
          action === "reject"
            ? "যোগদানের আবেদন বাতিল করা হয়েছে।"
            : "শিক্ষার্থীকে তালিকা থেকে সরানো হয়েছে।",
        students: updated,
      });
    }

    return NextResponse.json(
      { success: false, error: "অবৈধ অ্যাকশন।" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Error in POST /api/teacher/students:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "অপারেশন সম্পন্ন করা যায়নি।" },
      { status: 500 }
    );
  }
}
