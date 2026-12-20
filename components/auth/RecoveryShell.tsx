"use client";

import React from "react";
import Link from "next/link";
import { FiShield, FiLock, FiMail, FiZap, FiKey } from "react-icons/fi";

interface RecoveryShellProps {
  step: 1 | 2 | 3;
  stepTitle: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroDescription: string;
  children: React.ReactNode;
}

export default function RecoveryShell({
  step,
  stepTitle,
  heroTitleStart,
  heroTitleAccent,
  heroDescription,
  children,
}: RecoveryShellProps) {
  const stepBadgeColors =
    step === 1
      ? "bg-[#0F2C59] text-white"
      : step === 2
      ? "bg-[#C8102E] text-white"
      : "bg-emerald-600 text-white";

  const stepTextColor =
    step === 1
      ? "text-[#0F2C59]"
      : step === 2
      ? "text-[#C8102E]"
      : "text-emerald-700";

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-6 sm:-mt-8 -mb-24 lg:-mb-8 px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-24 lg:pb-12 min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#eef3f9] via-[#f6f8fc] to-[#ffffff] relative overflow-hidden">
      {/* Subtle Ambient Nilphamari Cadet Academy Glows */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#0F2C59]/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#C8102E]/[0.05] blur-3xl" />

      <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row items-stretch gap-8 lg:gap-10 py-4 sm:py-8">
        {/* Left Showcase Panel (Desktop) — Nilphamari Cadet Academy Academic Navy Theme */}
        <div className="hidden lg:flex lg:flex-1 flex-col justify-between rounded-3xl p-10 xl:p-12 bg-gradient-to-br from-[#051e36] via-[#092d50] to-[#0f3f6c] text-white shadow-[0_18px_42px_rgba(5,30,54,0.22)] border border-white/15 relative overflow-hidden">
          <div className="pointer-events-none absolute -right-14 -top-14 w-64 h-64 bg-sky-400/15 rounded-full blur-3xl" />
          <div className="pointer-events-none absolute -left-14 -bottom-14 w-56 h-56 bg-[#C8102E]/15 rounded-full blur-3xl" />

          <div className="relative z-10 space-y-6 my-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 text-sky-200 border border-white/15 tracking-wide">
              <FiShield className="text-emerald-300" />
              <span>নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্ট সিকিউরিটি ও রিকভারি</span>
            </div>

            <h1 className="text-3xl xl:text-4xl font-black tracking-tight leading-snug text-white">
              {heroTitleStart}{" "}
              <span className="text-amber-300">{heroTitleAccent}</span>
            </h1>

            <p className="text-sm text-sky-100/85 leading-relaxed max-w-lg">
              {heroDescription}
            </p>

            {/* Security Value Props */}
            <div className="space-y-3.5 pt-2">
              {[
                {
                  icon: FiLock,
                  title: "সুরক্ষিত OTP ভেরিফিকেশন",
                  desc: "২ মিনিটের টাইম-লিমিটসহ এনক্রিপ্টেড ৬ ডিজিটের ভেরিফিকেশন কোড।",
                },
                {
                  icon: FiMail,
                  title: "তাৎক্ষণিক ইমেইল ডেলিভারি",
                  desc: "নিবন্ধিত ইমেইলে সরাসরি নীলফামারী ক্যাডেট একাডেমির অফিসিয়াল ব্র্যান্ডেড OTP ও আপডেট।",
                },
                {
                  icon: FiZap,
                  title: "সহজ ৩ ধাপের রিসেট",
                  desc: "ইমেইল দিন → ৬ ডিজিট কোড যাচাই করুন → নতুন পাসওয়ার্ড সেট করুন।",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-sky-200 shrink-0 mt-0.5">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{item.title}</h4>
                    <p className="text-xs text-sky-100/75">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/15">
              {[
                { value: "২ মিনিট", label: "OTP মেয়াদ" },
                { value: "৬ ডিজিট", label: "সিকিউরিটি কোড" },
                { value: "১০০%", label: "Bcrypt সুরক্ষা" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="p-3 rounded-2xl bg-white/10 border border-white/10 text-center"
                >
                  <p className="text-base font-black text-white">{m.value}</p>
                  <p className="text-[11px] text-sky-200 font-semibold mt-0.5">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-sky-200/70 border-t border-white/15 pt-5 mt-6">
            <span suppressHydrationWarning>
              © {new Date().getFullYear()} নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)
            </span>
            <Link href="/contact-us" className="hover:text-white transition-colors font-semibold">
              হেল্প ও সাপোর্ট
            </Link>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="w-full lg:flex-1 flex items-center justify-center">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-[0_14px_38px_rgba(10,30,60,0.08)]">
            {/* Step Progress Pill */}
            <div className="flex items-center justify-between gap-2 mb-5 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-black font-mono ${stepBadgeColors}`}
                >
                  {step}
                </span>
                <span className={`text-xs font-extrabold tracking-wide ${stepTextColor}`}>
                  {stepTitle}
                </span>
              </div>

              <div className="flex items-center gap-1">
                {[1, 2, 3].map((s) => (
                  <span
                    key={s}
                    className={`h-1.5 rounded-full transition-all ${
                      s === step
                        ? "w-5 bg-[#0F2C59]"
                        : s < step
                        ? "w-2.5 bg-emerald-500"
                        : "w-2.5 bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Nilphamari Cadet Academy Step Icon Visual */}
            <div className="flex items-center justify-center mb-5">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm border ${
                  step === 1
                    ? "bg-[#f0f4fa] text-[#0F2C59] border-[#bdd0eb]"
                    : step === 2
                    ? "bg-rose-50 text-[#C8102E] border-rose-200"
                    : "bg-emerald-50 text-emerald-600 border-emerald-200"
                }`}
              >
                {step === 1 ? (
                  <FiMail className="w-6 h-6" />
                ) : step === 2 ? (
                  <FiShield className="w-6 h-6" />
                ) : (
                  <FiKey className="w-6 h-6" />
                )}
              </div>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
