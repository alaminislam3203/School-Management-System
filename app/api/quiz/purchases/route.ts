import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ purchases: [] });
    }

    let studentId = session.user.id;
    if (studentId === 'admin-master-id' || !studentId) {
      const email = session.user.email?.toLowerCase();
      if (email) {
        const found = await prisma.user.findUnique({ where: { email } });
        if (found) studentId = found.id;
      }
    }

    if (!studentId) {
      return NextResponse.json({ purchases: [] });
    }

    const purchases = await prisma.pdfPurchase.findMany({
      where: {
        studentId,
        OR: [
          { pdf: { subject: 'কুইজ ও মডেল টেস্ট' } },
          { note: { contains: 'QUIZ_PACKAGE' } },
          { pdfId: { startsWith: 'quiz_' } },
        ],
      },
      include: {
        pdf: {
          select: {
            id: true,
            title: true,
            classGrade: true,
            subject: true,
            price: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const mapped = purchases.map((p) => {
      let resolvedMethod = p.paymentMethod as string;
      if (p.note?.includes('Method: ROCKET')) resolvedMethod = 'ROCKET';
      else if (p.note?.includes('Method: UPAY')) resolvedMethod = 'UPAY';

      let scope: 'single_class' | 'single_subject' | 'all_classes' = 'single_class';
      let targetClass: number = p.pdf?.classGrade || 6;
      let targetSubject: string | null = null;

      if (p.note?.includes('Scope: all_classes')) {
        scope = 'all_classes';
      } else if (p.note?.includes('Scope: single_subject')) {
        scope = 'single_subject';
      }

      const matchClass = p.note?.match(/Class:\s*(\d+)/);
      if (matchClass && matchClass[1]) {
        targetClass = parseInt(matchClass[1], 10);
      }

      const matchSubject = p.note?.match(/Subject:\s*([^|]+)/);
      if (matchSubject && matchSubject[1] && matchSubject[1].trim() !== 'ALL') {
        targetSubject = matchSubject[1].trim();
      }

      return {
        id: p.id,
        trxId: p.trxId,
        amount: p.amount,
        paymentMethod: resolvedMethod,
        senderPhone: p.senderPhone,
        status: p.status,
        note: p.note,
        createdAt: p.createdAt.toISOString(),
        pdf: p.pdf,
        scope,
        targetClass,
        targetSubject,
      };
    });

    return NextResponse.json({ purchases: mapped });
  } catch (error: any) {
    console.error('Fetch quiz purchases error:', error);
    return NextResponse.json({ purchases: [] });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'প্যাকেজ কিনতে অনুগ্রহ করে প্রথমে আপনার অ্যাকাউন্টে লগইন করুন।' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      paymentMethod,
      senderPhone,
      trxId,
      amount,
      packageName,
      scope,
      targetClass,
      targetSubject,
    } = body;

    if (!senderPhone || !trxId) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে প্রেরকের মোবাইল নম্বর এবং TrxID প্রদান করুন।' },
        { status: 400 }
      );
    }

    const cleanTrx = String(trxId).trim().toUpperCase();
    const cleanPhone = String(senderPhone).trim();

    if (cleanTrx.length < 6) {
      return NextResponse.json(
        { error: 'TrxID কমপক্ষে ৬ অক্ষরের হতে হবে।' },
        { status: 400 }
      );
    }

    if (cleanPhone.length < 11) {
      return NextResponse.json(
        { error: 'সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।' },
        { status: 400 }
      );
    }

    // Check if TrxID has already been submitted
    const existing = await prisma.pdfPurchase.findUnique({
      where: { trxId: cleanTrx },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'এই ট্রানজ্যাকশন আইডি (TrxID) দিয়ে ইতোমধ্যে একটি পেমেন্ট রিকোয়েস্ট জমা দেওয়া আছে।' },
        { status: 400 }
      );
    }

    let studentId = session.user.id;

    // Handle master admin or unsynced session id
    if (studentId === 'admin-master-id' || !studentId) {
      const adminEmail = (session.user.email || 'robiulnil101@gmail.com').toLowerCase();
      const userRecord = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
          name: session.user.name || 'শিক্ষার্থী',
          email: adminEmail,
          password: 'master_user_placeholder',
          role: session.user.role === 'ADMIN' ? 'ADMIN' : 'STUDENT',
          phone: cleanPhone,
        },
      });
      studentId = userRecord.id;
    }

    const methodStr = String(paymentMethod || 'BKASH').toUpperCase();
    const isNagad = methodStr === 'NAGAD';
    const isRocket = methodStr === 'ROCKET';
    const isUpay = methodStr === 'UPAY';

    const safeTargetClass = Number(targetClass) || 7;
    const safeScope = scope || 'single_class';
    const safeSubject = targetSubject ? String(targetSubject).trim() : null;
    const safeAmount = parseFloat(amount || '50');

    // Create unique material identifier for this quiz package
    const materialId = `quiz_pkg_${safeScope}_${safeTargetClass}_${safeSubject ? encodeURIComponent(safeSubject) : 'all'}`.slice(0, 60);
    const itemTitle = `[অনলাইন কুইজ] ${packageName || `${safeTargetClass}ম শ্রেণি মডেল টেস্ট`}`;

    // Upsert virtual material entry so admin purchases table can link and display title cleanly
    const material = await prisma.pdfMaterial.upsert({
      where: { id: materialId },
      update: {
        title: itemTitle,
        price: safeAmount,
        classGrade: safeTargetClass,
      },
      create: {
        id: materialId,
        title: itemTitle,
        description: `${packageName} — অনলাইন কুইজ ও মডেল টেস্ট প্যাকেজ`,
        classGrade: safeTargetClass,
        subject: 'কুইজ ও মডেল টেস্ট',
        price: safeAmount,
        fileUrl: '/quiz',
        isFree: false,
      },
    });

    const noteStr = `QUIZ_PACKAGE | Scope: ${safeScope} | Class: ${safeTargetClass} | Subject: ${safeSubject || 'ALL'} | Method: ${methodStr}`;

    const purchase = await prisma.pdfPurchase.create({
      data: {
        studentId,
        pdfId: material.id,
        amount: safeAmount,
        paymentMethod: isNagad ? PaymentMethod.NAGAD : PaymentMethod.BKASH,
        senderPhone: cleanPhone,
        trxId: cleanTrx,
        status: PaymentStatus.PENDING,
        note: noteStr,
      },
      include: {
        pdf: true,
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
      },
    });

    return NextResponse.json({
      success: true,
      status: 'PENDING',
      message: 'পেমেন্ট রিকোয়েস্ট সফলভাবে অ্যাডমিন প্যানেলে পাঠানো হয়েছে! অ্যাডমিন স্টেটমেন্ট যাচাই করে অনুমোদন করার পর টেস্টটি স্বয়ংক্রিয়ভাবে আনলক হয়ে যাবে।',
      purchase: {
        id: purchase.id,
        trxId: purchase.trxId,
        status: purchase.status,
        amount: purchase.amount,
        packageName: itemTitle,
        senderPhone: cleanPhone,
        scope: safeScope,
        targetClass: safeTargetClass,
        targetSubject: safeSubject,
      },
    });
  } catch (error: any) {
    console.error('Quiz purchase submission error:', error);
    return NextResponse.json(
      { error: error.message || 'পেমেন্ট রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

