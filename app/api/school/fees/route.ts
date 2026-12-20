import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { sendBulkSms } from "@/lib/smsService";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month") || new Date().toISOString().slice(0, 7);

    const [structures, invoices, expenses, students] = await Promise.all([
      prisma.schoolFeeStructure.findMany({ orderBy: { classGrade: "asc" } }),
      prisma.schoolFeeInvoice.findMany({
        include: { student: true },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      prisma.schoolExpense.findMany({
        orderBy: { date: "desc" },
        take: 100,
      }),
      prisma.schoolStudent.findMany({
        where: { status: "ACTIVE" },
        orderBy: [{ classGrade: "asc" }, { rollNumber: "asc" }],
      }),
    ]);

    const todayStr = new Date().toISOString().split("T")[0];
    const dailyCollection = invoices
      .filter((i) => i.paidAt && i.paidAt.toISOString().startsWith(todayStr))
      .reduce((acc, i) => acc + i.paidAmount, 0);

    const monthlyCollection = invoices
      .filter((i) => i.month === month || (i.paidAt && i.paidAt.toISOString().startsWith(month)))
      .reduce((acc, i) => acc + i.paidAmount, 0);

    const monthlyExpense = expenses
      .filter((e) => e.date.startsWith(month))
      .reduce((acc, e) => acc + e.amount, 0);

    return NextResponse.json({
      structures,
      invoices,
      expenses,
      students,
      summary: {
        dailyCollection,
        monthlyCollection,
        monthlyExpense,
        netBalance: monthlyCollection - monthlyExpense,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch fee data" },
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

    if (action === "create_structure") {
      const created = await prisma.schoolFeeStructure.create({
        data: {
          academicYear: String(new Date().getFullYear()),
          classGrade: Number(body.classGrade),
          feeType: body.feeType || "TUITION",
          title: String(body.title).trim(),
          amount: Number(body.amount),
          isMonthly: Boolean(body.isMonthly),
        },
      });
      return NextResponse.json({ structure: created }, { status: 201 });
    }

    if (action === "collect_fee") {
      const {
        studentId,
        feeType,
        title,
        amount,
        discount = 0,
        paidAmount,
        month,
        paymentMethod = "CASH",
        trxId,
        sendSms = true,
      } = body;

      const student = await prisma.schoolStudent.findUnique({ where: { id: studentId } });
      if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

      const totalDiscount = Number(discount) + Number(student.scholarship || 0);
      const netAmount = Math.max(0, Number(amount) - totalDiscount);
      const paid = Number(paidAmount ?? netAmount);
      const due = Math.max(0, netAmount - paid);
      const status = due === 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID";
      const receiptNo = `RCP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

      const invoice = await prisma.schoolFeeInvoice.create({
        data: {
          receiptNo,
          studentId,
          academicYear: student.academicYear,
          month: month || new Date().toISOString().slice(0, 7),
          feeType: feeType || "TUITION",
          title: title || "মাসিক বেতন",
          amount: Number(amount),
          discount: totalDiscount,
          netAmount,
          paidAmount: paid,
          dueAmount: due,
          status,
          paymentMethod,
          trxId: trxId || null,
          paidAt: paid > 0 ? new Date() : null,
          collectedBy: auth.admin.name,
          smsSent: Boolean(sendSms),
        },
        include: { student: true },
      });

      if (sendSms && student.guardianPhone && paid > 0) {
        try {
          await sendBulkSms({
            numbers: student.guardianPhone,
            type: "fee",
            message: `ফি পরিশোধ সফল! ${student.name} (${invoice.title}) - পরিশোধিত: ${paid}৳, বকেয়া: ${due}৳। রিসিট নং: ${receiptNo}।`,
          });
        } catch (e) {
          console.error("Fee SMS error:", e);
        }
      }

      return NextResponse.json({ invoice }, { status: 201 });
    }

    if (action === "generate_monthly_fees") {
      const targetMonth = body.month || new Date().toISOString().slice(0, 7);
      const defaultAmount = Number(body.defaultAmount || 1000);
      const activeStudents = await prisma.schoolStudent.findMany({
        where: { status: "ACTIVE" },
      });
      const structures = await prisma.schoolFeeStructure.findMany({
        where: { feeType: "TUITION" },
      });

      let createdCount = 0;
      for (const st of activeStudents) {
        const exists = await prisma.schoolFeeInvoice.findFirst({
          where: { studentId: st.id, month: targetMonth, feeType: "TUITION" },
        });
        if (exists) continue;
        const matchedStruct = structures.find((s) => s.classGrade === st.classGrade);
        const amount = matchedStruct ? matchedStruct.amount : defaultAmount;
        const discount = Number(st.scholarship || 0);
        const netAmount = Math.max(0, amount - discount);
        const receiptNo = `INV-${targetMonth.replace("-", "")}-${Math.floor(1000 + Math.random() * 9000)}`;
        await prisma.schoolFeeInvoice.create({
          data: {
            receiptNo,
            studentId: st.id,
            academicYear: st.academicYear,
            month: targetMonth,
            feeType: "TUITION",
            title: `মাসিক বেতন (${targetMonth})`,
            amount,
            discount,
            netAmount,
            paidAmount: 0,
            dueAmount: netAmount,
            status: netAmount === 0 ? "PAID" : "UNPAID",
          },
        });
        createdCount++;
      }
      return NextResponse.json({ success: true, createdCount });
    }

    if (action === "send_due_reminders") {
      const dues = await prisma.schoolFeeInvoice.findMany({
        where: { status: { in: ["UNPAID", "PARTIAL"] }, dueAmount: { gt: 0 } },
        include: { student: true },
      });
      let sent = 0;
      for (const inv of dues) {
        if (!inv.student?.guardianPhone) continue;
        try {
          await sendBulkSms({
            numbers: inv.student.guardianPhone,
            type: "fee",
            message: `বকেয়া ফি রিমাইন্ডার: ${inv.student.name}-এর ${inv.title} বাবদ ${inv.dueAmount}৳ বকেয়া রয়েছে। অনুগ্রহ করে দ্রুত পরিশোধ করুন।`,
          });
          sent++;
        } catch (e) {
          console.error("Due reminder SMS error:", e);
        }
      }
      return NextResponse.json({ success: true, sent });
    }

    if (action === "daily_summary_sms") {
      const { adminPhone, dailyCollection } = body;
      if (!adminPhone) return NextResponse.json({ error: "Admin phone required" }, { status: 400 });
      await sendBulkSms({
        numbers: adminPhone,
        type: "fee",
        message: `দৈনিক ফি কালেকশন রিপোর্ট (${new Date().toLocaleDateString("bn-BD")}): আজ মোট কালেকশন ${dailyCollection} টাকা।`,
      });
      return NextResponse.json({ success: true });
    }

    if (action === "add_expense") {
      const expense = await prisma.schoolExpense.create({
        data: {
          title: String(body.title).trim(),
          category: body.category || "OTHER",
          amount: Number(body.amount),
          date: body.date || new Date().toISOString().split("T")[0],
          description: body.description || null,
          recordedBy: auth.admin.name,
        },
      });
      return NextResponse.json({ expense }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to process fee request" },
      { status: 500 }
    );
  }
}
