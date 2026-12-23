import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { LeaveStatus, Role } from "@prisma/client";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") || new Date().toISOString().split("T")[0];
    const month = searchParams.get("month") || new Date().toISOString().slice(0, 7);

    const [teachers, attendances, leaves, salaries, assignments] = await Promise.all([
      prisma.schoolTeacher.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.teacherAttendance.findMany({ where: { date }, include: { teacher: true } }),
      prisma.teacherLeave.findMany({
        include: { teacher: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.teacherSalary.findMany({
        where: { month },
        include: { teacher: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.teacherAssignment.findMany({
        include: { teacher: true },
        orderBy: [{ classGrade: "asc" }, { dayOfWeek: "asc" }],
      }),
    ]);

    return NextResponse.json({
      teachers,
      attendances,
      leaves,
      salaries,
      assignments,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch teacher data" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { action } = body;

    if (action === "attendance") {
      const { teacherId, date, status, checkIn, checkOut, remarks } = body;
      const record = await prisma.teacherAttendance.upsert({
        where: { teacherId_date: { teacherId, date } },
        update: { status, checkIn, checkOut, remarks },
        create: { teacherId, date, status, checkIn, checkOut, remarks },
      });
      return NextResponse.json({ attendance: record });
    }

    if (action === "leave") {
      const { teacherId, leaveType, startDate, endDate, reason } = body;
      const leave = await prisma.teacherLeave.create({
        data: { teacherId, leaveType, startDate, endDate, reason },
      });
      return NextResponse.json({ leave }, { status: 201 });
    }

    if (action === "assign") {
      const { teacherId, classGrade, section, subject, dayOfWeek, startTime, endTime, roomNo } =
        body;
      const assignment = await prisma.teacherAssignment.create({
        data: {
          teacherId,
          classGrade: Number(classGrade),
          section: section || "A",
          subject,
          dayOfWeek,
          startTime,
          endTime,
          roomNo,
        },
      });
      return NextResponse.json({ assignment }, { status: 201 });
    }

    if (action === "salary") {
      const { teacherId, month, basicSalary, allowance, deduction, status, paymentMethod } = body;
      const netSalary =
        Number(basicSalary || 0) + Number(allowance || 0) - Number(deduction || 0);
      const payslipNo = `PSL-${month.replace("-", "")}-${Math.floor(100 + Math.random() * 900)}`;
      const salary = await prisma.teacherSalary.upsert({
        where: { teacherId_month: { teacherId, month } },
        update: {
          basicSalary: Number(basicSalary),
          allowance: Number(allowance || 0),
          deduction: Number(deduction || 0),
          netSalary,
          status: status || "PAID",
          paidDate: status === "PAID" ? new Date().toISOString().split("T")[0] : null,
          paymentMethod: paymentMethod || "BANK",
        },
        create: {
          teacherId,
          month,
          basicSalary: Number(basicSalary),
          allowance: Number(allowance || 0),
          deduction: Number(deduction || 0),
          netSalary,
          status: status || "PAID",
          paidDate: status === "PAID" ? new Date().toISOString().split("T")[0] : null,
          paymentMethod: paymentMethod || "BANK",
          payslipNo,
        },
      });
      return NextResponse.json({ salary });
    }

    // Register new Teacher (+ optionally create TEACHER portal login account)
    const yr = new Date().getFullYear();
    const teacherId = body.teacherId?.trim() || `TCH-${yr}-${Math.floor(100 + Math.random() * 900)}`;
    const cleanEmail = body.email ? String(body.email).trim().toLowerCase() : null;
    const rawPassword = body.password ? String(body.password).trim() : "";

    let createdUserId: string | null = null;
    if (rawPassword.length >= 6) {
      const loginEmail = cleanEmail || `${teacherId.toLowerCase()}@teacher.ncasn.com`;
      const existingUser = await prisma.user.findUnique({ where: { email: loginEmail } });
      if (existingUser) {
        return NextResponse.json(
          { error: "এই ইমেইল দিয়ে ইতোমধ্যে একটি ইউজার অ্যাকাউন্ট রয়েছে।" },
          { status: 400 }
        );
      }
      const hashedPassword = await bcrypt.hash(rawPassword, 10);
      const user = await prisma.user.create({
        data: {
          name: String(body.name).trim(),
          email: loginEmail,
          password: hashedPassword,
          phone: String(body.phone).trim(),
          role: Role.TEACHER,
        },
      });
      createdUserId = user.id;
    }

    const teacher = await prisma.schoolTeacher.create({
      data: {
        teacherId,
        userId: createdUserId,
        name: String(body.name).trim(),
        nameBn: body.nameBn || null,
        designation: body.designation || "Assistant Teacher",
        department: body.department || null,
        qualification: body.qualification || null,
        phone: String(body.phone).trim(),
        email: cleanEmail,
        nid: body.nid || null,
        joiningDate: body.joiningDate || new Date().toISOString().split("T")[0],
        basicSalary: Number(body.basicSalary || 0),
        subjects: Array.isArray(body.subjects) ? body.subjects : [],
        assignedClasses: Array.isArray(body.assignedClasses) ? body.assignedClasses : [],
      },
    });
    return NextResponse.json({ teacher, hasLoginAccount: Boolean(createdUserId) }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to process teacher request" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    if (body.action === "review_leave") {
      const leave = await prisma.teacherLeave.update({
        where: { id: body.id },
        data: {
          status: body.status as LeaveStatus,
          reviewedBy: auth.admin.name,
          reviewNote: body.reviewNote || null,
        },
      });
      return NextResponse.json({ leave });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to update" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type") || "teacher";
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    if (type === "assignment") {
      await prisma.teacherAssignment.delete({ where: { id } });
    } else {
      await prisma.schoolTeacher.delete({ where: { id } });
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to delete" },
      { status: 500 }
    );
  }
}
