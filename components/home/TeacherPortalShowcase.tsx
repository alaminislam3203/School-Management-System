"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_LANDING_CONTENT,
  getStoredLandingContent,
  LandingTeacherShowcase,
} from "@/lib/defaultLandingContent";
import {
  FaPlus,
  FaSquareCheck,
  FaTv,
  FaFileShield,
  FaArrowRight,
  FaArrowLeft,
  FaChalkboardUser,
  FaCirclePlay,
  FaDatabase,
  FaUserGroup,
  FaCheck,
} from "react-icons/fa6";
import { HiSparkles } from "react-icons/hi2";

const TEACHER_CORE_TOOLS = [
  {
    title: "১ ক্লিকে প্রশ্ন তৈরি (Question Studio)",
    desc: "৪র্থ–১২শ শ্রেণির অধ্যায়ভিত্তিক NCTB প্রশ্নব্যাংক থেকে মুহূর্তেই প্রিন্ট-রেডি প্রশ্নপত্র, উত্তরপত্র ও QR কোড তৈরি করুন।",
    href: "/teacher/new-question",
    badge: "সবচেয়ে জনপ্রিয়",
    icon: FaPlus,
    accent: "from-sky-500 to-blue-600",
  },
  {
    title: "স্মার্ট OMR শীট মেকার ও ক্যামেরা মূল্যায়ন",
    desc: "২০ থেকে ১০০ প্রশ্নের A4 OMR শিট (বাংলা/ইংরেজি বাবল, সেট কোড) প্রিন্ট করুন এবং মোবাইল ক্যামেরায় স্বয়ংক্রিয় খাতা চেক করুন।",
    href: "/teacher/omr",
    badge: "অটো চেকিং",
    icon: FaSquareCheck,
    accent: "from-emerald-500 to-teal-600",
  },
  {
    title: "ক্লাসরুম স্মার্টবোর্ড ও পার্সোনাল ডেটাবেজ",
    desc: "বড় স্ক্রিনে লাইভ MCQ স্লাইড, টাইমার ও ড্রয়িং টুলস নিয়ে ক্লাস নিন এবং নিজের প্রতিষ্ঠানের আলাদা প্রশ্নব্যাংক সংরক্ষণ করুন।",
    href: "/teacher/smartboard",
    badge: "লাইভ ক্লাস",
    icon: FaTv,
    accent: "from-amber-500 to-orange-600",
  },
  {
    title: "প্রাতিষ্ঠানিক PDF Protect ও Booklet টুলস",
    desc: "নিজের কোচিং বা স্কুলের নাম ও লোগোর ওয়াটারমার্ক, পাসওয়ার্ড সুরক্ষা এবং A4 ডুপ্লেক্স বুকলেট তৈরি করুন এক ক্লিকেই।",
    href: "/teacher/pdf-tools",
    badge: "প্রো টুলস",
    icon: FaFileShield,
    accent: "from-[#C8102E] to-rose-600",
  },
];

const THREE_STEPS = [
  {
    step: "০১",
    title: "ফ্রি রেজিস্ট্রেশন ও প্রতিষ্ঠান সেটআপ",
    desc: "প্রতিষ্ঠানের নাম ও তথ্য দিয়ে অ্যাকাউন্ট খুলুন এবং অ্যাপ্রুভালের সাথে সাথে ৩ মাসের (৯০ দিন) ফ্রি ট্রায়াল পান।",
    icon: FaChalkboardUser,
  },
  {
    step: "০২",
    title: "১ ক্লিকে প্রশ্ন, শিট ও OMR তৈরি",
    desc: "NCTB প্রশ্নব্যাংক বা নিজস্ব ডেটাবেজ থেকে কাস্টম প্রশ্ন, বুকলেট শিট ও A4 OMR ফর্ম তৈরি করুন।",
    icon: FaDatabase,
  },
  {
    step: "০৩",
    title: "শিক্ষার্থী যুক্ত করে পরীক্ষা ও মূল্যায়ন",
    desc: "ইনভাইট লিংকে শিক্ষার্থীদের যুক্ত করুন, অনলাইন পরীক্ষা নিন বা OMR ক্যামেরা স্ক্যানারে মুহূর্তেই ফলাফল প্রকাশ করুন।",
    icon: FaUserGroup,
  },
];

