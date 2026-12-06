import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { Role } from '@prisma/client';
import { saveStudentProfile } from '@/lib/studentProfiles';
import { upsertTeacherApprovalRequest } from '@/lib/teacherRequests';
import { sendBrandEmail } from '@/lib/templates/brandEmailLayout';
import {
  welcomeUserTemplate,
  adminActivityAlertTemplate,
} from '@/lib/templates/shikkhaEmailTemplates';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      password,
      phone,
      classGrade,
      rollNumber,
      fatherName,
      motherName,
      schoolName,
      dateOfBirth,
      religion,
      fourthSubject,
    } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'নাম, ইমেইল এবং পাসওয়ার্ড আবশ্যক' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে একটি সঠিক ইমেইল এড্রেস প্রদান করুন' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'নিরাপত্তার স্বার্থে পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'এই ইমেইল দিয়ে ইতোমধ্যে একটি অ্যাকাউন্ট রয়েছে' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const numClass = classGrade ? parseInt(classGrade.toString()) : 7;
    const numRoll = rollNumber ? parseInt(rollNumber.toString()) : 1;

    const wantsTeacher = body.role === 'TEACHER' || body.role === 'teacher';
    // All self-registered accounts start as STUDENT until Admin approves teacher requests
    const userRole = Role.STUDENT;

    const newUser = await prisma.user.create({
      data: {
        name,
        email: cleanEmail,
        password: hashedPassword,
        phone: phone || null,
        role: userRole,
        classGrade: wantsTeacher ? null : numClass,
        rollNumber: wantsTeacher ? null : numRoll,
      },
    });

    if (wantsTeacher) {
      await upsertTeacherApprovalRequest({
        userId: newUser.id,
        name,
        email: cleanEmail,
        phone: phone || null,
        institutionName:
          (typeof schoolName === 'string' && schoolName.trim()) ||
          `${name} একাডেমি`,
        designation:
          typeof body.designation === 'string' ? body.designation : null,
      });
    }

    // Save extra profile details (Father, Mother, School, DOB, Religion, Fourth Subject)
    saveStudentProfile(
      numClass,
      numRoll,
      {
        fatherName,
        motherName,
        schoolName,
        dateOfBirth,
        religion: religion || 'ইসলাম',
        fourthSubject: numClass >= 9 ? (fourthSubject || 'উচ্চতর গণিত') : undefined,
      },
      cleanEmail
    );

    // Send Welcome Email & Admin Notification (non-blocking)
    sendBrandEmail({
      to: newUser.email,
      subject: 'শিক্ষানোভা একাডেমিতে স্বাগতম! আপনার অ্যাকাউন্ট তৈরি হয়েছে',
      text: `প্রিয় ${newUser.name},\n\nশিক্ষানোভা একাডেমিতে আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।`,
      buildHtml: (useCid) =>
        welcomeUserTemplate({
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          useCid,
        }),
    }).catch(() => {});

    const adminNotifyEmail = process.env.ADMIN_EMAIL || process.env.GMAIL_USER;
    if (adminNotifyEmail && adminNotifyEmail.toLowerCase() !== newUser.email.toLowerCase()) {
      sendBrandEmail({
        to: adminNotifyEmail,
        subject: wantsTeacher
          ? `নতুন শিক্ষক অনুমোদন আবেদন: ${newUser.name}`
          : `নতুন শিক্ষার্থী রেজিস্ট্রেশন: ${newUser.name}`,
        text: `নতুন অ্যাকাউন্ট তৈরি হয়েছে: ${newUser.name} (${newUser.email})`,
        buildHtml: (useCid) =>
          adminActivityAlertTemplate({
            subjectTitle: wantsTeacher
              ? 'নতুন শিক্ষক অনুমোদন আবেদন'
              : 'নতুন শিক্ষার্থী রেজিস্ট্রেশন',
            summaryLines: [
              { label: 'নাম', value: newUser.name },
              { label: 'ইমেইল', value: newUser.email },
              { label: 'ভূমিকা', value: wantsTeacher ? 'TEACHER (PENDING APPROVAL)' : newUser.role },
              ...(schoolName ? [{ label: 'প্রতিষ্ঠান', value: String(schoolName) }] : []),
              ...(newUser.phone ? [{ label: 'মোবাইল', value: newUser.phone }] : []),
            ],
            actionUrl: wantsTeacher ? '/admin?tab=users' : '/admin',
            useCid,
          }),
      }).catch(() => {});
    }

    return NextResponse.json(
      {
        message: wantsTeacher
          ? 'রেজিস্ট্রেশন সম্পন্ন হয়েছে! শিক্ষক অনুমোদনের জন্য আপনার আবেদন অ্যাডমিনের কাছে পাঠানো হয়েছে।'
          : 'রেজিস্ট্রেশন সফল হয়েছে!',
        pendingTeacherApproval: wantsTeacher,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: error.message || 'রেজিস্ট্রেশন সম্পন্ন হতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}
