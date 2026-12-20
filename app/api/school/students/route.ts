import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { Prisma, StudentStatus } from "@prisma/client";

function generateStudentId(year: string) {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `STU-${year}-${rand}`;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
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
