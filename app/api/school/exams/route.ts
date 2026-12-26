import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { calculateSubjectGradeAndGpa } from "@/lib/gradingUtils";
import { sendBulkSms } from "@/lib/smsService";
import { CAPTCHA_COOKIE_NAME, verifyCaptchaToken } from "@/lib/captchaToken";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const isPublic = searchParams.get("public") === "1";

    if (isPublic) {
      const captchaInput = searchParams.get("captcha");
      const captchaToken = req.cookies.get(CAPTCHA_COOKIE_NAME)?.value;
      if (!verifyCaptchaToken(captchaToken, captchaInput)) {
        const badRes = NextResponse.json(
          { error: "ছবিতে দেখানো ৪ ডিজিটের নিরাপত্তা কোডটি সঠিক নয় বা মেয়াদ শেষ হয়েছে!" },
          { status: 400 }
        );
        badRes.cookies.delete(CAPTCHA_COOKIE_NAME);
        return badRes;
      }

      const studentCode = searchParams.get("studentId")?.trim();
      const classGrade = searchParams.get("classGrade");
      const roll = searchParams.get("roll");

      const student = await prisma.schoolStudent.findFirst({
        where: studentCode
          ? { studentId: studentCode }
          : { classGrade: Number(classGrade), rollNumber: Number(roll) },
      });

      if (!student) {
        const notFoundRes = NextResponse.json({ error: "শিক্ষার্থী পাওয়া যায়নি" }, { status: 404 });
        notFoundRes.cookies.delete(CAPTCHA_COOKIE_NAME);
        return notFoundRes;
      }

      const exams = await prisma.schoolExam.findMany({
        where: { classGrade: student.classGrade, isPublished: true },
        include: {
          marks: { where: { studentId: student.id } },
        },
        orderBy: { createdAt: "desc" },
      });

      const okRes = NextResponse.json({ student, exams });
      okRes.cookies.delete(CAPTCHA_COOKIE_NAME);
      return okRes;
    }

    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const exams = await prisma.schoolExam.findMany({
      include: {
        subjects: true,
        marks: { include: { student: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ exams });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch exams" },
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

    // 1. Auto-generate Seat Plan
    if (action === "generate_seat_plan") {
      const { examId, roomPrefix = "Room", seatsPerRoom = 30 } = body;
      const exam = await prisma.schoolExam.findUnique({ where: { id: examId } });
      if (!exam) return NextResponse.json({ error: "Exam not found" }, { status: 404 });

      const students = await prisma.schoolStudent.findMany({
        where: { classGrade: exam.classGrade, status: "ACTIVE" },
        orderBy: { rollNumber: "asc" },
      });

      const seatPlan: any[] = [];
      for (let i = 0; i < students.length; i += Number(seatsPerRoom)) {
        const chunk = students.slice(i, i + Number(seatsPerRoom));
        const roomNo = `${roomPrefix}-${101 + seatPlan.length}`;
        seatPlan.push({
          room: roomNo,
          capacity: Number(seatsPerRoom),
          count: chunk.length,
          startRoll: chunk[0]?.rollNumber,
          endRoll: chunk[chunk.length - 1]?.rollNumber,
          rolls: chunk.map((s) => `${s.rollNumber} (${s.name})`),
        });
      }

      const updated = await prisma.schoolExam.update({
        where: { id: examId },
        data: { seatPlan },
      });
      return NextResponse.json({ exam: updated, seatPlan });
    }

    // 2. Save MCQ + Written Marks
    if (action === "save_marks") {
      const { examId, subjectName, fullMarks = 100, passMarks = 33, entries } = body;
      if (!examId || !subjectName || !Array.isArray(entries)) {
        return NextResponse.json({ error: "Invalid marks payload" }, { status: 400 });
      }

      let saved = 0;
      for (const item of entries) {
        const mcq = Number(item.mcqMarks || 0);
        const written = Number(item.writtenMarks || 0);
        const practical = Number(item.practicalMarks || 0);
        const total = mcq + written + practical;
        const passed = !item.isAbsent && total >= Number(passMarks);
        const calc = passed
          ? calculateSubjectGradeAndGpa(total, Number(fullMarks))
          : { grade: "F", gpa: 0.0 };

        await prisma.schoolExamMark.upsert({
          where: {
            examId_studentId_subjectName: {
              examId,
              studentId: item.studentId,
              subjectName,
            },
          },
          update: {
            mcqMarks: mcq,
            writtenMarks: written,
            practicalMarks: practical,
            totalObtained: total,
            fullMarks: Number(fullMarks),
            passMarks: Number(passMarks),
            grade: calc.grade,
            gpa: calc.gpa,
            isAbsent: Boolean(item.isAbsent),
            enteredBy: auth.admin.name,
          },
          create: {
            examId,
            studentId: item.studentId,
            subjectName,
            mcqMarks: mcq,
            writtenMarks: written,
            practicalMarks: practical,
            totalObtained: total,
            fullMarks: Number(fullMarks),
            passMarks: Number(passMarks),
            grade: calc.grade,
            gpa: calc.gpa,
            isAbsent: Boolean(item.isAbsent),
            enteredBy: auth.admin.name,
          },
        });
        saved++;
      }

      return NextResponse.json({ success: true, saved });
    }

    // 3. Publish Exam & Send Result SMS
    if (action === "publish_and_sms") {
      const { examId, sendSms } = body;
      const exam = await prisma.schoolExam.update({
        where: { id: examId },
        data: { isPublished: true },
        include: { marks: { include: { student: true } } },
      });

      let smsCount = 0;
      if (sendSms) {
        const byStudent = new Map<string, { student: any; total: number; full: number; failed: boolean }>();
        for (const m of exam.marks) {
          const cur = byStudent.get(m.studentId) || {
            student: m.student,
            total: 0,
            full: 0,
            failed: false,
          };
          cur.total += m.totalObtained;
          cur.full += m.fullMarks;
          if (m.grade === "F") cur.failed = true;
          byStudent.set(m.studentId, cur);
        }

        for (const entry of Array.from(byStudent.values())) {
          if (!entry.student?.guardianPhone) continue;
          const msg = `${exam.title}-এর ফলাফল প্রকাশিত! ${entry.student.name} (রোল ${entry.student.rollNumber}) মোট নম্বর: ${entry.total}/${entry.full} (${entry.failed ? "অকৃতকার্য" : "উত্তীর্ণ"})।`;
          try {
            await sendBulkSms({
              numbers: entry.student.guardianPhone,
              message: msg,
              type: "result",
            });
            smsCount++;
          } catch (e) {
            console.error("Result SMS error:", e);
          }
        }
      }

      return NextResponse.json({ success: true, exam, smsCount });
    }

    // 4. Create new SchoolExam + Subjects
    const { title, academicYear, examType, classGrade, section, startDate, endDate, subjects, routine } =
      body;
    if (!title || !classGrade) {
      return NextResponse.json(
        { error: "পরীক্ষার নাম ও শ্রেণি আবশ্যক" },
        { status: 400 }
      );
    }

    const created = await prisma.schoolExam.create({
      data: {
        title: String(title).trim(),
        academicYear: String(academicYear || new Date().getFullYear()),
        examType: examType || "HALF_YEARLY",
        classGrade: Number(classGrade),
        section: section || "ALL",
        startDate: startDate || null,
        endDate: endDate || null,
        routine: routine || null,
        subjects: {
          create: Array.isArray(subjects)
            ? subjects.map((s: any) => ({
                subjectName: s.subjectName,
                fullMarks: Number(s.fullMarks || 100),
                passMarks: Number(s.passMarks || 33),
                mcqFullMarks: Number(s.mcqFullMarks || 30),
                writtenFullMarks: Number(s.writtenFullMarks || 70),
              }))
            : [],
        },
      },
      include: { subjects: true },
    });

    return NextResponse.json({ exam: created }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to process exam request" },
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
    await prisma.schoolExam.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to delete exam" },
      { status: 500 }
    );
  }
}
