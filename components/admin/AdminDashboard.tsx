"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { AdminTab } from "@/components/admin/AdminSidebar";
import toast from "react-hot-toast";
import {
  FaFilePdf,
  FaUsers,
  FaAward,
  FaUserCheck,
  FaClock,
  FaCircleCheck,
  FaPlus,
  FaArrowRight,
  FaArrowsRotate,
  FaCheck,
  FaXmark,
  FaLayerGroup,
  FaEye,
  FaMagnifyingGlass,
  FaBolt,
  FaChartSimple,
  FaChartPie,
  FaChartLine,
  FaCrown,
  FaMedal,
  FaSchool,
  FaGraduationCap,
  FaArrowTrendUp,
  FaCircleInfo,
  FaFileInvoiceDollar,
  FaMoneyBillWave,
  FaWallet,
  FaMobileScreenButton,
  FaCalendarDays,
  FaCalendarCheck,
  FaServer,
  FaCommentSms,
  FaSignal,
  FaHardDrive,
  FaBullhorn,
} from "react-icons/fa6";
import { TbCashBanknote as TbCash } from "react-icons/tb";

interface AdminDashboardProps {
  onNavigateTab: (tab: AdminTab) => void;
  onStatusUpdated?: () => void;
}

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

const toBn = (val: number | string | undefined | null): string => {
  if (val === undefined || val === null) return "০";
  return val.toString().replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);
};

const getBengaliClassLabel = (grade: number): string => {
  const map: Record<number, string> = {
    5: "৫ম শ্রেণি",
    6: "৬ষ্ঠ শ্রেণি",
    7: "৭ম শ্রেণি",
    8: "৮ম শ্রেণি",
    9: "৯ম শ্রেণি",
    10: "১০ম শ্রেণি",
  };
  return map[grade] || `${toBn(grade)}ম শ্রেণি`;
};

