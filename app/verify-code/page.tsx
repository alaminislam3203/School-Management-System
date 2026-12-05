"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import {
  FiArrowRight,
  FiAlertCircle,
  FiCheckCircle,
  FiRotateCw,
  FiEdit3,
} from "react-icons/fi";
import RecoveryShell from "@/components/auth/RecoveryShell";

function VerifyCodeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/account");
    }
  }, [status, router]);

  const [email, setEmail] = useState(emailParam);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(120);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [emailParam]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  const fullCode = digits.join("");

  const handleVerify = async (codeToVerify?: string) => {
    const code = codeToVerify || fullCode;
    if (!email || !email.includes("@")) {
      const msg = "সঠিক ইমেইল ঠিকানা পাওয়া যায়নি।";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (code.length !== 6) {
      const msg = "অনুগ্রহ করে ৬ ডিজিটের সম্পূর্ণ ভেরিফিকেশন কোডটি লিখুন।";
      setError(msg);
      toast.error(msg);
      return;
    }

    setError("");
    setVerifying(true);

    try {
      const res = await fetch("/api/auth/verify-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          code: code.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "কোড যাচাই করা যায়নি।");
      }

      const okMsg =
        data.message ||
        "কোড সফলভাবে যাচাই হয়েছে! পাসওয়ার্ড সেটআপ খোলা হচ্ছে...";
      setSuccessMessage(okMsg);
      toast.success("কোড যাচাই সফল হয়েছে!");
      setTimeout(() => {
        router.push(
          `/reset-password?email=${encodeURIComponent(
            email.trim(),
          )}&code=${encodeURIComponent(code.trim())}`,
        );
      }, 600);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : "যাচাই ব্যর্থ হয়েছে। অনুগ্রহ করে কোডটি পরীক্ষা করুন।";
      setError(errMsg);
      toast.error(errMsg);
      setVerifying(false);
    }
  };

  const handlePastedText = (rawText: string) => {
    const cleaned = rawText.replace(/\D/g, "").slice(0, 6);
    if (!cleaned) return;

    const nextDigits = ["", "", "", "", "", ""];
    for (let i = 0; i < 6; i++) {
      nextDigits[i] = cleaned[i] || "";
    }
    setDigits(nextDigits);
    setError("");

    const focusIndex = Math.min(cleaned.length, 5);
    inputsRef.current[focusIndex]?.focus();

    if (cleaned.length === 6) {
      handleVerify(cleaned);
    }
  };

  const handleChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      const nextDigits = [...digits];
      nextDigits[index] = "";
      setDigits(nextDigits);
      return;
    }

    if (cleaned.length > 1) {
      handlePastedText(cleaned);
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = cleaned[0];
    setDigits(nextDigits);
    setError("");

    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    const candidateCode = nextDigits.join("");
    if (candidateCode.length === 6) {
      handleVerify(candidateCode);
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    handlePastedText(pastedData);
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || !email) return;
    setError("");
    setSuccessMessage("");
    setResending(true);

    try {
      const res = await fetch("/api/auth/send-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "কোড পুনরায় পাঠানো যায়নি।");
      }

      const okMsg = "আপনার ইমেইলে নতুন ৬ ডিজিটের কোড পাঠানো হয়েছে।";
      setSuccessMessage(okMsg);
      toast.success(okMsg);
      setResendCooldown(120);
      setDigits(["", "", "", "", "", ""]);
      inputsRef.current[0]?.focus();
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "কোড পুনরায় পাঠানো যায়নি।";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setResending(false);
    }
  };

  if (status === "loading" || status === "authenticated") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#C8102E] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <RecoveryShell
      step={2}
      stepTitle="ধাপ ২/৩: ৬ ডিজিট কোড যাচাই"
      heroTitleStart="আপনার ইমেইল"
      heroTitleAccent="OTP যাচাই করুন"
      heroDescription="আপনার ইমেইলে পাঠানো ৬ ডিজিটের ভেরিফিকেশন কোডটি নিচের বক্সগুলোতে লিখুন অথবা পেস্ট করুন। কোডটির মেয়াদ ২ মিনিট।"
    >
      <div className="text-center mb-5">
        <h2 className="text-xl sm:text-2xl font-black text-[#0A1E3C]">
          ভেরিফিকেশন কোড লিখুন
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          কোড পাঠানো হয়েছে:{" "}
          <span className="font-mono font-bold text-[#0F2C59]">
            {email || "আপনার ইমেইলে"}
          </span>
        </p>
        <Link
          href={`/forgot-password?email=${encodeURIComponent(email)}`}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C8102E] hover:underline mt-1"
        >
          <FiEdit3 className="w-3 h-3" />
          <span>ইমেইল পরিবর্তন করুন</span>
        </Link>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2">
          <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="mb-4 p-3 rounded-xl bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs font-bold flex items-start gap-2">
          <FiCheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleVerify();
        }}
        className="space-y-5"
      >
        {/* 6 Individual OTP Digit Boxes */}
        <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputsRef.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              disabled={verifying}
              aria-label={`OTP digit ${idx + 1}`}
              className="w-full h-12 sm:h-14 text-center text-xl sm:text-2xl font-black font-mono rounded-xl border-2 border-slate-200 bg-slate-50 text-[#0A1E3C] focus:outline-none focus:border-[#0F2C59] focus:bg-white focus:ring-2 focus:ring-[#0F2C59]/15 transition"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={verifying || fullCode.length !== 6}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#C8102E] to-[#a00c24] hover:brightness-110 text-white font-bold text-sm shadow-nova transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          <span>{verifying ? "যাচাই হচ্ছে..." : "কোড যাচাই করুন"}</span>
          {!verifying && <FiArrowRight className="w-4 h-4" />}
        </button>
      </form>

      {/* Resend Timer */}
      <div className="mt-5 pt-4 border-t border-slate-100 text-center space-y-2">
        <p className="text-xs text-slate-500">কোড পাননি বা মেয়াদ শেষ হয়েছে?</p>
        <button
          type="button"
          onClick={handleResend}
          disabled={resendCooldown > 0 || resending || !email}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2C59] hover:text-[#C8102E] disabled:text-slate-400 transition cursor-pointer disabled:cursor-not-allowed"
        >
          <FiRotateCw
            className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`}
          />
          {resendCooldown > 0 ? (
            <span>
              পুনরায় কোড পাঠান ({Math.floor(resendCooldown / 60)}:
              {String(resendCooldown % 60).padStart(2, "0")})
            </span>
          ) : (
            <span>{resending ? "পাঠানো হচ্ছে..." : "নতুন কোড পাঠান"}</span>
          )}
        </button>
      </div>
    </RecoveryShell>
  );
}

export default function VerifyCodePage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm font-bold text-slate-500">
          লোড হচ্ছে...
        </div>
      }
    >
      <VerifyCodeContent />
    </Suspense>
  );
}
