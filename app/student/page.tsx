"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaAward,
  FaBookOpen,
  FaCalendarCheck,
  FaFire,
  FaSpinner,
  FaArrowRight,
  FaTriangleExclamation,
  FaTrophy,
  FaFilePdf,
} from "react-icons/fa6";
import StudyFocusTimer from "@/components/student/StudyFocusTimer";
import MeritCertificateCard from "@/components/student/MeritCertificateCard";
import { RankTierIcon } from "@/components/student/RankTierIcon";
import type { RankTierMeta } from "@/lib/streak";
import { getMistakes } from "@/lib/mistakeNotebook";

interface OverviewResponse {
  success: boolean;
  student: {
    name: string;
    classGrade: number | null;
    rollNumber: number | null;
  };
  streak: {
    currentStreak: number;
    longestStreak: number;
    streakFreezes: number;
    studyXp: number;
    activeToday: boolean;
    rankInfo: {
      current: RankTierMeta;
      next: RankTierMeta | null;
      progressPercent: number;
    };
  };
  stats: {
    totalExams: number;
    avgExamPercent: number;
    bestPct: number;
    attendancePercent: number;
    presentCount: number;
    totalAttendance: number;
  };
  subjectBreakdown: {
    subject: string;
    averagePercent: number;
    examsCount: number;
  }[];
}

