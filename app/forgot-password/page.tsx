"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import {
  FiMail,
  FiArrowRight,
  FiAlertCircle,
  FiCheckCircle,
  FiArrowLeft,
} from "react-icons/fi";
import RecoveryShell from "@/components/auth/RecoveryShell";

function ForgotPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/account");
    }
  }, [status, router]);

  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    const cleanEmail = email.trim();
    if (!cleanEmail || !/\S+@\S+\.\S+/.test(cleanEmail)) {
      const msg = "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা প্রদান করুন।";
      setError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error || "ভেরিফিকেশন কোড পাঠাতে সমস্যা হয়েছে।"
        );
      }

      const okMsg =
        data.message ||
        "ভেরিফিকেশন কোড পাঠানো হয়েছে! আপনার ইমেইল ইনবক্স চেক করুন।";
      setSuccessMessage(okMsg);
      toast.success(okMsg);
      setTimeout(() => {
        router.push(
          `/verify-code?email=${encodeURIComponent(cleanEmail)}`
        );
      }, 700);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : "কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || status === "authenticated") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#0F2C59] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <RecoveryShell
      step={1}
      stepTitle="ধাপ ১/৩: ইমেইল যাচাই"
      heroTitleStart="আপনার অ্যাকাউন্ট"
      heroTitleAccent="নিরাপদে পুনরুদ্ধার করুন"
      heroDescription="পাসওয়ার্ড ভুলে গেছেন? কোনো চিন্তা নেই! আপনার নিবন্ধিত ইমেইলে আমরা ৬ ডিজিটের একটি সুরক্ষিত ভেরিফিকেশন কোড পাঠিয়ে দেব।"
    >
      <div className="text-center mb-6">
        <h2 className="text-xl sm:text-2xl font-black text-[#0A1E3C]">
          পাসওয়ার্ড ভুলে গেছেন?
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          আপনার নিবন্ধিত ইমেইল লিখুন, আমরা ৬ ডিজিটের OTP কোড পাঠাব।
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2">
          <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-start gap-2">
          <FiCheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSendCode} className="space-y-4">
        <div>
          <label
            htmlFor="reset-email"
            className="block text-xs font-bold text-slate-700 mb-1.5"
          >
            নিবন্ধিত ইমেইল ঠিকানা
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <FiMail className="w-4 h-4" />
            </span>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@gmail.com"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 bg-slate-50/70 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#0F2C59] focus:ring-2 focus:ring-[#0F2C59]/10 focus:bg-white transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#051e36] to-[#0F2C59] hover:from-[#092d50] hover:to-[#163E7A] text-white font-bold text-sm shadow-brand transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          <span>{loading ? "কোড পাঠানো হচ্ছে..." : "ভেরিফিকেশন কোড পাঠান"}</span>
          {!loading && <FiArrowRight className="w-4 h-4" />}
        </button>
      </form>

      <div className="mt-6 pt-4 border-t border-slate-100 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2C59] hover:text-[#C8102E] transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>লগইন পেজে ফিরে যান</span>
        </Link>
      </div>
    </RecoveryShell>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm font-bold text-slate-500">
          লোড হচ্ছে...
        </div>
      }
    >
      <ForgotPasswordContent />
    </Suspense>
  );
}