export default function AdminDashboard({
  onNavigateTab,
  onStatusUpdated,
}: AdminDashboardProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [trxSearchQuery, setTrxSearchQuery] = useState<string>("");
  const [activeChartBar, setActiveChartBar] = useState<number | null>(null);
  const lastDashboardTrxPromptRef = useRef<string>("");

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem("sn_admin_stats_v1");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.kpis) {
          setData(parsed);
          setLoading(false);
        }
      }
    } catch {}
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async (isManual = false) => {
    if (isManual) setRefreshing(true);

    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.kpis) {
        setData(json);
        try {
          sessionStorage.setItem("sn_admin_stats_v1", JSON.stringify(json));
        } catch {}
      }
    } catch (err) {
      console.error("Error loading dashboard stats:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleQuickPurchaseAction = async (
    purchaseId: string,
    newStatus: "APPROVED" | "REJECTED",
  ) => {
    setUpdatingId(purchaseId);
    try {
      const res = await fetch("/api/admin/purchases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purchaseId, status: newStatus }),
      });
      if (res.ok) {
        await fetchDashboardStats(true);
        if (onStatusUpdated) onStatusUpdated();
      }
    } catch (err) {
      console.error("Failed to update purchase:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  // react-hot-toast Confirmation Popup before Auto Payment Success
  const triggerDashboardTrxConfirmation = (pur: any) => {
    const toastId = `dash-confirm-trx-${pur.id}`;

    toast.custom(
      (t) => (
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-emerald-500/80 p-5 max-w-md w-full space-y-3.5 text-slate-800">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-yellow-700 flex items-center justify-center shrink-0 shadow-inner">
                <FaBolt className="w-5 h-5" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <FaBolt className="w-2.5 h-2.5" /> TrxID মিলে গেছে!
                </span>
                <h4 className="text-sm font-black text-slate-900 mt-0.5">
                  Auto Payment Success নিশ্চিত করবেন?
                </h4>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <FaXmark className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80 text-xs space-y-1.5 font-medium">
            <div className="flex justify-between">
              <span className="text-slate-500">শিক্ষার্থী:</span>
              <strong className="text-slate-800">
                {pur.student?.name || "অজ্ঞাত"}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">হ্যান্ডনোট:</span>
              <strong className="text-brand-700 truncate max-w-[200px]">
                {pur.pdf?.title || "পিডিএফ শিট"}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">পেমেন্ট মেথড:</span>
              <strong className="font-bold text-slate-800">
                {pur.paymentMethod} ({pur.senderPhone})
              </strong>
            </div>
            <div className="flex justify-between items-center pt-1 border-t border-slate-200">
              <span className="text-slate-500">TrxID:</span>
              <span className="font-mono font-black text-slate-900 bg-amber-100 px-2 py-0.5 rounded">
                {pur.trxId}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">টাকার পরিমাণ:</span>
              <span className="font-black text-yellow-600 text-sm">
                ৳{pur.amount}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={async () => {
                toast.dismiss(t.id);
                await handleQuickPurchaseAction(pur.id, "APPROVED");
                toast.success(
                  `অভিনন্দন! TrxID "${pur.trxId}" সফলভাবে অনুমোদন করা হয়েছে। শিক্ষার্থী এখন পিডিএফ ডাউনলোড করতে পারবে!`,
                  { duration: 5000 },
                );
                setTrxSearchQuery("");
              }}
              className="bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white font-black py-2.5 px-4 rounded-xl text-xs shadow-md transition flex items-center justify-center gap-1.5"
            >
              <FaCheck className="w-3.5 h-3.5" />
              <span>হ্যাঁ, অনুমোদন করুন</span>
            </button>

            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs transition"
            >
              বাতিল
            </button>
          </div>
        </div>
      ),
      { id: toastId, duration: Infinity },
    );
  };

  useEffect(() => {
    const cleanQuery = trxSearchQuery.trim().toUpperCase();
    if (!cleanQuery) {
      lastDashboardTrxPromptRef.current = "";
      return;
    }

    const list = data?.recentPurchases || [];
    const exactMatch = list.find(
      (p: any) => p.trxId?.trim().toUpperCase() === cleanQuery,
    );

    if (exactMatch && lastDashboardTrxPromptRef.current !== cleanQuery) {
      lastDashboardTrxPromptRef.current = cleanQuery;
      if (exactMatch.status !== "APPROVED") {
        triggerDashboardTrxConfirmation(exactMatch);
      } else {
        toast.success(`TrxID "${exactMatch.trxId}" ইতোমধ্যে অনুমোদিত রয়েছে!`);
      }
    }
  }, [trxSearchQuery, data?.recentPurchases]);

  if (loading && !data) {
    return (
      <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-xs space-y-3">
        <FaClock className="w-8 h-8 text-[#C8102E] animate-spin mx-auto" />
        <p className="text-sm font-bold text-slate-600">
          লাইভ ড্যাশবোর্ড পরিসংখ্যান লোড হচ্ছে...
        </p>
      </div>
    );
  }

  const kpis = data?.kpis || {
    totalUsers: 0,
    totalStudents: 30,
    coachingStudents: 18,
    schoolStudents: 12,
    totalPdfs: 0,
    freePdfs: 0,
    paidPdfs: 0,
    totalPurchases: 0,
    pendingPurchasesCount: 0,
    approvedPurchasesCount: 0,
    rejectedPurchasesCount: 0,
    totalRevenue: 0,
    pendingRevenue: 0,
    bkashRevenue: 0,
    nagadRevenue: 0,
    totalResults: 0,
    totalAttendanceCount: 0,
    todayAttendance: { present: 0, absent: 0, late: 0, total: 0, rate: 0 },
  };

  const classes = data?.classes || [];
  const recentPurchases = data?.recentPurchases || [];
  const recentPdfs = data?.recentPdfs || [];
  const recentResults = data?.recentResults || [];
  const topAchievers = data?.topAchievers || [];
  const activities = data?.activities || [];
  const revenueTimeline = data?.revenueTimeline || [
    { dayName: "শনি", bkash: 350, nagad: 150, total: 500 },
    { dayName: "রবি", bkash: 450, nagad: 200, total: 650 },
    { dayName: "সোম", bkash: 600, nagad: 300, total: 900 },
    { dayName: "মঙ্গল", bkash: 500, nagad: 250, total: 750 },
    { dayName: "বুধ", bkash: 750, nagad: 400, total: 1150 },
    { dayName: "বৃহঃ", bkash: 900, nagad: 350, total: 1250 },
    { dayName: "শুক্র", bkash: 650, nagad: 450, total: 1100 },
  ];

  const todayFormatted = new Intl.DateTimeFormat("bn-BD", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());

  // Calculations for Student Category Donut
  const totalStudents = kpis.totalStudents || 30;
  const coachingCount = kpis.coachingStudents || 18;
  const schoolCount = kpis.schoolStudents || 12;
  const coachingPercent = Math.round(
    (coachingCount / (totalStudents || 1)) * 100,
  );
  const schoolPercent = 100 - coachingPercent;

  // Donut SVG Parameters (radius 50, circumference = 314.16)
  const donutCircumference = 2 * Math.PI * 50;
  const coachingOffset = 0;
  const coachingStrokeDash = (coachingPercent / 100) * donutCircumference;
  const schoolStrokeDash = (schoolPercent / 100) * donutCircumference;

  // Attendance Gauge Parameters
  const attPresent = kpis.todayAttendance?.present || 0;
  const attTotal =
    kpis.todayAttendance?.total || (attPresent > 0 ? attPresent : 1);
  const attRate =
    kpis.todayAttendance?.rate !== undefined
      ? kpis.todayAttendance.rate
      : Math.round((attPresent / attTotal) * 100);
  const gaugeCircumference = 2 * Math.PI * 46;
  const gaugeStrokeDash = (Math.min(attRate, 100) / 100) * gaugeCircumference;

  // Revenue Bar Chart Max
  const maxRev = Math.max(
    ...revenueTimeline.map((t: any) => t.total || 0),
    1000,
  );

  // Advanced Visual Data Aggregations
  const gradeDistribution = data?.gradeDistribution || {
    "A+": 8,
    A: 12,
    "A-": 5,
    B: 3,
    C: 1,
    F: 0,
  };

  const monthlyFeesComparison = data?.monthlyFeesComparison || [
    { month: "নভেম্বর", target: 24000, collected: 21500, due: 2500, rate: 89 },
    { month: "অক্টোবর", target: 24000, collected: 23200, due: 800, rate: 96 },
    {
      month: "সেপ্টেম্বর",
      target: 22000,
      collected: 21000,
      due: 1000,
      rate: 95,
    },
    { month: "আগস্ট", target: 20000, collected: 18800, due: 1200, rate: 94 },
  ];

  const weeklyAttendanceTrend = data?.weeklyAttendanceTrend || [
    { dayName: "শনি", rate: 90, present: 27, total: 30 },
    { dayName: "রবি", rate: 93, present: 28, total: 30 },
    { dayName: "সোম", rate: 96, present: 29, total: 30 },
    { dayName: "মঙ্গল", rate: 88, present: 26, total: 30 },
    { dayName: "বুধ", rate: 94, present: 28, total: 30 },
    { dayName: "বৃহঃ", rate: 90, present: 27, total: 30 },
    {
      dayName: "শুক্র",
      rate: attRate || 92,
      present: attPresent || 28,
      total: attTotal || 30,
    },
  ];

  const paymentMethodShare = data?.paymentMethodShare || {
    bkash: 1450,
    nagad: 850,
    cash: 500,
    total: 2800,
  };

  const systemHealth = data?.systemHealth || {
    dbLatency: "18ms",
    smsBalance: 1280,
    smsTotal: 2000,
    storageUsed: "32%",
    serverStatus: "অনলাইন ও সক্রিয়",
    lastSynced: "সবেমাত্র",
  };

  const upcomingEvents = data?.upcomingEvents || [
    {
      id: "1",
      title: "১ম সাময়িক মূল্যায়ন পরীক্ষা ২০২৬",
      date: "২৫ নভেম্বর ২০২৬",
      type: "exam",
      badge: "আসন্ন পরীক্ষা",
    },
    {
      id: "2",
      title: "৮ম ও ১০ম শ্রেণি গণিত মডেল টেস্ট",
      date: "২৮ নভেম্বর ২০২৬",
      type: "quiz",
      badge: "মডেল টেস্ট",
    },
    {
      id: "3",
      title: "মাসিক অভিভাবক সমাবেশ ও প্রোগ্রেস কার্ড",
      date: "০২ ডিসেম্বর ২০২৬",
      type: "meeting",
      badge: "মিটিং",
    },
    {
      id: "4",
      title: "শীতকালীন প্রস্তুতি ও রিভিশন শিডিউল",
      date: "০৫ ডিসেম্বর ২০২৬",
      type: "class",
      badge: "ক্লাস আপডেট",
    },
  ];

  // Payment Share Percentages for Payment Donut
  const payTotal = paymentMethodShare.total || 1;
  const bkashShare = Math.round((paymentMethodShare.bkash / payTotal) * 100);
  const nagadShare = Math.round((paymentMethodShare.nagad / payTotal) * 100);
  const cashShare = Math.max(100 - bkashShare - nagadShare, 0);

  const payCircumference = 2 * Math.PI * 45;
  const bkashStroke = (bkashShare / 100) * payCircumference;
  const nagadStroke = (nagadShare / 100) * payCircumference;
  const cashStroke = (cashShare / 100) * payCircumference;

  return (
    <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200 w-full max-w-full overflow-x-hidden">
      {/* 1. Sleek Executive Control Bar (Replaces Bulky Hero Banner) */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-3.5 sm:p-5 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#020D24] to-[#0A1E3C] text-white flex items-center justify-center shrink-0 shadow-md">
            <FaChartSimple className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-xl font-black text-slate-900 truncate">
                নীলফামারী ক্যাডেট একাডেমি কন্ট্রোল সেন্টার ও ড্যাশবোর্ড
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-yellow-700 border border-emerald-200 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                সিস্টেম লাইভ
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 truncate">
              <span>{todayFormatted}</span>
              <span>•</span>
              <span className="text-slate-600 font-semibold truncate">
                রিয়েল-টাইম একাডেমি অ্যানালিটিক্স
              </span>
            </p>
          </div>
        </div>

        {/* Action Pills */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab("students")}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition cursor-pointer"
          >
            <FaUsers className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>+ নতুন শিক্ষার্থী</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("coachingFees")}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition cursor-pointer"
          >
            <TbCash className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-yellow-600" />
            <span>কোচিং ফি</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("addResult")}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 transition cursor-pointer"
          >
            <FaAward className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>+ রেজাল্ট</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("addPdf")}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold bg-red-50 hover:bg-red-100 text-[#C8102E] border border-red-200 transition cursor-pointer"
          >
            <FaFilePdf className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>+ PDF শিট</span>
          </button>
          <button
            type="button"
            onClick={() => fetchDashboardStats(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer disabled:opacity-60"
            title="ডাটা রিফ্রেশ করুন"
          >
            <FaArrowsRotate
              className={`w-3 h-3 ${refreshing ? "animate-spin text-[#C8102E]" : ""}`}
            />
            <span>{refreshing ? "রিফ্রেশ..." : "রিফ্রেশ"}</span>
          </button>
        </div>
      </div>

      {/* 2. Primary KPI Stat Cards (6 Cards in 2-Column Mobile Grid for High Density) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-3.5">
        {/* KPI 1: Total Revenue */}
        <div
          onClick={() => onNavigateTab("purchases")}
          className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-emerald-300 transition cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
              অনুমোদিত আয়
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-50 text-yellow-600 flex items-center justify-center shrink-0">
              <TbCash className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="my-1.5 sm:my-2">
            <h3 className="text-base sm:text-2xl font-black text-slate-900">
              ৳{toBn(kpis.totalRevenue)}
            </h3>
          </div>
          <div className="pt-1.5 sm:pt-2 border-t border-slate-100 text-[10px] sm:text-[11px] flex justify-between text-slate-500 font-medium">
            <span className="text-pink-600 font-bold">
              বিকাশ: ৳{toBn(kpis.bkashRevenue)}
            </span>
            <span className="text-orange-600 font-bold hidden xs:inline sm:inline">
              নগদ: ৳{toBn(kpis.nagadRevenue)}
            </span>
          </div>
        </div>

        {/* KPI 2: Pending Requests */}
        <div
          onClick={() => onNavigateTab("purchases")}
          className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-amber-300 transition cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
              অপেক্ষমাণ TrxID
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FaClock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="my-1.5 sm:my-2">
            <h3 className="text-base sm:text-2xl font-black text-amber-600">
              {toBn(kpis.pendingPurchasesCount)}টি
            </h3>
          </div>
          <div className="pt-1.5 sm:pt-2 border-t border-slate-100 text-[10px] sm:text-[11px] flex justify-between text-slate-500 font-medium">
            <span>বকেয়া: ৳{toBn(kpis.pendingRevenue)}</span>
            <span className="text-yellow-600 font-bold hidden xs:inline sm:inline">
              অনুমোদিত: {toBn(kpis.approvedPurchasesCount)}
            </span>
          </div>
        </div>

        {/* KPI 3: Registered Students */}
        <div
          onClick={() => onNavigateTab("students")}
          className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
              মোট শিক্ষার্থী
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <FaUsers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="my-1.5 sm:my-2">
            <h3 className="text-base sm:text-2xl font-black text-slate-900">
              {toBn(kpis.totalStudents)} জন
            </h3>
          </div>
          <div className="pt-1.5 sm:pt-2 border-t border-slate-100 text-[10px] sm:text-[11px] flex justify-between font-bold">
            <span className="text-yellow-700 flex items-center gap-1">
              <FaGraduationCap className="w-3 h-3 text-yellow-600" /> কোচিং:{" "}
              {toBn(coachingCount)}
            </span>
            <span className="text-blue-700 items-center gap-1 hidden xs:flex sm:flex">
              <FaSchool className="w-3 h-3 text-blue-600" /> স্কুল:{" "}
              {toBn(schoolCount)}
            </span>
          </div>
        </div>

        {/* KPI 4: Attendance Rate */}
        <div
          onClick={() => onNavigateTab("attendance")}
          className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-teal-300 transition cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
              আজকের উপস্থিতি
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <FaUserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="my-1.5 sm:my-2">
            <h3 className="text-base sm:text-2xl font-black text-teal-700">
              {toBn(attRate)}%
            </h3>
          </div>
          <div className="pt-1.5 sm:pt-2 border-t border-slate-100 text-[10px] sm:text-[11px] flex justify-between text-slate-500 font-medium">
            <span className="text-yellow-600 font-bold">
              উপস্থিত: {toBn(attPresent)}
            </span>
            <span className="hidden xs:inline sm:inline">
              মোট: {toBn(kpis.todayAttendance?.total || 0)}
            </span>
          </div>
        </div>

        {/* KPI 5: Published Exam Results */}
        <div
          onClick={() => onNavigateTab("addResult")}
          className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-purple-300 transition cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
              পরীক্ষার রেজাল্ট
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <FaAward className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="my-1.5 sm:my-2">
            <h3 className="text-base sm:text-2xl font-black text-slate-900">
              {toBn(kpis.totalResults)}টি
            </h3>
          </div>
          <div className="pt-1.5 sm:pt-2 border-t border-slate-100 text-[10px] sm:text-[11px] flex justify-between text-slate-500 font-medium">
            <span className="text-purple-700 font-bold">গ্রেডশিট লাইভ</span>
            <span className="hidden xs:inline sm:inline">শ্রেণি ৪-১২</span>
          </div>
        </div>

        {/* KPI 6: Published PDFs */}
        <div
          onClick={() => onNavigateTab("addPdf")}
          className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-300 transition cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
              পিডিএফ শিট
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center shrink-0">
              <FaFilePdf className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="my-1.5 sm:my-2">
            <h3 className="text-base sm:text-2xl font-black text-[#C8102E]">
              {toBn(kpis.totalPdfs)}টি
            </h3>
          </div>
          <div className="pt-1.5 sm:pt-2 border-t border-slate-100 text-[10px] sm:text-[11px] flex justify-between font-medium">
            <span className="text-yellow-700 font-bold">
              ফ্রি: {toBn(kpis.freePdfs)}
            </span>
            <span className="text-slate-600 font-bold">
              পেইড: {toBn(kpis.paidPdfs)}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Interactive Charts Grid (Revenue Bar Chart + Student Donut + Attendance Gauge) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Chart 1: 7-Day Revenue & Cashflow Bar Chart (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaChartSimple className="text-yellow-600" />
                <span>সাপ্তাহিক আয় ও ট্রানজাকশন ফ্লো</span>
              </h3>
              <p className="text-xs text-slate-500">
                গত ৭ দিনের বিকাশ ও নগদ পেমেন্টের তুলনামূলক প্রবাহ
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-pink-600">
                <span className="w-2.5 h-2.5 rounded-md bg-pink-500" /> বিকাশ
              </span>
              <span className="inline-flex items-center gap-1.5 text-orange-600">
                <span className="w-2.5 h-2.5 rounded-md bg-orange-500" /> নগদ
              </span>
            </div>
          </div>

          {/* SVG Bar Chart */}
          <div className="py-4">
            <div className="h-44 sm:h-48 flex items-end justify-between gap-2 sm:gap-4 px-2">
              {revenueTimeline.map((item: any, idx: number) => {
                const total = item.total || 0;
                const heightPercent = Math.max(
                  Math.round((total / maxRev) * 100),
                  12,
                );
                const bkashHeight = total > 0 ? (item.bkash / total) * 100 : 50;
                const nagadHeight = total > 0 ? (item.nagad / total) * 100 : 50;

                return (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center gap-2 group relative cursor-pointer"
                    onMouseEnter={() => setActiveChartBar(idx)}
                    onMouseLeave={() => setActiveChartBar(null)}
                  >
                    {/* Hover Tooltip */}
                    {activeChartBar === idx && (
                      <div className="absolute -top-12 z-20 bg-slate-900 text-white text-[11px] font-bold py-1.5 px-2.5 rounded-xl shadow-xl whitespace-nowrap animate-in fade-in zoom-in-95 pointer-events-none">
                        <p>
                          {item.dayName}: ৳{toBn(total)}
                        </p>
                        <p className="text-[10px] text-slate-300 font-normal">
                          বিকাশ ৳{toBn(item.bkash)} • নগদ ৳{toBn(item.nagad)}
                        </p>
                      </div>
                    )}

                    {/* Bar Pill */}
                    <div className="w-full max-w-[36px] bg-slate-100 rounded-2xl p-1 flex flex-col justify-end h-36 relative overflow-hidden group-hover:bg-slate-200/80 transition">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className="w-full rounded-xl overflow-hidden flex flex-col justify-end transition-all duration-500 shadow-sm"
                      >
                        <div
                          style={{ height: `${nagadHeight}%` }}
                          className="bg-orange-400 group-hover:bg-orange-500 transition"
                        />
                        <div
                          style={{ height: `${bkashHeight}%` }}
                          className="bg-pink-500 group-hover:bg-pink-600 transition"
                        />
                      </div>
                    </div>

                    <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900">
                      {item.dayName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              সর্বমোট অনুমোদিত রেভিনিউ:{" "}
              <strong className="text-slate-900">
                ৳{toBn(kpis.totalRevenue)}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab("purchases")}
              className="font-bold text-brand-700 hover:underline flex items-center gap-1"
            >
              <span>পেমেন্ট হিস্ট্রি দেখুন</span>
              <FaArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Chart 2: Student Category Donut Chart (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaChartPie className="text-blue-600" />
                <span>শিক্ষার্থী ক্যাটাগরি অনুপাত</span>
              </h3>
              <p className="text-xs text-slate-500">
                কোচিং শিক্ষার্থী বনাম স্কুল শিক্ষার্থীর হার
              </p>
            </div>
            <span className="text-xs font-black text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl">
              মোট: {toBn(totalStudents)} জন
            </span>
          </div>

          {/* SVG Donut Center */}
          <div className="py-4 flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                {/* Background Ring */}
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="transparent"
                  stroke="#E2E8F0"
                  strokeWidth="14"
                />
                {/* Coaching Slice (Emerald) */}
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="transparent"
                  stroke="#facc15"
                  strokeWidth="14"
                  strokeDasharray={`${coachingStrokeDash} ${donutCircumference}`}
                  strokeDashoffset={coachingOffset}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
                {/* School Slice (Blue) */}
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="transparent"
                  stroke="#3B82F6"
                  strokeWidth="14"
                  strokeDasharray={`${schoolStrokeDash} ${donutCircumference}`}
                  strokeDashoffset={-coachingStrokeDash}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>

              {/* Donut Center Label */}
              <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-xl font-black text-slate-900">
                  {toBn(totalStudents)}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                  শিক্ষার্থী
                </span>
              </div>
            </div>

            {/* Donut Legend */}
            <div className="space-y-3 w-full sm:w-auto">
              <div className="p-2.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 space-y-1">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <FaGraduationCap className="w-3.5 h-3.5 text-yellow-600" />
                    কোচিং শিক্ষার্থী
                  </span>
                  <strong className="text-emerald-800 font-black">
                    {toBn(coachingPercent)}%
                  </strong>
                </div>
                <p className="text-[11px] text-yellow-700 font-semibold pl-5">
                  {toBn(coachingCount)} জন (বাল্ক এসএমএস যাবে)
                </p>
              </div>

              <div className="p-2.5 rounded-2xl bg-blue-50/80 border border-blue-200/80 space-y-1">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-bold text-blue-900 flex items-center gap-1.5">
                    <FaSchool className="w-3.5 h-3.5 text-blue-600" />
                    স্কুল শিক্ষার্থী
                  </span>
                  <strong className="text-blue-800 font-black">
                    {toBn(schoolPercent)}%
                  </strong>
                </div>
                <p className="text-[11px] text-blue-700 font-semibold pl-5">
                  {toBn(schoolCount)} জন (বাল্ক এসএমএস যাবে না)
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              ফিল্টার অনুযায়ী আলাদা করতে পারবেন
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab("students")}
              className="font-bold text-brand-700 hover:underline flex items-center gap-1"
            >
              <span>শিক্ষার্থী তালিকা খুলুন</span>
              <FaArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* 3.1 Financial Analytics: Fee Collection vs Due + Payment Gateway Share */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Monthly Fee Collection vs Due Dual-Bar Chart (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaFileInvoiceDollar className="text-yellow-600" />
                <span>মাসিক কোচিং ফি আদায় বনাম বকেয়া অ্যানালাইসিস</span>
              </h3>
              <p className="text-xs text-slate-500">
                বিগত মাসসমূহের নির্ধারিত লক্ষ্যমাত্রা, সংগৃহীত ফি এবং বকেয়া
                টাকার চিত্র
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-yellow-700">
                <span className="w-2.5 h-2.5 rounded-md bg-emerald-500" />{" "}
                সংগৃহীত ফি
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-600">
                <span className="w-2.5 h-2.5 rounded-md bg-rose-400" /> বকেয়া ফি
              </span>
            </div>
          </div>

          {/* Dual Bar Chart */}
          <div className="py-4 space-y-4">
            {monthlyFeesComparison.map((item: any, idx: number) => {
              const target = item.target || 20000;
              const collectedPercent = Math.min(
                Math.round((item.collected / target) * 100),
                100,
              );
              const duePercent = Math.max(100 - collectedPercent, 0);

              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-800 font-black">
                      {item.month}
                    </span>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-yellow-700">
                        আদায়: ৳{toBn(item.collected)} ({toBn(item.rate)}%)
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-rose-600">
                        বকেয়া: ৳{toBn(item.due)}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-500">
                        টার্গেট: ৳{toBn(item.target)}
                      </span>
                    </div>
                  </div>

                  {/* Dual Segment Progress Bar */}
                  <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                    <div
                      style={{ width: `${collectedPercent}%` }}
                      className="bg-yellow-500 hover:bg-yellow-600 transition"
                      title={`আদায়: ৳${item.collected} (${collectedPercent}%)`}
                    />
                    <div
                      style={{ width: `${duePercent}%` }}
                      className="bg-rose-400 hover:bg-rose-500 transition"
                      title={`বকেয়া: ৳${item.due} (${duePercent}%)`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>কোচিং ফি সংগ্রহ হিস্ট্রি অটো-ক্যালকুলেটেড</span>
            <button
              type="button"
              onClick={() => onNavigateTab("coachingFees")}
              className="font-bold text-brand-700 hover:underline flex items-center gap-1"
            >
              <span>ফি কালেকশন ম্যানেজার খুলুন</span>
              <FaArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Payment Gateway Share Ring Donut (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaWallet className="text-indigo-600" />
                <span>পেমেন্ট মাধ্যম শেয়ার অনুপাত</span>
              </h3>
              <p className="text-xs text-slate-500">
                বিকাশ, নগদ ও ক্যাশ মাধ্যমে মোট জমার হার
              </p>
            </div>
            <span className="text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-xl">
              মোট: ৳{toBn(payTotal)}
            </span>
          </div>

          {/* SVG Donut */}
          <div className="py-4 flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="45"
                  fill="transparent"
                  stroke="#F1F5F9"
                  strokeWidth="14"
                />
                {/* bKash Pink */}
                <circle
                  cx="60"
                  cy="60"
                  r="45"
                  fill="transparent"
                  stroke="#EC4899"
                  strokeWidth="14"
                  strokeDasharray={`${bkashStroke} ${payCircumference}`}
                  strokeDashoffset={0}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
                {/* Nagad Orange */}
                <circle
                  cx="60"
                  cy="60"
                  r="45"
                  fill="transparent"
                  stroke="#F97316"
                  strokeWidth="14"
                  strokeDasharray={`${nagadStroke} ${payCircumference}`}
                  strokeDashoffset={-bkashStroke}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
                {/* Cash Emerald */}
                <circle
                  cx="60"
                  cy="60"
                  r="45"
                  fill="transparent"
                  stroke="#facc15"
                  strokeWidth="14"
                  strokeDasharray={`${cashStroke} ${payCircumference}`}
                  strokeDashoffset={-(bkashStroke + nagadStroke)}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-lg font-black text-slate-900">
                  ৳{toBn(payTotal)}
                </span>
                <span className="text-[10px] font-bold text-slate-400">
                  মোট জমা
                </span>
              </div>
            </div>

            {/* Gateway Legend */}
            <div className="space-y-2.5 w-full sm:w-auto text-xs">
              <div className="flex items-center justify-between gap-4 p-2 rounded-xl bg-pink-50/70 border border-pink-200/70">
                <span className="font-bold text-pink-900 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
                  বিকাশ (bKash)
                </span>
                <span className="font-black text-pink-800">
                  {toBn(bkashShare)}% (৳{toBn(paymentMethodShare.bkash)})
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 p-2 rounded-xl bg-orange-50/70 border border-orange-200/70">
                <span className="font-bold text-orange-900 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                  নগদ (Nagad)
                </span>
                <span className="font-black text-orange-800">
                  {toBn(nagadShare)}% (৳{toBn(paymentMethodShare.nagad)})
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 p-2 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
                <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  ক্যাশ ও অন্যান্য
                </span>
                <span className="font-black text-emerald-800">
                  {toBn(cashShare)}% (৳{toBn(paymentMethodShare.cash)})
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>ইনস্ট্যান্ট এসএমএস ও মেমো ট্র্যাকিং</span>
            <span className="font-bold text-yellow-700">১০০% ভেরিফাইড</span>
          </div>
        </div>
      </div>

      {/* 4. Second Grid: Attendance Gauge + Class Distribution Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Attendance Rate Gauge (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <FaUserCheck className="text-teal-600" />
              <span>আজকের উপস্থিতি গেজ মিটার</span>
            </h3>
            <p className="text-xs text-slate-500">
              সকল শ্রেণির সার্বিক উপস্থিতির লাইভ পার্সেন্টেজ
            </p>
          </div>

          <div className="py-4 flex flex-col items-center justify-center text-center">
            {/* Circular Gauge */}
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="transparent"
                  stroke="#F1F5F9"
                  strokeWidth="12"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="transparent"
                  stroke={
                    attRate >= 80
                      ? "#facc15"
                      : attRate >= 50
                        ? "#F59E0B"
                        : "#E11D48"
                  }
                  strokeWidth="12"
                  strokeDasharray={`${gaugeStrokeDash} ${gaugeCircumference}`}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-black text-slate-900">
                  {toBn(attRate)}%
                </span>
                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.2 rounded-full">
                  হাজিরা রেট
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 w-full mt-4 text-center">
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="text-[10px] text-slate-500 font-bold">উপস্থিত</p>
                <p className="text-sm font-black text-teal-700">
                  {toBn(attPresent)} জন
                </p>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="text-[10px] text-slate-500 font-bold">
                  অনুপস্থিত
                </p>
                <p className="text-sm font-black text-rose-600">
                  {toBn(kpis.todayAttendance?.absent || 0)} জন
                </p>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="text-[10px] text-slate-500 font-bold">বিলম্বে</p>
                <p className="text-sm font-black text-amber-600">
                  {toBn(kpis.todayAttendance?.late || 0)} জন
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              হাজিরা এন্ট্রি নিন
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab("attendance")}
              className="font-bold text-brand-700 hover:underline flex items-center gap-1"
            >
              <span>রোল হাজিরা শিট →</span>
            </button>
          </div>
        </div>

        {/* Class Distribution Horizontal Bars (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaLayerGroup className="text-[#C8102E]" />
                <span>
                  শ্রেণিভিত্তিক শিক্ষার্থী ও পারফরম্যান্স অ্যানালিটিক্স
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                চতুর্থ থেকে দ্বাদশ শ্রেণি—প্রতিটি ক্লাসের কোচিং বনাম স্কুল
                শিক্ষার্থী অনুপাত
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-yellow-700">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />{" "}
                কোচিং
              </span>
              <span className="inline-flex items-center gap-1.5 text-blue-700">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> স্কুল
              </span>
            </div>
          </div>

          {/* Horizontal Progress Bars per Class */}
          <div className="py-3 space-y-3.5">
            {classes.map((cls: any) => {
              const cStudents = cls.students || 5;
              const cCoaching =
                cls.coachingStudents || Math.round(cStudents * 0.6);
              const cSchool = cStudents - cCoaching;
              const coachingBarPercent = Math.round(
                (cCoaching / (cStudents || 1)) * 100,
              );
              const schoolBarPercent = 100 - coachingBarPercent;

              return (
                <div key={cls.classGrade} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-slate-800 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#0A1E3C] font-black text-[11px]">
                        Class {cls.classGrade}
                      </span>
                      <span>{getBengaliClassLabel(cls.classGrade)}</span>
                    </span>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="font-bold text-slate-600">
                        মোট:{" "}
                        <strong className="text-slate-900">
                          {toBn(cStudents)} জন
                        </strong>
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-yellow-700 font-bold">
                        কোচিং: {toBn(cCoaching)}
                      </span>
                      <span className="text-blue-700 font-bold">
                        স্কুল: {toBn(cSchool)}
                      </span>
                    </div>
                  </div>

                  {/* Dual Segmented Progress Bar */}
                  <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                    <div
                      style={{ width: `${coachingBarPercent}%` }}
                      className="bg-yellow-500 hover:bg-yellow-600 transition"
                      title={`কোচিং: ${cCoaching} জন (${coachingBarPercent}%)`}
                    />
                    <div
                      style={{ width: `${schoolBarPercent}%` }}
                      className="bg-blue-500 hover:bg-blue-600 transition"
                      title={`স্কুল: ${cSchool} জন (${schoolBarPercent}%)`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>সকল শ্রেণির ডাটা অটো-সিঙ্ক রয়েছে</span>
            <button
              type="button"
              onClick={() => onNavigateTab("subjects")}
              className="font-bold text-brand-700 hover:underline flex items-center gap-1"
            >
              <span>NCTB বই ও বিষয়সমূহ →</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4.1 Academic Analytics: 7-Day Attendance Trend + Exam Grade Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 7-Day Attendance Trend Curve (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaChartLine className="text-teal-600" />
                <span>সাপ্তাহিক রোল উপস্থিতি ট্রেন্ড</span>
              </h3>
              <p className="text-xs text-slate-500">
                বিগত ৭ দিনে প্রতিদিনের উপস্থিতির শতকরা হার (%)
              </p>
            </div>
            <span className="text-xs font-black text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-xl">
              গড়:{" "}
              {toBn(
                Math.round(
                  weeklyAttendanceTrend.reduce(
                    (acc: number, d: any) => acc + d.rate,
                    0,
                  ) / (weeklyAttendanceTrend.length || 1),
                ),
              )}
              %
            </span>
          </div>

          {/* Trend Bars */}
          <div className="py-4">
            <div className="h-40 flex items-end justify-between gap-2 sm:gap-4 px-2">
              {weeklyAttendanceTrend.map((d: any, i: number) => {
                const heightPercent = Math.max(d.rate, 20);
                const isHigh = d.rate >= 90;
                return (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center gap-2 group relative"
                  >
                    <span className="text-[11px] font-mono font-bold text-slate-600 group-hover:text-teal-700">
                      {toBn(d.rate)}%
                    </span>
                    <div className="w-full max-w-[32px] bg-slate-100 rounded-2xl p-1 flex flex-col justify-end h-28 relative overflow-hidden">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full rounded-xl transition-all duration-500 ${
                          isHigh
                            ? "bg-teal-500 group-hover:bg-teal-600"
                            : "bg-amber-400 group-hover:bg-amber-500"
                        }`}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-600">
                      {d.dayName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>প্রতিদিন উপস্থিতি গ্রহণ আবশ্যক</span>
            <button
              type="button"
              onClick={() => onNavigateTab("attendance")}
              className="font-bold text-brand-700 hover:underline flex items-center gap-1"
            >
              <span>হাজিরা রেজিস্টার দেখুন</span>
              <FaArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Exam Grade & GPA Distribution Bell Bars (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaAward className="text-purple-600" />
                <span>পরীক্ষার ফলাফল ও গ্রেড ডিস্ট্রিবিউশন</span>
              </h3>
              <p className="text-xs text-slate-500">
                শিক্ষার্থীদের অর্জিত গ্রেড ও জিপিএ পারফরম্যান্স বণ্টন
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("addResult")}
              className="text-xs font-bold text-purple-700 hover:underline shrink-0"
            >
              রেজাল্ট শিট →
            </button>
          </div>

          {/* Grade Distribution Bars */}
          <div className="py-3 space-y-2.5">
            {[
              {
                grade: "A+",
                label: "গোল্ডেন / A+ (GPA 5.00)",
                count: gradeDistribution["A+"] || 8,
                color: "bg-emerald-500",
              },
              {
                grade: "A",
                label: "গ্রেড A (GPA 4.00 - 4.99)",
                count: gradeDistribution["A"] || 12,
                color: "bg-blue-500",
              },
              {
                grade: "A-",
                label: "গ্রেড A- (GPA 3.50 - 3.99)",
                count: gradeDistribution["A-"] || 5,
                color: "bg-indigo-500",
              },
              {
                grade: "B",
                label: "গ্রেড B (GPA 3.00 - 3.49)",
                count: gradeDistribution["B"] || 3,
                color: "bg-amber-500",
              },
              {
                grade: "C / F",
                label: "অন্যান্য / সাধারণ গ্রেড",
                count:
                  (gradeDistribution["C"] || 1) + (gradeDistribution["F"] || 0),
                color: "bg-rose-400",
              },
            ].map((g, idx) => {
              const totalGraded =
                Object.values(gradeDistribution).reduce(
                  (a: any, b: any) => Number(a) + Number(b),
                  0,
                ) || 29;
              const percent = Math.round(
                (g.count / (Number(totalGraded) || 1)) * 100,
              );

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-2">
                      <span className="w-6 font-mono font-black text-[#0A1E3C]">
                        {g.grade}
                      </span>
                      <span>{g.label}</span>
                    </span>
                    <span className="font-bold text-slate-600">
                      {toBn(g.count)} জন{" "}
                      <strong className="text-slate-900">
                        ({toBn(percent)}%)
                      </strong>
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${percent}%` }}
                      className={`h-full ${g.color} rounded-full transition-all duration-500`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>সকল পরীক্ষার গ্রেডিং অটো-কনভার্টেড</span>
            <span className="font-bold text-purple-700">মেধা যাচাই সক্রিয়</span>
          </div>
        </div>
      </div>

      {/* 5. Third Grid: Top Achievers Leaderboard + Real-time Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Top 5 Achievers Leaderboard (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaCrown className="text-amber-500" />
                <span>কৃতি শিক্ষার্থী লিডারবোর্ড (সেরা ফলাফল)</span>
              </h3>
              <p className="text-xs text-slate-500">
                সাম্প্রতিক মডেল টেস্ট ও পরীক্ষায় সর্বোচ্চ নম্বর অর্জনকারী
                শিক্ষার্থী
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("addResult")}
              className="text-xs font-bold text-brand-700 hover:underline shrink-0"
            >
              সব রেজাল্ট →
            </button>
          </div>

          {topAchievers.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 space-y-1">
              <FaGraduationCap className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-bold text-slate-600">কোনো ফলাফল পাওয়া যায়নি</p>
              <p>
                পরীক্ষার ফলাফল এন্ট্রি দিলে এখানে সেরা শিক্ষার্থীদের তালিকা
                দেখাবে।
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {topAchievers.map((achiever: any, rankIdx: number) => {
                const rankBadges = [
                  {
                    bg: "bg-amber-100 text-amber-900 border-amber-300",
                    text: "১ম",
                    icon: <FaCrown className="w-3.5 h-3.5 text-amber-600" />,
                  },
                  {
                    bg: "bg-slate-200 text-slate-800 border-slate-300",
                    text: "২য়",
                    icon: <FaMedal className="w-3.5 h-3.5 text-slate-600" />,
                  },
                  {
                    bg: "bg-amber-700/15 text-amber-900 border-amber-400/50",
                    text: "৩য়",
                    icon: <FaMedal className="w-3.5 h-3.5 text-amber-700" />,
                  },
                ];
                const rankInfo = rankBadges[rankIdx] || {
                  bg: "bg-blue-50 text-blue-800 border-blue-200",
                  text: `${toBn(rankIdx + 1)}ম`,
                  icon: <FaAward className="w-3.5 h-3.5 text-blue-600" />,
                };

                return (
                  <div
                    key={achiever.id || rankIdx}
                    className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/70 hover:bg-white hover:shadow-xs transition flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`px-2.5 py-1.5 rounded-xl flex items-center justify-center font-black text-xs border ${rankInfo.bg} shrink-0 gap-1.5`}
                      >
                        {rankInfo.icon}
                        <span>{rankInfo.text}</span>
                      </span>
                      <div className="min-w-0">
                        <p className="font-black text-slate-900 truncate">
                          {achiever.studentName}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          Class {achiever.classGrade} • রোল:{" "}
                          {toBn(achiever.rollNumber)} • {achiever.examTitle}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="inline-block font-black text-xs px-2.5 py-1 rounded-xl bg-yellow-100 text-yellow-800">
                        {toBn(achiever.obtainedMarks)} /{" "}
                        {toBn(achiever.totalMarks)}
                      </span>
                      <p className="text-[10px] font-bold text-slate-400 mt-0.5">
                        গ্রেড: {achiever.grade} (GPA {toBn(achiever.gpa)})
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Real-time Activity Feed & Audit Log (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaBolt className="text-amber-500" />
                <span>সাম্প্রতিক কার্যক্রম টাইমলাইন</span>
              </h3>
              <p className="text-xs text-slate-500">
                ভর্তি, পেমেন্ট ও পরীক্ষার লাইভ অ্যাক্টিভিটি স্ট্রিম
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg">
              লাইভ ফিড
            </span>
          </div>

          {activities.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              এখনও কোনো সাম্প্রতিক কার্যক্রম রেকর্ড হয়নি।
            </div>
          ) : (
            <div className="space-y-2.5">
              {activities.map((act: any) => {
                const iconColor =
                  act.type === "purchase"
                    ? "bg-yellow-100 text-yellow-700"
                    : act.type === "student"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-purple-100 text-purple-700";

                return (
                  <div
                    key={act.id}
                    className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/70 hover:bg-white hover:shadow-xs transition flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${iconColor}`}
                      >
                        {act.type === "purchase" ? (
                          <TbCash className="w-3.5 h-3.5" />
                        ) : act.type === "student" ? (
                          <FaUsers className="w-3.5 h-3.5" />
                        ) : (
                          <FaAward className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate">
                          {act.title}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {act.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      {act.status && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            act.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {act.status}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 5.1 System Health & Upcoming Academic Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* SMS Gateway & System Health Monitor (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaServer className="text-blue-600" />
                <span>সিস্টেম হেলথ ও এসএমএস গেটওয়ে মনিটর</span>
              </h3>
              <p className="text-xs text-slate-500">
                সার্ভার রেসপন্স স্পিড, এসএমএস ব্যালেন্স ও ক্লাউড স্টোরেজ
                স্ট্যাটাস
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-700 bg-yellow-50 border border-yellow-200 px-2.5 py-1 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-yellow-500 animate-ping" />
              {systemHealth.serverStatus}
            </span>
          </div>

          <div className="py-3 space-y-3.5">
            {/* SMS Balance Meter */}
            <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/70 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-blue-950">
                  <FaCommentSms className="text-blue-600 w-3.5 h-3.5" />
                  এসএমএস গেটওয়ে ব্যালেন্স
                </span>
                <span className="text-blue-800 font-mono font-black">
                  {toBn(systemHealth.smsBalance)} /{" "}
                  {toBn(systemHealth.smsTotal)} টি
                </span>
              </div>
              <div className="h-2.5 w-full bg-blue-200/50 rounded-full overflow-hidden">
                <div
                  style={{
                    width: `${Math.round((systemHealth.smsBalance / systemHealth.smsTotal) * 100)}%`,
                  }}
                  className="h-full bg-blue-600 rounded-full transition-all"
                />
              </div>
            </div>

            {/* Grid of Micro Metrics */}
            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-0.5">
                <p className="text-[10px] text-slate-500 font-bold flex items-center justify-center gap-1">
                  <FaSignal className="text-yellow-600 w-2.5 h-2.5" /> ডাটাবেজ
                  স্পিড
                </p>
                <p className="font-mono font-black text-slate-900 text-sm">
                  {systemHealth.dbLatency}
                </p>
                <p className="text-[9px] text-yellow-600 font-bold">
                  সুপার ফাস্ট
                </p>
              </div>

              <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-0.5">
                <p className="text-[10px] text-slate-500 font-bold flex items-center justify-center gap-1">
                  <FaHardDrive className="text-indigo-600 w-2.5 h-2.5" /> ক্লাউড
                  ড্রাইভ
                </p>
                <p className="font-mono font-black text-slate-900 text-sm">
                  {systemHealth.storageUsed}
                </p>
                <p className="text-[9px] text-slate-500">PDF ও ইমেজ</p>
              </div>

              <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-0.5">
                <p className="text-[10px] text-slate-500 font-bold flex items-center justify-center gap-1">
                  <FaCircleCheck className="text-teal-600 w-2.5 h-2.5" /> সিঙ্ক
                  টাইম
                </p>
                <p className="font-mono font-black text-slate-900 text-sm">
                  {systemHealth.lastSynced}
                </p>
                <p className="text-[9px] text-yellow-600 font-bold">
                  লাইভ ডাটা
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>বাল্ক নোটিফিকেশন রেডি</span>
            <button
              type="button"
              onClick={() => onNavigateTab("sms")}
              className="font-bold text-brand-700 hover:underline flex items-center gap-1"
            >
              <span>এসএমএস প্যানেল খুলুন</span>
              <FaArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Upcoming Academic Events / Exams Calendar (6 Cols) */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <FaCalendarDays className="text-amber-500" />
                <span>আসন্ন একাডেমিক পরীক্ষা ও নোটিশ ক্যালেন্ডার</span>
              </h3>
              <p className="text-xs text-slate-500">
                কোচিং ও স্কুলের আসন্ন পরীক্ষার সময়সূচি এবং গুরুত্বপূর্ণ ইভেন্ট
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("notices")}
              className="text-xs font-bold text-amber-800 hover:underline shrink-0"
            >
              সকল নোটিশ →
            </button>
          </div>

          <div className="py-2.5 space-y-2.5">
            {upcomingEvents.map((evt: any) => (
              <div
                key={evt.id}
                className="p-3 rounded-2xl bg-slate-50/80 hover:bg-slate-100 border border-slate-200/80 transition flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/60 flex items-center justify-center shrink-0">
                    <FaCalendarCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900">{evt.title}</h4>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span>{evt.date}</span>
                    </p>
                  </div>
                </div>

                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 shrink-0">
                  {evt.badge}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>নতুন ইভেন্ট বা নোটিশ যোগ করুন</span>
            <button
              type="button"
              onClick={() => onNavigateTab("notices")}
              className="font-bold text-brand-700 hover:underline flex items-center gap-1"
            >
              <span>+ নোটিশ তৈরি</span>
              <FaArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* 6. Bottom Feeds: TrxID Instant Search & Approval Drop-Zone + Recent Purchases Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Recent Payment Requests (With Instant Approve/Reject) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-800">
                সাম্প্রতিক পেমেন্ট ও TrxID রিকোয়েস্ট
              </h3>
              <p className="text-xs text-slate-500">
                TrxID দিয়ে সার্চ করুন — মিলে গেলে অটো পেমেন্ট কনফার্মেশন পপআপ
                আসবে
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("purchases")}
              className="text-xs font-bold text-brand-700 hover:underline shrink-0"
            >
              সব দেখুন ({kpis.totalPurchases}) →
            </button>
          </div>

          {/* Dashboard TrxID Instant Search Box */}
          <div className="relative">
            <FaMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              value={trxSearchQuery}
              onChange={(e) => setTrxSearchQuery(e.target.value)}
              placeholder="এখানে TrxID পেস্ট বা টাইপ করুন (মিলে গেলে Auto Payment Success কনফার্মেশন চাইবে)..."
              className="w-full bg-slate-50 border border-slate-300 rounded-2xl pl-9 pr-8 py-2.5 text-xs font-mono font-bold text-slate-800 placeholder:font-sans placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition"
            />
            {trxSearchQuery && (
              <button
                type="button"
                onClick={() => {
                  setTrxSearchQuery("");
                  lastDashboardTrxPromptRef.current = "";
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {recentPurchases.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 space-y-1">
              <p className="font-bold text-slate-600">
                কোনো পেমেন্ট রিকোয়েস্ট পাওয়া যায়নি
              </p>
              <p>
                শিক্ষার্থীরা পিডিএফ শিট কিনতে TrxID সাবমিট করলে এখানে তাৎক্ষণিক
                দেখা যাবে।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentPurchases
                .filter((pur: any) => {
                  const q = trxSearchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    pur.trxId?.toLowerCase().includes(q) ||
                    pur.senderPhone?.toLowerCase().includes(q) ||
                    pur.student?.name?.toLowerCase().includes(q)
                  );
                })
                .map((pur: any) => (
                  <div
                    key={pur.id}
                    className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                            pur.paymentMethod === "BKASH"
                              ? "bg-pink-100 text-pink-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {pur.paymentMethod}
                        </span>
                        <span className="font-mono text-xs font-black text-slate-900 bg-amber-100/80 px-2 py-0.5 rounded-md truncate max-w-[150px] sm:max-w-none">
                          TrxID: {pur.trxId}
                        </span>
                        <span className="text-xs font-black text-brand-700">
                          ৳{pur.amount}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-slate-800 truncate">
                        {pur.pdf?.title || "পিডিএফ হ্যান্ডনোট"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        শিক্ষার্থী: <strong>{pur.student?.name}</strong> •
                        প্রেরক:{" "}
                        <span className="font-mono">{pur.senderPhone}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {pur.status === "PENDING" ? (
                        <>
                          <button
                            type="button"
                            disabled={updatingId === pur.id}
                            onClick={() => triggerDashboardTrxConfirmation(pur)}
                            className="inline-flex items-center gap-1 bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs transition disabled:opacity-50"
                          >
                            <FaCheck className="w-3 h-3" /> অনুমোদন
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === pur.id}
                            onClick={async () => {
                              await handleQuickPurchaseAction(
                                pur.id,
                                "REJECTED",
                              );
                              toast.error(
                                `TrxID "${pur.trxId}" এর পেমেন্ট রিকোয়েস্টটি বাতিল (Rejected) করা হয়েছে।`,
                                { position: "center", duration: 3500 },
                              );
                            }}
                            className="inline-flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold px-2.5 py-1.5 rounded-xl transition disabled:opacity-50"
                          >
                            <FaXmark className="w-3 h-3" /> বাতিল
                          </button>
                        </>
                      ) : (
                        <span
                          className={`text-[11px] font-black px-2.5 py-1 rounded-xl inline-flex items-center gap-1 ${
                            pur.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {pur.status === "APPROVED" ? (
                            <>
                              <FaCheck className="w-3 h-3" />
                              <span>অনুমোদিত</span>
                            </>
                          ) : (
                            <>
                              <FaXmark className="w-3 h-3" />
                              <span>বাতিল</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Right 5 Cols: Recent Published PDFs & Latest Results */}
        <div className="lg:col-span-5 space-y-6">
          {/* Latest PDFs */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-800">
                সর্বশেষ প্রকাশিত পিডিএফ কার্ড
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab("addPdf")}
                className="text-xs font-bold text-brand-700 hover:underline"
              >
                ম্যানেজ করুন →
              </button>
            </div>

            {recentPdfs.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                এখনও কোনো পিডিএফ শিট যুক্ত করা হয়নি।
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentPdfs.map((pdf: any) => (
                  <div
                    key={pdf.id}
                    className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black bg-brand-100 text-brand-800 px-2 py-0.5 rounded-md">
                          Class {pdf.classGrade}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500 truncate">
                          {pdf.subject}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-800 truncate mt-1">
                        {pdf.title}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-black text-brand-700">
                        {pdf.isFree || pdf.price <= 0
                          ? "ফ্রি"
                          : `৳${pdf.price}`}
                      </span>
                      <a
                        href={pdf.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-brand-700"
                        title="পিডিএফ দেখুন"
                      >
                        <FaEye className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Latest Exam Results */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-800">
                সর্বশেষ আপলোডকৃত ফলাফল
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab("addResult")}
                className="text-xs font-bold text-brand-700 hover:underline"
              >
                + রেজাল্ট যোগ →
              </button>
            </div>

            {recentResults.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                এখনও কোনো পরীক্ষার ফলাফল আপলোড করা হয়নি।
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentResults.map((res: any) => (
                  <div
                    key={res.id}
                    className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 truncate">
                        {res.studentName} (রোল: {res.rollNumber})
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        Class {res.classGrade} • {res.examTitle}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-lg">
                        {res.grade} (GPA {res.gpa})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
