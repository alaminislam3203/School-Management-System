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

