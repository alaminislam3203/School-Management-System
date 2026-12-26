import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { Prisma, StudentStatus } from "@prisma/client";

function generateStudentId(year: string) {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `STU-${year}-${rand}`;
}

async function seedDemoStudents(): Promise<number> {
  const yr = String(new Date().getFullYear());
  const demoRows = [
    { studentId: "NCA-PLAY-01", classGrade: -2, rollNumber: 1, name: "Arafat Rahman", nameBn: "আরাফাত রহমান", gender: "Male", bloodGroup: "O+", fatherName: "Md. Tariqul Islam", motherName: "Fatema Begum", guardianPhone: "01711000101", address: "Anandababur Pool, Nilphamari", dateOfBirth: "12/03/2021" },
    { studentId: "NCA-NUR-01", classGrade: -1, rollNumber: 1, name: "Tasnim Tabassum", nameBn: "তাসনিম তাবাসসুম", gender: "Female", bloodGroup: "A+", fatherName: "Md. Kamrul Hasan", motherName: "Salma Akter", guardianPhone: "01711000102", address: "Markaz Masjidpara, Nilphamari", dateOfBirth: "05/07/2020" },
    { studentId: "NCA-KG-01", classGrade: 0, rollNumber: 1, name: "Zayan Mahmud", nameBn: "জায়ান মাহমুদ", gender: "Male", bloodGroup: "B+", fatherName: "Md. Sohel Rana", motherName: "Nasrin Sultana", guardianPhone: "01711000103", address: "College Para, Nilphamari", dateOfBirth: "19/01/2019" },
    { studentId: "NCA-C1-01", classGrade: 1, rollNumber: 1, name: "Nusrat Jahan", nameBn: "নুসরাত জাহান", gender: "Female", bloodGroup: "AB+", fatherName: "Md. Abdul Karim", motherName: "Rasheda Begum", guardianPhone: "01711000104", address: "Shahirpara, Nilphamari", dateOfBirth: "14/05/2018" },
    { studentId: "NCA-C2-01", classGrade: 2, rollNumber: 1, name: "Samiul Islam", nameBn: "সামিউল ইসলাম", gender: "Male", bloodGroup: "O+", fatherName: "Md. Rafiqul Islam", motherName: "Monira Khatun", guardianPhone: "01711000105", address: "Kachari Bazar, Nilphamari", dateOfBirth: "22/08/2017" },
    { studentId: "NCA-C3-01", classGrade: 3, rollNumber: 1, name: "Meheruba Akter", nameBn: "মেহেরুবা আক্তার", gender: "Female", bloodGroup: "A+", fatherName: "Md. Mizanur Rahman", motherName: "Shahnaz Parvin", guardianPhone: "01711000106", address: "Babu Para, Nilphamari", dateOfBirth: "10/11/2016" },
    { studentId: "NCA-C4-01", classGrade: 4, rollNumber: 1, name: "Tanvir Ahmed", nameBn: "তানভীর আহমেদ", gender: "Male", bloodGroup: "B+", fatherName: "Md. Jahangir Alam", motherName: "Rokeya Begum", guardianPhone: "01711000107", address: "Ukilpara, Nilphamari", dateOfBirth: "03/02/2015" },
    { studentId: "NCA-C5-01", classGrade: 5, rollNumber: 1, name: "Anika Tabassum", nameBn: "আনিকা তাবাসসুম", gender: "Female", bloodGroup: "O-", fatherName: "Md. Sakib Ahmed", motherName: "Kamrun Nahar", guardianPhone: "01711000108", address: "Anandababur Pool, Nilphamari", dateOfBirth: "24/12/2014" },
    { studentId: "NCA-C6-01", classGrade: 6, rollNumber: 1, name: "Jannatul Ferdous", nameBn: "জান্নাতুল ফেরদৌস", gender: "Female", bloodGroup: "A+", fatherName: "Md. Tofazzal Hossain", motherName: "Kamrun Nahar", guardianPhone: "01711000109", address: "Markaz Masjidpara, Nilphamari", dateOfBirth: "15/06/2013" },
    { studentId: "NCA-C7-01", classGrade: 7, rollNumber: 1, name: "Rakibul Hasan", nameBn: "রাকিবুল হাসান", gender: "Male", bloodGroup: "O+", fatherName: "Md. Shafiqul Islam", motherName: "Hasina Begum", guardianPhone: "01711000110", address: "Chowrangi More, Nilphamari", dateOfBirth: "09/09/2012" },
    { studentId: "NCA-C8-01", classGrade: 8, rollNumber: 1, name: "Sadia Sultana", nameBn: "সাদিয়া সুলতানা", gender: "Female", bloodGroup: "B+", fatherName: "Md. Nazmul Huda", motherName: "Farhana Yasmin", guardianPhone: "01711000111", address: "Station Road, Nilphamari", dateOfBirth: "18/04/2011" },
    { studentId: "NCA-C9-01", classGrade: 9, rollNumber: 1, name: "Mahmudul Karim", nameBn: "মাহমুদুল করিম", gender: "Male", bloodGroup: "AB+", group: "Science", fatherName: "Md. Rezaul Karim", motherName: "Sultana Razia", guardianPhone: "01711000112", address: "Police Line, Nilphamari", dateOfBirth: "27/10/2010" },
    { studentId: "NCA-C10-01", classGrade: 10, rollNumber: 1, name: "Farjana Akter", nameBn: "ফারজানা আক্তার", gender: "Female", bloodGroup: "A+", group: "Science", fatherName: "Md. Anwar Hossain", motherName: "Sabina Yasmin", guardianPhone: "01711000113", address: "Hospital Road, Nilphamari", dateOfBirth: "11/01/2009" },
  ];

  let count = 0;
  for (const r of demoRows) {
    await prisma.schoolStudent.upsert({
      where: { studentId: r.studentId },
      update: {
        academicYear: yr,
        classGrade: r.classGrade,
        rollNumber: r.rollNumber,
        name: r.name,
        nameBn: r.nameBn,
        bloodGroup: r.bloodGroup,
        fatherName: r.fatherName,
        motherName: r.motherName,
        guardianName: r.fatherName,
        guardianPhone: r.guardianPhone,
        address: r.address,
        dateOfBirth: r.dateOfBirth,
        group: (r as any).group || "General",
        status: "ACTIVE",
      },
      create: {
        studentId: r.studentId,
        academicYear: yr,
        classGrade: r.classGrade,
        section: "A",
        shift: "Morning",
        group: (r as any).group || "General",
        rollNumber: r.rollNumber,
        name: r.name,
        nameBn: r.nameBn,
        gender: r.gender,
        bloodGroup: r.bloodGroup,
        religion: "ইসলাম",
        fatherName: r.fatherName,
        motherName: r.motherName,
        guardianName: r.fatherName,
        guardianPhone: r.guardianPhone,
        address: r.address,
        dateOfBirth: r.dateOfBirth,
        status: "ACTIVE",
      },
    });
    count++;
  }
  return count;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const existingCount = await prisma.schoolStudent.count();
    if (existingCount === 0) {
      await seedDemoStudents();
    }

    const { searchParams } = new URL(req.url);
    const academicYear = searchParams.get("academicYear");
    const classGrade = searchParams.get("classGrade");
    const section = searchParams.get("section");
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const where: Prisma.SchoolStudentWhereInput = {};
    if (academicYear && academicYear !== "ALL") where.academicYear = academicYear;
    if (classGrade && classGrade !== "ALL") where.classGrade = Number(classGrade);
    if (section && section !== "ALL") where.section = section;
    if (status && status !== "ALL") where.status = status as StudentStatus;
    if (q) {
      where.OR = [
        { studentId: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
        { guardianPhone: { contains: q, mode: "insensitive" } },
      ];
    }

    const students = await prisma.schoolStudent.findMany({
      where,
      orderBy: [{ classGrade: "asc" }, { rollNumber: "asc" }],
    });

    return NextResponse.json({ students });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch students" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();

    // Bulk CSV/Excel Import
    if (body.action === "bulk_import" && Array.isArray(body.rows)) {
      let imported = 0;
      for (const row of body.rows) {
        if (!row.name || !row.classGrade || !row.guardianPhone) continue;
        const yr = String(row.academicYear || new Date().getFullYear());
        await prisma.schoolStudent.create({
          data: {
            studentId: row.studentId || generateStudentId(yr),
            academicYear: yr,
            classGrade: Number(row.classGrade),
            section: String(row.section || "A"),
            shift: String(row.shift || "Morning"),
            group: String(row.group || "General"),
            rollNumber: Number(row.rollNumber || 1),
            name: String(row.name).trim(),
            nameBn: row.nameBn || null,
            gender: row.gender || "Male",
            fatherName: row.fatherName || null,
            motherName: row.motherName || null,
            guardianName: row.guardianName || row.fatherName || null,
            guardianPhone: String(row.guardianPhone).trim(),
            address: row.address || null,
          },
        });
        imported++;
      }
      return NextResponse.json({ success: true, imported }, { status: 201 });
    }

    // 1-Click Seed Demo Students (Play to Class 10)
    if (body.action === "seed_demo") {
      const count = await seedDemoStudents();
      return NextResponse.json({ success: true, count }, { status: 201 });
    }

    const yr = String(body.academicYear || new Date().getFullYear());
    const studentId = body.studentId?.trim() || generateStudentId(yr);

    const created = await prisma.schoolStudent.create({
      data: {
        studentId,
        academicYear: yr,
        classGrade: Number(body.classGrade),
        section: body.section || "A",
        shift: body.shift || "Morning",
        group: body.group || "General",
        rollNumber: Number(body.rollNumber || 1),
        name: String(body.name).trim(),
        nameBn: body.nameBn || null,
        photoUrl: body.photoUrl || null,
        gender: body.gender || "Male",
        dateOfBirth: body.dateOfBirth || null,
        bloodGroup: body.bloodGroup || null,
        religion: body.religion || null,
        fatherName: body.fatherName || null,
        motherName: body.motherName || null,
        guardianName: body.guardianName || null,
        guardianPhone: String(body.guardianPhone).trim(),
        guardianEmail: body.guardianEmail || null,
        guardianNid: body.guardianNid || null,
        address: body.address || null,
        documents: body.documents || null,
        scholarship: Number(body.scholarship || 0),
      },
    });

    return NextResponse.json({ student: created }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to register student" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();

    // Student Promotion
    if (body.action === "promote") {
      const { studentIds, targetClass, targetAcademicYear, targetSection } = body;
      if (!Array.isArray(studentIds) || studentIds.length === 0) {
        return NextResponse.json({ error: "শিক্ষার্থী নির্বাচন করুন" }, { status: 400 });
      }
      const updated = await prisma.schoolStudent.updateMany({
        where: { id: { in: studentIds } },
        data: {
          classGrade: Number(targetClass),
          academicYear: String(targetAcademicYear),
          ...(targetSection ? { section: String(targetSection) } : {}),
        },
      });
      return NextResponse.json({ success: true, count: updated.count });
    }

    const { id, ...rest } = body;
    if (!id) {
      return NextResponse.json({ error: "Student ID required" }, { status: 400 });
    }

    const data: Prisma.SchoolStudentUpdateInput = {};
    if (rest.name !== undefined) data.name = rest.name;
    if (rest.nameBn !== undefined) data.nameBn = rest.nameBn;
    if (rest.classGrade !== undefined) data.classGrade = Number(rest.classGrade);
    if (rest.section !== undefined) data.section = rest.section;
    if (rest.shift !== undefined) data.shift = rest.shift;
    if (rest.group !== undefined) data.group = rest.group;
    if (rest.rollNumber !== undefined) data.rollNumber = Number(rest.rollNumber);
    if (rest.academicYear !== undefined) data.academicYear = rest.academicYear;
    if (rest.photoUrl !== undefined) data.photoUrl = rest.photoUrl;
    if (rest.bloodGroup !== undefined) data.bloodGroup = rest.bloodGroup;
    if (rest.fatherName !== undefined) data.fatherName = rest.fatherName;
    if (rest.motherName !== undefined) data.motherName = rest.motherName;
    if (rest.guardianName !== undefined) data.guardianName = rest.guardianName;
    if (rest.guardianPhone !== undefined) data.guardianPhone = rest.guardianPhone;
    if (rest.address !== undefined) data.address = rest.address;
    if (rest.status !== undefined) data.status = rest.status as StudentStatus;
    if (rest.scholarship !== undefined) data.scholarship = Number(rest.scholarship);

    const updated = await prisma.schoolStudent.update({
      where: { id },
      data,
    });
    return NextResponse.json({ student: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to update student" },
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
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await prisma.schoolStudent.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to delete student" },
      { status: 500 }
    );
  }
}
