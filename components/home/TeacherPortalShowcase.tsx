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
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#051e36] via-[#072644] to-[#0F2C59] text-white border border-[#153f6b] shadow-2xl p-6 sm:p-10 lg:p-12 space-y-8 sm:space-y-10"
    >
      {/* Decorative Background Glows */}
      <div className="absolute -top-28 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-28 -left-24 w-72 h-72 rounded-full bg-[#C8102E]/20 blur-3xl pointer-events-none" />

      {/* Section Header */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-xs font-black">
              <FaChalkboardUser className="w-3.5 h-3.5" />
              <span>শিক্ষক ও কোচিং পরিচালকদের স্মার্ট পোর্টাল</span>
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-xs">
              <HiSparkles className="w-3.5 h-3.5" /> ৩ মাস (৯০ দিন) ফ্রি ট্রায়াল
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
            আপনার স্কুল বা কোচিংয়ের জন্য{" "}
            <span className="text-emerald-300">ডিজিটাল টিচার প্যানেল</span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            শিক্ষানোভা শুধু শিক্ষার্থীদের কোচিং নয়—বাংলাদেশের সকল শিক্ষক ও
            শিক্ষাপ্রতিষ্ঠানের জন্য প্রশ্ন তৈরি, OMR খাতা মূল্যায়ন, স্মার্টবোর্ড ও
            অনলাইন পরীক্ষার একটি পূর্ণাঙ্গ ডিজিটাল সমাধান।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/teacher/register"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition cursor-pointer"
          >
            <span>ফ্রি ট্রায়াল শুরু করুন</span>
            <FaArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/teacher"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs sm:text-sm transition cursor-pointer"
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
              className="group rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 hover:border-emerald-400/45 p-5 transition-all duration-200 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tool.accent} text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200 border border-white/10">
                    {tool.badge}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-black text-white group-hover:text-emerald-300 transition-colors leading-snug">
                  {tool.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {tool.desc}
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 group-hover:gap-2.5 transition-all">
                <span>ব্যবহার করে দেখুন</span>
                <FaArrowRight className="w-3 h-3" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* 3-Step Workflow Strip */}
      <div className="relative z-10 rounded-2xl bg-[#04172a]/85 border border-[#143d66] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-black text-white">
            মাত্র ৩টি সহজ ধাপে আপনার প্রতিষ্ঠানের ডিজিটাল যাত্রা শুরু করুন
          </h3>
          <Link
            href="/teacher/omr/tutorial"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-sky-200 transition"
          >
            <FaCirclePlay className="w-3.5 h-3.5" />
            <span>OMR ব্যবহারের টিউটোরিয়াল দেখুন</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {THREE_STEPS.map((st) => {
            const StepIcon = st.icon;
            return (
              <div
                key={st.step}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.04] border border-white/10"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 font-black text-xs flex items-center justify-center shrink-0">
                  {st.step}
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <StepIcon className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    <span>{st.title}</span>
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                    {st.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
