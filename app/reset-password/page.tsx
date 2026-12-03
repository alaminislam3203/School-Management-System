"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import {
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import RecoveryShell from "@/components/auth/RecoveryShell";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const code = searchParams.get("code") || "";
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/account");
    }
  }, [status, router]);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const isMissingVerification = !email || !code || code.length !== 6;

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 6) {
      const msg = "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (newPassword !== confirmPassword) {
      const msg = "পাসওয়ার্ড দুটি মিলছে না। অনুগ্রহ করে আবার লিখুন।";
      setError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          code: code.trim(),
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "পাসওয়ার্ড আপডেট করা যায়নি।");
      }

      setIsSuccess(true);
      toast.success("পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এখন লগইন করতে পারেন।");
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : "পাসওয়ার্ড আপডেট ব্যর্থ হয়েছে। আবার চেষ্টা করুন।";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || status === "authenticated") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <RecoveryShell
      step={3}
      stepTitle="ধাপ ৩/৩: নতুন পাসওয়ার্ড সেট"
      heroTitleStart="তৈরি করুন আপনার"
      heroTitleAccent="নতুন পাসওয়ার্ড"
      heroDescription="ভেরিফিকেশন কোড নিশ্চিত হয়েছে। এখন একটি শক্তিশালী নতুন পাসওয়ার্ড দিয়ে আপনার অ্যাকাউন্ট রিকভারি সম্পন্ন করুন।"
    >
      {isMissingVerification && !isSuccess ? (
        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center text-2xl">
            <FiAlertCircle />
          </div>
          <h3 className="text-base font-black text-slate-800">
            ভেরিফিকেশন প্রয়োজন
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            ভেরিফিকেশন সেশন মেয়াদোত্তীর্ণ হয়েছে অথবা কোড পাওয়া যায়নি। অনুগ্রহ করে
            ইমেইল ধাপ থেকে আবার শুরু করুন।
          </p>
          <Link
            href="/forgot-password"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2C59] hover:bg-[#051e36] text-white font-bold text-xs shadow-sm transition"
          >
            <span>পুনরায় শুরু করুন</span>
            <FiArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : isSuccess ? (
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl">
            <FiCheckCircle />
          </div>
          <h3 className="text-lg font-black text-slate-900">
            পাসওয়ার্ড আপডেট সম্পন্ন!
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            আপনার অ্যাকাউন্টের পাসওয়ার্ড সফলভাবে রিসেট হয়েছে এবং ইমেইলে নিশ্চিতকরণ
            বার্তা পাঠানো হয়েছে।
          </p>
          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#051e36] to-[#0F2C59] text-white font-bold text-sm shadow-brand transition"
          >
            <span>এখনই লগইন করুন</span>
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          <div className="text-center mb-6">
            <h2 className="text-xl sm:text-2xl font-black text-[#0A1E3C]">
              নতুন পাসওয়ার্ড সেট করুন
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-mono truncate">
              {email}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2">
              <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <FiLock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 bg-slate-50/70 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#0F2C59] focus:ring-2 focus:ring-[#0F2C59]/10 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                নতুন পাসওয়ার্ড নিশ্চিত করুন
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <FiLock className="w-4 h-4" />
                </span>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 bg-slate-50/70 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#0F2C59] focus:ring-2 focus:ring-[#0F2C59]/10 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#051e36] to-[#0F2C59] hover:from-[#092d50] hover:to-[#163E7A] text-white font-bold text-sm shadow-brand transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <span>
                {loading ? "আপডেট হচ্ছে..." : "নতুন পাসওয়ার্ড সেভ করুন"}
              </span>
              {!loading && <FiArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </>
      )}
    </RecoveryShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm font-bold text-slate-500">
          লোড হচ্ছে...
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
