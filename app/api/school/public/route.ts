import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [teachers, assignments, studentCounts] = await Promise.all([
      prisma.schoolTeacher.findMany({
        where: { status: "ACTIVE" },
        select: {
          id: true,
          teacherId: true,
          name: true,
          nameBn: true,
          designation: true,
          department: true,
          qualification: true,
          phone: true,
          email: true,
          photoUrl: true,
          subjects: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.teacherAssignment.findMany({
        include: {
          teacher: { select: { name: true, designation: true } },
        },
        orderBy: [{ classGrade: "asc" }, { dayOfWeek: "asc" }, { startTime: "asc" }],
      }),
      prisma.schoolStudent.groupBy({
        by: ["classGrade", "gender"],
        where: { status: "ACTIVE" },
        _count: { _all: true },
      }),
    ]);

    return NextResponse.json({
      teachers,
      assignments,
      studentCounts,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to load public school data" },
      { status: 500 }
    );
  }
}
