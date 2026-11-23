"use client";

import React from "react";
import Link from "next/link";
import { FaBookOpen, FaFileLines, FaListCheck } from "react-icons/fa6";

export default function ClassSelector() {
  const classes = [
    { grade: 4, bn: "৪র্থ শ্রেণি", name: "Class 4", rolls: "রোল ১-৫০" },
    { grade: 5, bn: "৫ম শ্রেণি", name: "Class 5", rolls: "রোল ১-৫০" },
    { grade: 6, bn: "৬ষ্ঠ শ্রেণি", name: "Class 6", rolls: "রোল ১-৫০" },
    { grade: 7, bn: "৭ম শ্রেণি", name: "Class 7", rolls: "রোল ১-৫০" },
    { grade: 8, bn: "৮ম শ্রেণি", name: "Class 8", rolls: "রোল ১-৫০" },
    { grade: 9, bn: "৯ম শ্রেণি", name: "Class 9", rolls: "রোল ১-৫০" },
    { grade: 10, bn: "১০ম শ্রেণি", name: "Class 10", rolls: "রোল ১-৫০" },
    { grade: 11, bn: "একাদশ শ্রেণি", name: "HSC 1st", rolls: "রোল ১-৫০" },
    { grade: 12, bn: "দ্বাদশ শ্রেণি", name: "HSC 2nd", rolls: "রোল ১-৫০" },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FaBookOpen className="text-[#C8102E]" /> শ্রেণি নির্বাচন (৪র্থ - দ্বাদশ
            শ্রেণি)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            আপনার শ্রেণি নির্বাচন করে সরাসরি শিট ও নোট অথবা MCQ কুইজ অনুশীলন করুন
          </p>
        </div>
        <span className="text-xs font-bold text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
          শ্রেণি অনুযায়ী সাজানো
        </span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 sm:gap-3.5">
        {classes.map((c) => (
          <div
            key={c.grade}
            className="group bg-white hover:bg-brand-50/40 border border-slate-200/80 hover:border-brand-300 p-3 sm:p-4 rounded-2xl text-center shadow-xs hover:shadow-brand transition-all duration-200 flex flex-col justify-between"
          >
            <div className="space-y-1 mb-2">
              <span className="text-2xl sm:text-3xl font-black text-brand-700 group-hover:text-nova-600 transition-colors inline-block">
                {c.bn.split(" ")[0]}
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-slate-800 leading-tight">
                {c.bn}
              </h3>
              <p className="text-[10px] sm:text-[11px] font-medium text-slate-400">
                {c.rolls}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5 w-full">
              <Link
                href={`/pdfs?classGrade=${c.grade}`}
                className="w-full py-1.5 px-1 sm:px-2 rounded-xl text-[11px] sm:text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 flex items-center justify-center gap-1.5 transition-all shadow-2xs hover:shadow-xs active:scale-95"
                title={`${c.bn} শিট ও নোট`}
              >
                <FaFileLines className="w-3 h-3 text-amber-700 shrink-0" />
                <span>শিট</span>
              </Link>
              <Link
                href={`/quiz?class=${c.grade}`}
                className="w-full py-1.5 px-1 sm:px-2 rounded-xl text-[11px] sm:text-xs font-bold bg-red-50 hover:bg-[#C8102E] text-[#C8102E] hover:text-white border border-red-200/80 hover:border-[#C8102E] flex items-center justify-center gap-1.5 transition-all shadow-2xs hover:shadow-xs active:scale-95 group/mcq"
                title={`${c.bn} MCQ`}
              >
                <FaListCheck className="w-3 h-3 text-[#C8102E] group-hover/mcq:text-white transition-colors shrink-0" />
                <span>MCQ</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