export default function TeacherPortalShowcase() {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [showcase, setShowcase] = useState<LandingTeacherShowcase>(
    DEFAULT_LANDING_CONTENT.teacherShowcase,
  );

  useEffect(() => {
    try {
      const stored = getStoredLandingContent();
      if (stored?.teacherShowcase) {
        setShowcase(stored.teacherShowcase);
      }
    } catch {}

    fetch("/api/landing", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.content?.teacherShowcase) {
          setShowcase({
            ...DEFAULT_LANDING_CONTENT.teacherShowcase,
            ...data.content.teacherShowcase,
          });
        }
      })
      .catch(() => {});
  }, []);

  const stepData = THREE_STEPS[currentStep];
  const StepIcon = stepData.icon;
  const isLastStep = currentStep === THREE_STEPS.length - 1;
  return (
    <section
      suppressHydrationWarning
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white/90 border border-slate-200/80 shadow-xs p-5 sm:p-8 lg:p-10 space-y-7 sm:space-y-8"
    >
      {/* Subtle Ambient Light Glows matching ModelTestShowcaseSection */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />

      {/* Section Header */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-slate-100">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs font-black">
              <FaChalkboardUser className="w-3.5 h-3.5" />
              <span>{showcase.badge}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs font-black">
              <HiSparkles className="w-3.5 h-3.5 text-amber-600" />{" "}
              {showcase.trialBadge}
            </span>
          </div>

          <h2 className="text-xl sm:text-3xl font-black text-[#772B91] tracking-tight leading-tight">
            {showcase.headingPrefix}{" "}
            <span className="text-[#C8102E]">{showcase.headingHighlight}</span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
            {showcase.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/teacher/register"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white font-black text-xs sm:text-sm shadow-sm transition cursor-pointer"
          >
            <span>ফ্রি ট্রায়াল শুরু করুন</span>
            <FaArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/teacher"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#772B91] border border-slate-200 font-bold text-xs sm:text-sm transition cursor-pointer"
          >
            <span>টিচার ড্যাশবোর্ড</span>
          </Link>
        </div>
      </div>

      {/* 4 Core Tools Grid (2 per row on mobile, 4 on desktop) */}
      <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {TEACHER_CORE_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.title}
              href={tool.href}
              className="group rounded-xl sm:rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-[#772B91]/40 hover:shadow-md p-3.5 sm:p-5 transition-all duration-200 flex flex-col justify-between gap-2.5 sm:gap-4 hover:-translate-y-0.5"
            >
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                  <div
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-gradient-to-br ${tool.accent} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-bold px-2 sm:px-2.5 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200 truncate">
                    {tool.badge}
                  </span>
                </div>

                <h3 className="text-xs sm:text-base font-black text-[#772B91] group-hover:text-[#772B91] transition-colors leading-snug">
                  {tool.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed line-clamp-3 sm:line-clamp-none">
                  {tool.desc}
                </p>
              </div>

              <div className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-bold text-[#C8102E] group-hover:gap-2.5 transition-all">
                <span>ব্যবহার করে দেখুন</span>
                <FaArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* 3-Step Interactive Workflow Wizard (Step-by-Step Next -> Next -> Start Free) */}
      <div className="relative z-10 rounded-2xl bg-slate-50 border border-slate-200/80 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-black text-[#772B91]">
            {showcase.stepsHeading}
          </h3>
          <Link
            href="/teacher/omr/tutorial"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#772B91] hover:underline transition shrink-0"
          >
            <FaCirclePlay className="w-3.5 h-3.5" />
            <span>OMR ব্যবহারের টিউটোরিয়াল দেখুন</span>
          </Link>
        </div>

        {/* Clickable Step Progress Bar */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {THREE_STEPS.map((st, idx) => {
            const isActive = idx === currentStep;
            const isCompleted = idx < currentStep;
            return (
              <button
                key={st.step}
                type="button"
                onClick={() => setCurrentStep(idx)}
                className={`flex items-center gap-2 p-2.5 sm:p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-white border-[#772B91] shadow-xs ring-2 ring-[#772B91]/15"
                    : isCompleted
                      ? "bg-emerald-50/70 border-emerald-300 text-emerald-800"
                      : "bg-white/60 border-slate-200 text-slate-500 hover:bg-white"
                }`}
              >
                <span
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg font-black text-[11px] sm:text-xs flex items-center justify-center shrink-0 transition ${
                    isActive
                      ? "bg-[#772B91] text-white"
                      : isCompleted
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {isCompleted ? <FaCheck className="w-3 h-3" /> : st.step}
                </span>
                <span
                  className={`text-[11px] sm:text-xs font-bold leading-tight line-clamp-2 ${
                    isActive
                      ? "text-[#772B91]"
                      : isCompleted
                        ? "text-emerald-800"
                        : "text-slate-600"
                  }`}
                >
                  {st.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Step Card + Next / Start Free Action Controls */}
        <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-yellow-50 border border-yellow-200 text-yellow-700 flex items-center justify-center shrink-0">
              <StepIcon className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-50 text-[#772B91] border border-blue-200">
                  ধাপ {stepData.step} / ০৩
                </span>
              </div>
              <h4 className="text-sm sm:text-base font-black text-[#772B91]">
                {stepData.title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                {stepData.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                <FaArrowLeft className="w-3 h-3" />
                <span>পূর্ববর্তী</span>
              </button>
            )}

            {!isLastStep ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentStep((s) => Math.min(THREE_STEPS.length - 1, s + 1))
                }
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs sm:text-sm font-black shadow-xs transition active:scale-95 cursor-pointer"
              >
                <span>পরবর্তী</span>
                <FaArrowRight className="w-3 h-3" />
              </button>
            ) : (
              <Link
                href="/teacher/register"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white text-xs sm:text-sm font-black shadow-xs transition active:scale-95 cursor-pointer"
              >
                <span>ফ্রি শুরু করুন</span>
                <FaArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Teacher Subscription Pricing Preview (White Cards) */}
      <div className="relative z-10 rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#772B91]">
              {showcase.plansHeading}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {showcase.plansSubheading}
            </p>
          </div>
          <Link
            href="/teacher/subscription"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#772B91] hover:underline shrink-0"
          >
            <span>সকল প্যাকেজ ও বিস্তারিত</span>
            <FaArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-3.5 sm:gap-5 items-stretch overflow-x-auto md:overflow-visible snap-x snap-mandatory scrollbar-none pb-1 md:pb-0">
          {/* Plan 1: Free Trial (৩ মাস) */}
          <div className="w-[82%] max-w-[310px] sm:w-[300px] md:w-auto md:max-w-none shrink-0 snap-start md:snap-align-none bg-white rounded-2xl p-5 sm:p-6 border-2 border-yellow-400 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-yellow-400 text-slate-950 text-[10px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider">
              ৯০ দিন ফ্রি
            </div>

            <div>
              <h3 className="text-base font-black text-slate-800">
                FREE TRIAL (৩ মাস)
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                নতুন শিক্ষকদের জন্য সম্পূর্ণ ফ্রি
              </p>

              <div className="my-5 pb-5 border-b border-slate-100">
                <span className="text-3xl font-black text-slate-800">৳০</span>
                <span className="text-xs font-bold text-slate-400 ml-1.5">
                  / প্রথম ৩ মাস
                </span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>সকল শ্রেণির প্রশ্নপত্র তৈরি</span>
                </li>
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>কাস্টম OMR শিট মেকার ও প্রিন্ট</span>
                </li>
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>স্মার্টবোর্ড প্রেজেন্টেশন অ্যাক্সেস</span>
                </li>
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>প্রতিষ্ঠানের নিজস্ব ব্র্যান্ডিং</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <Link
                href="/teacher/register"
                className="w-full py-2.5 rounded-xl bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <span>ফ্রি ট্রায়াল শুরু করুন</span>
                <FaArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Plan 2: Monthly Plan (৳৪৯) */}
          <div className="w-[82%] max-w-[310px] sm:w-[300px] md:w-auto md:max-w-none shrink-0 snap-start md:snap-align-none bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm hover:border-[#C8102E]/60 transition-all flex flex-col justify-between">
            <div>
              <h3 className="text-base font-black text-slate-800">
                MONTHLY PLAN
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                মাসিক সাবস্ক্রিপশন প্যাকেজ
              </p>

              <div className="my-5 pb-5 border-b border-slate-100">
                <span className="text-3xl font-black text-slate-800">৳৪৯</span>
                <span className="text-xs font-bold text-slate-400 ml-1.5">
                  / প্রতি মাসে
                </span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>আনলিমিটেড প্রশ্নপত্র তৈরি ও ডাউনলোড</span>
                </li>
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>আনলিমিটেড OMR শিট তৈরি</span>
                </li>
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>পার্সোনাল ক্লাউড প্রশ্নব্যাংক</span>
                </li>
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>PDF Protect ও ওয়াটারমার্কিং</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <Link
                href={`/payment?scope=teacher_subscription&plan=MONTHLY&returnUrl=${encodeURIComponent("/")}`}
                className="w-full py-2.5 rounded-xl bg-[#0a192f] hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5"
              >
                <span>মাসিক প্ল্যান বেছে নিন</span>
                <FaArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Plan 3: Yearly Plan (৳২৯৯ - Best Value) */}
          <div className="w-[82%] max-w-[310px] sm:w-[300px] md:w-auto md:max-w-none shrink-0 snap-start md:snap-align-none bg-white rounded-2xl p-5 sm:p-6 border-2 border-[#C8102E] shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-[#C8102E] text-white text-[10px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider">
              সেরা অফার • ৪৯% সাশ্রয়
            </div>

            <div>
              <h3 className="text-base font-black text-slate-800">
                YEARLY PLAN
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                ১ বছরের জন্য ফুল অ্যাক্সেস
              </p>

              <div className="my-5 pb-5 border-b border-slate-100">
                <span className="text-3xl font-black text-slate-800">৳২৯৯</span>
                <span className="text-xs font-bold text-slate-400 ml-1.5">
                  / পুরো বছর
                </span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span className="font-bold text-slate-800">
                    সকল প্রিমিয়াম টুলের ফুল অ্যাক্সেস
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>আনলিমিটেড OMR ও প্রশ্নপত্র জেনারেট</span>
                </li>
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>অনলাইন পরীক্ষা ও অটো মার্কশিট</span>
                </li>
                <li className="flex items-center gap-2">
                  <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                  <span>২৪/৭ প্রিমিয়াম ভিআইপি হেল্পলাইন সাপোর্ট</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <Link
                href={`/payment?scope=teacher_subscription&plan=YEARLY&returnUrl=${encodeURIComponent("/")}`}
                className="w-full py-2.5 rounded-xl bg-[#772B91] hover:bg-slate-800 text-white font-black text-xs transition-colors shadow-md flex items-center justify-center gap-1.5"
              >
                <span>বার্ষিক প্ল্যান নিন (৳২৯৯)</span>
                <FaArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