export default function StudentOverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [mistakeCount, setMistakeCount] = useState(0);

  useEffect(() => {
    setMistakeCount(getMistakes().filter((m) => !m.mastered).length);
    async function load() {
      try {
        const res = await fetch("/api/student/overview", { cache: "no-store" });
        const json = await res.json();
        if (json?.success) setData(json);
      } catch {
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-center space-y-2">
        <FaSpinner className="w-7 h-7 animate-spin text-[#772B91] mx-auto" />
        <p className="text-xs font-bold text-slate-500">
          স্টুডেন্ট ড্যাশবোর্ড লোড হচ্ছে...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <p className="text-sm font-bold text-slate-700">
          ড্যাশবোর্ড তথ্য দেখতে অনুগ্রহ করে লগইন করুন।
        </p>
        <Link
          href="/login?callbackUrl=/student"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#772B91] text-white text-xs font-bold"
        >
          লগইন করুন <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>
    );
  }

  const weakSubjects = data.subjectBreakdown.filter(
    (s) => s.averagePercent < 70
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#051e36] via-[#0A1E3C] to-[#163E7A] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-[#facc15] border border-white/15">
            <RankTierIcon tierId={data.streak.rankInfo.current.id} className="w-3.5 h-3.5" />
            <span>
              {data.streak.rankInfo.current.bnName} ({data.streak.rankInfo.current.name}) •{" "}
              {data.streak.studyXp} XP
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black">
            স্বাগতম, {data.student.name}
          </h1>
          <p className="text-xs text-sky-100">
            {data.student.classGrade
              ? `শ্রেণি ${data.student.classGrade}${
                  data.student.rollNumber ? ` • রোল ${data.student.rollNumber}` : ""
                } — `
              : ""}
            আপনার প্রতিদিনের পড়াশোনা, ফলাফল ও স্ট্রিক অগ্রগতি এক নজরে।
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Link
            href="/quiz"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#facc15] hover:bg-amber-300 text-slate-950 text-xs font-black transition shadow-sm"
          >
            <span>নতুন কুইজ দিন</span>
            <FaArrowRight className="w-3 h-3" />
          </Link>
          <Link
            href="/student/mistakes"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition"
          >
            <span>ভুল খাতা ({mistakeCount})</span>
          </Link>
        </div>
      </div>

      {/* 4 Quick Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Link
          href="/student/results"
          className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>মোট পরীক্ষা</span>
            <FaAward className="text-[#772B91]" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1.5">
            {data.stats.totalExams}টি
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            সর্বোচ্চ: {data.stats.bestPct}%
          </p>
        </Link>

        <Link
          href="/student/results"
          className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>গড় নম্বর</span>
            <FaBookOpen className="text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-1.5">
            {data.stats.avgExamPercent}%
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">সকল পরীক্ষার গড়</p>
        </Link>

        <Link
          href="/student/attendance"
          className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>উপস্থিতির হার</span>
            <FaCalendarCheck className="text-sky-600" />
          </div>
          <p className="text-2xl font-black text-[#772B91] mt-1.5">
            {data.stats.attendancePercent}%
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            উপস্থিত: {data.stats.presentCount} দিন
          </p>
        </Link>

        <Link
          href="/student/account?tab=profile"
          className="bg-white rounded-2xl border border-amber-200 p-4 shadow-xs hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-amber-700 text-xs font-bold">
            <span>ডেইলি স্ট্রিক</span>
            <FaFire className="text-orange-500" />
          </div>
          <p className="text-2xl font-black text-orange-600 mt-1.5">
            {data.streak.currentStreak} দিন
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            সেরা: {data.streak.longestStreak} দিন
          </p>
        </Link>
      </div>

      {/* Subject Performance & Weakness Analyzer */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-black text-slate-900">
              বিষয়ভিত্তিক দক্ষতা ও দুর্বলতা বিশ্লেষণ
            </h2>
            <p className="text-xs text-slate-500">
              আপনার পরীক্ষার নম্বর অনুযায়ী প্রতিটি বিষয়ের গড় পারফরম্যান্স।
            </p>
          </div>
          {weakSubjects.length > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
              <FaTriangleExclamation className="w-3 h-3 text-amber-600" />
              <span>
                {weakSubjects.map((w) => w.subject).join(", ")}-এ আরও প্র্যাকটিস প্রয়োজন
              </span>
            </span>
          )}
        </div>

        {data.subjectBreakdown.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200/80 text-center text-xs text-slate-500">
            বিষয়ভিত্তিক ফলাফল যুক্ত হলে এখানে প্রতিটি বিষয়ের বিশ্লেষণ দেখা যাবে।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.subjectBreakdown.map((sub) => {
              const isWeak = sub.averagePercent < 70;
              return (
                <div
                  key={sub.subject}
                  className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-800">{sub.subject}</span>
                    <span
                      className={
                        isWeak ? "text-rose-600 font-black" : "text-emerald-600 font-black"
                      }
                    >
                      {sub.averagePercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isWeak
                          ? "bg-gradient-to-r from-rose-500 to-amber-500"
                          : "bg-gradient-to-r from-[#772B91] to-emerald-500"
                      }`}
                      style={{ width: `${sub.averagePercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Focus Timer + Printable Merit Certificate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <StudyFocusTimer />
        <MeritCertificateCard
          studentName={data.student.name}
          classGrade={data.student.classGrade}
          longestStreak={data.streak.longestStreak}
          studyXp={data.streak.studyXp}
          avgExamPercent={data.stats.avgExamPercent}
          tier={data.streak.rankInfo.current}
        />
      </div>

      {/* Quick Portal Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link
          href="/student/mistakes"
          className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-[#772B91] transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <FaBookOpen className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-black text-slate-900">ভুল প্রশ্নের খাতা</p>
              <p className="text-[11px] text-slate-500">{mistakeCount}টি প্রশ্ন বাকি</p>
            </div>
          </div>
          <FaArrowRight className="w-3.5 h-3.5 text-slate-400" />
        </Link>

        <Link
          href="/student/my-notes"
          className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-[#772B91] transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#772B91] flex items-center justify-center shrink-0">
              <FaFilePdf className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-black text-slate-900">আমার শিট ও নোট</p>
              <p className="text-[11px] text-slate-500">সংগৃহীত হ্যান্ডনোট</p>
            </div>
          </div>
          <FaArrowRight className="w-3.5 h-3.5 text-slate-400" />
        </Link>

        <Link
          href="/student/leaderboard"
          className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-[#772B91] transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FaTrophy className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-black text-slate-900">লিডারবোর্ড</p>
              <p className="text-[11px] text-slate-500">মেধাতালিকা দেখুন</p>
            </div>
          </div>
          <FaArrowRight className="w-3.5 h-3.5 text-slate-400" />
        </Link>
      </div>
    </div>
  );
}
