import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { Role } from '@prisma/client';
import { saveStudentProfile } from '@/lib/studentProfiles';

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

    const userRole = (body.role === 'TEACHER' || body.role === 'teacher') ? Role.TEACHER : Role.STUDENT;

    const newUser = await prisma.user.create({
      data: {
        name,
        email: cleanEmail,
        password: hashedPassword,
        phone: phone || null,
        role: userRole,
        classGrade: userRole === Role.TEACHER ? null : numClass,
        rollNumber: userRole === Role.TEACHER ? null : numRoll,
      },
    });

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

    return NextResponse.json(
      {
        message: 'রেজিস্ট্রেশন সফল হয়েছে!',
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
