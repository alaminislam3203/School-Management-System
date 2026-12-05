import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getTeacherInstitution } from "@/lib/teacherStorage";

export const dynamic = "force-dynamic";

function normalizePhone(phone: string): string {
  return (phone || "").replace(/[^0-9]/g, "").slice(-11);
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        phone: true,
        classGrade: true,
        rollNumber: true,
      },
    });

    const userEmail = (user?.email || session.user.email || "")
      .trim()
      .toLowerCase();
    const userPhone = normalizePhone(user?.phone || "");

    const [studentSettings, recentResults] = await Promise.all([
      prisma.systemSetting
        .findMany({ where: { key: { startsWith: "teacher_students_" } } })
        .catch(() => []),
      user?.classGrade && user?.rollNumber
        ? prisma.examResult
            .findMany({
              where: {
                classGrade: user.classGrade,
                rollNumber: user.rollNumber,
              },
              orderBy: { createdAt: "desc" },
              take: 5,
            })
            .catch(() => [])
        : Promise.resolve([]),
    ]);

    const connectedInstitutions: Array<{
      teacherId: string;
      institutionName: string;
      teacherName: string;
      district: string;
      officialPhone: string;
      studentStatus: "APPROVED" | "PENDING";
      className: string;
      rollNumber: string;
      appliedAt: string;
      paperCount: number;
      recentPapers: Array<{
        id: string;
        title: string;
        subject?: string;
        className?: string;
        createdAt?: string;
      }>;
    }> = [];

    for (const row of studentSettings) {
      const teacherId = row.key.replace(/^teacher_students_/, "");
      if (!teacherId) continue;

      let list: any[] = [];
      try {
        const parsed = JSON.parse(row.value);
        if (Array.isArray(parsed)) list = parsed;
      } catch {}

      const match = list.find((item: any) => {
        if (item?.studentUserId && item.studentUserId === session.user.id) {
          return true;
        }
        if (
          userEmail &&
          item?.email &&
          String(item.email).trim().toLowerCase() === userEmail
        ) {
          return true;
        }
        if (
          userPhone &&
          item?.phone &&
          normalizePhone(String(item.phone)) === userPhone
        ) {
          return true;
        }
        return false;
      });

      if (!match) continue;

      const [inst, papersRow] = await Promise.all([
        getTeacherInstitution(teacherId),
        prisma.systemSetting
          .findUnique({ where: { key: `teacher_saved_papers_${teacherId}` } })
          .catch(() => null),
      ]);

      let papers: any[] = [];
      if (papersRow?.value) {
        try {
          const parsedP = JSON.parse(papersRow.value);
          if (Array.isArray(parsedP)) papers = parsedP;
        } catch {}
      }

      connectedInstitutions.push({
        teacherId,
        institutionName: inst?.institutionName || "শিক্ষকের প্রতিষ্ঠান",
        teacherName: inst?.teacherName || "শিক্ষক",
        district: [inst?.upazila, inst?.district].filter(Boolean).join(", "),
        officialPhone: inst?.officialPhone || inst?.phone || "",
        studentStatus: match.status === "APPROVED" ? "APPROVED" : "PENDING",
        className: match.className || "",
        rollNumber: match.rollNumber || "",
        appliedAt: match.appliedAt || "",
        paperCount: papers.length,
        recentPapers:
          match.status === "APPROVED"
            ? papers.slice(0, 4).map((p: any) => ({
                id: String(p.id || ""),
                title: String(p.title || "প্রশ্নপত্র / শিট"),
                subject: p.subject || p.subjectName || "",
                className: p.className || p.classGrade || "",
                createdAt: p.createdAt || "",
              }))
            : [],
      });
    }

    return NextResponse.json({
      success: true,
      connectedInstitutions,
      recentResults: recentResults.map((r: any) => ({
        id: r.id,
        examTitle: r.examTitle,
        classGrade: r.classGrade,
        rollNumber: r.rollNumber,
        gpa: r.gpa,
        grade: r.grade,
        obtainedMarks: r.obtainedMarks,
        totalMarks: r.totalMarks,
        createdAt: r.createdAt,
      })),
    });
  } catch (error: any) {
    console.error("Error in GET /api/user/institution-exams:", error);
    return NextResponse.json(
      { success: false, error: "তথ্য লোড করা যায়নি" },
      { status: 500 }
    );
  }
}
