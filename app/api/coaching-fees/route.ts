import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  getCoachingFeesFromDb,
  saveCoachingFeeToDb,
  updateCoachingFeeStatusInDb,
  deleteCoachingFeeFromDb,
  FeePaymentStatus,
  FeePaymentMethod,
} from '@/lib/coachingFeeStorage';
import prisma from '@/lib/prisma';
import { sendBrandEmail } from '@/lib/templates/brandEmailLayout';
import {
  paymentStatusUpdateTemplate,
  adminActivityAlertTemplate,
} from '@/lib/templates/shikkhaEmailTemplates';

export const dynamic = 'force-dynamic';

async function checkIsAdmin(): Promise<boolean> {
  const session = await getServerSession(authOptions);
  const adminEmail = (process.env.ADMIN_EMAIL || 'robiulnil101@gmail.com').toLowerCase().trim();
  const userRole = String(session?.user?.role || '').toUpperCase().trim();
  const userEmail = String(session?.user?.email || '').toLowerCase().trim();
  return userRole === 'ADMIN' || userEmail === adminEmail;
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'লগইন করা আবশ্যক' }, { status: 401 });
    }

    const adminEmail = (process.env.ADMIN_EMAIL || 'robiulnil101@gmail.com').toLowerCase().trim();
    const isAdmin = session.user.role === 'ADMIN' || session.user.email?.toLowerCase().trim() === adminEmail;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;
    const classGradeParam = searchParams.get('classGrade');
    const month = searchParams.get('month') || undefined;
    const search = searchParams.get('search') || undefined;

    let classGrade = classGradeParam ? parseInt(classGradeParam, 10) : undefined;
    let effectiveSearch = search;

    // Non-admin can only see their own class & roll's coaching fees
    if (!isAdmin) {
      classGrade = session.user.classGrade || undefined;
      const userRoll = session.user.rollNumber ? String(session.user.rollNumber) : undefined;
      if (!classGrade || !userRoll) {
        return NextResponse.json({
          fees: [],
          stats: {
            totalRecords: 0,
            pendingCount: 0,
            approvedCount: 0,
            rejectedCount: 0,
            approvedAmount: 0,
            totalAmount: 0,
          },
        });
      }
      effectiveSearch = userRoll;
    }

    const fees = await getCoachingFeesFromDb({
      status,
      classGrade,
      month,
      search: effectiveSearch,
    });

    // Summary calculations
    const allFees = await getCoachingFeesFromDb(); // total unfiltered stats
    const pendingCount = allFees.filter((f) => f.status === 'PENDING').length;
    const approvedCount = allFees.filter((f) => f.status === 'APPROVED').length;
    const rejectedCount = allFees.filter((f) => f.status === 'REJECTED').length;
    const approvedAmount = allFees
      .filter((f) => f.status === 'APPROVED')
      .reduce((sum, f) => sum + (f.amount || 0), 0);
    const totalAmount = allFees.reduce((sum, f) => sum + (f.amount || 0), 0);

    return NextResponse.json({
      fees,
      stats: {
        totalRecords: allFees.length,
        pendingCount,
        approvedCount,
        rejectedCount,
        approvedAmount,
        totalAmount,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch coaching fees' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      studentName,
      classGrade,
      rollNumber,
      month,
      amount,
      paymentMethod,
      senderPhone,
      studentPhone,
      trxId,
    } = body;

    if (!studentName || !classGrade || !month || !senderPhone || !trxId) {
      return NextResponse.json(
        { error: 'শিক্ষার্থীর নাম, শ্রেণি, মাস, প্রেরকের নম্বর এবং Transaction ID আবশ্যক।' },
        { status: 400 }
      );
    }

    if (trxId.trim().length < 6) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে সঠিক Transaction ID (কমপক্ষে ৬ অক্ষর) প্রদান করুন।' },
        { status: 400 }
      );
    }

    const saved = await saveCoachingFeeToDb({
      studentName: studentName.trim(),
      classGrade: Number(classGrade),
      rollNumber: rollNumber !== undefined && rollNumber !== '' ? String(rollNumber).trim() : undefined,
      month: month.trim(),
      amount: Number(amount) || 1200,
      paymentMethod: (paymentMethod || 'BKASH') as FeePaymentMethod,
      senderPhone: senderPhone.trim(),
      studentPhone: studentPhone ? studentPhone.trim() : undefined,
      trxId: trxId.trim().toUpperCase(),
    });

    // Notify Admin & matching student account via email (non-blocking)
    const adminEmail = process.env.ADMIN_EMAIL || process.env.GMAIL_USER;
    if (adminEmail) {
      sendBrandEmail({
        to: adminEmail,
        subject: `নতুন কোচিং ফি জমা (শ্রেণি ${classGrade} • ৳${saved.amount}) — ${saved.trxId}`,
        text: `${saved.studentName} (শ্রেণি ${classGrade}) কোচিং ফি জমা দিয়েছেন। TrxID: ${saved.trxId}`,
        buildHtml: (useCid) =>
          adminActivityAlertTemplate({
            subjectTitle: 'নতুন কোচিং ফি রিকোয়েস্ট',
            summaryLines: [
              { label: 'শিক্ষার্থী', value: saved.studentName },
              { label: 'শ্রেণি ও রোল', value: `শ্রেণি ${saved.classGrade} • রোল ${saved.rollNumber || '-'}` },
              { label: 'মাস', value: saved.month },
              { label: 'পরিমাণ', value: `৳${saved.amount}` },
              { label: 'মাধ্যম ও TrxID', value: `${saved.paymentMethod} (${saved.trxId})` },
            ],
            actionUrl: '/admin?tab=fees',
            useCid,
          }),
      }).catch(() => {});
    }

    const session = await getServerSession(authOptions);

    // Notify student via email (session email or matching classGrade + rollNumber)
    const sendFeePendingEmail = (toEmail: string, fallbackName?: string) => {
      sendBrandEmail({
        to: toEmail,
        subject: `কোচিং ফি রসিদ ও রিকোয়েস্ট জমা (${saved.month})`,
        text: `প্রিয় ${saved.studentName}, আপনার ${saved.month} মাসের কোচিং ফি (TrxID: ${saved.trxId}) জমা হয়েছে।`,
        buildHtml: (useCid) =>
          paymentStatusUpdateTemplate({
            recipientName: saved.studentName || fallbackName || 'শিক্ষার্থী',
            itemTitle: `মাসিক কোচিং ফি (${saved.month})`,
            category: 'কোচিং ফি',
            amount: saved.amount,
            trxId: saved.trxId,
            paymentMethod: saved.paymentMethod,
            senderPhone: saved.senderPhone,
            status: 'PENDING',
            actionUrl: '/pay-fee',
            actionLabel: 'ফি স্ট্যাটাস ও রসিদ দেখুন',
            useCid,
          }),
      }).catch(() => {});
    };

    if (session?.user?.email) {
      sendFeePendingEmail(session.user.email, session.user.name || undefined);
    } else if (saved.rollNumber) {
      const rInt = parseInt(String(saved.rollNumber), 10);
      if (!isNaN(rInt)) {
        prisma.user
          .findFirst({
            where: { classGrade: Number(classGrade), rollNumber: rInt },
            select: { email: true, name: true },
          })
          .then((stu) => {
            if (stu?.email) sendFeePendingEmail(stu.email, stu.name);
          })
          .catch(() => {});
      }
    }

    return NextResponse.json({
      success: true,
      message: 'কোচিং ফি সফলভাবে সাবমিট হয়েছে! অ্যাডমিন ভেরিফাই করে অনুমোদন করবেন।',
      record: saved,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'ফি সাবমিট ব্যর্থ হয়েছে।' },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json(
        { error: 'অননুমোদিত: শুধুমাত্র অ্যাডমিন পেমেন্ট স্ট্যাটাস পরিবর্তন করতে পারেন।' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { id, status, note } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: 'ID এবং Status প্রদান করা আবশ্যক।' },
        { status: 400 }
      );
    }

    const updated = await updateCoachingFeeStatusInDb(id, status as FeePaymentStatus, note);
    if (!updated) {
      return NextResponse.json({ error: 'রেকর্ড পাওয়া যায়নি।' }, { status: 404 });
    }

    // Send Coaching Fee Status Email Update (non-blocking)
    if (status === 'APPROVED' || status === 'REJECTED') {
      const rInt = updated.rollNumber
        ? parseInt(String(updated.rollNumber), 10)
        : NaN;
      const phoneCandidates = [updated.studentPhone, updated.senderPhone].filter(
        Boolean
      ) as string[];

      prisma.user
        .findFirst({
          where: !isNaN(rInt)
            ? { classGrade: Number(updated.classGrade), rollNumber: rInt }
            : phoneCandidates.length > 0
            ? { phone: { in: phoneCandidates } }
            : { name: updated.studentName },
          select: { email: true, name: true },
        })
        .then((stu) => {
          if (!stu?.email) return;
          return sendBrandEmail({
            to: stu.email,
            subject:
              status === 'APPROVED'
                ? `কোচিং ফি রসিদ (অনুমোদিত): ${updated.month}`
                : `কোচিং ফি স্ট্যাটাস আপডেট (${updated.trxId})`,
            text: `প্রিয় ${updated.studentName}, আপনার ${updated.month} মাসের কোচিং ফি (${updated.trxId}) স্ট্যাটাস ${status} করা হয়েছে।`,
            buildHtml: (useCid) =>
              paymentStatusUpdateTemplate({
                recipientName: updated.studentName || stu.name,
                itemTitle: `মাসিক কোচিং ফি (${updated.month})`,
                category: 'কোচিং ফি',
                amount: updated.amount,
                trxId: updated.trxId,
                paymentMethod: updated.paymentMethod,
                senderPhone: updated.senderPhone,
                status,
                note: updated.note || undefined,
                actionUrl: '/pay-fee',
                actionLabel: 'কোচিং ফি রসিদ দেখুন',
                useCid,
              }),
          });
        })
        .catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message:
        status === 'APPROVED'
          ? `পেমেন্টটি (TrxID: ${updated.trxId}) সফলভাবে অনুমোদন করা হয়েছে!`
          : `পেমেন্টটি বাতিল হিসেবে চিহ্নিত করা হয়েছে।`,
      record: updated,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'স্ট্যাটাস আপডেট ব্যর্থ হয়েছে।' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json(
        { error: 'অননুমোদিত: শুধুমাত্র অ্যাডমিন ফি রেকর্ড মুছে ফেলতে পারেন।' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID আবশ্যক।' }, { status: 400 });
    }

    await deleteCoachingFeeFromDb(id);
    return NextResponse.json({
      success: true,
      message: 'ফি রেকর্ডটি সফলভাবে মুছে ফেলা হয়েছে।',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'মুছে ফেলা ব্যর্থ হয়েছে।' },
      { status: 500 }
    );
  }
}

