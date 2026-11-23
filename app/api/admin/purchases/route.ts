import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PaymentStatus } from '@prisma/client';
import { sendBulkSms, SMS_TEMPLATES } from '@/lib/smsService';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'শুধুমাত্র অ্যাডমিন এক্সেস করতে পারেন' }, { status: 403 });
    }

    const purchases = await prisma.pdfPurchase.findMany({
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            classGrade: true,
            rollNumber: true,
          },
        },
        pdf: {
          select: {
            id: true,
            title: true,
            classGrade: true,
            subject: true,
            price: true,
            fileUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const mappedPurchases = purchases.map((pur) => {
      let resolvedMethod = pur.paymentMethod as string;
      if (pur.note?.includes('Method: ROCKET')) resolvedMethod = 'ROCKET';
      else if (pur.note?.includes('Method: UPAY')) resolvedMethod = 'UPAY';
      return {
        ...pur,
        paymentMethod: resolvedMethod,
      };
    });

    return NextResponse.json({ purchases: mappedPurchases });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'শুধুমাত্র অ্যাডমিন পরিবর্তন করতে পারেন' }, { status: 403 });
    }

    const body = await req.json();
    const { purchaseId, status, note } = body;

    if (!purchaseId || !status) {
      return NextResponse.json({ error: 'purchaseId এবং status প্রয়োজন' }, { status: 400 });
    }

    const existingPur = await prisma.pdfPurchase.findUnique({
      where: { id: purchaseId },
    });
    if (!existingPur) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });
    }

    // Preserve existing note if admin did not supply a non-empty replacement
    const updatedNote =
      note !== undefined && note !== null && String(note).trim() !== ''
        ? String(note).trim()
        : existingPur.note;

    const updated = await prisma.pdfPurchase.update({
      where: { id: purchaseId },
      data: {
        status: status as PaymentStatus,
        note: updatedNote,
      },
      include: {
        pdf: { select: { title: true } },
        student: { select: { name: true, phone: true } },
      },
    });

    // Send Payment Confirmation SMS on approval
    if (status === 'APPROVED') {
      const recipientPhone = updated.senderPhone || updated.student?.phone;
      if (recipientPhone) {
        try {
          const smsMsg = SMS_TEMPLATES.paymentConfirmation({
            studentName: updated.student?.name || 'শিক্ষার্থী',
            itemTitle: updated.pdf?.title || 'পিডিএফ শিট',
            amount: updated.amount,
            trxId: updated.trxId,
          });

          await sendBulkSms({
            numbers: [recipientPhone],
            message: smsMsg,
            type: 'payment',
          });
        } catch {}
      }
    }

    return NextResponse.json({ message: `স্ট্যাটাস সফলভাবে ${status} করা হয়েছে`, updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

