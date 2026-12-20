"use client";

import React, { useEffect, useState } from "react";
import {
  FaCalendarCheck,
  FaCheck,
  FaXmark,
  FaClock,
  FaSpinner,
} from "react-icons/fa6";

interface AttendanceRow {
  id: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE";
  remarks?: string | null;
  classGrade: number;
  rollNumber: number;
}

export default function StudentAttendancePage() {
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [stats, setStats] = useState({
    attendancePercent: 100,
    presentCount: 0,
    absentCount: 0,
    lateCount: 0,
    totalAttendance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/student/overview", { cache: "no-store" });
        const data = await res.json();
        if (data?.success) {
          if (Array.isArray(data.recentAttendance)) setRows(data.recentAttendance);
          if (data.stats) setStats(data.stats);
        }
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
          আপনার উপস্থিতির তথ্য লোড হচ্ছে...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#051e36] via-[#0A1E3C] to-[#163E7A] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-md space-y-1">
        <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-[#facc15] border border-white/15">
          <FaCalendarCheck /> উপস্থিতি ও হাজিরা রিপোর্ট
        </span>
        <h1 className="text-xl sm:text-2xl font-black">
          দৈনিক ও মাসিক ক্লাস উপস্থিতি
        </h1>
        <p className="text-xs text-sky-100">
          আপনার প্রতিষ্ঠানের ক্লাস হাজিরা, উপস্থিতির শতকরা হার ও তারিখভিত্তিক রেকর্ড।
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold text-slate-500">উপস্থিতির হার</p>
          <p className="text-2xl font-black text-[#772B91] mt-1">
            {stats.attendancePercent}%
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold text-emerald-700">মোট উপস্থিত</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {stats.presentCount} দিন
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-amber-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold text-amber-700">বিলম্ব (Late)</p>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {stats.lateCount} দিন
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-rose-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold text-rose-700">অনুপস্থিত</p>
          <p className="text-2xl font-black text-rose-600 mt-1">
            {stats.absentCount} দিন
          </p>
        </div>
      </div>

      {/* Attendance List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-black text-slate-800">
            সাম্প্রতিক হাজিরা রেকর্ড ({rows.length}টি)
          </h2>
        </div>

        {rows.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            এখনো কোনো ক্লাস উপস্থিতির রেকর্ড পাওয়া যায়নি।
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {rows.map((row) => {
              const dt = new Date(row.date).toLocaleDateString("bn-BD", {
                day: "numeric",
                month: "long",
                year: "numeric",
              });
              return (
                <div
                  key={row.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80"
                >
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-800">
                      {dt}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      শ্রেণি {row.classGrade} • রোল {row.rollNumber}
                      {row.remarks ? ` • ${row.remarks}` : ""}
                    </p>
                  </div>

                  {row.status === "PRESENT" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                      <FaCheck className="w-3 h-3" /> উপস্থিত
                    </span>
                  ) : row.status === "LATE" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-black">
                      <FaClock className="w-3 h-3" /> বিলম্ব
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-[11px] font-black">
                      <FaXmark className="w-3 h-3" /> অনুপস্থিত
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
