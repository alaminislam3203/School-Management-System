import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { sendBrandEmail } from '@/lib/templates/brandEmailLayout';
import {
  paymentStatusUpdateTemplate,
  adminActivityAlertTemplate,
} from '@/lib/templates/shikkhaEmailTemplates';
import {
  PaymentResolveError,
  resolvePaymentTarget,
} from '@/lib/paymentPricing';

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
          { note: { contains: 'TEACHER_SUBSCRIPTION' } },
          { note: { contains: 'COURSE_ENROLL' } },
          { pdfId: { startsWith: 'quiz_' } },
          { pdfId: { startsWith: 'teacher_sub_' } },
          { pdfId: { startsWith: 'course_' } },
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

      const noteLower = (p.note || '').toLowerCase();
      const titleLower = (p.pdf?.title || '').toLowerCase();
      const pdfIdLower = (p.pdfId || '').toLowerCase();

      // Check if this purchase is for Full VIP / All Classes
      const isAllClasses =
        noteLower.includes('all_classes') ||
        noteLower.includes('vip') ||
        titleLower.includes('full vip') ||
        titleLower.includes('vip') ||
        pdfIdLower.includes('all_classes') ||
        pdfIdLower.includes('vip_all') ||
        pdfIdLower.includes('vip');

      const isSingleSubject =
        noteLower.includes('single_subject') ||
        pdfIdLower.includes('single_subject') ||
        titleLower.includes('অধ্যায়') ||
        titleLower.includes('বিষয়');

      if (isAllClasses) {
        scope = 'all_classes';
      } else if (isSingleSubject) {
        scope = 'single_subject';
      } else {
        scope = 'single_class';
      }

      const matchClass = p.note?.match(/Class:\s*(\d+)/i);
      if (matchClass && matchClass[1]) {
        targetClass = parseInt(matchClass[1], 10);
      } else if (p.pdf?.classGrade) {
        targetClass = p.pdf.classGrade;
      }

      const matchSubject = p.note?.match(/Subject:\s*([^|]+)/i);
      if (matchSubject && matchSubject[1] && matchSubject[1].trim() !== 'ALL') {
        targetSubject = matchSubject[1].trim();
      } else if (scope === 'single_subject' && p.pdf?.title?.includes('—')) {
        const parts = p.pdf.title.split('—');
        if (parts.length > 1) {
          targetSubject = parts[1].replace(/\(.*\)/, '').trim();
        }
      }

      const packageName =
        p.pdf?.title ||
        (isAllClasses ? 'Full VIP Package' : `${targetClass}ম শ্রেণি মডেল টেস্ট`);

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
        packageName,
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
      scope,
      targetClass,
      targetSubject,
      plan,
      courseId,
      packageId,
      mode,
      examId,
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

    // Always resolve authoritative amount, title, and metadata server-side (ignore client-tamperable amount/packageName)
    let resolved;
    try {
      resolved = await resolvePaymentTarget({
        scope,
        courseId,
        plan,
        packageId,
        mode,
        examId,
        classGrade: targetClass,
        subject: targetSubject,
      });
    } catch (err: any) {
      if (err instanceof PaymentResolveError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      throw err;
    }

    const isTeacherSubscription = resolved.scope === 'teacher_subscription';
    const isCourseEnroll = resolved.scope === 'course';
    const isAllScope = resolved.scope === 'all_classes';
    const safeScope = resolved.scope;
    const safeTargetClass = resolved.targetClass;
    const safeSubject = resolved.targetSubject;
    const safeAmount = resolved.amount;
    const materialId = resolved.materialId;
    const itemTitle = resolved.itemTitle;
    const itemDescription = resolved.description;
    const itemSubject = resolved.itemSubject;
    const itemUrl = resolved.itemUrl;

    // Upsert virtual material entry so admin purchases table can link and display title cleanly
    const material = await prisma.pdfMaterial.upsert({
      where: { id: materialId },
      update: {
        title: itemTitle,
        price: safeAmount,
        classGrade: safeTargetClass,
        subject: itemSubject,
      },
      create: {
        id: materialId,
        title: itemTitle,
        description: itemDescription,
        classGrade: safeTargetClass,
        subject: itemSubject,
        price: safeAmount,
        fileUrl: itemUrl,
        isFree: false,
      },
    });

    const noteStr = isTeacherSubscription
      ? `TEACHER_SUBSCRIPTION | Plan: ${resolved.plan} | UserId: ${studentId} | Method: ${methodStr}`
      : isCourseEnroll
      ? `COURSE_ENROLL | CourseId: ${resolved.courseId} | Course: ${resolved.packageName} | Method: ${methodStr}`
      : `QUIZ_PACKAGE | Scope: ${safeScope} | Class: ${isAllScope ? 'ALL' : safeTargetClass} | Subject: ${safeSubject || 'ALL'} | Method: ${methodStr}`;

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

    const actionUrl = isTeacherSubscription
      ? '/teacher/subscription'
      : isCourseEnroll
      ? '/courses'
      : '/quiz';
    const actionLabel = isTeacherSubscription
      ? 'টিচার সাবস্ক্রিপশনে যান'
      : isCourseEnroll
      ? 'কোর্স পেজে যান'
      : 'কুইজ পেজে যান';

    // Notify student & admin via email (non-blocking)
    const studentNotifyEmail = purchase.student?.email || session.user.email;
    if (studentNotifyEmail) {
      sendBrandEmail({
        to: studentNotifyEmail,
        subject: `পেমেন্ট রিকোয়েস্ট জমা হয়েছে: ${itemTitle} (TrxID: ${purchase.trxId})`,
        text: `আপনার ${itemTitle} পেমেন্ট রিকোয়েস্ট (TrxID: ${purchase.trxId}) জমা হয়েছে।`,
        buildHtml: (useCid) =>
          paymentStatusUpdateTemplate({
            recipientName: purchase.student?.name || session.user.name || 'শিক্ষার্থী',
            itemTitle,
            amount: purchase.amount,
            trxId: purchase.trxId,
            paymentMethod: methodStr,
            status: 'PENDING',
            actionUrl,
            actionLabel,
            useCid,
          }),
      }).catch(() => {});
    }

    const adminEmail = process.env.ADMIN_EMAIL || process.env.GMAIL_USER;
    if (adminEmail) {
      sendBrandEmail({
        to: adminEmail,
        subject: `নতুন পেমেন্ট রিকোয়েস্ট (৳${purchase.amount}) — ${cleanTrx}`,
        text: `নতুন পেমেন্ট রিকোয়েস্ট জমা হয়েছে (${itemTitle})। TrxID: ${cleanTrx}`,
        buildHtml: (useCid) =>
          adminActivityAlertTemplate({
            subjectTitle: isTeacherSubscription
              ? 'নতুন টিচার সাবস্ক্রিপশন পেমেন্ট রিকোয়েস্ট'
              : isCourseEnroll
              ? 'নতুন কোর্স ভর্তি পেমেন্ট রিকোয়েস্ট'
              : 'নতুন কুইজ প্যাকেজ পেমেন্ট রিকোয়েস্ট',
            summaryLines: [
              { label: 'ব্যবহারকারী', value: purchase.student?.name || session.user.name || 'ব্যবহারকারী' },
              { label: 'বিবরণ', value: itemTitle },
              { label: 'পরিমাণ', value: `৳${purchase.amount}` },
              { label: 'মাধ্যম ও TrxID', value: `${methodStr} (${cleanTrx})` },
            ],
            actionUrl: '/admin?tab=purchases',
            useCid,
          }),
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      status: 'PENDING',
      message:
        'পেমেন্ট রিকোয়েস্ট সফলভাবে অ্যাডমিন প্যানেলে পাঠানো হয়েছে! অ্যাডমিন স্টেটমেন্ট যাচাই করে অনুমোদন করার পর এটি স্বয়ংক্রিয়ভাবে সক্রিয় হয়ে যাবে।',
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

