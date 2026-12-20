"use client";

import React, { useState, useMemo, useEffect, Suspense, useRef } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield, FiArrowLeft, FiRefreshCw } from "react-icons/fi";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const authError = searchParams.get("error");
  const { data: session, status } = useSession();

  useEffect(() => {
    if (!authError) return;
    if (authError === "AccountSuspended") {
      toast.error("আপনার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত করা হয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন");
    } else if (authError === "OAuthAccountNotLinked" || authError === "OAuthCallback" || authError === "AccessDenied") {
      toast.error("Google দিয়ে লগইন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।");
    }
  }, [authError]);

  // If already logged in, block entry to /login and redirect
  useEffect(() => {
    if (status === "authenticated") {
      router.replace(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const [portalRole, setPortalRole] = useState<"STUDENT" | "TEACHER" | "ADMIN">("STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const redirectByRole = async () => {
    if (callbackUrl && callbackUrl !== "/") {
      router.push(callbackUrl);
      router.refresh();
      return;
    }
    try {
      const sRes = await fetch("/api/auth/session");
      const sData = await sRes.json();
      const r = String(sData?.user?.role || "").toUpperCase();
      if (r === "ADMIN") router.push("/admin");
      else if (r === "TEACHER") router.push("/teacher");
      else router.push("/student");
    } catch {
      router.push("/");
    }
    router.refresh();
  };

  // 2FA Step State
  const [is2FAStep, setIs2FAStep] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => {
      setResendCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const canSubmit = useMemo(() => {
    return email.trim().length >= 3 && password.length >= 6 && !loading;
  }, [email, password, loading]);

  if (status === "authenticated") {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-[#C8102E] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-500">
          হোমপেজে পাঠানো হচ্ছে...
        </p>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const cleanEmail = email.trim();
    if (cleanEmail.length < 3) {
      toast.error("অনুগ্রহ করে ইমেইল, Student ID অথবা মোবাইল নম্বর লিখুন");
      setLoading(false);
      return;
    }

    if (!password || password.length < 6) {
      toast.error("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
      setLoading(false);
      return;
    }

    try {
      const checkRes = await fetch("/api/auth/2fa/login-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const checkData = await checkRes.json().catch(() => ({}));
      if (!checkRes.ok) {
        toast.error(checkData.error || "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়");
        setLoading(false);
        return;
      }

      if (checkData.requires2FA) {
        setIs2FAStep(true);
        setOtpDigits(["", "", "", "", "", ""]);
        setResendCooldown(120);
        setLoading(false);
        toast.success(
          checkData.message ||
            "আপনার ইমেইলে ৬ ডিজিটের ২FA ভেরিফিকেশন কোড পাঠানো হয়েছে!"
        );
        setTimeout(() => otpInputRefs.current[0]?.focus(), 120);
        return;
      }

      const res = await signIn("credentials", {
        redirect: false,
        email: cleanEmail,
        password,
      });

      if (res?.error) {
        const errorMsg =
          res.error === "CredentialsSignin"
            ? "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়"
            : res.error || "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়";
        toast.error(errorMsg);
        setLoading(false);
      } else {
        toast.success("স্বাগতম! লগইন সফল হয়েছে।");
        await redirectByRole();
      }
    } catch (err: any) {
      const msg = err?.message || "লগইন করতে সমস্যা হয়েছে";
      toast.error(msg);
      setLoading(false);
    }
  };

  const handleVerify2FALogin = async (codeOverride?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const code = codeOverride || otpDigits.join("");
    if (code.length !== 6) {
      toast.error("অনুগ্রহ করে ৬ ডিজিটের কোডটি সম্পূর্ণ লিখুন");
      return;
    }

    setLoading(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: cleanEmail,
        password,
        twoFactorCode: code,
      });

      if (res?.error) {
        toast.error(
          res.error === "CredentialsSignin"
            ? "২FA ভেরিফিকেশন কোড সঠিক নয় বা মেয়াদ শেষ হয়েছে"
            : res.error
        );
        setLoading(false);
      } else {
        toast.success("২FA ভেরিফিকেশন সফল! স্বাগতম।");
        await redirectByRole();
      }
    } catch {
      toast.error("যাচাই করতে সমস্যা হয়েছে");
      setLoading(false);
    }
  };

  const handleResend2FA = async () => {
    if (resendCooldown > 0 || resending) return;
    setResending(true);
    try {
      const res = await fetch("/api/auth/2fa/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "নতুন কোড পাঠানো যায়নি");
        return;
      }
      setResendCooldown(120);
      setOtpDigits(["", "", "", "", "", ""]);
      toast.success("নতুন ৬ ডিজিটের কোড আপনার ইমেইলে পাঠানো হয়েছে");
      setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setResending(false);
    }
  };

  const handleOtpDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, "");
    if (!clean) {
      const next = [...otpDigits];
      next[idx] = "";
      setOtpDigits(next);
      return;
    }
    if (clean.length > 1) {
      const arr = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      arr.forEach((d, i) => {
        next[i] = d;
      });
      setOtpDigits(next);
      if (arr.length === 6) {
        handleVerify2FALogin(next.join(""));
      } else {
        otpInputRefs.current[Math.min(5, arr.length)]?.focus();
      }
      return;
    }
    const next = [...otpDigits];
    next[idx] = clean;
    setOtpDigits(next);
    if (idx < 5) {
      otpInputRefs.current[idx + 1]?.focus();
    } else if (next.every((x) => x.length === 1)) {
      handleVerify2FALogin(next.join(""));
    }
  };

  const handleOtpKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      otpInputRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      otpInputRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < 5) {
      otpInputRefs.current[idx + 1]?.focus();
    }
  };

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto px-5 py-10">
        <div className="max-w-[500px] mx-auto rounded-2xl overflow-hidden">
          {/* Card Header matching Merxo Hub structure */}
          <div className="px-6 pt-6 text-center">
            <div className="inline-block mb-3">
              <span className="text-xs font-bold tracking-widest text-white px-4 py-2 rounded-full bg-[#772B91]">
                নীলফামারী ক্যাডেট একাডেমি পোর্টাল
              </span>
            </div>
            <h2 className="text-3xl font-black text-[#772B91]">লগইন</h2>
            <div className="grid grid-cols-3 gap-1.5 mt-4 p-1 rounded-xl bg-slate-100 border border-slate-200">
              {[
                { id: "STUDENT", label: "শিক্ষার্থী" },
                { id: "TEACHER", label: "শিক্ষক" },
                { id: "ADMIN", label: "অ্যাডমিন" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPortalRole(tab.id as any)}
                  className={`py-2 rounded-lg text-xs font-bold transition ${
                    portalRole === tab.id
                      ? "bg-[#772B91] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label} লগইন
                </button>
              ))}
            </div>
            {callbackUrl && callbackUrl !== "/" && (
              <p className="text-sm text-gray-600 mt-2 font-mono">
                রিডাইরেক্ট হবে: {callbackUrl}
              </p>
            )}
          </div>

          {/* Card Body & Form */}
          <div className="p-6 border-t border-gray-100">
            {is2FAStep ? (
              <div className="space-y-5">
                <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-4 text-center space-y-1.5">
                  <div className="w-10 h-10 rounded-full bg-[#0F2C59] text-white flex items-center justify-center mx-auto">
                    <FiShield className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-black text-[#0F2C59]">
                    টু-ফ্যাক্টর ভেরিফিকেশন (2FA)
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    আপনার <span className="font-mono font-bold text-[#0F2C59]">{email}</span> ইমেইলে পাঠানো ৬ ডিজিটের কোডটি প্রবেশ করান (মেয়াদ ২ মিনিট):
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-11 h-12 sm:w-12 sm:h-13 text-center text-lg font-black font-mono rounded-xl border-2 border-slate-200 focus:border-[#0F2C59] focus:ring-2 focus:ring-[#0F2C59]/15 bg-slate-50 focus:bg-white text-[#0F2C59] focus:outline-none transition"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  disabled={loading || otpDigits.join("").length !== 6}
                  onClick={() => handleVerify2FALogin()}
                  className="bg-[#0F2C59] hover:bg-[#772B91] p-2.5 rounded text-white w-full disabled:opacity-50 font-semibold transition cursor-pointer"
                >
                  {loading ? "যাচাই হচ্ছে..." : "ভেরিফাই ও লগইন করুন"}
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIs2FAStep(false);
                      setOtpDigits(["", "", "", "", "", ""]);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-[#0F2C59] cursor-pointer"
                  >
                    <FiArrowLeft /> ফিরে যান
                  </button>

                  <button
                    type="button"
                    disabled={resendCooldown > 0 || resending}
                    onClick={handleResend2FA}
                    className="inline-flex items-center gap-1 font-bold text-[#C8102E] hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    <FiRefreshCw className={resending ? "animate-spin" : ""} />
                    {resendCooldown > 0
                      ? `পুনরায় পাঠান (${resendCooldown}s)`
                      : "নতুন কোড পাঠান"}
                  </button>
                </div>
              </div>
            ) : (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              {/* Email Input with exact FiMail icon */}
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                  <FiMail />
                </span>
                <input
                  type="text"
                  placeholder={
                    portalRole === "STUDENT"
                      ? "Student ID (STU-...), মোবাইল অথবা ইমেইল"
                      : "ইমেইল অথবা মোবাইল নম্বর"
                  }
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#ccc] rounded-[5px] p-[10px] text-sm bg-transparent focus:outline-none focus:border-[#772B91] transition"
                  style={{ paddingLeft: "34px" }}
                />
              </div>

              {/* Password Input with exact FiLock icon and FiEye / FiEyeOff toggle */}
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                  <FiLock />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="পাসওয়ার্ড"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-[#ccc] rounded-[5px] p-[10px] text-sm bg-transparent focus:outline-none focus:border-[#0F2C59] transition"
                  style={{ paddingLeft: "34px", paddingRight: "40px" }}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>

              {/* Remember Me and Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="accent-[#0F2C59] cursor-pointer"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>মনে রাখুন</span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[#C8102E] text-sm hover:underline font-medium"
                >
                  পাসওয়ার্ড ভুলে গেছেন?
                </Link>
              </div>

              {/* Submit Button */}
              <button
                className="bg-[#772B91] hover:bg-[#5e2173] p-2.5 rounded text-white w-full disabled:opacity-50 font-semibold transition cursor-pointer disabled:cursor-not-allowed"
                type="submit"
                disabled={!canSubmit}
              >
                {loading ? "যাচাই হচ্ছে..." : "লগইন করুন"}
              </button>
            </form>
            )}

            {!is2FAStep && (
              <>
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-xs text-gray-500">অথবা</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
                <GoogleAuthButton
                  label="Google দিয়ে লগইন করুন"
                  callbackUrl={callbackUrl}
                />
              </>
            )}

            {/* Registration Link */}
            <div className="flex flex-col items-center justify-center gap-2 mt-4 text-sm text-gray-600">
              <div className="flex items-center gap-1.5">
                <p>অ্যাকাউন্ট নেই?</p>
                <Link
                  href="/register"
                  className="text-[#C8102E] font-semibold hover:underline"
                >
                  শিক্ষার্থী রেজিস্ট্রেশন
                </Link>
              </div>
              <div className="pt-3 border-t border-slate-100 w-full flex flex-wrap items-center justify-center gap-2">
                <Link
                  href="/admission"
                  className="inline-flex items-center gap-1.5 text-xs text-white font-bold bg-[#772B91] hover:bg-[#5e2173] px-3.5 py-1.5 rounded-lg transition"
                >
                  নতুন ভর্তি আবেদন করুন
                </Link>
                <Link
                  href="/admission/makePayment"
                  className="inline-flex items-center gap-1.5 text-xs text-[#772B91] font-bold bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg border border-purple-200 transition"
                >
                  ভর্তি ফি পেমেন্ট
                </Link>
                <Link
                  href="/admission/getAdmitCard"
                  className="inline-flex items-center gap-1.5 text-xs text-slate-700 font-bold bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition"
                >
                  প্রবেশপত্র
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={<p className="text-center py-10 text-gray-500">লোড হচ্ছে...</p>}
    >
      <LoginFormInner />
    </Suspense>
  );
}
