"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AdminTab } from "@/components/admin/AdminSidebar";
import {
  FaUserGroup,
  FaGraduationCap,
  FaBuildingColumns,
  FaAward,
  FaUserPlus,
  FaBell,
  FaCommentSms,
  FaPalette,
  FaBookOpen,
  FaSquareCheck,
  FaArrowsRotate,
  FaArrowRight,
  FaCircleCheck,
  FaClock,
  FaArrowUpRightFromSquare,
} from "react-icons/fa6";
import { TbCashBanknote } from "react-icons/tb";

interface AdminDashboardProps {
  onNavigateTab: (tab: AdminTab) => void;
  onStatusUpdated?: () => void;
}

export default function AdminDashboard({
  onNavigateTab,
}: AdminDashboardProps) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [admissions, setAdmissions] = useState<any[]>([]);
  const [feeData, setFeeData] = useState<{
    summary: {
      dailyCollection: number;
      monthlyCollection: number;
      monthlyExpense: number;
      netBalance: number;
    };
    invoices: any[];
    students: any[];
  }>({
    summary: {
      dailyCollection: 0,
      monthlyCollection: 0,
      monthlyExpense: 0,
      netBalance: 0,
    },
    invoices: [],
    students: [],
  });
  const [teacherData, setTeacherData] = useState<{
    teachers: any[];
    attendances: any[];
    leaves: any[];
  }>({
    teachers: [],
    attendances: [],
    leaves: [],
  });

  const loadAll = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const month = new Date().toISOString().slice(0, 7);
      const today = new Date().toISOString().split("T")[0];

      const [admRes, feeRes, tchRes] = await Promise.all([
        fetch("/api/school/admissions", { cache: "no-store" }),
        fetch(`/api/school/fees?month=${month}`, { cache: "no-store" }),
        fetch(`/api/school/teachers?date=${today}&month=${month}`, {
          cache: "no-store",
        }),
      ]);

      if (admRes.ok) {
        const d = await admRes.json();
        setAdmissions(d.applications || []);
      }
      if (feeRes.ok) {
        const d = await feeRes.json();
        setFeeData({
          summary: d.summary || {
            dailyCollection: 0,
            monthlyCollection: 0,
            monthlyExpense: 0,
            netBalance: 0,
          },
          invoices: d.invoices || [],
          students: d.students || [],
        });
      }
      if (tchRes.ok) {
        const d = await tchRes.json();
        setTeacherData({
          teachers: d.teachers || [],
          attendances: d.attendances || [],
          leaves: d.leaves || [],
        });
      }
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const pendingAdmissions = admissions.filter((a) => a.status === "PENDING").length;
  const pendingPaymentVerify = admissions.filter(
    (a) => !a.feePaid && a.trxId
  ).length;
  const unpaidInvoices = feeData.invoices.filter(
    (i) => i.status !== "PAID" && Number(i.dueAmount) > 0
  );
  const totalDue = unpaidInvoices.reduce(
    (acc, i) => acc + Number(i.dueAmount || 0),
    0
  );
  const pendingLeaves = teacherData.leaves.filter(
    (l) => l.status === "PENDING"
  ).length;

  const quickActions: {
    id: AdminTab;
    label: string;
    desc: string;
    icon: any;
    color: string;
  }[] = [
    {
      id: "schoolAdmission",
      label: "অনলাইন ভর্তি ব্যবস্থাপনা",
      desc: "আবেদন যাচাই, পেমেন্ট ও প্রবেশপত্র",
      icon: FaUserPlus,
      color: "bg-[#772B91]",
    },
    {
      id: "schoolStudents",
      label: "শিক্ষার্থী, ID ও সনদ",
      desc: "ডিজিটাল ID, প্রশংসাপত্র ও TC",
      icon: FaGraduationCap,
      color: "bg-indigo-600",
    },
    {
      id: "schoolTeachers",
      label: "শিক্ষক, হাজিরা ও পে-রোল",
      desc: "নতুন শিক্ষক অ্যাকাউন্ট ও বেতন",
      icon: FaBuildingColumns,
      color: "bg-emerald-600",
    },
    {
      id: "schoolExams",
      label: "পরীক্ষা, সিট প্ল্যান ও মার্কশিট",
      desc: "২-আপ প্রবেশপত্র, GPA ও রেজাল্ট",
      icon: FaAward,
      color: "bg-amber-600",
    },
    {
      id: "schoolFees",
      label: "স্কুল ফি, রিসিট ও বকেয়া",
      desc: "২-কপি রসিদ ও বকেয়ার তালিকা",
      icon: TbCashBanknote,
      color: "bg-teal-600",
    },
    {
      id: "teacherNewQuestion",
      label: "১ ক্লিকে প্রশ্ন তৈরি (Studio)",
      desc: "অধ্যায়ভিত্তিক প্রশ্নপত্র তৈরি",
      icon: FaBookOpen,
      color: "bg-purple-700",
    },
    {
      id: "teacherOmr",
      label: "A4 OMR শিট ও মূল্যায়ন",
      desc: "OMR শিট মেকার ও স্ক্যানার",
      icon: FaSquareCheck,
      color: "bg-blue-600",
    },
    {
      id: "notices",
      label: "নোটিশ ও বিজ্ঞপ্তি",
      desc: "হোমপেজ মার্কে ও নোটিশ বোর্ড",
      icon: FaBell,
      color: "bg-rose-600",
    },
    {
      id: "sms",
      label: "বাল্ক এসএমএস সেন্টার",
      desc: "অভিভাবকদের ফলাফল ও বকেয়া SMS",
      icon: FaCommentSms,
      color: "bg-slate-800",
    },
    {
      id: "appearance",
      label: "থিম ও ফন্ট স্টুডিও",
      desc: "১ ক্লিকে পুরো সাইটের রঙ পরিবর্তন",
      icon: FaPalette,
      color: "bg-[#772B91]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#772B91] via-[#5e2173] to-[#1e1b4b] text-white p-6 sm:p-7 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            নীলফামারী ক্যাডেট একাডেমি — স্কুল ম্যানেজমেন্ট ERP
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            অ্যাডমিন ও একাডেমিক ড্যাশবোর্ড
          </h2>
          <p className="text-xs sm:text-sm text-white/80">
            ভর্তি, শিক্ষার্থী, শিক্ষক, পরীক্ষা, ২-কপি রসিদ, বকেয়ার তালিকা ও টিচার স্টুডিও — সবকিছু এক জায়গায়।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => loadAll(true)}
            disabled={refreshing}
            className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <FaArrowsRotate className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "রিফ্রেশ হচ্ছে..." : "রিফ্রেশ করুন"}
          </button>
          <Link
            href="/"
            target="_blank"
            className="px-4 py-2 rounded-xl bg-white text-[#772B91] hover:bg-slate-100 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition"
          >
            লাইভ ওয়েবসাইট <FaArrowUpRightFromSquare className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab("schoolStudents")}
          className="bg-white rounded-2xl border border-slate-200 p-5 text-left hover:border-[#772B91] hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">সক্রিয় স্কুল শিক্ষার্থী</span>
            <FaGraduationCap className="text-indigo-600 w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {loading ? "..." : feeData.students.length} জন
          </div>
          <div className="text-[11px] text-indigo-600 font-semibold mt-1">
            ID কার্ড, সনদ ও প্রোফাইল দেখুন →
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("schoolAdmission")}
          className="bg-white rounded-2xl border border-slate-200 p-5 text-left hover:border-[#772B91] hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">অনলাইন ভর্তি আবেদন</span>
            <FaUserPlus className="text-[#772B91] w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {loading ? "..." : admissions.length} টি
          </div>
          <div className="text-[11px] text-amber-700 font-semibold mt-1">
            পেন্ডিং: {pendingAdmissions} | পেমেন্ট যাচাই: {pendingPaymentVerify}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("schoolFees")}
          className="bg-white rounded-2xl border border-slate-200 p-5 text-left hover:border-[#772B91] hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">মাসিক কালেকশন ও বকেয়া</span>
            <TbCashBanknote className="text-emerald-600 w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-2">
            ৳{feeData.summary.monthlyCollection.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-rose-600 font-semibold mt-1">
            মোট বকেয়া: ৳{totalDue.toLocaleString("en-IN")} ({unpaidInvoices.length} বিল)
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("schoolTeachers")}
          className="bg-white rounded-2xl border border-slate-200 p-5 text-left hover:border-[#772B91] hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">শিক্ষক ও স্টাফ</span>
            <FaUserGroup className="text-teal-600 w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {loading ? "..." : teacherData.teachers.length} জন
          </div>
          <div className="text-[11px] text-slate-600 font-semibold mt-1">
            আজকের হাজিরা: {teacherData.attendances.length} | ছুটির আবেদন: {pendingLeaves}
          </div>
        </button>
      </div>

      {/* Quick Access Modules Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-slate-900">
            দ্রুত মডিউল ও টিচার স্টুডিও শর্টকাট
          </h3>
          <span className="text-xs text-slate-500 font-semibold">
            এক ক্লিকেই যেকোনো মডিউলে যান
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => onNavigateTab(act.id)}
                className="group p-3.5 rounded-2xl border border-slate-200 hover:border-[#772B91] hover:bg-slate-50/80 text-left transition flex flex-col justify-between gap-2.5 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl ${act.color} text-white flex items-center justify-center shrink-0 shadow-2xs`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="font-extrabold text-xs text-slate-900 group-hover:text-[#772B91] leading-snug">
                    {act.label}
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 leading-snug">
                  {act.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Column Live Feeds: Admissions & Fee Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Admissions */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <FaUserPlus className="text-[#772B91]" /> সাম্প্রতিক ভর্তি আবেদন ও পেমেন্ট
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab("schoolAdmission")}
              className="text-xs font-bold text-[#772B91] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              সব দেখুন <FaArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {admissions.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                কোনো ভর্তি আবেদন নেই
              </p>
            ) : (
              admissions.slice(0, 6).map((a) => (
                <div
                  key={a.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {a.studentName}{" "}
                      <span className="text-slate-400 font-normal">
                        ({a.applicationNo})
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      শ্রেণি {a.applyingClass} • {a.guardianPhone}
                      {a.trxId ? ` • Trx: ${a.trxId}` : ""}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 inline-flex items-center gap-1 ${
                      a.feePaid
                        ? "bg-emerald-100 text-emerald-700"
                        : a.trxId
                        ? "bg-blue-100 text-blue-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {a.feePaid ? (
                      <>
                        <FaCircleCheck /> PAID
                      </>
                    ) : a.trxId ? (
                      <>
                        <FaClock /> যাচাই বাকি
                      </>
                    ) : (
                      "UNPAID"
                    )}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Fee Collections & Dues */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <TbCashBanknote className="text-emerald-600" /> সাম্প্রতিক ফি ও বকেয়া বিল
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab("schoolFees")}
              className="text-xs font-bold text-[#772B91] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              ফি ও বকেয়ার তালিকা <FaArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {feeData.invoices.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                কোনো ফি ইনভয়েস নেই
              </p>
            ) : (
              feeData.invoices.slice(0, 6).map((inv) => (
                <div
                  key={inv.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {inv.student?.name || "শিক্ষার্থী"}{" "}
                      <span className="text-slate-400 font-normal">
                        ({inv.receiptNo})
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {inv.title} • মোট: ৳{inv.netAmount}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                      inv.status === "PAID"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {inv.status === "PAID"
                      ? `পরিশোধিত ৳${inv.paidAmount}`
                      : `বকেয়া ৳${inv.dueAmount}`}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
