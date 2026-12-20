import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { CertificateType } from "@prisma/client";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");
    const certificates = await prisma.studentCertificate.findMany({
      where: studentId ? { studentId } : undefined,
      include: { student: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ certificates });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch certificates" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { studentId, type, leavingReason, conduct, remarks, markTcIssued } = body;

    if (!studentId || !type) {
      return NextResponse.json(
        { error: "Student ID and certificate type required" },
        { status: 400 }
      );
    }

    const prefix = type === "TC" ? "TC" : "TST";
    const certificateNo = `${prefix}-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const cert = await prisma.studentCertificate.create({
      data: {
        certificateNo,
        type: type as CertificateType,
        studentId,
        issueDate: new Date().toISOString().split("T")[0],
        academicYear: String(new Date().getFullYear()),
        leavingReason: leavingReason || null,
        conduct: conduct || "Satisfactory",
        remarks: remarks || null,
        issuedBy: auth.admin.name,
      },
      include: { student: true },
    });

    if (type === "TC" && markTcIssued) {
      await prisma.schoolStudent.update({
        where: { id: studentId },
        data: { status: "TC_ISSUED" },
      });
    }

    return NextResponse.json({ certificate: cert }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to issue certificate" },
      { status: 500 }
    );
  }
}
