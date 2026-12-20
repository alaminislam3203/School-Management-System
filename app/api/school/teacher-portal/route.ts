import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function findTeacherFromSession(session: any) {
  const userId = session?.user?.id;
  const email = session?.user?.email;
  const phone = session?.user?.phone;

  return await prisma.schoolTeacher.findFirst({
    where: {
      OR: [
        ...(userId ? [{ userId }] : []),
        ...(email ? [{ email }] : []),
        ...(phone ? [{ phone }] : []),
      ],
    },
    include: {
      attendances: { orderBy: { date: "desc" }, take: 30 },
      leaves: { orderBy: { createdAt: "desc" } },
      salaries: { orderBy: { month: "desc" } },
      assignments: { orderBy: [{ classGrade: "asc" }, { dayOfWeek: "asc" }] },
    },
  });
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const teacher = await findTeacherFromSession(session);
    return NextResponse.json({ teacher });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch teacher portal" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const teacher = await findTeacherFromSession(session);
    if (!teacher) {
      return NextResponse.json(
        { error: "আপনার অ্যাকাউন্টের সাথে কোনো শিক্ষক প্রোফাইল যুক্ত নেই।" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const leave = await prisma.teacherLeave.create({
      data: {
        teacherId: teacher.id,
        leaveType: body.leaveType || "CASUAL",
        startDate: body.startDate,
        endDate: body.endDate,
        reason: String(body.reason || "").trim(),
      },
    });
    return NextResponse.json({ leave }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to submit leave" },
      { status: 500 }
    );
  }
}
