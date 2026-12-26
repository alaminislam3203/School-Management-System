import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  renderOtpSecurityEmail,
  sendBrandEmail,
  isMailConfigured,
} from "@/lib/templates/brandEmailLayout";
import {
  getUserSecurityState,
  issueTwoFactorToken,
} from "@/lib/twoFactorStore";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`login-check-2fa:${clientIp}`, {
      limit: 15,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.success) {
      return NextResponse.json(
        {
          error:
            "অনেক বেশি লগইন চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
    };
    const rawIdentifier = String(body.email || "").trim();
    let email = rawIdentifier.toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "দয়া করে ইমেইল/আইডি এবং পাসওয়ার্ড প্রদান করুন" },
        { status: 400 }
      );
    }

    if (!email.includes("@")) {
      try {
        if (email.startsWith("stu-")) {
          const stu = await prisma.schoolStudent.findUnique({
            where: { studentId: rawIdentifier.toUpperCase() },
          });
          if (stu?.userId) {
            const u = await prisma.user.findUnique({ where: { id: stu.userId } });
            if (u?.email) email = u.email.toLowerCase();
          } else if (stu) {
            email = `${stu.studentId.toLowerCase()}@student.ncasn.com`;
          }
        } else {
          const uByPhone = await prisma.user.findFirst({
            where: { phone: rawIdentifier },
          });
          if (uByPhone?.email) email = uByPhone.email.toLowerCase();
        }
      } catch (lookupErr) {
        console.warn("[2FA login-check] identifier lookup warning:", lookupErr);
      }
    }

    const adminEmail = (process.env.ADMIN_EMAIL || "ncasn2019@gmail.com")
      .toLowerCase()
      .trim();
    const adminPassword = process.env.ADMIN_PASSWORD;

    let isValidCredentials = false;
    let recipientName = "নীলফামারী ক্যাডেট একাডেমি ব্যবহারকারী";

    if (adminPassword && email === adminEmail && password === adminPassword) {
      isValidCredentials = true;
      recipientName = "নীলফামারী ক্যাডেট একাডেমি অ্যাডমিন";
    } else {
      let user: { id: string; name: string; password: string } | null = null;
      try {
        user = await prisma.user.findUnique({
          where: { email },
          select: { id: true, name: true, password: true },
        });
      } catch (dbErr) {
        console.error("[2FA login-check] DB user lookup error:", dbErr);
        return NextResponse.json(
          { error: "ডাটাবেস সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে একটু পর আবার চেষ্টা করুন।" },
          { status: 503 }
        );
      }

      if (!user) {
        return NextResponse.json(
          { error: "এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি" },
          { status: 401 }
        );
      }

      if (!user.password) {
        return NextResponse.json(
          { error: "এই অ্যাকাউন্টে পাসওয়ার্ড সেট করা নেই। অনুগ্রহ করে Google দিয়ে লগইন করুন।" },
          { status: 401 }
        );
      }

      const sec = await getUserSecurityState(email);
      if (!sec.isActive) {
        return NextResponse.json(
          {
            error:
              "আপনার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত (Suspended) করা হয়েছে। সহায়তার জন্য অ্যাডমিনের সাথে যোগাযোগ করুন।",
          },
          { status: 403 }
        );
      }

      const ok = await bcrypt.compare(password, user.password);
      if (!ok) {
        return NextResponse.json(
          { error: "ভুল পাসওয়ার্ড! আবার চেষ্টা করুন" },
          { status: 401 }
        );
      }

      isValidCredentials = true;
      recipientName = user.name || recipientName;
    }

    if (!isValidCredentials) {
      return NextResponse.json(
        { error: "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়" },
        { status: 401 }
      );
    }

    const sec = await getUserSecurityState(email);
    if (!sec.twoFactorEnabled) {
      return NextResponse.json({ requires2FA: false });
    }

    if (!isMailConfigured()) {
      return NextResponse.json(
        {
          error:
            "২FA চালু আছে কিন্তু ইমেইল সার্ভিস (.env-তে GMAIL_USER/GMAIL_PASS বা RESEND_API_KEY) কনফিগার করা নেই।",
        },
        { status: 500 }
      );
    }

    const code = await issueTwoFactorToken(email, 2);

    const delivery = await sendBrandEmail({
      to: email,
      subject: `${code} হলো আপনার নীলফামারী ক্যাডেট একাডেমি ২FA লগইন ভেরিফিকেশন কোড`,
      text: `প্রিয় ${recipientName},\n\nআপনার নীলফামারী ক্যাডেট একাডেমি লগইন ২FA কোড: ${code}\nএই কোডটি ২ মিনিট পর্যন্ত কার্যকর থাকবে।`,
      buildHtml: (useCid) =>
        renderOtpSecurityEmail({
          title: "টু-ফ্যাক্টর লগইন ভেরিফিকেশন (2FA)",
          badgeText: "2FA Login Security",
          recipientName,
          introText:
            "আপনার অ্যাকাউন্টে টু-ফ্যাক্টর অথেনটিকেশন (2FA) সক্রিয় রয়েছে। নিরাপদে লগইন সম্পন্ন করতে নিচের ৬ ডিজিটের ভেরিফিকেশন কোডটি প্রবেশ করান:",
          code,
          expiryMinutes: 2,
          footerWarning:
            "আপনি যদি লগইন করার চেষ্টা না করে থাকেন, তবে অনুগ্রহ করে অবিলম্বে আপনার পাসওয়ার্ড পরিবর্তন করুন।",
          useCid,
        }),
    });

    if (!delivery.sent) {
      return NextResponse.json(
        { error: "ইমেইলে ২FA কোড পাঠানো যায়নি। আবার চেষ্টা করুন।" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      requires2FA: true,
      email,
      message: "আপনার ইমেইলে ৬ ডিজিটের ২FA ভেরিফিকেশন কোড পাঠানো হয়েছে।",
    });
  } catch (err) {
    console.error("[2FA login-check] error:", err);
    return NextResponse.json(
      { error: "লগইন যাচাই করতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}
