import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  renderOtpSecurityEmail,
  sendBrandEmail,
  isMailConfigured,
} from "@/lib/templates/brandEmailLayout";
import {
  createResetToken,
  deleteResetTokensForEmail,
} from "@/lib/passwordResetStore";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`send-reset-code:${clientIp}`, {
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateCheck.success) {
      return NextResponse.json(
        {
          error:
            "অনেক বেশি রিকোয়েস্ট পাঠানো হয়েছে। অনুগ্রহ করে কয়েক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfter) },
        },
      );
    }

    const body = await request.json();
    const email = body?.email;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা প্রদান করুন।" },
        { status: 400 },
      );
    }

    const emailTrimmed = email.toLowerCase().trim();

    // Check registered user in PostgreSQL
    let user = await prisma.user.findUnique({
      where: { email: emailTrimmed },
      select: { id: true, name: true, email: true },
    });

    // Ensure Master Admin email is also recoverable if present in env
    const adminEnvEmail = (process.env.ADMIN_EMAIL || "shikkhanova@gmail.com")
      .toLowerCase()
      .trim();

    if (!user && emailTrimmed === adminEnvEmail) {
      user = await prisma.user.upsert({
        where: { email: adminEnvEmail },
        update: {},
        create: {
          name: "নীলফামারী ক্যাডেট একাডেমি অ্যাডমিন (Nilphamari Cadet Academy Admin)",
          email: adminEnvEmail,
          password: "master_admin_placeholder",
          role: "ADMIN",
          phone: process.env.NEXT_PUBLIC_PHONE || "01723464173",
        },
        select: { id: true, name: true, email: true },
      });
    }

    if (!user) {
      return NextResponse.json(
        { error: "এই ইমেইল ঠিকানায় কোনো নিবন্ধিত অ্যাকাউন্ট পাওয়া যায়নি।" },
        { status: 404 },
      );
    }

    if (!isMailConfigured()) {
      return NextResponse.json(
        {
          error:
            "ইমেইল সার্ভিস এখনো কনফিগার করা হয়নি। অনুগ্রহ করে .env ফাইলে GMAIL_USER ও GMAIL_PASS (অথবা RESEND_API_KEY) সেট করুন।",
        },
        { status: 500 },
      );
    }

    const recipientName = user.name || "সম্মানিত ব্যবহারকারী";

    // Generate 6-digit random OTP code with 2 minutes expiry (matching MerxoDev)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000);

    await deleteResetTokensForEmail(emailTrimmed);
    await createResetToken(emailTrimmed, code, expiresAt);

    const delivery = await sendBrandEmail({
      to: emailTrimmed,
      subject: `${code} হলো আপনার নীলফামারী ক্যাডেট একাডেমি পাসওয়ার্ড রিসেট ভেরিফিকেশন কোড`,
      text: `প্রিয় ${recipientName},\n\nআপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টের পাসওয়ার্ড রিসেট কোড: ${code}\n\nএই কোডটি ২ মিনিট পর মেয়াদোত্তীর্ণ হবে।\n\nআপনি এই রিকোয়েস্ট না করে থাকলে ইমেইলটি এড়িয়ে যান।`,
      buildHtml: (useCid) =>
        renderOtpSecurityEmail({
          title: "পাসওয়ার্ড রিসেট ভেরিফিকেশন",
          badgeText: "Account Recovery",
          recipientName,
          introText:
            "আপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টের পাসওয়ার্ড রিসেট করার অনুরোধ পাওয়া গেছে। পাসওয়ার্ড পরিবর্তন সম্পন্ন করতে নিচের ৬ ডিজিটের ভেরিফিকেশন কোডটি ব্যবহার করুন:",
          code,
          expiryMinutes: 2,
          footerWarning:
            "আপনি যদি পাসওয়ার্ড রিসেটের অনুরোধ না করে থাকেন, তবে অনুগ্রহ করে এই ইমেইলটি এড়িয়ে যান। আপনার পাসওয়ার্ড অপরিবর্তিত থাকবে এবং অ্যাকাউন্ট নিরাপদ আছে।",
          useCid,
        }),
    });

    if (!delivery.sent) {
      return NextResponse.json(
        {
          error:
            delivery.error ||
            "ভেরিফিকেশন কোড পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      message:
        "আপনার ইমেইল ঠিকানায় ৬ ডিজিটের একটি ভেরিফিকেশন কোড পাঠানো হয়েছে।",
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error
        ? error.message
        : "Failed to send verification code.";
    console.error("Error sending reset code:", error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
