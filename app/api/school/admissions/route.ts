import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { sendBulkSms } from "@/lib/smsService";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";
import { AdmissionStatus, Prisma, Role } from "@prisma/client";

export interface AdmissionSettings {
  admitCardDownloadEnabled: boolean;
  admitCardReleaseDate: string;
  admissionFeeAmount: number;
}

const ADMISSION_SETTINGS_KEY = "admission_settings";
const DEFAULT_ADMISSION_SETTINGS: AdmissionSettings = {
  admitCardDownloadEnabled: false,
  admitCardReleaseDate: "",
  admissionFeeAmount: 500,
};

function generateCode(prefix: string) {
  const yr = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${yr}-${rand}`;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const applicationNo = searchParams.get("applicationNo")?.trim();
    const phone = searchParams.get("phone")?.trim();
    const publicMerit = searchParams.get("meritList") === "1";
    const settingsOnly = searchParams.get("settings") === "1";
    const settings = await getDbSetting<AdmissionSettings>(
      ADMISSION_SETTINGS_KEY,
      DEFAULT_ADMISSION_SETTINGS
    );

    if (settingsOnly) {
      return NextResponse.json({ settings });
    }

    // Public lookup by applicationNo or phone (for Admit Card, Receipt, Result)
    if (applicationNo || phone) {
      const where: Prisma.AdmissionApplicationWhereInput = {};
      if (applicationNo) where.applicationNo = applicationNo;
      if (phone) where.guardianPhone = phone;
      const apps = await prisma.admissionApplication.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 10,
      });
      return NextResponse.json({ applications: apps, settings });
    }

    // Public Merit List
    if (publicMerit) {
      const classFilter = searchParams.get("classGrade");
      const where: Prisma.AdmissionApplicationWhereInput = {
        admissionResult: { in: ["PASSED", "FAILED"] },
      };
      if (classFilter && classFilter !== "ALL") {
        where.applyingClass = Number(classFilter);
      }
      const list = await prisma.admissionApplication.findMany({
        where,
        select: {
          id: true,
          applicationNo: true,
          studentName: true,
          applyingClass: true,
          examRoll: true,
          obtainedMarks: true,
          totalMarks: true,
          meritPosition: true,
          admissionResult: true,
          status: true,
        },
        orderBy: [{ meritPosition: "asc" }, { obtainedMarks: "desc" }],
      });
      return NextResponse.json({ meritList: list });
    }

    // Admin full list
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const status = searchParams.get("status");
    const classGrade = searchParams.get("classGrade");
    const q = searchParams.get("q")?.trim();

    const where: Prisma.AdmissionApplicationWhereInput = {};
    if (status && status !== "ALL") {
      where.status = status as AdmissionStatus;
    }
    if (classGrade && classGrade !== "ALL") {
      where.applyingClass = Number(classGrade);
    }
    if (q) {
      where.OR = [
        { applicationNo: { contains: q, mode: "insensitive" } },
        { studentName: { contains: q, mode: "insensitive" } },
        { guardianPhone: { contains: q, mode: "insensitive" } },
      ];
    }

    const applications = await prisma.admissionApplication.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ applications, settings });
  } catch (error: any) {
    console.error("GET /api/school/admissions error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch admissions" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      academicYear,
      studentName,
      studentNameBn,
      gender,
      dateOfBirth,
      bloodGroup,
      religion,
      applyingClass,
      previousSchool,
      photoUrl,
      documentUrls,
      fatherName,
      motherName,
      guardianName,
      guardianPhone,
      guardianEmail,
      guardianNid,
      address,
      feeAmount,
      paymentMethod,
      trxId,
      extraDetails,
    } = body;

    if (!studentName || !applyingClass || !guardianName || !guardianPhone) {
      return NextResponse.json(
        { error: "শিক্ষার্থীর নাম, শ্রেণি, অভিভাবকের নাম ও মোবাইল নম্বর আবশ্যক।" },
        { status: 400 }
      );
    }

    const settings = await getDbSetting<AdmissionSettings>(
      ADMISSION_SETTINGS_KEY,
      DEFAULT_ADMISSION_SETTINGS
    );
    const applicationNo = generateCode("ADM");
    const examRoll = `${applyingClass}${Math.floor(1000 + Math.random() * 9000)}`;

    const created = await prisma.admissionApplication.create({
      data: {
        applicationNo,
        academicYear: String(academicYear || new Date().getFullYear()),
        studentName: String(studentName).trim(),
        studentNameBn: studentNameBn ? String(studentNameBn).trim() : null,
        gender: gender || "Male",
        dateOfBirth: dateOfBirth || null,
        bloodGroup: bloodGroup || null,
        religion: religion || null,
        applyingClass: Number(applyingClass),
        previousSchool: previousSchool || null,
        photoUrl: photoUrl || null,
        documentUrls: {
          ...(typeof documentUrls === "object" && documentUrls ? documentUrls : {}),
          ...(typeof extraDetails === "object" && extraDetails ? extraDetails : {}),
        },
        fatherName: fatherName || null,
        motherName: motherName || null,
        guardianName: String(guardianName).trim(),
        guardianPhone: String(guardianPhone).trim(),
        guardianEmail: guardianEmail || null,
        guardianNid: guardianNid || null,
        address: address || null,
        feeAmount: Number(feeAmount || settings.admissionFeeAmount || 500),
        feePaid: false,
        paymentMethod: null,
        trxId: null,
        receiptNo: null,
        examRoll,
      },
    });

    // Auto SMS Confirmation
    try {
      await sendBulkSms({
        numbers: created.guardianPhone,
        type: "custom",
        message: `ভর্তি আবেদন সফল! আবেদন নং: ${created.applicationNo}, শ্রেণি: ${created.applyingClass}, পরীক্ষার রোল: ${created.examRoll}। ধন্যবাদ।`,
      });
    } catch (smsErr) {
      console.error("Admission SMS error:", smsErr);
    }

    return NextResponse.json({ application: created }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/school/admissions error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to submit admission" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    // Public online fee payment submission by Application ID (awaits Admin approval)
    if (action === "submit_payment") {
      const { applicationNo, paymentMethod, trxId, senderPhone } = body;
      if (!applicationNo || !trxId) {
        return NextResponse.json(
          { error: "আবেদন নম্বর ও Transaction ID আবশ্যক।" },
          { status: 400 }
        );
      }
      const existing = await prisma.admissionApplication.findUnique({
        where: { applicationNo: String(applicationNo).trim() },
      });
      if (!existing) {
        return NextResponse.json(
          { error: "এই আবেদন নম্বরটি পাওয়া যায়নি।" },
          { status: 404 }
        );
      }
      if (existing.feePaid) {
        return NextResponse.json({ application: existing });
      }
      const prevDocs =
        existing.documentUrls && typeof existing.documentUrls === "object"
          ? (existing.documentUrls as Record<string, unknown>)
          : {};
      const updated = await prisma.admissionApplication.update({
        where: { id: existing.id },
        data: {
          feePaid: false,
          paymentMethod: paymentMethod || "BKASH",
          trxId: String(trxId).trim(),
          documentUrls: {
            ...prevDocs,
            ...(senderPhone ? { senderPhone: String(senderPhone).trim() } : {}),
            paymentSubmittedAt: new Date().toISOString(),
          },
        },
      });
      return NextResponse.json({ application: updated });
    }

    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    // Admin Admission Settings (Admit Card Download Permission & Release Date)
    if (action === "update_settings") {
      const current = await getDbSetting<AdmissionSettings>(
        ADMISSION_SETTINGS_KEY,
        DEFAULT_ADMISSION_SETTINGS
      );
      const nextSettings: AdmissionSettings = {
        admitCardDownloadEnabled:
          typeof body.admitCardDownloadEnabled === "boolean"
            ? body.admitCardDownloadEnabled
            : current.admitCardDownloadEnabled,
        admitCardReleaseDate:
          typeof body.admitCardReleaseDate === "string"
            ? body.admitCardReleaseDate
            : current.admitCardReleaseDate,
        admissionFeeAmount:
          body.admissionFeeAmount !== undefined
            ? Number(body.admissionFeeAmount) || 500
            : current.admissionFeeAmount,
      };
      await setDbSetting(ADMISSION_SETTINGS_KEY, nextSettings);
      return NextResponse.json({ success: true, settings: nextSettings });
    }

    // Bulk SMS to filtered applicants
    if (action === "bulk_sms") {
      const { phones, message } = body;
      if (!Array.isArray(phones) || phones.length === 0 || !message) {
        return NextResponse.json(
          { error: "প্রাপক নম্বর ও মেসেজ দিন।" },
          { status: 400 }
        );
      }
      const smsRes = await sendBulkSms({
        numbers: phones,
        message,
        type: "broadcast",
      });
      return NextResponse.json({ success: true, smsRes });
    }

    // Auto-calculate merit positions for a class
    if (action === "generate_merit") {
      const { applyingClass } = body;
      const apps = await prisma.admissionApplication.findMany({
        where: {
          applyingClass: Number(applyingClass),
          obtainedMarks: { not: null },
        },
        orderBy: { obtainedMarks: "desc" },
      });

      for (let i = 0; i < apps.length; i++) {
        const app = apps[i];
        const passMark = ((app.totalMarks || 100) * 40) / 100;
        const passed = (app.obtainedMarks || 0) >= passMark;
        await prisma.admissionApplication.update({
          where: { id: app.id },
          data: {
            meritPosition: passed ? i + 1 : null,
            admissionResult: passed ? "PASSED" : "FAILED",
          },
        });
      }
      return NextResponse.json({ success: true, count: apps.length });
    }

    const {
      id,
      status,
      feePaid,
      paymentMethod,
      trxId,
      examDate,
      examVenue,
      obtainedMarks,
      totalMarks,
      admissionResult,
      remarks,
      autoEnroll,
      sendSms,
    } = body;

    if (!id) {
      return NextResponse.json({ error: "Application ID required" }, { status: 400 });
    }

    const existing = await prisma.admissionApplication.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const updateData: Prisma.AdmissionApplicationUpdateInput = {};
    if (status) updateData.status = status as AdmissionStatus;
    if (typeof feePaid === "boolean") {
      updateData.feePaid = feePaid;
      if (feePaid && !existing.receiptNo) {
        updateData.receiptNo = generateCode("ARCP");
      }
    }
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;
    if (trxId !== undefined) updateData.trxId = trxId;
    if (examDate !== undefined) updateData.examDate = examDate;
    if (examVenue !== undefined) updateData.examVenue = examVenue;
    if (obtainedMarks !== undefined) {
      updateData.obtainedMarks = obtainedMarks === "" ? null : Number(obtainedMarks);
    }
    if (totalMarks !== undefined) updateData.totalMarks = Number(totalMarks);
    if (admissionResult !== undefined) updateData.admissionResult = admissionResult;
    if (remarks !== undefined) updateData.remarks = remarks;

    const updated = await prisma.admissionApplication.update({
      where: { id },
      data: updateData,
    });

    let enrolledStudent = null;
    let generatedPassword: string | null = null;
    if (autoEnroll && updated.status === "APPROVED") {
      const existingStudent = await prisma.schoolStudent.findFirst({
        where: {
          guardianPhone: updated.guardianPhone,
          name: updated.studentName,
          classGrade: updated.applyingClass,
        },
      });
      if (!existingStudent) {
        const count = await prisma.schoolStudent.count({
          where: { classGrade: updated.applyingClass, academicYear: updated.academicYear },
        });
        const newStudentId = generateCode("STU");
        const rollNo = count + 1;

        // Auto-create Student Portal User account (Option B)
        const plainPass = String(Math.floor(100000 + Math.random() * 900000));
        const hashedPassword = await bcrypt.hash(plainPass, 10);
        const candidateEmail = `${newStudentId.toLowerCase()}@student.ncasn.com`;
        let studentUserId: string | null = null;
        try {
          const createdUser = await prisma.user.create({
            data: {
              name: updated.studentName,
              email: candidateEmail,
              password: hashedPassword,
              phone: updated.guardianPhone,
              image: updated.photoUrl,
              role: Role.STUDENT,
              classGrade: updated.applyingClass,
              rollNumber: rollNo,
            },
          });
          studentUserId = createdUser.id;
          generatedPassword = plainPass;
        } catch (userErr) {
          console.error("Auto-create student user error:", userErr);
        }

        enrolledStudent = await prisma.schoolStudent.create({
          data: {
            studentId: newStudentId,
            userId: studentUserId,
            academicYear: updated.academicYear,
            classGrade: updated.applyingClass,
            section: "A",
            rollNumber: rollNo,
            name: updated.studentName,
            nameBn: updated.studentNameBn,
            photoUrl: updated.photoUrl,
            gender: updated.gender,
            dateOfBirth: updated.dateOfBirth,
            bloodGroup: updated.bloodGroup,
            religion: updated.religion,
            fatherName: updated.fatherName,
            motherName: updated.motherName,
            guardianName: updated.guardianName,
            guardianPhone: updated.guardianPhone,
            guardianEmail: updated.guardianEmail,
            guardianNid: updated.guardianNid,
            address: updated.address,
            documents: updated.documentUrls ?? undefined,
          },
        });
      }
    }

    if (sendSms && updated.guardianPhone) {
      try {
        let msg = `আবেদন নং ${updated.applicationNo} (${updated.studentName}) এর স্ট্যাটাস: ${updated.status}।`;
        if (enrolledStudent) {
          msg = generatedPassword
            ? `অভিনন্দন! ${updated.studentName} শ্রেণি ${enrolledStudent.classGrade}-এ ভর্তি অনুমোদিত। লগইন ID: ${enrolledStudent.studentId}, পাসওয়ার্ড: ${generatedPassword}, রোল: ${enrolledStudent.rollNumber}।`
            : `অভিনন্দন! ${updated.studentName} শ্রেণি ${enrolledStudent.classGrade}-এ ভর্তি অনুমোদিত হয়েছে। স্টুডেন্ট আইডি: ${enrolledStudent.studentId}, রোল: ${enrolledStudent.rollNumber}।`;
        }
        await sendBulkSms({
          numbers: updated.guardianPhone,
          message: msg,
          type: "custom",
        });
      } catch (e) {
        console.error("Admission update SMS error:", e);
      }
    }

    return NextResponse.json({ application: updated, enrolledStudent });
  } catch (error: any) {
    console.error("PATCH /api/school/admissions error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update admission" },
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
    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }
    await prisma.admissionApplication.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to delete application" },
      { status: 500 }
    );
  }
}
