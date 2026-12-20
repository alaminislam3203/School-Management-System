"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaCalendarDays, FaCalculator, FaArrowRight } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function AgeCalculatorPage() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [dob, setDob] = useState("2008-01-15");
  const [targetDate, setTargetDate] = useState(todayStr);

  const age = useMemo(() => {
    const d1 = new Date(dob);
    const d2 = new Date(targetDate);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime()) || d1 > d2) {
      return null;
    }

    let years = d2.getFullYear() - d1.getFullYear();
    let months = d2.getMonth() - d1.getMonth();
    let days = d2.getDate() - d1.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthDays = new Date(d2.getFullYear(), d2.getMonth(), 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.floor(
      (d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)
    );

    return { years, months, days, totalDays };
  }, [dob, targetDate]);

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Age Calculator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            বয়স ক্যালকুলেটর (Age Calculator)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            ভর্তি বা চাকরির বিজ্ঞপ্তির নির্ধারিত তারিখে আপনার নিখুঁত বয়স (বছর, মাস, দিন) হিসাব করুন।
          </p>
        </div>

        <Link
          href="/tools/gpa-calculator"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaCalculator className="w-3.5 h-3.5" />
          <span>GPA ক্যালকুলেটর</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              জন্মতারিখ (Date of Birth)
            </label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              যে তারিখে বয়স হিসাব করতে চান
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
            />
          </div>
        </div>

        <div className="lg:col-span-6 bg-gradient-to-br from-[#051e36] via-[#772B91] to-[#163E7A] text-white rounded-2xl p-6 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#facc15]">
            <FaCalendarDays />
            <span>আপনার সঠিক বয়স</span>
          </div>

          {age ? (
            <>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white/10 rounded-xl p-4 border border-white/15">
                  <div className="text-3xl font-black text-[#facc15]">{age.years}</div>
                  <div className="text-xs font-bold text-sky-100 mt-1">বছর</div>
                </div>
                <div className="bg-white/10 rounded-xl p-4 border border-white/15">
                  <div className="text-3xl font-black text-white">{age.months}</div>
                  <div className="text-xs font-bold text-sky-100 mt-1">মাস</div>
                </div>
                <div className="bg-white/10 rounded-xl p-4 border border-white/15">
                  <div className="text-3xl font-black text-emerald-300">{age.days}</div>
                  <div className="text-xs font-bold text-sky-100 mt-1">দিন</div>
                </div>
              </div>
              <p className="text-xs text-sky-200 text-center">
                মোট দিন: <strong>{age.totalDays.toLocaleString("en-US")}</strong> দিন
              </p>
            </>
          ) : (
            <p className="text-xs text-rose-300 font-bold">
              সঠিক জন্মতারিখ ও লক্ষ্য তারিখ নির্বাচন করুন।
            </p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h3 className="text-sm font-black text-slate-800">📅 কেন ব্যবহার করবেন?</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            স্কুল-কলেজ ভর্তি ও সরকারি চাকরির আবেদনে নির্দিষ্ট তারিখে বয়স ১৮ বা ৩০ বছরের মধ্যে আছে কি না তা এক সেকেন্ডে যাচাই করা যায়।
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-black text-slate-800">✅ নিখুঁত হিসাব</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            লিপ-ইয়ার (Leap Year) এবং প্রতিটি মাসের দিনসংখ্যা (২৮/২৯/৩০/৩১) বিবেচনা করে হিসাব করা হয়।
          </p>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
