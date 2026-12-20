"use client";

import React, { useEffect, useState } from "react";
import { FaCalendarDays, FaClock } from "react-icons/fa6";

const HOLIDAYS = [
  { date: "২১ ফেব্রুয়ারি", title: "শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস" },
  { date: "২৬ মার্চ", title: "স্বাধীনতা ও জাতীয় দিবস" },
  { date: "১৪ এপ্রিল", title: "পহেলা বৈশাখ (বাংলা নববর্ষ)" },
  { date: "১ মে", title: "মে দিবস" },
  { date: "১৬ ডিসেম্বর", title: "মহান বিজয় দিবস" },
];

export default function PublicRoutineAndHolidayPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [classFilter, setClassFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/school/public")
      .then((r) => r.json())
      .then((d) => setAssignments(d.assignments || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    classFilter === "ALL"
      ? assignments
      : assignments.filter((a) => String(a.classGrade) === classFilter);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#772B91] text-white p-6 md:p-8 rounded-2xl shadow-md">
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-3">
            <FaClock /> পূর্ণাঙ্গ ক্লাস রুটিন ও একাডেমিক ছুটির তালিকা
          </h1>
          <p className="text-purple-100 mt-1 text-sm">
            নীলফামারী ক্যাডেট একাডেমি — শ্রেণিভিত্তিক ক্লাস সময়সূচী ও সরকারি ছুটির ক্যালেন্ডার
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-[#772B91]">শ্রেণিভিত্তিক ক্লাস রুটিন</h2>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
              >
                <option value="ALL">সকল শ্রেণি</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
                  <option key={c} value={c}>
                    শ্রেণি {c}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500 py-6 text-center">লোড হচ্ছে...</p>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                কোনো রুটিন পাওয়া যায়নি। অ্যাডমিন প্যানেল থেকে ক্লাস বরাদ্দ করলে এখানে দেখাবে।
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-800">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="p-3">বার ও সময়</th>
                      <th className="p-3">শ্রেণি (শাখা)</th>
                      <th className="p-3">বিষয়</th>
                      <th className="p-3">শিক্ষক</th>
                      <th className="p-3">রুম</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3">
                          {a.dayOfWeek || "—"} {a.startTime ? `(${a.startTime})` : ""}
                        </td>
                        <td className="p-3">
                          শ্রেণি {a.classGrade} ({a.section})
                        </td>
                        <td className="p-3 font-bold">{a.subject}</td>
                        <td className="p-3">{a.teacher?.name || "—"}</td>
                        <td className="p-3">{a.roomNo || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-extrabold text-[#772B91] flex items-center gap-2">
              <FaCalendarDays /> একাডেমিক ছুটির তালিকা
            </h2>
            <div className="divide-y divide-slate-100">
              {HOLIDAYS.map((h, i) => (
                <div key={i} className="py-3">
                  <div className="text-xs font-bold text-[#772B91]">{h.date}</div>
                  <div className="text-sm font-semibold text-slate-800">{h.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
