"use client";

import React from "react";
import Link from "next/link";
import {
  FaGraduationCap,
  FaChalkboardUser,
  FaArrowRight,
  FaFilePdf,
  FaBookOpen,
  FaAward,
  FaQrcode,
  FaTv,
  FaShieldHalved,
} from "react-icons/fa6";
import { HiSparkles } from "react-icons/hi2";

export default function DualAudienceStrip() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
      {/* Left Card: Students & Guardians (Coaching Ecosystem) */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4">
        <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-rose-50 blur-2xl pointer-events-none" />

        <div className="space-y-2.5 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-[#C8102E] border border-rose-200 text-[11px] font-black">
            <FaGraduationCap className="w-3.5 h-3.5" />
            <span>শিক্ষার্থী ও অভিভাবকদের জন্য (শ্রেণি ৪–১২)</span>
          </div>

          <h2 className="text-lg sm:text-xl font-black text-[#0A1E3C] leading-snug">
            অ্যাকাডেমিক কোচিং,{" "}
            <span className="text-[#C8102E]">পিডিএফ শিট ও অনলাইন কুইজ</span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            চতুর্থ থেকে দ্বাদশ শ্রেণির অধ্যায়ভিত্তিক নোট, ৫,৭০০+ MCQ ও মডেল টেস্ট,
            রোলভিত্তিক ডিজিটাল রেজাল্ট এবং অনলাইন ফি পরিশোধ সুবিধা।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 relative z-10 pt-1">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C8102E] hover:bg-[#a10d24] text-white text-xs font-bold shadow-xs transition"
          >
            <span>কোর্স ও ব্যাচ</span>
            <FaArrowRight className="w-3 h-3" />
          </Link>
          <Link
            href="/pdfs"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
          >
            <FaFilePdf className="w-3 h-3 text-[#C8102E]" />
            <span>পিডিএফ শিট</span>
          </Link>
          <Link
            href="/quiz"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
          >
            <FaBookOpen className="w-3 h-3 text-[#0F2C59]" />
            <span>অনলাইন কুইজ</span>
          </Link>
          <Link
            href="/results"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
          >
            <FaAward className="w-3 h-3 text-emerald-600" />
            <span>রেজাল্ট</span>
          </Link>
        </div>
      </div>

      {/* Right Card: Teachers & Institutions (B2B Smart Portal) */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#051e36] via-[#092a4c] to-[#0F2C59] border border-[#194575] p-5 sm:p-6 text-white shadow-lg flex flex-col justify-between gap-4">
        <div className="absolute -bottom-16 -right-12 w-44 h-44 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none" />

        <div className="space-y-2.5 relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 text-[11px] font-black">
              <FaChalkboardUser className="w-3.5 h-3.5" />
              <span>শিক্ষক ও কোচিং/স্কুল পরিচালকদের জন্য</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
              <HiSparkles className="w-3 h-3" /> ৯০ দিন ফ্রি ট্রায়াল
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
            নিজের প্রতিষ্ঠানের নামে{" "}
            <span className="text-emerald-300">ডিজিটাল প্রশ্ন ও OMR পোর্টাল</span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            ১ ক্লিকে NCTB প্রশ্নপত্র তৈরি, A4 OMR মেকার ও ক্যামেরা খাতা চেকিং,
            ক্লাসরুম স্মার্টবোর্ড এবং প্রাতিষ্ঠানিক ওয়াটারমার্ক PDF টুলস।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 relative z-10 pt-1">
          <Link
            href="/teacher/register"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-xs transition"
          >
            <span>ফ্রি ট্রায়াল শুরু করুন</span>
            <FaArrowRight className="w-3 h-3" />
          </Link>
          <Link
            href="/teacher"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition"
          >
            <FaTv className="w-3 h-3 text-sky-300" />
            <span>টিচার প্যানেল</span>
          </Link>
          <Link
            href="/teacher/omr"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition"
          >
            <FaQrcode className="w-3 h-3 text-amber-300" />
            <span>OMR মেকার</span>
          </Link>
          <Link
            href="/teacher/pdf-tools"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition"
          >
            <FaShieldHalved className="w-3 h-3 text-emerald-300" />
            <span>PDF টুলস</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
