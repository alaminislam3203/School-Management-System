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
  FaCopy,
  FaCheck,
  FaShareNodes,
  FaGift,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import InstitutionOnboardingModal from "@/components/teacher/InstitutionOnboardingModal";
import { TeacherInstitution, getRemainingTrialDays } from "@/lib/teacherTypes";
import type { TeacherAffiliateProfile } from "@/lib/affiliateStore";

export default function TeacherDashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [institution, setInstitution] = useState<TeacherInstitution | null>(
    null,
  );
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [affiliate, setAffiliate] = useState<TeacherAffiliateProfile | null>(
    null,
  );
  const [affiliateLoading, setAffiliateLoading] = useState(false);
  const [joiningAffiliate, setJoiningAffiliate] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [impactScope, setImpactScope] = useState<"all" | "mine">("all");
  const [impactLoading, setImpactLoading] = useState(true);
  const [impactData, setImpactData] = useState<{
    hoursSaved: number;
    moneySaved: number;
    totalQuestions: number;
    totalTests: number;
    teachers: number;
  } | null>(null);
  const [myExamCount, setMyExamCount] = useState(0);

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

    async function loadAffiliate() {
      setAffiliateLoading(true);
      try {
        const res = await fetch("/api/teacher/affiliate");
        const data = await res.json();
        if (data?.success && data?.affiliate) {
          setAffiliate(data.affiliate);
        }
      } catch {
      } finally {
        setAffiliateLoading(false);
      }
    }
    loadAffiliate();

    async function loadImpact() {
      setImpactLoading(true);
      try {
        const res = await fetch("/api/teacher/impact");
        const data = await res.json();
        if (data?.success && data?.platform) {
          setImpactData(data.platform);
        }
      } catch {
      } finally {
        setImpactLoading(false);
      }
    }
    loadImpact();

    try {
      const savedExams = localStorage.getItem("teacher_exams_list_v1");
      if (savedExams) {
        const parsed = JSON.parse(savedExams);
        if (Array.isArray(parsed)) setMyExamCount(parsed.length);
      }
    } catch {}
  }, [status]);

  const handleJoinAffiliate = async () => {
    setJoiningAffiliate(true);
    try {
      const res = await fetch("/api/teacher/affiliate", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "অ্যাফিলিয়েট চালু করা যায়নি");
        return;
      }
      setAffiliate(data.affiliate);
      toast.success("অভিনন্দন! আপনার অ্যাফিলিয়েট প্রোগ্রাম চালু হয়েছে!");
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setJoiningAffiliate(false);
    }
  };

  const getReferralUrl = (code: string) => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://www.ncasn.com";
    return `${origin}/teacher?ref=${encodeURIComponent(code)}`;
  };

  const handleCopyReferral = (code: string) => {
    const url = getReferralUrl(code);
    navigator.clipboard.writeText(url);
    setCopiedRef(true);
    toast.success("রেফারেল লিংক কপি হয়েছে!");
    setTimeout(() => setCopiedRef(false), 2500);
  };

  const remainingDays = getRemainingTrialDays(institution?.trialEndDate);

  const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const toBn = (val: number | string) =>
    String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

  const formatHoursBn = (hrs: number) => {
    if (hrs >= 100000) return `${toBn((hrs / 100000).toFixed(2))} লাখ ঘণ্টা`;
    if (hrs >= 1000) return `${toBn((hrs / 1000).toFixed(2))} হাজার ঘণ্টা`;
    return `${toBn(Math.round(hrs * 10) / 10)} ঘণ্টা`;
  };

  const formatMoneyBn = (bdt: number) => {
    if (bdt >= 10000000)
      return `${toBn((bdt / 10000000).toFixed(2))} কোটি টাকা`;
    if (bdt >= 100000) return `${toBn((bdt / 100000).toFixed(2))} লাখ টাকা`;
    if (bdt >= 1000) return `${toBn((bdt / 1000).toFixed(2))} হাজার টাকা`;
    return `${toBn(Math.round(bdt))} টাকা`;
  };

  const myHoursSaved = Math.max(
    2,
    Math.round((myExamCount * 1.5 + (institution ? 6 : 2)) * 10) / 10,
  );
  const myMoneySaved = Math.round(myHoursSaved * 200 + myExamCount * 120);

  const activeHours =
    impactScope === "all" ? (impactData?.hoursSaved ?? 0) : myHoursSaved;
  const activeMoney =
    impactScope === "all" ? (impactData?.moneySaved ?? 0) : myMoneySaved;
  const equivDays = activeHours / 24;
  const equivYears = equivDays / 365;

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
              new CustomEvent("teacher-institution-updated", { detail: inst }),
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
              className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-slate-800 text-xs font-black text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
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
                <path d="M9 19h30" stroke="#059669" strokeWidth="1.8" />
                <path
                  d="M17 8v6M31 8v6"
                  stroke="#059669"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <rect
                  x="14"
                  y="23"
                  width="6"
                  height="4"
                  rx="1"
                  fill="#10b981"
                />
                <rect
                  x="22"
                  y="23"
                  width="6"
                  height="4"
                  rx="1"
                  fill="#34d399"
                />
                <rect
                  x="30"
                  y="23"
                  width="5"
                  height="4"
                  rx="1"
                  fill="#6ee7b7"
                />
                <rect
                  x="14"
                  y="30"
                  width="6"
                  height="4"
                  rx="1"
                  fill="#6ee7b7"
                />
                <rect
                  x="22"
                  y="30"
                  width="6"
                  height="4"
                  rx="1"
                  fill="#10b981"
                />
                <rect
                  x="30"
                  y="30"
                  width="5"
                  height="4"
                  rx="1"
                  fill="#34d399"
                />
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
        {/* Left Column (7 cols): নীলফামারী ক্যাডেট একাডেমির ইমপ্যাক্ট (Dynamic) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-rose-500 text-lg leading-none">🚀</span>
                <h2 className="text-sm sm:text-base font-black text-slate-800">
                  নীলফামারী ক্যাডেট একাডেমির ইমপ্যাক্ট
                </h2>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {impactScope === "all"
                  ? `প্ল্যাটফর্মের ${toBn(impactData?.totalQuestions || 0)}টি প্রশ্ন ও ${toBn(impactData?.totalTests || 0)}টি টেস্ট থেকে সাশ্রয়ের হিসাব`
                  : "আপনার নিজের তৈরি এক্সাম ও সেটআপ থেকে সাশ্রয়ের হিসাব"}
              </p>
            </div>

            {/* Interactive Toggle Pill: সকল / আমার */}
            <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setImpactScope("all")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                  impactScope === "all"
                    ? "bg-[#0a192f] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FaUsers className="w-3 h-3 text-sky-400" />
                <span>সকল</span>
              </button>
              <button
                type="button"
                onClick={() => setImpactScope("mine")}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                  impactScope === "mine"
                    ? "bg-[#0a192f] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                আমার
              </button>
            </div>
          </div>

          {/* Stats Row 1: সময় সাশ্রয় */}
          <div className="py-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 mb-1">
              <div className="w-5 h-5 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center">
                <FaClock className="w-3 h-3" />
              </div>
              <span>সময় সাশ্রয়</span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-500 tracking-tight">
              {impactLoading && impactScope === "all"
                ? "হিসাব হচ্ছে..."
                : formatHoursBn(activeHours)}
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
              {impactLoading && impactScope === "all"
                ? "হিসাব হচ্ছে..."
                : formatMoneyBn(activeMoney)}
            </div>
          </div>

          {/* Stats Row 3: সমতুল্য সাশ্রয় */}
          <div className="pt-2 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-600">
            <FaBolt className="text-amber-500 w-3.5 h-3.5 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-700">সমতুল্য সাশ্রয়</span>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                {impactLoading && impactScope === "all"
                  ? "তথ্য লোড হচ্ছে..."
                  : `${toBn(equivDays.toFixed(1))} দিন অথবা ${toBn(equivYears.toFixed(2))} বছর সমপরিমাণ পরিশ্রম সাশ্রয় হয়েছে।`}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Dynamic & Redesigned Become an Affiliate Card */}
        <div className="lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#071d33] via-[#0b2747] to-[#0f355e] rounded-2xl p-6 text-white shadow-sm border border-slate-700/70 flex flex-col justify-between">
          <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-sky-400/10 blur-xl pointer-events-none" />
          <div className="absolute -left-10 -bottom-10 w-32 h-32 rounded-full bg-emerald-400/10 blur-xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-400/25 to-emerald-400/20 flex items-center justify-center text-sky-300 border border-sky-400/25 shrink-0">
                  <FaGift className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white leading-tight">
                    Become an Affiliate
                  </h3>
                  <p className="text-[11px] text-sky-200 font-medium">
                    রেফার করে নিয়মিত আয় করুন
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-black shrink-0">
                {affiliate ? `${affiliate.commissionRate}% কমিশন` : "২০% কমিশন"}
              </span>
            </div>

            {affiliateLoading ? (
              <div className="py-6 text-center text-xs text-slate-300 font-medium">
                অ্যাফিলিয়েট তথ্য লোড হচ্ছে...
              </div>
            ) : affiliate ? (
              <div className="space-y-3.5">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-white/10 border border-white/10 p-2.5 text-center">
                    <span className="text-[10px] text-slate-300 block">
                      রেফারেল
                    </span>
                    <strong className="text-sm font-black text-white">
                      {affiliate.referralsCount} জন
                    </strong>
                  </div>
                  <div className="rounded-xl bg-white/10 border border-white/10 p-2.5 text-center">
                    <span className="text-[10px] text-slate-300 block">
                      মোট আয়
                    </span>
                    <strong className="text-sm font-black text-emerald-300">
                      ৳{affiliate.totalEarned}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-white/10 border border-white/10 p-2.5 text-center">
                    <span className="text-[10px] text-slate-300 block">
                      স্ট্যাটাস
                    </span>
                    <strong className="text-xs font-black text-sky-300">
                      সক্রিয়
                    </strong>
                  </div>
                </div>

                {/* Referral Code & Copy */}
                <div className="rounded-xl bg-slate-950/50 border border-white/15 p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300">আপনার রেফারেল কোড:</span>
                    <code className="font-mono font-black text-amber-300">
                      {affiliate.referralCode}
                    </code>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyReferral(affiliate.referralCode)}
                      className="flex-1 py-2 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-black inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      {copiedRef ? (
                        <>
                          <FaCheck className="w-3.5 h-3.5" />
                          <span>লিংক কপি হয়েছে</span>
                        </>
                      ) : (
                        <>
                          <FaCopy className="w-3.5 h-3.5" />
                          <span>রেফারেল লিংক কপি</span>
                        </>
                      )}
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `নীলফামারী ক্যাডেট একাডেমি টিচার পোর্টালে যুক্ত হয়ে স্মার্ট প্রশ্নপত্র ও পরীক্ষা পরিচালনা করুন! আমার রেফারেল লিংক: ${getReferralUrl(
                          affiliate.referralCode,
                        )}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
                    >
                      <FaShareNodes className="w-3.5 h-3.5" />
                      <span>শেয়ার</span>
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <p className="text-xs text-slate-200 leading-relaxed">
                  সহকর্মী শিক্ষক বা কোচিং সেন্টারকে নীলফামারী ক্যাডেট একাডেমিয়
                  রেফার করুন — প্রতিটি সাবস্ক্রিপশনে পাবেন{" "}
                  <strong className="text-emerald-300">
                    ২০% নিশ্চিত কমিশন
                  </strong>
                  ।
                </p>

                <button
                  type="button"
                  onClick={handleJoinAffiliate}
                  disabled={joiningAffiliate}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-sky-400 to-emerald-400 hover:from-sky-300 hover:to-emerald-300 text-slate-950 text-xs font-black inline-flex items-center justify-center gap-2 transition shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {joiningAffiliate
                      ? "চালু হচ্ছে..."
                      : "এখনই Affiliate চালু করুন (ফ্রি)"}
                  </span>
                  <FaArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          <div className="relative z-10 pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
            <span className="text-slate-300">
              ইনস্ট্যান্ট রেফারেল ট্র্যাকিং
            </span>
            <Link
              href="/teacher/subscription"
              className="inline-flex items-center gap-1 font-bold text-sky-300 hover:text-sky-200 transition-colors"
            >
              <span>প্ল্যান দেখুন</span>
              <FaArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
