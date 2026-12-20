import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import prisma from "@/lib/prisma";
import { Role } from "@prisma/client";
import { saveStudentProfile } from "@/lib/studentProfiles";
import { sendBrandEmail } from "@/lib/templates/brandEmailLayout";
import { welcomeUserTemplate } from "@/lib/templates/shikkhaEmailTemplates";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      email?: string;
    };

    const cleanName = String(body.name || "").trim();
    const cleanPhone = String(body.phone || "").trim();
    const cleanEmail = String(body.email || "")
      .trim()
      .toLowerCase();

    if (!cleanName || cleanName.length < 2) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে আপনার সঠিক নাম লিখুন" },
        { status: 400 }
      );
    }

    if (!cleanPhone || cleanPhone.replace(/\D/g, "").length < 10) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে সঠিক মোবাইল নম্বর দিন" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে একটি সঠিক জিমেইল/ইমেইল ঠিকানা দিন" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          exists: true,
          error:
            "এই ইমেইল দিয়ে ইতোমধ্যে একটি অ্যাকাউন্ট রয়েছে। পাসওয়ার্ড দিয়ে লগইন করুন অথবা নতুন ইমেইল দিন।",
        },
        { status: 409 }
      );
    }

    const tempPassword = `SN${randomBytes(5).toString("hex")}`;
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const newUser = await prisma.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password: hashedPassword,
        role: Role.STUDENT,
        classGrade: 7,
        rollNumber: 1,
      },
    });

    saveStudentProfile(
      7,
      1,
      {
        religion: "ইসলাম",
      },
      cleanEmail
    );

    sendBrandEmail({
      to: newUser.email,
      subject: "নীলফামারী ক্যাডেট একাডেমিতে স্বাগতম! আপনার স্টুডেন্ট অ্যাকাউন্ট তৈরি হয়েছে",
      text: `প্রিয় ${newUser.name},\n\nAI চ্যাটের মাধ্যমে আপনার স্টুডেন্ট অ্যাকাউন্ট তৈরি হয়েছে। আপনি যেকোনো সময় প্রোফাইল (/account) থেকে আপনার তথ্য ও পাসওয়ার্ড আপডেট করতে পারবেন।`,
      buildHtml: (useCid) =>
        welcomeUserTemplate({
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          useCid,
        }),
    }).catch(() => {});

    return NextResponse.json(
      {
        success: true,
        email: cleanEmail,
        tempPassword,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[/api/chat/quick-register POST] error:", err);
    return NextResponse.json(
      { error: "অ্যাকাউন্ট তৈরি করতে সমস্যা হয়েছে, আবার চেষ্টা করুন" },
      { status: 500 }
    );
  }
}
