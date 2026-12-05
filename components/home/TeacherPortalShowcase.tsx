"use client";

import React from "react";
import Link from "next/link";
import {
  FaPlus,
  FaSquareCheck,
  FaTv,
  FaFileShield,
  FaArrowRight,
  FaChalkboardUser,
  FaCirclePlay,
  FaDatabase,
  FaUserGroup,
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
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black">
              <FaChalkboardUser className="w-3.5 h-3.5" />
              <span>শিক্ষক ও কোচিং পরিচালকদের স্মার্ট পোর্টাল</span>
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs font-black">
              <HiSparkles className="w-3.5 h-3.5 text-amber-600" /> ৩ মাস (৯০
              দিন) ফ্রি ট্রায়াল
            </span>
          </div>

          <h2 className="text-xl sm:text-3xl font-black text-[#0A1E3C] tracking-tight leading-tight">
            আপনার স্কুল বা কোচিংয়ের জন্য{" "}
            <span className="text-[#C8102E]">ডিজিটাল টিচার প্যানেল</span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
            শিক্ষানোভা শুধু শিক্ষার্থীদের কোচিং নয়—বাংলাদেশের সকল শিক্ষক ও
            শিক্ষাপ্রতিষ্ঠানের জন্য প্রশ্ন তৈরি, OMR খাতা মূল্যায়ন, স্মার্টবোর্ড
            ও অনলাইন পরীক্ষার একটি পূর্ণাঙ্গ ডিজিটাল সমাধান।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/teacher/register"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] text-white font-black text-xs sm:text-sm shadow-sm transition cursor-pointer"
          >
            <span>ফ্রি ট্রায়াল শুরু করুন</span>
            <FaArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/teacher"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0A1E3C] border border-slate-200 font-bold text-xs sm:text-sm transition cursor-pointer"
          >
            <span>টিচার ড্যাশবোর্ড</span>
          </Link>
        </div>
      </div>

      {/* 4 Core Tools Grid */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TEACHER_CORE_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.title}
              href={tool.href}
              className="group rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-[#0d6efd]/40 hover:shadow-md p-5 transition-all duration-200 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tool.accent} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                    {tool.badge}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-black text-[#0A1E3C] group-hover:text-[#0d6efd] transition-colors leading-snug">
                  {tool.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {tool.desc}
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8102E] group-hover:gap-2.5 transition-all">
                <span>ব্যবহার করে দেখুন</span>
                <FaArrowRight className="w-3 h-3" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* 3-Step Workflow Strip */}
      <div className="relative z-10 rounded-2xl bg-slate-50 border border-slate-200/80 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-black text-[#0A1E3C]">
            মাত্র ৩টি সহজ ধাপে আপনার প্রতিষ্ঠানের ডিজিটাল যাত্রা শুরু করুন
          </h3>
          <Link
            href="/teacher/omr/tutorial"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d6efd] hover:underline transition"
          >
            <FaCirclePlay className="w-3.5 h-3.5" />
            <span>OMR ব্যবহারের টিউটোরিয়াল দেখুন</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {THREE_STEPS.map((st) => {
            const StepIcon = st.icon;
            return (
              <div
                key={st.step}
                className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-black text-xs flex items-center justify-center shrink-0">
                  {st.step}
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-[#0A1E3C] flex items-center gap-1.5">
                    <StepIcon className="w-3.5 h-3.5 text-[#0d6efd] shrink-0" />
                    <span>{st.title}</span>
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                    {st.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Teacher Subscription Pricing Preview (White Cards) */}
      <div className="relative z-10 rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#0A1E3C]">
              শিক্ষক ও প্রতিষ্ঠানের সাশ্রয়ী সাবস্ক্রিপশন প্ল্যান
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              কোনো কার্ড ছাড়াই ফ্রি ট্রায়ালে সব টুলস ব্যবহার করে দেখুন — পছন্দ
              হলে তবেই প্ল্যান নিন।
            </p>
          </div>
          <Link
            href="/teacher/subscription"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d6efd] hover:underline shrink-0"
          >
            <span>সকল প্যাকেজ ও বিস্তারিত</span>
            <FaArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Free Trial */}
          <div className="rounded-xl bg-slate-50/70 border border-slate-200/80 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  ফ্রি ট্রায়াল
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  ৯০ দিন
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 pt-1">
                <span className="text-2xl font-black text-[#0A1E3C]">৳০</span>
                <span className="text-xs font-bold text-slate-500">
                  / প্রথম ৩ মাস
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                অ্যাপ্রুভাল পেলেই প্রশ্ন স্টুডিও, স্মার্টবোর্ড, OMR ও PDF টুলস
                সম্পূর্ণ ফ্রি।
              </p>
            </div>
            <Link
              href="/teacher/register"
              className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
            >
              <span>ফ্রি শুরু করুন</span>
              <FaArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Monthly */}
          <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col justify-between gap-3 shadow-2xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[#0d6efd] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  মাসিক প্ল্যান
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  নমনীয়
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 pt-1">
                <span className="text-2xl font-black text-[#0A1E3C]">৳৪৯</span>
                <span className="text-xs font-bold text-slate-500">
                  / প্রতি মাস
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                আনলিমিটেড প্রশ্ন তৈরি, ক্যামেরা OMR চেকিং ও প্রতিষ্ঠানের নিজস্ব
                প্রশ্নব্যাংক।
              </p>
            </div>
            <Link
              href="/teacher/subscription"
              className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-[#0d6efd] text-[#0A1E3C] hover:text-white border border-slate-200 text-xs font-bold transition"
            >
              <span>প্ল্যান দেখুন</span>
              <FaArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Yearly */}
          <div className="rounded-xl bg-white border-2 border-[#C8102E]/30 p-4 flex flex-col justify-between gap-3 shadow-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[#C8102E] bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                  বাৎসরিক প্রো
                </span>
                <span className="text-[10px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                  ৫৮% সাশ্রয়
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 pt-1">
                <span className="text-2xl font-black text-[#0A1E3C]">৳২৯৯</span>
                <span className="text-xs font-bold text-slate-500">
                  / পুরো বছর
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                মাত্র ৳১২৫/মাস হারে সব প্রিমিয়াম টুলস, অনলাইন পরীক্ষা ও
                অগ্রাধিকার সাপোর্ট।
              </p>
            </div>
            <Link
              href="/teacher/subscription"
              className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-[#0A1E3C] hover:bg-[#C8102E] text-white text-xs font-bold transition"
            >
              <span>বাৎসরিক প্ল্যান নিন</span>
              <FaArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
