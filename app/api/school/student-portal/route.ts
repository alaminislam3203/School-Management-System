import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const email = session.user.email || "";

    let student = await prisma.schoolStudent.findFirst({
      where: userId ? { userId } : undefined,
      include: {
        feeInvoices: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!student && email.includes("@student.ncasn.com")) {
      const stuCode = email.split("@")[0].toUpperCase();
      student = await prisma.schoolStudent.findUnique({
        where: { studentId: stuCode },
        include: { feeInvoices: { orderBy: { createdAt: "desc" } } },
      });
    }

    if (!student) {
      return NextResponse.json({ student: null, exams: [] });
    }

    const exams = await prisma.schoolExam.findMany({
      where: { classGrade: student.classGrade },
      include: {
        marks: { where: { studentId: student.id } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ student, exams });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to load student portal data" },
      { status: 500 }
    );
  }
}
