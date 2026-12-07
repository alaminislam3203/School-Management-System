import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDbSetting } from "@/lib/dbSettings";
import { getTeacherInstitution } from "@/lib/teacherStorage";
import {
  listTeacherBatchStudents,
  addTeacherBatchStudent,
  deleteTeacherBatchStudent,
  listTeacherBatchFees,
  recordTeacherBatchFee,
  deleteTeacherBatchFee,
} from "@/lib/teacherFeeStore";

export const dynamic = "force-dynamic";

function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(req.url);
    const monthKey = (searchParams.get("monthKey") || getCurrentMonthKey()).trim();

    if (!session?.user?.id) {
      return NextResponse.json({
        success: true,
        students: [],
        payments: [],
        institution: null,
        requiresLogin: true,
      });
    }

    const teacherId = session.user.id;
    const [students, payments, institution] = await Promise.all([
      listTeacherBatchStudents(teacherId),
      listTeacherBatchFees(teacherId, monthKey),
      getTeacherInstitution(teacherId),
    ]);

    return NextResponse.json({
      success: true,
      monthKey,
      students,
      payments,
      institution,
    });
  } catch (err) {
    console.error("[/api/teacher/fees GET] error:", err);
    return NextResponse.json(
      { error: "ব্যাচ বেতন তথ্য লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "লগইন আবশ্যক" }, { status: 401 });
    }
    const role = String(session.user.role || "").toUpperCase();
    if (role !== "TEACHER" && role !== "ADMIN") {
      return NextResponse.json(
        { error: "শুধুমাত্র অনুমোদিত শিক্ষক ব্যবহার করতে পারবেন" },
        { status: 403 }
      );
    }

    const teacherId = session.user.id;
    const body = (await req.json()) as {
      action?: "add_student" | "import_students" | "collect_fee";
      name?: string;
      phone?: string;
      guardianPhone?: string;
      batchName?: string;
      className?: string;
      rollNumber?: string;
      monthlyFee?: number;
      studentId?: string;
      monthKey?: string;
      monthLabel?: string;
      amount?: number;
      method?: string;
      note?: string;
    };

    if (body.action === "add_student") {
      if (!body.name?.trim()) {
        return NextResponse.json(
          { error: "শিক্ষার্থীর নাম আবশ্যক" },
          { status: 400 }
        );
      }
      const created = await addTeacherBatchStudent({
        teacherId,
        name: body.name,
        phone: body.phone || "",
        guardianPhone: body.guardianPhone,
        batchName: body.batchName,
        className: body.className,
        rollNumber: body.rollNumber,
        monthlyFee: body.monthlyFee,
      });
      return NextResponse.json({ success: true, student: created });
    }

    if (body.action === "import_students") {
      const safe = teacherId.replace(/[^a-zA-Z0-9_-]/g, "");
      const existingPortalStudents = await getDbSetting<
        Array<{
          name: string;
          phone?: string;
          className?: string;
          rollNumber?: string;
          status?: string;
        }>
      >(`teacher_students_${safe}`, []);
      const approved = existingPortalStudents.filter(
        (s) => s.status === "APPROVED"
      );
      const currentList = await listTeacherBatchStudents(teacherId);
      const existingKeys = new Set(
        currentList.map(
          (s) => `${s.name.toLowerCase()}::${(s.phone || "").trim()}`
        )
      );

      let importedCount = 0;
      for (const stu of approved) {
        const key = `${stu.name.toLowerCase()}::${(stu.phone || "").trim()}`;
        if (existingKeys.has(key)) continue;
        await addTeacherBatchStudent({
          teacherId,
          name: stu.name,
          phone: stu.phone || "",
          batchName: stu.className ? `${stu.className} ব্যাচ` : "সাধারণ ব্যাচ",
          className: stu.className,
          rollNumber: stu.rollNumber,
          monthlyFee: Number(body.monthlyFee) || 1000,
        });
        existingKeys.add(key);
        importedCount++;
      }

      return NextResponse.json({
        success: true,
        importedCount,
        message:
          importedCount > 0
            ? `${importedCount} জন অনুমোদিত শিক্ষার্থী ব্যাচে যুক্ত হয়েছে!`
            : "নতুন ইমপোর্ট করার মতো কোনো শিক্ষার্থী নেই।",
      });
    }

    if (body.action === "collect_fee") {
      if (!body.studentId || !body.monthKey) {
        return NextResponse.json(
          { error: "শিক্ষার্থী এবং মাস নির্বাচন করুন" },
          { status: 400 }
        );
      }
      const payment = await recordTeacherBatchFee({
        teacherId,
        studentId: body.studentId,
        monthKey: body.monthKey,
        monthLabel: body.monthLabel || body.monthKey,
        amount: Number(body.amount) || 0,
        method: body.method || "CASH",
        note: body.note,
      });
      if (!payment) {
        return NextResponse.json(
          { error: "শিক্ষার্থী পাওয়া যায়নি" },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        message: `বেতন গ্রহণ ও রিসিট #${payment.receiptNo} তৈরি হয়েছে!`,
        payment,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("[/api/teacher/fees POST] error:", err);
    return NextResponse.json(
      { error: "কাজটি সম্পন্ন করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "লগইন আবশ্যক" }, { status: 401 });
    }
    const role = String(session.user.role || "").toUpperCase();
    if (role !== "TEACHER" && role !== "ADMIN") {
      return NextResponse.json({ error: "অননুমোদিত" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID আবশ্যক" }, { status: 400 });
    }

    if (type === "student") {
      await deleteTeacherBatchStudent(session.user.id, id);
    } else {
      await deleteTeacherBatchFee(session.user.id, id);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[/api/teacher/fees DELETE] error:", err);
    return NextResponse.json({ error: "মুছে ফেলা যায়নি" }, { status: 500 });
  }
}
