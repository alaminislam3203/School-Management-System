"use client";

import React, { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Mail,
  X,
  Loader2,
  RefreshCw,
} from "lucide-react";

export default function TwoFactorSettingsCard({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [email, setEmail] = useState("");

  // Enable OTP Modal State
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(0);
  const [setupError, setSetupError] = useState("");

  // Disable Confirmation Modal State
  const [disableModalOpen, setDisableModalOpen] = useState(false);
  const [disabling, setDisabling] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/account/2fa", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setEnabled(Boolean(data.enabled));
          setEmail(data.email || "");
        }
      } catch {
        // Silent
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const sendSetupCode = async () => {
    setSendingCode(true);
    setSetupError("");
    try {
      const res = await fetch("/api/account/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send-setup-code" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSetupError(data.error || "কোড পাঠানো যায়নি");
        toast.error(data.error || "কোড পাঠানো যায়নি");
        return false;
      }
      setCooldown(120);
      toast.success("২FA সেটআপ কোড আপনার ইমেইলে পাঠানো হয়েছে");
      return true;
    } catch {
      setSetupError("নেটওয়ার্ক ত্রুটি! আবার চেষ্টা করুন।");
      return false;
    } finally {
      setSendingCode(false);
    }
  };

  const handleOpenEnable = async () => {
    setOtpDigits(["", "", "", "", "", ""]);
    setSetupError("");
    setSetupModalOpen(true);
    const ok = await sendSetupCode();
    if (ok) {
      setTimeout(() => inputRefs.current[0]?.focus(), 120);
    }
  };

  const handleVerifyEnable = async (codeOverride?: string) => {
    const code = codeOverride || otpDigits.join("");
    if (code.length !== 6) {
      setSetupError("৬ ডিজিটের সম্পূর্ণ কোডটি লিখুন");
      return;
    }

    setVerifying(true);
    setSetupError("");
    try {
      const res = await fetch("/api/account/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify-enable", code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSetupError(data.error || "কোডটি সঠিক নয়");
        return;
      }
      setEnabled(true);
      setSetupModalOpen(false);
      toast.success("টু-ফ্যাক্টর অথেনটিকেশন (2FA) সফলভাবে চালু হয়েছে!");
    } catch {
      setSetupError("ভেরিফিকেশন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setVerifying(false);
    }
  };

  const handleDisable2FA = async () => {
    setDisabling(true);
    try {
      const res = await fetch("/api/account/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "disable" }),
      });
      const data = await res.json();
      if (res.ok) {
        setEnabled(false);
        setDisableModalOpen(false);
        toast.success("২FA নিরাপত্তা বন্ধ করা হয়েছে");
      } else {
        toast.error(data.error || "বন্ধ করা যায়নি");
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setDisabling(false);
    }
  };

  const handleDigitChange = (idx: number, val: string) => {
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
        handleVerifyEnable(next.join(""));
      } else {
        inputRefs.current[Math.min(5, arr.length)]?.focus();
      }
      return;
    }
    const next = [...otpDigits];
    next[idx] = clean;
    setOtpDigits(next);
    if (idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    } else if (next.every((x) => x.length === 1)) {
      handleVerifyEnable(next.join(""));
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  return (
    <>
      <div
        className={`bg-white border border-slate-200/90 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          compact ? "p-4 sm:p-5" : "p-5 sm:p-6"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
              enabled
                ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                : "bg-slate-100 border-slate-200 text-[#051e36]"
            }`}
          >
            {enabled ? <ShieldCheck size={22} /> : <Lock size={20} />}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-black text-[#051e36]">
                টু-ফ্যাক্টর অথেনটিকেশন (2FA Security)
              </h3>
              {loading ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                  চেক হচ্ছে...
                </span>
              ) : enabled ? (
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  চালু আছে (Active)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  বন্ধ আছে (Inactive)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
              {enabled
                ? `আপনার অ্যাকাউন্ট (${email || "Email"}) ২FA দ্বারা সুরক্ষিত। প্রতিবার লগইনের সময় আপনার ইমেইলে ৬ ডিজিটের ভেরিফিকেশন কোড যাবে।`
                : "অ্যাকাউন্টের বাড়তি নিরাপত্তার জন্য ২FA চালু করুন। চালু থাকলে প্রতিবার লগইনে ইমেইল OTP কোড ছাড়া কেউ প্রবেশ করতে পারবে না।"}
            </p>
          </div>
        </div>

        <div className="shrink-0 self-start sm:self-center">
          {enabled ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => setDisableModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-[#C8102E] text-[#C8102E] hover:text-white border border-red-200 text-xs font-bold transition cursor-pointer"
            >
              ২FA বন্ধ করুন
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleOpenEnable}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#051e36] to-[#0F2C59] hover:from-[#0F2C59] hover:to-[#C8102E] text-white text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <ShieldCheck size={15} /> ২FA চালু করুন
            </button>
          )}
        </div>
      </div>

      {/* Setup 6-Digit Email OTP Modal */}
      {setupModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#051e36] text-white flex items-center justify-center shrink-0">
                  <Mail size={18} />
                </div>
                <div>
                  <h4 className="text-base font-black text-[#051e36]">
                    ইমেইল ২FA সক্রিয় করুন
                  </h4>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSetupModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              আপনার ইমেইলে একটি ৬ ডিজিটের ভেরিফিকেশন কোড পাঠানো হয়েছে (মেয়াদ ২ মিনিট)। ২FA চালু করতে নিচের বক্সে কোডটি লিখুন:
            </p>

            {setupError && (
              <div className="bg-red-50 border border-red-200 text-[#C8102E] text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-2">
                <ShieldAlert size={14} className="shrink-0" />
                <span>{setupError}</span>
              </div>
            )}

            <div className="flex items-center justify-center gap-2">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-11 h-12 sm:w-12 sm:h-13 text-center text-lg font-black font-mono rounded-xl border-2 border-slate-200 focus:border-[#051e36] focus:ring-2 focus:ring-[#051e36]/15 bg-slate-50 focus:bg-white text-[#051e36] focus:outline-none transition"
                />
              ))}
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                disabled={cooldown > 0 || sendingCode}
                onClick={sendSetupCode}
                className="inline-flex items-center gap-1.5 font-bold text-[#0F2C59] hover:text-[#C8102E] disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  size={13}
                  className={sendingCode ? "animate-spin" : ""}
                />
                {cooldown > 0
                  ? `পুনরায় পাঠান (${cooldown}s)`
                  : "নতুন কোড পাঠান"}
              </button>

              <button
                type="button"
                disabled={verifying || otpDigits.join("").length !== 6}
                onClick={() => handleVerifyEnable()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#051e36] hover:bg-[#0F2C59] text-white font-bold disabled:opacity-50 cursor-pointer"
              >
                {verifying ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> যাচাই হচ্ছে...
                  </>
                ) : (
                  "যাচাই ও চালু করুন"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disable Confirmation Modal */}
      {disableModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h4 className="text-base font-black text-[#C8102E] flex items-center gap-2">
              <ShieldAlert size={18} /> ২FA বন্ধ করতে চান?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              টু-ফ্যাক্টর নিরাপত্তা বন্ধ করলে পরবর্তীতে লগইনের সময় আর ইমেইল ভেরিফিকেশন কোড চাইবে না। আপনি কি নিশ্চিত?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDisableModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={disabling}
                onClick={handleDisable2FA}
                className="px-4 py-2 rounded-xl bg-[#C8102E] text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
              >
                {disabling ? "বন্ধ হচ্ছে..." : "হ্যাঁ, বন্ধ করুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
