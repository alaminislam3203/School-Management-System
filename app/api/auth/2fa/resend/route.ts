import { NextResponse } from "next/server";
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

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`resend-2fa:${clientIp}`, {
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.success) {
      return NextResponse.json(
        {
          error:
            "অনেকবার কোড চাওয়া হয়েছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    const body = (await request.json().catch(() => ({}))) as { email?: string };
    const email = String(body.email || "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "ইমেইল প্রয়োজন" }, { status: 400 });
    }

    const sec = await getUserSecurityState(email);
    if (!sec.twoFactorEnabled) {
      return NextResponse.json(
        { error: "এই অ্যাকাউন্টে ২FA চালু নেই" },
        { status: 400 }
      );
    }

    const user = await prisma.user
      .findUnique({ where: { email }, select: { name: true } })
      .catch(() => null);
    const recipientName = user?.name || "নীলফামারী ক্যাডেট একাডেমি ব্যবহারকারী";

    if (!isMailConfigured()) {
      return NextResponse.json(
        { error: "ইমেইল সার্ভিস কনফিগার করা নেই" },
        { status: 500 }
      );
    }

    const code = await issueTwoFactorToken(email, 2);

    const delivery = await sendBrandEmail({
      to: email,
      subject: `${code} হলো আপনার নতুন নীলফামারী ক্যাডেট একাডেমি ২FA ভেরিফিকেশন কোড`,
      text: `প্রিয় ${recipientName},\n\nআপনার নতুন ২FA কোড: ${code}\nমেয়াদ: ২ মিনিট।`,
      buildHtml: (useCid) =>
        renderOtpSecurityEmail({
          title: "নতুন ২FA ভেরিফিকেশন কোড",
          badgeText: "2FA Resend Request",
          recipientName,
          introText:
            "আপনার অনুরোধে নতুন একটি ৬ ডিজিটের ২FA ভেরিফিকেশন কোড পাঠানো হলো:",
          code,
          expiryMinutes: 2,
          footerWarning:
            "আপনি যদি এই কোডের অনুরোধ না করে থাকেন, তবে অনুগ্রহ করে আপনার পাসওয়ার্ড নিরাপদ করুন।",
          useCid,
        }),
    });

    if (!delivery.sent) {
      return NextResponse.json(
        { error: "নতুন কোড পাঠানো যায়নি" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "নতুন ৬ ডিজিটের ২FA কোড ইমেইলে পাঠানো হয়েছে।",
    });
  } catch (err) {
    console.error("[2FA resend] error:", err);
    return NextResponse.json(
      { error: "কোড পুনরায় পাঠাতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}
