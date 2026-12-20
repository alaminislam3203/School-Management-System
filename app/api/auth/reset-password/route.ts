import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  deleteResetTokensForEmail,
  findValidResetToken,
} from "@/lib/passwordResetStore";
import { sendBrandEmail } from "@/lib/templates/brandEmailLayout";
import { passwordChangedTemplate } from "@/lib/templates/shikkhaEmailTemplates";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`reset-pw:${clientIp}`, {
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateCheck.success) {
      return NextResponse.json(
        {
          error:
            "অনেকবার পাসওয়ার্ড রিসেটের চেষ্টা করা হয়েছে। অনুগ্রহ করে কয়েক মিনিট অপেক্ষা করুন।",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfter) },
        }
      );
    }

    const body = await request.json();
    const email = body?.email;
    const code = body?.code;
    const newPassword = body?.newPassword;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "সঠিক ইমেইল ঠিকানা প্রদান করুন।" },
        { status: 400 }
      );
    }

    if (!code || typeof code !== "string" || code.trim().length < 4) {
      return NextResponse.json(
        { error: "ইমেইলে পাঠানো ৬ ডিজিটের ভেরিফিকেশন কোডটি প্রদান করুন।" },
        { status: 400 }
      );
    }

    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
      return NextResponse.json(
        { error: "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
        { status: 400 }
      );
    }

    const emailTrimmed = email.toLowerCase().trim();
    const validToken = await findValidResetToken(emailTrimmed, code);

    if (!validToken) {
      return NextResponse.json(
        {
          error:
            "কোডটি সঠিক নয় অথবা মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে নতুন কোড নিয়ে আবার চেষ্টা করুন।",
        },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: emailTrimmed },
    });

    if (!user) {
      return NextResponse.json(
        { error: "এই ইমেইল ঠিকানায় কোনো নিবন্ধিত অ্যাকাউন্ট পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    await deleteResetTokensForEmail(emailTrimmed);

    // Send confirmation update email (non-blocking)
    sendBrandEmail({
      to: emailTrimmed,
      subject: "আপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টের পাসওয়ার্ড সফলভাবে রিসেট হয়েছে",
      text: `প্রিয় ${user.name},\n\nআপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টের পাসওয়ার্ড সফলভাবে রিসেট করা হয়েছে। এখন নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।`,
      buildHtml: (useCid) =>
        passwordChangedTemplate({
          name: user.name,
          email: emailTrimmed,
          method: "reset",
          useCid,
        }),
    }).catch((err) =>
      console.warn("Password reset confirmation email warning:", err)
    );

    return NextResponse.json({
      message:
        "পাসওয়ার্ড সফলভাবে রিসেট হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারেন।",
    });
  } catch (error: unknown) {
    console.error("Password Reset Error:", error);
    return NextResponse.json(
      { error: "পাসওয়ার্ড রিসেট করতে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
