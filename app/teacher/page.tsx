"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FaSquarePlus,
  FaListUl,
  FaTv,
  FaFileShield,
  FaBookOpen,
  FaClock,
  FaCoins,
  FaBolt,
  FaUsers,
  FaArrowRight,
  FaBuildingColumns,
  FaCircleCheck,
  FaFileLines,
  FaPrint,
  FaShieldHalved,
  FaAward,
} from "react-icons/fa6";
import InstitutionOnboardingModal from "@/components/teacher/InstitutionOnboardingModal";
import { TeacherInstitution, getRemainingTrialDays } from "@/lib/teacherStorage";

export default function TeacherDashboardPage() {
  const { data: session } = useSession();
  const [institution, setInstitution] = useState<TeacherInstitution | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInstitution() {
      try {
        const res = await fetch("/api/teacher/institution");
        const data = await res.json();
        if (data.success && data.institution) {
          setInstitution(data.institution);
        } else {
          // If no institution registered yet, automatically show onboarding modal
          setIsOnboardingOpen(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadInstitution();
  }, []);

  const remainingDays = getRemainingTrialDays(institution?.trialEndDate);

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* 3-Step Institution Onboarding Modal */}
      <InstitutionOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onComplete={(inst) => {
          setInstitution(inst);
          setIsOnboardingOpen(false);
        }}
        initialData={institution || undefined}
      />

      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-[#0a192f] via-[#112240] to-[#1e293b] rounded-2xl p-5 sm:p-6 text-white shadow-md border border-slate-700/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              শিক্ষক ড্যাশবোর্ড
            </span>
            <span className="text-xs text-slate-400 font-medium">
              স্বাগতম, {session?.user?.name || "সম্মানিত শিক্ষক"}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {institution?.institutionName
              ? institution.institutionName
              : "আপনার প্রতিষ্ঠানের প্রশ্ন ও OMR সেন্টার"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl font-medium">
            বোর্ড ও স্কুল স্ট্যান্ডার্ড প্রশ্নপত্র তৈরি করুন, প্রতিষ্ঠানের নিজস্ব নামে OMR শিট প্রিন্ট করুন এবং মূল্যায়ন করুন।
          </p>
        </div>

        {/* Institution Setup Button / Status */}
        <div className="shrink-0 flex items-center gap-2.5">
          {institution?.institutionName ? (
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-600 transition-colors flex items-center gap-1.5"
            >
              <FaBuildingColumns className="w-3.5 h-3.5 text-emerald-400" />
              <span>প্রতিষ্ঠান সেটিংস</span>
            </button>
          ) : (
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-black text-white shadow-lg transition-colors flex items-center gap-1.5 animate-pulse"
            >
              <FaBuildingColumns className="w-3.5 h-3.5" />
              <span>প্রতিষ্ঠান রেজিস্ট্রেশন করুন</span>
            </button>
          )}

          <Link
            href="/teacher/subscription"
            className="px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-xs font-bold text-amber-300 border border-amber-500/30 transition-colors flex items-center gap-1.5"
          >
            <FaAward className="w-3.5 h-3.5 text-amber-400" />
            <span>ট্রায়াল: {remainingDays} দিন</span>
          </Link>
        </div>
      </div>

      {/* Quick Action Cards matching Screenshot 4 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* 1. প্রশ্ন তৈরি */}
        <Link
          href="/teacher/questions"
          className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all group flex flex-col items-center text-center cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <FaSquarePlus className="w-6 h-6" />
          </div>
          <h3 className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-emerald-700 transition-colors">
            প্রশ্ন তৈরি
          </h3>
          <span className="text-[10px] text-slate-400 mt-1 font-medium">
            ১ ক্লিকে প্রশ্নপত্র
          </span>
        </Link>

        {/* 2. OMR তৈরি */}
        <Link
          href="/teacher/omr"
          className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 hover:border-rose-500 shadow-xs hover:shadow-md transition-all group flex flex-col items-center text-center cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <FaListUl className="w-6 h-6" />
          </div>
          <h3 className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-rose-700 transition-colors">
            OMR তৈরি
          </h3>
          <span className="text-[10px] text-slate-400 mt-1 font-medium">
            লাইভ কাস্টম শিট
          </span>
        </Link>

        {/* 3. স্মার্টবোর্ড */}
        <Link
          href="/teacher/smartboard"
          className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 hover:border-sky-500 shadow-xs hover:shadow-md transition-all group flex flex-col items-center text-center cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <FaTv className="w-6 h-6" />
          </div>
          <h3 className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-sky-700 transition-colors">
            স্মার্টবোর্ড
          </h3>
          <span className="text-[10px] text-slate-400 mt-1 font-medium">
            ক্লাস প্রেজেন্টেশন
          </span>
        </Link>

        {/* 4. PDF Protect */}
        <Link
          href="/teacher/pdf-tools#protect"
          className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 hover:border-amber-500 shadow-xs hover:shadow-md transition-all group flex flex-col items-center text-center cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <FaFileShield className="w-6 h-6" />
          </div>
          <h3 className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-amber-700 transition-colors">
            PDF Protect
          </h3>
          <span className="text-[10px] text-slate-400 mt-1 font-medium">
            ওয়াটারমার্ক সুরক্ষা
          </span>
        </Link>

        {/* 5. PDF to Booklet */}
        <Link
          href="/teacher/pdf-tools#booklet"
          className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 hover:border-indigo-500 shadow-xs hover:shadow-md transition-all group flex flex-col items-center text-center cursor-pointer col-span-2 sm:col-span-1"
        >
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <FaBookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-indigo-700 transition-colors">
            PDF to Booklet
          </h3>
          <span className="text-[10px] text-slate-400 mt-1 font-medium">
            বই আকারে প্রিন্ট
          </span>
        </Link>
      </div>

      {/* Middle Grid: Impact Analytics & Affiliate Card matching Screenshot 4 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Cols: Impact Analytics */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-rose-500">🚀</span>
                <h2 className="text-sm sm:text-base font-black text-slate-800">
                  ই-প্রশ্নব্যাংকের ইমপ্যাক্ট
                </h2>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                শিক্ষকদের সময় ও খরচ সাশ্রয়ের লাইভ পরিসংখ্যান
              </p>
            </div>
            <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              লাইভ ট্র্যাক
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* সময় সাশ্রয় */}
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <FaClock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide">
                  সময় সাশ্রয়
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-800 mt-0.5">
                  ৪১.১৪ লাখ ঘণ্টা
                </h3>
                <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                  টাইপ ও প্রশ্ন খোঁজার সময় সাশ্রয়
                </p>
              </div>
            </div>

            {/* টাকা সাশ্রয় */}
            <div className="bg-sky-50/70 border border-sky-100 rounded-xl p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <FaCoins className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-sky-800 uppercase tracking-wide">
                  টাকা সাশ্রয়
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-800 mt-0.5">
                  ৮৯.২৬ কোটি টাকা
                </h3>
                <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                  প্রশ্ন কম্পোজ ও ওএমআর প্রিন্টিং খরচ সাশ্রয়
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Note */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500 font-medium">
            <FaBolt className="text-amber-500 w-3.5 h-3.5 shrink-0" />
            <span>
              সমতুল্য সাশ্রয়: ১.৭১ লাখ দিন অথবা ৪৬৯.৭ বছর সমপরিমাণ পরিশ্রম সাশ্রয় হয়েছে।
            </span>
          </div>
        </div>

        {/* Right 1 Col: Affiliate / Refer & Earn Card matching Screenshot 4 */}
        <div className="bg-gradient-to-br from-[#0a192f] to-[#1e293b] rounded-2xl p-5 sm:p-6 text-white border border-slate-700/60 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white mb-4 border border-white/10">
              <FaUsers className="w-6 h-6 text-sky-400" />
            </div>
            <h3 className="text-base sm:text-lg font-black text-white leading-snug">
              Become an Affiliate
            </h3>
            <p className="text-xs text-slate-300 font-medium mt-1">
              অন্য শিক্ষকদের রেফার করে আয় করুন। প্রতিটি শিক্ষক যুক্ত হলে পাচ্ছেন আকর্ষণীয় বোনাস ও কমিশন।
            </p>
          </div>

          <div className="pt-6">
            <Link
              href="/teacher/subscription"
              className="inline-flex items-center gap-2 text-xs font-black text-sky-400 hover:text-sky-300 transition-colors"
            >
              <span>রেফার করে আয় করুন</span>
              <FaArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Feature Navigation Cards (Questions, OMR, Live Exam) */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs">
        <h2 className="text-sm sm:text-base font-black text-slate-800 mb-4 flex items-center gap-2">
          <FaFileLines className="text-emerald-600 w-4 h-4" />
          <span>শিক্ষকদের নিয়মিত কার্যক্রমসমূহ</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/teacher/questions"
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500/80 bg-slate-50/50 hover:bg-emerald-50/30 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                  ১ ক্লিকে প্রশ্নপত্র
                </span>
                <FaSquarePlus className="text-emerald-600 w-4 h-4" />
              </div>
              <h4 className="text-xs sm:text-sm font-black text-slate-800">
                স্কুল ও বোর্ড মডেল প্রশ্নপত্র
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                ৪র্থ থেকে ১২শ শ্রেণির যেকোনো বিষয় ও অধ্যায় নির্বাচন করে নিমেষেই পরীক্ষার প্রশ্ন জেনারেট করুন।
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-emerald-700">
              <span>প্রশ্ন তৈরি শুরু করুন</span>
              <FaArrowRight className="w-2.5 h-2.5" />
            </div>
          </Link>

          <Link
            href="/teacher/omr"
            className="p-4 rounded-xl border border-slate-200 hover:border-rose-500/80 bg-slate-50/50 hover:bg-rose-50/30 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                  OMR জেনারেটর
                </span>
                <FaPrint className="text-rose-600 w-4 h-4" />
              </div>
              <h4 className="text-xs sm:text-sm font-black text-slate-800">
                কাস্টমাইজড OMR শিট মেকার
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                ৪০, ৫০, ৭৫ বা ১০০ প্রশ্নের জন্য প্রতিষ্ঠানের নাম ও লোগো সহ প্রিন্ট উপযোগী OMR শিট তৈরি ও ডাউনলোড করুন।
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-rose-700">
              <span>OMR শিট বানান</span>
              <FaArrowRight className="w-2.5 h-2.5" />
            </div>
          </Link>

          <Link
            href="/teacher/smartboard"
            className="p-4 rounded-xl border border-slate-200 hover:border-sky-500/80 bg-slate-50/50 hover:bg-sky-50/30 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 bg-sky-100 px-2 py-0.5 rounded">
                  স্মার্টবোর্ড
                </span>
                <FaTv className="text-sky-600 w-4 h-4" />
              </div>
              <h4 className="text-xs sm:text-sm font-black text-slate-800">
                ক্লাসরুম প্রেজেন্টেশন
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                ক্লাসে প্রজেক্টর বা ডিজিটাল বোর্ডে কুইজের প্রশ্ন বড় করে প্রদর্শন করে সরাসরি পার্টিসিপেশন করান।
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-sky-700">
              <span>স্মার্টবোর্ড খুলুন</span>
              <FaArrowRight className="w-2.5 h-2.5" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
