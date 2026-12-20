"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaIdCard, FaPrint } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function AdmitCardPage() {
  const [institution, setInstitution] = useState("নীলফামারী ক্যাডেট একাডেমি");
  const [examTitle, setExamTitle] = useState("বার্ষিক মূল্যায়ন পরীক্ষা ২০২৬");
  const [className, setClassName] = useState("১০ম শ্রেণি (বিজ্ঞান)");
  const [examDate, setExamDate] = useState("১৫ ডিসেম্বর ২০২৬ • সকাল ১০:০০টা");
  const [startRoll, setStartRoll] = useState(101);
  const [endRoll, setEndRoll] = useState(108);

  const rolls = useMemo(() => {
    const s = Math.max(1, startRoll);
    const e = Math.min(s + 59, Math.max(s, endRoll));
    const arr: number[] = [];
    for (let i = s; i <= e; i++) arr.push(i);
    return arr;
  }, [startRoll, endRoll]);

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Admit Card Generator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            প্রবেশপত্র (Admit Card) জেনারেটর
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            স্কুল ও কোচিংয়ের পরীক্ষার জন্য রোল রেঞ্জ দিয়ে একসাথে প্রিন্ট-রেডি প্রবেশপত্র তৈরি করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-black cursor-pointer self-start sm:self-auto"
        >
          <FaPrint /> সব প্রবেশপত্র প্রিন্ট / PDF
        </button>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 no-print">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">প্রতিষ্ঠান</label>
          <input
            type="text"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">পরীক্ষার নাম</label>
          <input
            type="text"
            value={examTitle}
            onChange={(e) => setExamTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">শ্রেণি</label>
          <input
            type="text"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">সময়সূচি</label>
          <input
            type="text"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">শুরু রোল</label>
          <input
            type="number"
            min={1}
            value={startRoll}
            onChange={(e) => setStartRoll(Number(e.target.value) || 1)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">শেষ রোল</label>
          <input
            type="number"
            min={1}
            value={endRoll}
            onChange={(e) => setEndRoll(Number(e.target.value) || 108)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
      </div>

      <div id="printableArea" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rolls.map((roll) => (
          <div
            key={roll}
            className="bg-white rounded-2xl border-2 border-[#772B91] p-5 shadow-xs space-y-3 break-inside-avoid"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div>
                <h3 className="text-sm font-black text-[#772B91]">{institution}</h3>
                <p className="text-[11px] font-bold text-[#772B91]">{examTitle}</p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#772B91] text-[#facc15] text-[10px] font-black">
                <FaIdCard /> প্রবেশপত্র
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500">শ্রেণি:</span>{" "}
                <strong className="text-slate-900">{className}</strong>
              </div>
              <div>
                <span className="text-slate-500">রোল নং:</span>{" "}
                <strong className="text-[#772B91] text-sm">{roll}</strong>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500">পরীক্ষা শুরু:</span>{" "}
                <strong className="text-slate-800">{examDate}</strong>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between text-[10px] text-slate-500 border-t border-dashed border-slate-200">
              <span>পরীক্ষার্থীর স্বাক্ষর</span>
              <span>অধ্যক্ষ / প্রধান শিক্ষকের স্বাক্ষর</span>
            </div>
          </div>
        ))}
      </div>

      <div className="no-print">
        <AllToolsPillBar />
      </div>
    </div>
  );
}
