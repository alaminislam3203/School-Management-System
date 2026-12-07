import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PaymentStatus } from '@prisma/client';
import { sendBulkSms, SMS_TEMPLATES } from '@/lib/smsService';
import { sendBrandEmail } from '@/lib/templates/brandEmailLayout';
import { paymentStatusUpdateTemplate } from '@/lib/templates/shikkhaEmailTemplates';
import {
  getTeacherInstitution,
  saveTeacherInstitution,
} from '@/lib/teacherStorage';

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
        pdf: { select: { title: true, subject: true } },
        student: { select: { name: true, phone: true, email: true } },
      },
    });

    // Send Payment Confirmation SMS & Auto-activate Teacher Subscription on approval
    if (status === 'APPROVED') {
      // Auto-upgrade Teacher Institution plan if this purchase is a Teacher Subscription
      if (
        updated.note?.includes('TEACHER_SUBSCRIPTION') ||
        updated.pdfId?.startsWith('teacher_sub_')
      ) {
        try {
          const isYearly =
            updated.note?.includes('Plan: YEARLY') ||
            updated.pdfId === 'teacher_sub_yearly' ||
            updated.amount >= 200;
          const targetPlan: 'MONTHLY' | 'YEARLY' = isYearly ? 'YEARLY' : 'MONTHLY';
          const durationDays = isYearly ? 365 : 30;
          const targetUserId = updated.studentId;
          const existingInst = await getTeacherInstitution(targetUserId);
          if (existingInst) {
            const baseMs = Math.max(
              Date.now(),
              new Date(existingInst.trialEndDate || Date.now()).getTime()
            );
            await saveTeacherInstitution({
              ...existingInst,
              isApproved: true,
              subscriptionPlan: targetPlan,
              trialEndDate: new Date(
                baseMs + durationDays * 24 * 60 * 60 * 1000
              ).toISOString(),
              updatedAt: new Date().toISOString(),
            });
          }
        } catch {}
      }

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

    // Send Email Update on Payment Approval / Rejection
    if (updated.student?.email && (status === 'APPROVED' || status === 'REJECTED')) {
      const isQuizPkg =
        updated.pdf?.subject === 'কুইজ ও মডেল টেস্ট' ||
        updated.note?.includes('QUIZ_PACKAGE') ||
        updated.pdfId?.startsWith('quiz_');
      const isTeacherSub =
        updated.note?.includes('TEACHER_SUBSCRIPTION') ||
        updated.pdfId?.startsWith('teacher_sub_');
      const isCourse =
        updated.note?.includes('COURSE_ENROLL') ||
        updated.pdfId?.startsWith('course_');

      const category = isTeacherSub
        ? 'টিচার সাবস্ক্রিপশন'
        : isCourse
        ? 'কোর্স এনরোলমেন্ট'
        : isQuizPkg
        ? 'কুইজ ও মডেল টেস্ট'
        : 'পিডিএফ শিট';
      const resolvedMethod = updated.note?.includes('Method: ROCKET')
        ? 'ROCKET'
        : updated.note?.includes('Method: UPAY')
        ? 'UPAY'
        : String(updated.paymentMethod);

      const actionUrl = isTeacherSub
        ? '/teacher/subscription'
        : isCourse
        ? '/courses'
        : isQuizPkg
        ? '/quiz'
        : '/my-notes';
      const actionLabel = isTeacherSub
        ? 'টিচার সাবস্ক্রিপশনে যান'
        : isCourse
        ? 'কোর্স পেজে যান'
        : isQuizPkg
        ? 'কুইজে ফিরে যান'
        : 'আমার শিট ও নোট দেখুন';

      sendBrandEmail({
        to: updated.student.email,
        subject:
          status === 'APPROVED'
            ? `পেমেন্ট রসিদ (অনুমোদিত): ${updated.pdf?.title || category}`
            : `পেমেন্ট স্ট্যাটাস আপডেট (TrxID: ${updated.trxId})`,
        text: `প্রিয় ${updated.student.name || 'শিক্ষার্থী'}, আপনার পেমেন্ট (${updated.trxId}) স্ট্যাটাস ${status} করা হয়েছে।`,
        buildHtml: (useCid) =>
          paymentStatusUpdateTemplate({
            recipientName: updated.student?.name || 'শিক্ষার্থী',
            itemTitle: updated.pdf?.title || category,
            category,
            amount: updated.amount,
            trxId: updated.trxId,
            paymentMethod: resolvedMethod,
            senderPhone: updated.senderPhone,
            status,
            note: updated.note || undefined,
            actionUrl,
            actionLabel,
            useCid,
          }),
      }).catch(() => {});
    }

    return NextResponse.json({ message: `স্ট্যাটাস সফলভাবে ${status} করা হয়েছে`, updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

