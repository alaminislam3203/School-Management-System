"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  FaClock,
  FaCoins,
  FaBolt,
  FaUsers,
  FaArrowRight,
  FaBuildingColumns,
  FaFileLines,
  FaPrint,
  FaAward,
  FaLock,
  FaBookOpen,
  FaTv,
} from "react-icons/fa6";
import InstitutionOnboardingModal from "@/components/teacher/InstitutionOnboardingModal";
import { TeacherInstitution, getRemainingTrialDays } from "@/lib/teacherTypes";

export default function TeacherDashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [institution, setInstitution] = useState<TeacherInstitution | null>(
    null,
  );
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      setLoading(false);
      setIsOnboardingOpen(false);
      return;
    }

    async function loadInstitution() {
      try {
        const res = await fetch("/api/teacher/institution");
        const data = await res.json();
        if (data.success && data.institution) {
          setInstitution(data.institution);
        } else {
          // Only show onboarding modal when user is an approved TEACHER or ADMIN without institution
          const role = String(session?.user?.role || "").toUpperCase();
          if (role === "TEACHER" || role === "ADMIN") {
            setIsOnboardingOpen(true);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadInstitution();
  }, [status]);

  const remainingDays = getRemainingTrialDays(institution?.trialEndDate);

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* 3-Step Institution Onboarding Modal matching Screenshot 4 */}
      <InstitutionOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onComplete={(inst) => {
          setInstitution(inst);
          setIsOnboardingOpen(false);
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("teacher-institution-updated", { detail: inst })
            );
          }
          router.refresh();
        }}
        initialData={institution || undefined}
      />

      {/* Top Welcome / Institution Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-yellow-50 text-yellow-700 border border-yellow-200">
              শিক্ষক ড্যাশবোর্ড
            </span>
            <span className="text-xs text-slate-500 font-medium">
              স্বাগতম, {session?.user?.name || "সম্মানিত শিক্ষক"}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-black text-slate-800">
            {institution?.institutionName ||
              "আপনার প্রতিষ্ঠান ও প্রশ্ন সেন্টার"}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {institution?.institutionName ? (
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 border border-slate-200 transition-colors flex items-center gap-1.5"
            >
              <FaBuildingColumns className="w-3.5 h-3.5 text-yellow-600" />
              <span>প্রতিষ্ঠান সেটিংস</span>
            </button>
          ) : (
            <button
              type="button"
              data-allow-without-institution="true"
              onClick={() => setIsOnboardingOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#0d6efd] hover:bg-slate-800 text-xs font-black text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <FaBuildingColumns className="w-3.5 h-3.5" />
              <span>প্রতিষ্ঠান রেজিস্ট্রেশন করুন</span>
            </button>
          )}

          <Link
            href="/teacher/subscription"
            className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5"
          >
            <FaAward className="w-3.5 h-3.5 text-amber-600" />
            <span>ফ্রি ট্রায়াল: {remainingDays} দিন বাকি</span>
          </Link>
        </div>
      </div>

      {/* 1. TOP QUICK ACTION CIRCLES matching Screenshot 4 */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 sm:gap-6 justify-items-center">
          {/* Circle 1: প্রশ্ন তৈরি */}
          <Link
            href="/teacher/new-question"
            className="flex flex-col items-center group cursor-pointer text-center"
          >
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-yellow-50 border-2 border-yellow-500/40 group-hover:border-yellow-600 shadow-2xs flex items-center justify-center transition-all group-hover:scale-105 group-hover:shadow-md mb-2 relative">
              {/* Custom SVG icon matching Screenshot 4: 2 exam sheets with click pointer */}
              <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
                <rect
                  x="8"
                  y="10"
                  width="20"
                  height="26"
                  rx="3"
                  fill="#e6f4ea"
                  stroke="#facc15"
                  strokeWidth="1.8"
                />
                <line
                  x1="12"
                  y1="16"
                  x2="22"
                  y2="16"
                  stroke="#facc15"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <line
                  x1="12"
                  y1="21"
                  x2="24"
                  y2="21"
                  stroke="#facc15"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <line
                  x1="12"
                  y1="26"
                  x2="20"
                  y2="26"
                  stroke="#facc15"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <rect
                  x="20"
                  y="8"
                  width="20"
                  height="26"
                  rx="3"
                  fill="#ffffff"
                  stroke="#facc15"
                  strokeWidth="1.8"
                />
                <line
                  x1="24"
                  y1="14"
                  x2="34"
                  y2="14"
                  stroke="#facc15"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <line
                  x1="24"
                  y1="19"
                  x2="36"
                  y2="19"
                  stroke="#facc15"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <line
                  x1="24"
                  y1="24"
                  x2="32"
                  y2="24"
                  stroke="#facc15"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                {/* Pointer Arrow */}
                <path d="M16 28l4 8 3-2-2-4 4-1-9-6z" fill="#facc15" />
              </svg>
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
              প্রশ্ন তৈরি
            </span>
          </Link>

          {/* Circle 2: OMR তৈরি */}
          <Link
            href="/teacher/omr"
            className="flex flex-col items-center group cursor-pointer text-center"
          >
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-slate-50 border-2 border-rose-500/40 group-hover:border-rose-600 shadow-2xs flex items-center justify-center transition-all group-hover:scale-105 group-hover:shadow-md mb-2">
              {/* Custom SVG icon matching Screenshot 4: OMR sheet with red borders and bubbles */}
              <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
                <rect
                  x="11"
                  y="8"
                  width="26"
                  height="32"
                  rx="2"
                  fill="#fff"
                  stroke="#e11d48"
                  strokeWidth="1.8"
                />
                <line
                  x1="15"
                  y1="13"
                  x2="33"
                  y2="13"
                  stroke="#e11d48"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                {/* 3 rows of 4 bubbles */}
                <circle cx="16" cy="19" r="1.5" fill="#f43f5e" />
                <circle
                  cx="21"
                  cy="19"
                  r="1.5"
                  stroke="#e11d48"
                  strokeWidth="1"
                />
                <circle
                  cx="26"
                  cy="19"
                  r="1.5"
                  stroke="#e11d48"
                  strokeWidth="1"
                />
                <circle
                  cx="31"
                  cy="19"
                  r="1.5"
                  stroke="#e11d48"
                  strokeWidth="1"
                />

                <circle
                  cx="16"
                  cy="25"
                  r="1.5"
                  stroke="#e11d48"
                  strokeWidth="1"
                />
                <circle cx="21" cy="25" r="1.5" fill="#f43f5e" />
                <circle
                  cx="26"
                  cy="25"
                  r="1.5"
                  stroke="#e11d48"
                  strokeWidth="1"
                />
                <circle
                  cx="31"
                  cy="25"
                  r="1.5"
                  stroke="#e11d48"
                  strokeWidth="1"
                />

                <circle
                  cx="16"
                  cy="31"
                  r="1.5"
                  stroke="#e11d48"
                  strokeWidth="1"
                />
                <circle
                  cx="21"
                  cy="31"
                  r="1.5"
                  stroke="#e11d48"
                  strokeWidth="1"
                />
                <circle cx="26" cy="31" r="1.5" fill="#f43f5e" />
                <circle
                  cx="31"
                  cy="31"
                  r="1.5"
                  stroke="#e11d48"
                  strokeWidth="1"
                />
              </svg>
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-slate-800 group-hover:text-rose-700 transition-colors">
              OMR তৈরি
            </span>
          </Link>

          {/* Circle 3: স্মার্টবোর্ড */}
          <Link
            href="/teacher/smartboard"
            className="flex flex-col items-center group cursor-pointer text-center"
          >
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-slate-50 border-2 border-teal-500/40 group-hover:border-teal-600 shadow-2xs flex items-center justify-center transition-all group-hover:scale-105 group-hover:shadow-md mb-2">
              {/* Custom SVG icon matching Screenshot 4: Blackboard with stand and drawing */}
              <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
                <rect
                  x="8"
                  y="10"
                  width="32"
                  height="22"
                  rx="3"
                  fill="#f0fdfa"
                  stroke="#facc15"
                  strokeWidth="1.8"
                />
                <circle
                  cx="16"
                  cy="18"
                  r="3"
                  stroke="#facc15"
                  strokeWidth="1.2"
                />
                <path
                  d="M24 16l6 8M30 16l-6 8"
                  stroke="#facc15"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                {/* Stand legs */}
                <line
                  x1="14"
                  y1="32"
                  x2="10"
                  y2="40"
                  stroke="#facc15"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <line
                  x1="34"
                  y1="32"
                  x2="38"
                  y2="40"
                  stroke="#facc15"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-slate-800 group-hover:text-teal-700 transition-colors">
              স্মার্টবোর্ড
            </span>
          </Link>

          {/* Circle 4: PDF Protect */}
          <Link
            href="/teacher/pdf-tools/protect"
            className="flex flex-col items-center group cursor-pointer text-center"
          >
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-slate-50 border-2 border-red-500/40 group-hover:border-red-600 shadow-2xs flex items-center justify-center transition-all group-hover:scale-105 group-hover:shadow-md mb-2">
              {/* Custom SVG icon matching Screenshot 4: PDF sheet with red border and golden padlock */}
              <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
                <rect
                  x="10"
                  y="8"
                  width="22"
                  height="28"
                  rx="2"
                  fill="#fff"
                  stroke="#dc2626"
                  strokeWidth="1.8"
                />
                <text
                  x="21"
                  y="19"
                  textAnchor="middle"
                  fontSize="7"
                  fontWeight="bold"
                  fill="#dc2626"
                >
                  PDF
                </text>
                {/* Padlock */}
                <rect
                  x="22"
                  y="24"
                  width="16"
                  height="14"
                  rx="2"
                  fill="#f59e0b"
                  stroke="#b45309"
                  strokeWidth="1.5"
                />
                <path
                  d="M26 24v-4a4 4 0 018 0v4"
                  stroke="#b45309"
                  strokeWidth="1.8"
                />
                <circle cx="30" cy="30" r="1.5" fill="#78350f" />
              </svg>
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-slate-800 group-hover:text-red-700 transition-colors">
              PDF Protect
            </span>
          </Link>

          {/* Circle 5: PDF to Booklet */}
          <Link
            href="/teacher/pdf-tools/booklet"
            className="flex flex-col items-center group cursor-pointer text-center"
          >
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-slate-50 border-2 border-sky-500/40 group-hover:border-sky-600 shadow-2xs flex items-center justify-center transition-all group-hover:scale-105 group-hover:shadow-md mb-2">
              {/* Custom SVG icon matching Screenshot 4: Open booklet with rotate arrow */}
              <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
                <path
                  d="M12 14c4-2 9-2 12 1v18c-3-2-8-2-12-1V14z"
                  fill="#f0f9ff"
                  stroke="#0284c7"
                  strokeWidth="1.8"
                />
                <path
                  d="M36 14c-4-2-9-2-12 1v18c3-2 8-2 12-1V14z"
                  fill="#f0f9ff"
                  stroke="#0284c7"
                  strokeWidth="1.8"
                />
                {/* Curved transition arrow */}
                <path
                  d="M19 8c4-2 10-2 14 2"
                  stroke="#0369a1"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path d="M33 7l1 4-4-1" fill="#0369a1" />
              </svg>
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-slate-800 group-hover:text-sky-700 transition-colors">
              PDF to Booklet
            </span>
          </Link>

          {/* Circle 6: রুটিন মেকার */}
          <Link
            href="/teacher/routine"
            className="flex flex-col items-center group cursor-pointer text-center"
          >
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-emerald-50 border-2 border-emerald-500/40 group-hover:border-emerald-600 shadow-2xs flex items-center justify-center transition-all group-hover:scale-105 group-hover:shadow-md mb-2">
              <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
                <rect
                  x="9"
                  y="11"
                  width="30"
                  height="28"
                  rx="4"
                  fill="#ffffff"
                  stroke="#059669"
                  strokeWidth="1.8"
                />
                <path
                  d="M9 19h30"
                  stroke="#059669"
                  strokeWidth="1.8"
                />
                <path
                  d="M17 8v6M31 8v6"
                  stroke="#059669"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <rect x="14" y="23" width="6" height="4" rx="1" fill="#10b981" />
                <rect x="22" y="23" width="6" height="4" rx="1" fill="#34d399" />
                <rect x="30" y="23" width="5" height="4" rx="1" fill="#6ee7b7" />
                <rect x="14" y="30" width="6" height="4" rx="1" fill="#6ee7b7" />
                <rect x="22" y="30" width="6" height="4" rx="1" fill="#10b981" />
                <rect x="30" y="30" width="5" height="4" rx="1" fill="#34d399" />
              </svg>
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
              রুটিন মেকার
            </span>
          </Link>
        </div>
      </div>

      {/* 2. MIDDLE GRID: Impact Analytics & Affiliate Card matching Screenshot 4 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column (8 cols): ই-প্রশ্নব্যাংকের ইমপ্যাক্ট */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-rose-500 text-lg leading-none">🚀</span>
                <h2 className="text-sm sm:text-base font-black text-slate-800">
                  শিক্ষা নোভার ইমপ্যাক্ট
                </h2>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                শিক্ষকদের সময় ও খরচ সাশ্রয়ের পরিসংখ্যান
              </p>
            </div>

            {/* Pill button: [👥 সকল] */}
            <button className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0a192f] text-white text-xs font-bold shadow-2xs">
              <FaUsers className="w-3 h-3 text-sky-400" />
              <span>সকল</span>
            </button>
          </div>

          {/* Stats Row 1: সময় সাশ্রয় */}
          <div className="py-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 mb-1">
              <div className="w-5 h-5 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center">
                <FaClock className="w-3 h-3" />
              </div>
              <span>সময় সাশ্রয়</span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-yellow-400 tracking-tight">
              ৪১.১৪ লাখ ঘণ্টা
            </div>
          </div>

          {/* Stats Row 2: টাকা সাশ্রয় */}
          <div className="py-2 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 mb-1">
              <div className="w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center">
                <FaCoins className="w-3 h-3" />
              </div>
              <span>টাকা সাশ্রয়</span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#0f2c59] tracking-tight">
              ৮৯.২৬ কোটি টাকা
            </div>
          </div>

          {/* Stats Row 3: সমতুল্য সাশ্রয় */}
          <div className="pt-2 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-600">
            <FaBolt className="text-amber-500 w-3.5 h-3.5 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-700">সমতুল্য সাশ্রয়</span>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                ১.৭১ লাখ দিন অথবা ৪৬৯.৭ বছর সমপরিমাণ পরিশ্রম সাশ্রয় হয়েছে।
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Become an Affiliate matching Screenshot 4 */}
        <div className="lg:col-span-5 bg-[#071d33] rounded-2xl p-6 sm:p-7 text-white shadow-xs border border-slate-800 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white mb-4 border border-white/10">
            <FaUsers className="w-7 h-7 text-slate-300" />
          </div>

          <h3 className="text-lg sm:text-xl font-black text-white">
            Become an Affiliate
          </h3>
          <p className="text-xs text-slate-300 mt-1 font-medium">
            রেফার করে আয় করুন
          </p>

          <Link
            href="/teacher/subscription"
            className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors"
          >
            <span>বিস্তারিত দেখুন</span>
            <FaArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
