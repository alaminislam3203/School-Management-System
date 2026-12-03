import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { findValidResetToken } from "@/lib/passwordResetStore";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`verify-reset-code:${clientIp}`, {
      limit: 15,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateCheck.success) {
      return NextResponse.json(
        {
          error:
            "অনেকবার চেষ্টা করা হয়েছে। অনুগ্রহ করে কয়েক মিনিট পর আবার চেষ্টা করুন।",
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

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "সঠিক ইমেইল ঠিকানা প্রদান করুন।" },
        { status: 400 }
      );
    }

    if (!code || typeof code !== "string" || code.trim().length !== 6) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে ৬ ডিজিটের ভেরিফিকেশন কোডটি প্রদান করুন।" },
        { status: 400 }
      );
    }

    const validToken = await findValidResetToken(email, code);

    if (!validToken) {
      return NextResponse.json(
        {
          error:
            "কোডটি সঠিক নয় অথবা মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে ইমেইল চেক করুন অথবা নতুন কোড পাঠান।",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "কোড সফলভাবে যাচাই হয়েছে! এখন নতুন পাসওয়ার্ড সেট করুন।",
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to verify code.";
    console.error("Verify Code Error:", error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
