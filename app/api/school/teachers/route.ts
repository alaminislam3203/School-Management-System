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

    if (action === "seed_subject_teachers") {
      const subjectFaculty = [
        {
          teacherId: "NCA-TCH-01",
          name: "Farjana Yasmin (Madam)",
          nameBn: "মোছাঃ ফারজানা ইয়াসমিন (ম্যাডাম)",
          designation: "Senior Teacher (Bangla)",
          department: "বাংলা বিভাগ",
          qualification: "M.A in Bangla",
          phone: "01712000201",
          email: "farjana.bangla@ncasn.com",
          basicSalary: 22000,
          subjects: ["বাংলা", "আমার বাংলা বই", "বাংলা ১ম পত্র", "বাংলা ২য় পত্র"],
          assignedClasses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        },
        {
          teacherId: "NCA-TCH-02",
          name: "Md. Tanvir Ahmed (Sir)",
          nameBn: "মোঃ তানভীর আহমেদ (স্যার)",
          designation: "Senior Teacher (English)",
          department: "ইংরেজি বিভাগ",
          qualification: "M.A in English",
          phone: "01712000202",
          email: "tanvir.english@ncasn.com",
          basicSalary: 23000,
          subjects: ["English", "English for Today", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র"],
          assignedClasses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        },
        {
          teacherId: "NCA-TCH-03",
          name: "Md. Rashedul Islam (Sir)",
          nameBn: "মোঃ রাশেদুল ইসলাম (স্যার)",
          designation: "Senior Teacher (Mathematics)",
          department: "গণিত বিভাগ",
          qualification: "M.Sc in Mathematics",
          phone: "01712000203",
          email: "rashedul.math@ncasn.com",
          basicSalary: 25000,
          subjects: ["গণিত", "প্রাথমিক গণিত", "সাধারণ গণিত", "উচ্চতর গণিত"],
          assignedClasses: [3, 4, 5, 6, 7, 8, 9, 10],
        },
        {
          teacherId: "NCA-TCH-04",
          name: "Md. Mehedi Hasan (Sir)",
          nameBn: "মোঃ মেহেদী হাসান (স্যার)",
          designation: "Assistant Teacher (Physics & Science)",
          department: "বিজ্ঞান বিভাগ",
          qualification: "B.Sc (Hons) in Physics",
          phone: "01712000204",
          email: "mehedi.physics@ncasn.com",
          basicSalary: 20000,
          subjects: ["প্রাথমিক বিজ্ঞান", "বিজ্ঞান", "পদার্থবিজ্ঞান"],
          assignedClasses: [4, 5, 6, 7, 8, 9, 10],
        },
        {
          teacherId: "NCA-TCH-05",
          name: "Nusrat Jahan (Madam)",
          nameBn: "নুসরাত জাহান (ম্যাডাম)",
          designation: "Assistant Teacher (Chemistry & Biology)",
          department: "বিজ্ঞান বিভাগ",
          qualification: "M.Sc in Chemistry",
          phone: "01712000205",
          email: "nusrat.science@ncasn.com",
          basicSalary: 20000,
          subjects: ["রসায়ন", "জীববিজ্ঞান", "বিজ্ঞান"],
          assignedClasses: [6, 7, 8, 9, 10],
        },
        {
          teacherId: "NCA-TCH-06",
          name: "Md. Shakil Ahmed (Sir)",
          nameBn: "মোঃ শাকিল আহমেদ (স্যার)",
          designation: "Assistant Teacher (ICT)",
          department: "আইসিটি বিভাগ",
          qualification: "B.Sc in CSE",
          phone: "01712000206",
          email: "shakil.ict@ncasn.com",
          basicSalary: 19000,
          subjects: ["তথ্য ও যোগাযোগ প্রযুক্তি (ICT)", "ICT"],
          assignedClasses: [6, 7, 8, 9, 10],
        },
        {
          teacherId: "NCA-TCH-07",
          name: "Tasnim Akter (Madam)",
          nameBn: "তাসনিম আক্তার (ম্যাডাম)",
          designation: "Assistant Teacher (BGS & Humanities)",
          department: "মানবিক বিভাগ",
          qualification: "M.S.S in Political Science",
          phone: "01712000207",
          email: "tasnim.bgs@ncasn.com",
          basicSalary: 18500,
          subjects: ["বাংলাদেশ ও বিশ্বপরিচয়", "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা", "পৌরনীতি"],
          assignedClasses: [3, 4, 5, 6, 7, 8, 9, 10],
        },
        {
          teacherId: "NCA-TCH-08",
          name: "Maulana Md. Abdul Karim (Sir)",
          nameBn: "মাওলানা মোঃ আব্দুল করিম (স্যার)",
          designation: "Religious Teacher",
          department: "ধর্ম ও নৈতিক শিক্ষা",
          qualification: "Kamil (M.A)",
          phone: "01712000208",
          email: "karim.islam@ncasn.com",
          basicSalary: 18000,
          subjects: ["ইসলাম ও নৈতিক শিক্ষা"],
          assignedClasses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        },
        {
          teacherId: "NCA-TCH-09",
          name: "Sadia Sultana (Madam)",
          nameBn: "সাদিয়া সুলতানা (ম্যাডাম)",
          designation: "Pre-Primary & Drawing Teacher",
          department: "প্রি-প্রাইমারি শাখা (প্লে-কেজি)",
          qualification: "B.A (Hons), Child Education",
          phone: "01712000209",
          email: "sadia.preprimary@ncasn.com",
          basicSalary: 17000,
          subjects: ["আমার বাংলা বর্ণমালা ও ছড়া", "English Alphabet, Words & Rhymes", "প্রাথমিক সংখ্যা ও গণনা", "সাধারণ জ্ঞান ও ছবি আঁকা"],
          assignedClasses: [-2, -1, 0, 1, 2],
        },
      ];

      let count = 0;
      for (const f of subjectFaculty) {
        await prisma.schoolTeacher.upsert({
          where: { teacherId: f.teacherId },
          update: {
            name: f.name,
            nameBn: f.nameBn,
            designation: f.designation,
            department: f.department,
            qualification: f.qualification,
            phone: f.phone,
            email: f.email,
            basicSalary: f.basicSalary,
            subjects: f.subjects,
            assignedClasses: f.assignedClasses,
            isActive: true,
          },
          create: {
            ...f,
            joiningDate: new Date().toISOString().split("T")[0],
            isActive: true,
          },
        });
        count++;
      }
      return NextResponse.json({ success: true, count }, { status: 201 });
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
