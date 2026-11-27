"use client";

import React from "react";
import Link from "next/link";
import { FaBookOpen, FaFileLines, FaListCheck } from "react-icons/fa6";

export default function ClassSelector() {
  const classes = [
    {
      id: "class-4",
      grade: 4,
      pdfGrade: "4",
      shortNumber: "৪র্থ",
      title: "৪র্থ শ্রেণি",
      rolls: "রোল ১-৫০",
      badge: null,
      accent: {
        numText: "text-emerald-700",
        topBar: "bg-emerald-500",
        borderHover: "hover:border-emerald-300",
        badgeBg: "",
        badgeText: "",
      },
    },
    {
      id: "class-5",
      grade: 5,
      pdfGrade: "5",
      shortNumber: "৫ম",
      title: "৫ম শ্রেণি",
      rolls: "রোল ১-৫০",
      badge: null,
      accent: {
        numText: "text-emerald-700",
        topBar: "bg-emerald-500",
        borderHover: "hover:border-emerald-300",
        badgeBg: "",
        badgeText: "",
      },
    },
    {
      id: "class-6",
      grade: 6,
      pdfGrade: "6",
      shortNumber: "৬ষ্ঠ",
      title: "৬ষ্ঠ শ্রেণি",
      rolls: "রোল ১-৫০",
      badge: null,
      accent: {
        numText: "text-sky-700",
        topBar: "bg-sky-500",
        borderHover: "hover:border-sky-300",
        badgeBg: "",
        badgeText: "",
      },
    },
    {
      id: "class-7",
      grade: 7,
      pdfGrade: "7",
      shortNumber: "৭ম",
      title: "৭ম শ্রেণি",
      rolls: "রোল ১-৫০",
      badge: null,
      accent: {
        numText: "text-sky-700",
        topBar: "bg-sky-500",
        borderHover: "hover:border-sky-300",
        badgeBg: "",
        badgeText: "",
      },
    },
    {
      id: "class-8",
      grade: 8,
      pdfGrade: "8",
      shortNumber: "৮ম",
      title: "৮ম শ্রেণি",
      rolls: "রোল ১-৫০",
      badge: null,
      accent: {
        numText: "text-sky-700",
        topBar: "bg-sky-500",
        borderHover: "hover:border-sky-300",
        badgeBg: "",
        badgeText: "",
      },
    },
    {
      id: "class-9-10",
      grade: 10,
      pdfGrade: "9-10",
      shortNumber: "৯ম-১০ম",
      title: "৯ম-১০ম শ্রেণি",
      rolls: "রোল ১-৫০",
      badge: "SSC",
      accent: {
        numText: "text-amber-700",
        topBar: "bg-amber-500",
        borderHover: "hover:border-amber-400",
        badgeBg: "bg-amber-100",
        badgeText: "text-amber-800 border-amber-300",
      },
    },
    {
      id: "class-11-12",
      grade: 12,
      pdfGrade: "11-12",
      shortNumber: "১১-১২",
      title: "একাদশ-দ্বাদশ",
      rolls: "রোল ১-৫০",
      badge: "HSC",
      accent: {
        numText: "text-[#C8102E]",
        topBar: "bg-[#0d6efd]",
        borderHover: "hover:border-red-400",
        badgeBg: "bg-red-100",
        badgeText: "text-[#C8102E] border-red-300",
      },
    },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FaBookOpen className="text-[#C8102E]" /> শ্রেণি নির্বাচন (৪র্থ -
            দ্বাদশ শ্রেণি)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            আপনার শ্রেণি নির্বাচন করে সরাসরি শিট ও নোট অথবা MCQ কুইজ অনুশীলন
            করুন
          </p>
        </div>
        <span className="text-xs font-bold text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
          শ্রেণি অনুযায়ী সাজানো
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3.5">
        {classes.map((c) => (
          <div
            key={c.id}
            className={`relative bg-white border border-slate-200/90 ${c.accent.borderHover} p-3 sm:p-3.5 rounded-2xl text-center shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group hover:-translate-y-1 overflow-hidden`}
          >
            {/* Top Color Accent Line */}
            <div
              className={`absolute top-0 left-0 right-0 h-1.5 ${c.accent.topBar}`}
            />

            {/* Stage Badge (SSC / HSC) */}
            {c.badge && (
              <span
                className={`absolute top-2.5 right-2 text-[9px] sm:text-[10px] font-black px-1.5 py-0.5 rounded-md border shadow-2xs ${c.accent.badgeBg} ${c.accent.badgeText}`}
              >
                {c.badge}
              </span>
            )}

            <div className="space-y-1 mb-2 pt-1.5">
              <span
                className={`text-2xl sm:text-3xl font-black ${c.accent.numText} inline-block tracking-tight`}
              >
                {c.shortNumber}
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-slate-800 leading-tight">
                {c.title}
              </h3>
              <p className="text-[10px] sm:text-[11px] font-medium text-slate-400">
                {c.rolls}
              </p>
            </div>

            {/* Side-by-side action buttons */}
            <div className="pt-2.5 border-t border-slate-100 mt-auto">
              <div className="grid grid-cols-2 gap-1.5 w-full">
                <Link
                  href={`/pdfs?classGrade=${c.pdfGrade}`}
                  className="py-1.5 px-1 rounded-xl text-[11px] sm:text-xs font-bold bg-amber-50 hover:bg-amber-600 hover:text-white text-amber-900 border border-amber-200/90 flex items-center justify-center gap-1 transition-all shadow-2xs active:scale-95 group/sheet"
                  title={`${c.title} শিট ও নোট`}
                >
                  <FaFileLines className="w-2.5 h-2.5 text-amber-700 group-hover/sheet:text-white shrink-0" />
                  <span>শিট</span>
                </Link>
                <Link
                  href={`/quiz?class=${c.grade}`}
                  className="py-1.5 px-1 rounded-xl text-[11px] sm:text-xs font-bold bg-red-50 hover:bg-[#0d6efd] text-[#C8102E] hover:text-white border border-red-200/90 hover:border-[#C8102E] flex items-center justify-center gap-1 transition-all shadow-2xs active:scale-95 group/mcq"
                  title={`${c.title} MCQ`}
                >
                  <FaListCheck className="w-2.5 h-2.5 text-[#C8102E] group-hover/mcq:text-white shrink-0" />
                  <span>MCQ</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
