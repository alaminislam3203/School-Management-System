import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  renderOtpSecurityEmail,
  sendBrandEmail,
  isMailConfigured,
} from "@/lib/templates/brandEmailLayout";
import {
  getUserSecurityState,
  issueTwoFactorToken,
  verifyAndConsumeTwoFactorToken,
  setUserTwoFactorEnabled,
  clearTwoFactorTokens,
} from "@/lib/twoFactorStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "অননুমোদিত" }, { status: 401 });
    }

    const sec = await getUserSecurityState(session.user.email);
    return NextResponse.json({
      enabled: sec.twoFactorEnabled,
      email: session.user.email,
    });
  } catch (err) {
    console.error("[/api/account/2fa GET] error:", err);
    return NextResponse.json(
      { error: "২FA স্ট্যাটাস লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "অননুমোদিত" }, { status: 401 });
    }

    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`account-2fa:${clientIp}`, {
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.success) {
      return NextResponse.json(
        { error: "অনেক বেশি অনুরোধ পাঠানো হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।" },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
      code?: string;
    };

    const email = session.user.email.toLowerCase().trim();
    const recipientName = session.user.name || "নীলফামারী ক্যাডেট একাডেমি ব্যবহারকারী";
    const userRole = (
      session.user.role === "ADMIN" || session.user.role === "TEACHER"
        ? session.user.role
        : "STUDENT"
    ) as "ADMIN" | "TEACHER" | "STUDENT";

    if (body.action === "send-setup-code") {
      if (!isMailConfigured()) {
        return NextResponse.json(
          {
            error:
              "ইমেইল সার্ভিস কনফিগার করা নেই (.env-তে GMAIL_USER/GMAIL_PASS বা RESEND_API_KEY প্রয়োজন)।",
          },
          { status: 500 }
        );
      }

      const code = await issueTwoFactorToken(email, 2);
      const delivery = await sendBrandEmail({
        to: email,
        subject: `${code} হলো আপনার নীলফামারী ক্যাডেট একাডেমি ২FA চালু করার ভেরিফিকেশন কোড`,
        text: `প্রিয় ${recipientName},\n\nআপনার ২FA সক্রিয় করার কোড: ${code}\nমেয়াদ: ২ মিনিট।`,
        buildHtml: (useCid) =>
          renderOtpSecurityEmail({
            title: "টু-ফ্যাক্টর অথেনটিকেশন (2FA) সেটআপ",
            badgeText: "2FA Activation",
            recipientName,
            introText:
              "আপনার অ্যাকাউন্টে টু-ফ্যাক্টর নিরাপত্তা (2FA) চালু করতে নিচের ৬ ডিজিটের কোডটি প্রবেশ করান:",
            code,
            expiryMinutes: 2,
            footerWarning:
              "এই কোডটি কারো সাথে শেয়ার করবেন না। ২FA চালু থাকলে প্রতিবার লগইনে ইমেইল কোড প্রয়োজন হবে।",
            useCid,
          }),
      });

      if (!delivery.sent) {
        return NextResponse.json(
          { error: "ইমেইলে কোড পাঠানো যায়নি। অনুগ্রহ করে পরে চেষ্টা করুন।" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "২FA সেটআপ কোড আপনার ইমেইলে পাঠানো হয়েছে।",
      });
    }

    if (body.action === "verify-enable") {
      const ok = await verifyAndConsumeTwoFactorToken(email, body.code || "");
      if (!ok) {
        return NextResponse.json(
          { error: "কোডটি ভুল অথবা মেয়াদ শেষ হয়ে গেছে। নতুন কোড নিয়ে চেষ্টা করুন।" },
          { status: 400 }
        );
      }

      await setUserTwoFactorEnabled(email, true, recipientName, userRole);
      return NextResponse.json({
        success: true,
        enabled: true,
        message: "২FA নিরাপত্তা সফলভাবে চালু হয়েছে!",
      });
    }

    if (body.action === "disable") {
      await setUserTwoFactorEnabled(email, false, recipientName, userRole);
      await clearTwoFactorTokens(email);
      return NextResponse.json({
        success: true,
        enabled: false,
        message: "২FA নিরাপত্তা বন্ধ করা হয়েছে।",
      });
    }

    return NextResponse.json({ error: "অবৈধ অ্যাকশন" }, { status: 400 });
  } catch (err) {
    console.error("[/api/account/2fa POST] error:", err);
    return NextResponse.json(
      { error: "২FA আপডেট করা যায়নি" },
      { status: 500 }
    );
  }
}
