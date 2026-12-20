import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendBulkSms } from "@/lib/smsService";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId")?.trim();
    if (!studentId) {
      return NextResponse.json({ error: "Student ID দিন" }, { status: 400 });
    }
    const student = await prisma.schoolStudent.findUnique({
      where: { studentId: studentId.toUpperCase() },
      include: {
        feeInvoices: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!student) {
      return NextResponse.json({ error: "এই Student ID পাওয়া যায়নি" }, { status: 404 });
    }
    return NextResponse.json({ student });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to lookup student fees" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { invoiceId, paymentMethod, trxId } = body;
    if (!invoiceId || !trxId) {
      return NextResponse.json(
        { error: "ইনভয়েস ও Transaction ID আবশ্যক" },
        { status: 400 }
      );
    }
    const existing = await prisma.schoolFeeInvoice.findUnique({
      where: { id: invoiceId },
      include: { student: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    const updated = await prisma.schoolFeeInvoice.update({
      where: { id: invoiceId },
      data: {
        paidAmount: existing.netAmount,
        dueAmount: 0,
        status: "PAID",
        paymentMethod: paymentMethod || "BKASH",
        trxId: String(trxId).trim(),
        paidAt: new Date(),
        smsSent: true,
      },
      include: { student: true },
    });

    if (existing.student?.guardianPhone) {
      try {
        await sendBulkSms({
          numbers: existing.student.guardianPhone,
          type: "fee",
          message: `ফি পরিশোধ সফল! ${existing.student.name} (${existing.title}) - পরিশোধিত: ${existing.netAmount}৳। রিসিট: ${existing.receiptNo}।`,
        });
      } catch {}
    }

    return NextResponse.json({ invoice: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to pay fee" },
      { status: 500 }
    );
  }
}
