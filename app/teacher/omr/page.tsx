"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  FaDownload,
  FaPrint,
  FaCheck,
  FaRotateRight,
  FaSliders,
  FaBuildingColumns,
  FaPalette,
  FaListOl,
  FaFont,
  FaShieldHalved,
  FaArrowLeft,
} from "react-icons/fa6";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  OMR_THEME_COLORS,
  DEFAULT_OMR_SETTINGS,
  OmrSettings,
} from "@/lib/teacherStorage";

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number): string {
  return num
    .toString()
    .split("")
    .map((c) => BANGLA_NUMS[parseInt(c)] || c)
    .join("");
}

export default function OmrGeneratorPage() {
  const [settings, setSettings] = useState<OmrSettings>(DEFAULT_OMR_SETTINGS);
  const [nameSize, setNameSize] = useState<number>(15);
  const [addressSize, setAddressSize] = useState<number>(12);
  const printRef = useRef<HTMLDivElement>(null);

  // Load teacher institution name if saved
  useEffect(() => {
    async function loadInst() {
      try {
        const res = await fetch("/api/teacher/institution");
        const data = await res.json();
        if (data.success && data.institution?.institutionName) {
          setSettings((prev) => ({
            ...prev,
            institutionName: data.institution.institutionName,
            institutionEnglishName: data.institution.institutionEnglishName || "",
            institutionAddress:
              data.institution.address ||
              `${data.institution.district || ""}, ${data.institution.division || ""}`,
          }));
        }
      } catch {}
    }
    loadInst();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  // Generate question numbers array
  const totalQuestions = settings.questionCount;
  const questionsPerCol = totalQuestions <= 40 ? 20 : 25;
  const colsCount = Math.ceil(totalQuestions / questionsPerCol);

  return (
    <div className="space-y-6 pb-16">
      {/* Print Specific CSS to ensure A4 Sheet looks 100% sharp and clean */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-omr-sheet,
          #printable-omr-sheet * {
            visibility: visible;
          }
          #printable-omr-sheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 6mm;
          }
        }
      `}</style>

      {/* Top Breadcrumb & Page Info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/teacher" className="hover:text-slate-800 transition-colors">
              ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <span className="text-slate-800">OMR শিট মেকার</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            স্মার্ট OMR শিট জেনারেটর
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            লাইভ প্রিভিউ দেখে আপনার প্রতিষ্ঠানের নিজস্ব নামে কাস্টম ওএমআর শিট ডাউনলোড ও প্রিন্ট করুন।
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <FaPrint className="w-4 h-4" />
            <span>প্রিন্ট / PDF ডাউনলোড</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout matching Screenshot 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Live A4 Printable OMR Sheet (8 Cols) */}
        <div className="lg:col-span-8 flex justify-center">
          <div
            id="printable-omr-sheet"
            ref={printRef}
            className="w-full max-w-[760px] bg-white rounded-xl border border-slate-300 shadow-xl p-5 sm:p-7 relative select-none font-sans"
            style={{ borderColor: settings.themeColor }}
          >
            {/* Top Warning Banner */}
            <div className="text-center text-[10px] sm:text-[11px] font-bold text-red-600 mb-1">
              এই বাক্সে কোনো দাগ দেয়া যাবে না।
            </div>

            {/* Top Timing Track Bar (Optical calibration marks) */}
            <div className="flex items-center justify-center gap-1.5 mb-3 px-8">
              {Array.from({ length: 24 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`w-3.5 h-2.5 ${
                    idx % 3 === 0
                      ? "bg-black rounded-xs"
                      : idx % 3 === 1
                      ? "border border-black rounded-full"
                      : "bg-black rounded-xs"
                  }`}
                />
              ))}
            </div>

            {/* Top Corner Registration Markers */}
            <div className="absolute top-4 left-4 w-5 h-5 bg-black flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-white" />
            </div>
            <div className="absolute top-4 right-4 w-5 h-5 bg-black flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-white" />
            </div>

            {/* Left & Right Vertical Timing Tracks */}
            <div className="absolute left-1.5 top-28 bottom-28 w-2 flex flex-col justify-between py-2 pointer-events-none">
              {Array.from({ length: 32 }).map((_, idx) => (
                <div key={idx} className="w-2 h-1 bg-black" />
              ))}
            </div>
            <div className="absolute right-1.5 top-28 bottom-28 w-2 flex flex-col justify-between py-2 pointer-events-none">
              {Array.from({ length: 32 }).map((_, idx) => (
                <div key={idx} className="w-2 h-1 bg-black" />
              ))}
            </div>

            {/* Institution Branding Header */}
            <div className="text-center mb-4 pb-2 border-b" style={{ borderColor: settings.themeColor }}>
              <h2
                className="font-black tracking-wide"
                style={{
                  fontSize: `${nameSize}px`,
                  color: settings.themeColor,
                }}
              >
                {settings.institutionName || "আদর্শ উচ্চ বিদ্যালয়"}
              </h2>
              {settings.institutionEnglishName && (
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  {settings.institutionEnglishName}
                </p>
              )}
              {settings.institutionAddress && (
                <p
                  className="text-slate-600 font-semibold mt-0.5"
                  style={{ fontSize: `${addressSize}px` }}
                >
                  {settings.institutionAddress}
                </p>
              )}
            </div>

            {/* Student Info & Instructions Grid matching Screenshot 3 */}
            <div className="grid grid-cols-12 gap-2 text-center text-xs mb-4">
              {/* 1. শ্রেণি (Class) - 2 cols */}
              <div
                className="col-span-2 border rounded-xs p-1"
                style={{ borderColor: settings.themeColor }}
              >
                <div
                  className="font-black text-[10px] pb-1 border-b mb-1"
                  style={{ color: settings.themeColor, borderColor: settings.themeColor }}
                >
                  শ্রেণি
                </div>
                <div className="space-y-1">
                  {[6, 7, 8, 9, 10, 11, 12].map((cls) => (
                    <div
                      key={cls}
                      className="w-4 h-4 mx-auto rounded-full border text-[9px] font-bold flex items-center justify-center"
                      style={{ borderColor: settings.themeColor, color: settings.themeColor }}
                    >
                      {toBnNum(cls)}
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. রোল নম্বর (Roll Number: 6 Digits) - 3 cols */}
              <div
                className="col-span-3 border rounded-xs p-1"
                style={{ borderColor: settings.themeColor }}
              >
                <div
                  className="font-black text-[10px] pb-1 border-b mb-1"
                  style={{ color: settings.themeColor, borderColor: settings.themeColor }}
                >
                  রোল নম্বর
                </div>
                <div className="grid grid-cols-6 gap-0.5 mb-1.5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-4 border border-dashed text-[10px]"
                      style={{ borderColor: settings.themeColor }}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-6 gap-0.5">
                  {Array.from({ length: 6 }).map((_, colIdx) => (
                    <div key={colIdx} className="space-y-0.5">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                        <div
                          key={digit}
                          className="w-3.5 h-3.5 mx-auto rounded-full border text-[8px] font-bold flex items-center justify-center leading-none"
                          style={{ borderColor: settings.themeColor, color: settings.themeColor }}
                        >
                          {toBnNum(digit)}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. বিষয় কোড (Subject Code: 3 Digits) - 2 cols */}
              <div
                className="col-span-2 border rounded-xs p-1"
                style={{ borderColor: settings.themeColor }}
              >
                <div
                  className="font-black text-[10px] pb-1 border-b mb-1"
                  style={{ color: settings.themeColor, borderColor: settings.themeColor }}
                >
                  বিষয় কোড
                </div>
                <div className="grid grid-cols-3 gap-0.5 mb-1.5">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-4 border border-dashed text-[10px]"
                      style={{ borderColor: settings.themeColor }}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-0.5">
                  {Array.from({ length: 3 }).map((_, colIdx) => (
                    <div key={colIdx} className="space-y-0.5">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                        <div
                          key={digit}
                          className="w-3.5 h-3.5 mx-auto rounded-full border text-[8px] font-bold flex items-center justify-center leading-none"
                          style={{ borderColor: settings.themeColor, color: settings.themeColor }}
                        >
                          {toBnNum(digit)}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. সেট কোড (Set Code: ক, খ, গ, ঘ) - 1.5 cols */}
              <div
                className="col-span-2 border rounded-xs p-1"
                style={{ borderColor: settings.themeColor }}
              >
                <div
                  className="font-black text-[10px] pb-1 border-b mb-1"
                  style={{ color: settings.themeColor, borderColor: settings.themeColor }}
                >
                  সেট কোড
                </div>
                <div className="h-4 border border-dashed mb-1.5 text-[10px]" style={{ borderColor: settings.themeColor }} />
                <div className="space-y-1 pt-1">
                  {(settings.bubbleFormat === "BANGLA"
                    ? ["ক", "খ", "গ", "ঘ"]
                    : ["A", "B", "C", "D"]
                  ).map((st) => (
                    <div
                      key={st}
                      className="w-4 h-4 mx-auto rounded-full border text-[9px] font-bold flex items-center justify-center"
                      style={{ borderColor: settings.themeColor, color: settings.themeColor }}
                    >
                      {st}
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. নিয়মাবলী ও পরিদর্শকের স্বাক্ষর - 3 cols */}
              <div className="col-span-3 flex flex-col justify-between">
                {/* Instructions Box */}
                <div
                  className="border rounded-xs p-1.5 text-left text-[8px] leading-tight space-y-0.5"
                  style={{ borderColor: settings.themeColor }}
                >
                  <div
                    className="font-black text-center text-[9px] pb-0.5 border-b mb-1"
                    style={{ color: settings.themeColor, borderColor: settings.themeColor }}
                  >
                    নিয়মাবলী
                  </div>
                  <p>১। বৃত্তাকার ঘরগুলো এমনভাবে ভরাট করতে হবে যাতে ভেতরের লেখাটি দেখা না যায়।</p>
                  <p>২। উত্তরপত্রে অপ্রাসঙ্গিক দাগ দেওয়া যাবে না।</p>
                  <p>৩। উত্তরপত্র ভাঁজ করা যাবে না।</p>
                  <p>৪। সেট কোডবিহীন উত্তরপত্র বাতিল হবে।</p>
                </div>

                {/* Invigilator Signature Box */}
                <div
                  className="border rounded-xs p-2 text-center mt-2 flex flex-col justify-end h-16"
                  style={{ borderColor: settings.themeColor }}
                >
                  <div className="border-t border-dashed pt-1 text-[8px] font-bold text-slate-500">
                    কক্ষ পরিদর্শকের স্বাক্ষর ও তারিখ
                  </div>
                </div>
              </div>
            </div>

            {/* Exam Title */}
            <div className="text-center font-black text-xs sm:text-sm tracking-wide mb-3" style={{ color: settings.themeColor }}>
              {settings.examTitle}
            </div>

            {/* MCQ Questions Answer Grid (Matching 40, 50, 75, 100 Questions) */}
            <div
              className={`grid gap-2 border-t pt-2`}
              style={{
                gridTemplateColumns: `repeat(${colsCount}, minmax(0, 1fr))`,
                borderColor: settings.themeColor,
              }}
            >
              {Array.from({ length: colsCount }).map((_, colIdx) => {
                const startNum = colIdx * questionsPerCol + 1;
                const endNum = Math.min((colIdx + 1) * questionsPerCol, totalQuestions);
                const colQuestions = Array.from(
                  { length: endNum - startNum + 1 },
                  (_, i) => startNum + i
                );

                return (
                  <div
                    key={colIdx}
                    className="border rounded-xs overflow-hidden"
                    style={{ borderColor: settings.themeColor }}
                  >
                    {/* Column Header */}
                    <div
                      className="grid grid-cols-6 text-center text-[9px] font-black py-0.5 border-b"
                      style={{
                        backgroundColor: `${settings.themeColor}15`,
                        borderColor: settings.themeColor,
                        color: settings.themeColor,
                      }}
                    >
                      <span className="col-span-1">প্রশ্ন</span>
                      <span className="col-span-5">উত্তর</span>
                    </div>

                    {/* Column Questions */}
                    <div className="divide-y" style={{ borderColor: `${settings.themeColor}30` }}>
                      {colQuestions.map((qNum) => (
                        <div
                          key={qNum}
                          className="grid grid-cols-6 items-center py-0.5 px-0.5 text-center"
                        >
                          {/* Question Number */}
                          <span
                            className="col-span-1 text-[9px] font-bold"
                            style={{ color: settings.themeColor }}
                          >
                            {toBnNum(qNum)}
                          </span>

                          {/* 4 Option Bubbles */}
                          <div className="col-span-5 flex items-center justify-around px-0.5">
                            {(settings.bubbleFormat === "BANGLA"
                              ? ["ক", "খ", "গ", "ঘ"]
                              : ["A", "B", "C", "D"]
                            ).map((opt) => (
                              <div
                                key={opt}
                                className="w-3.5 h-3.5 rounded-full border text-[8px] font-bold flex items-center justify-center leading-none"
                                style={{
                                  borderColor: settings.themeColor,
                                  color: settings.themeColor,
                                }}
                              >
                                {opt}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Corner Registration Markers */}
            <div className="absolute bottom-4 left-4 w-5 h-5 bg-black flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-white" />
            </div>
            <div className="absolute bottom-4 right-4 w-5 h-5 bg-black flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-white" />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Settings & Customizer Panel matching Screenshot 3 (4 Cols) */}
        <div className="lg:col-span-4 no-print space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FaSliders className="text-emerald-600 w-4 h-4" />
                <h3 className="font-black text-sm text-slate-800">সেটিংস</h3>
              </div>
              <button
                onClick={() => setSettings(DEFAULT_OMR_SETTINGS)}
                className="text-[11px] font-bold text-slate-400 hover:text-slate-600 flex items-center gap-1 transition-colors"
              >
                <FaRotateRight className="w-2.5 h-2.5" />
                <span>রিসেট</span>
              </button>
            </div>

            {/* Big Green Download Button */}
            <button
              onClick={handlePrint}
              className="w-full py-3 bg-[#10b981] hover:bg-[#059669] text-white font-black text-sm rounded-xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 cursor-pointer"
            >
              <FaDownload className="w-4 h-4" />
              <span>ডাউনলোড (A4 PDF)</span>
            </button>

            {/* 1. ব্র্যান্ডিং (Branding) */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wide">
                ব্র্যান্ডিং
              </h4>

              {/* Institution Name */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  প্রতিষ্ঠানের নাম
                </label>
                <input
                  type="text"
                  value={settings.institutionName}
                  onChange={(e) =>
                    setSettings({ ...settings, institutionName: e.target.value })
                  }
                  placeholder="প্রতিষ্ঠানের নাম লিখুন"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-hidden focus:border-emerald-600"
                />
                {/* Size slider */}
                <div className="flex items-center justify-between gap-3 mt-1.5">
                  <span className="text-[10px] text-slate-400 font-bold">Size</span>
                  <input
                    type="range"
                    min={11}
                    max={22}
                    value={nameSize}
                    onChange={(e) => setNameSize(Number(e.target.value))}
                    className="flex-1 accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[10px] font-bold text-slate-600 w-4 text-right">
                    {nameSize}
                  </span>
                </div>
              </div>

              {/* Address / Custom Text */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  ঠিকানা বা কাস্টম কোনো লেখা
                </label>
                <input
                  type="text"
                  value={settings.institutionAddress}
                  onChange={(e) =>
                    setSettings({ ...settings, institutionAddress: e.target.value })
                  }
                  placeholder="ঠিকানা বা কাস্টম লেখা"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-hidden focus:border-emerald-600"
                />
                {/* Size slider */}
                <div className="flex items-center justify-between gap-3 mt-1.5">
                  <span className="text-[10px] text-slate-400 font-bold">Size</span>
                  <input
                    type="range"
                    min={9}
                    max={16}
                    value={addressSize}
                    onChange={(e) => setAddressSize(Number(e.target.value))}
                    className="flex-1 accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[10px] font-bold text-slate-600 w-4 text-right">
                    {addressSize}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. টেমপ্লেট নির্বাচন করুন */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wide">
                টেমপ্লেট নির্বাচন করুন
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setSettings({ ...settings, templateType: "SIGNATURE" })
                  }
                  className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                    settings.templateType === "SIGNATURE"
                      ? "border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-500/20"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="w-full h-12 bg-slate-100 rounded-lg border border-dashed border-slate-300 mb-1.5 flex items-center justify-center text-[10px] text-slate-400">
                    OMR Form
                  </div>
                  <span className="text-[11px] font-black text-slate-800 block">
                    ইন্সপেকশন সিগনেচার
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSettings({ ...settings, templateType: "STANDARD" })
                  }
                  className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                    settings.templateType === "STANDARD"
                      ? "border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-500/20"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="w-full h-12 bg-slate-100 rounded-lg border border-dashed border-slate-300 mb-1.5 flex items-center justify-center text-[10px] text-slate-400">
                    Standard
                  </div>
                  <span className="text-[11px] font-black text-slate-800 block">
                    সাধারণ
                  </span>
                </button>
              </div>
            </div>

            {/* 3. সিগনেচার কাস্টমাইজ অপশনস */}
            <div className="space-y-3.5 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wide">
                সিগনেচার কাস্টমাইজ অপশনস
              </h4>

              {/* Theme Color Picker matching Screenshot 3 */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                  থিম নির্বাচন করুন
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {OMR_THEME_COLORS.map((col) => (
                    <button
                      key={col.hex}
                      type="button"
                      onClick={() => setSettings({ ...settings, themeColor: col.hex })}
                      className={`h-7 rounded-lg transition-transform ${col.bg} ${
                        settings.themeColor === col.hex
                          ? "ring-2 ring-slate-800 ring-offset-2 scale-105 shadow-xs"
                          : "opacity-80 hover:opacity-100"
                      }`}
                      title={col.name}
                    />
                  ))}
                </div>
              </div>

              {/* Header Size */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                  হেডার নির্বাচন করুন
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, headerSize: "SMALL" })}
                    className={`py-1.5 rounded-lg text-xs font-black transition-all ${
                      settings.headerSize === "SMALL"
                        ? "bg-[#C8102E] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    SMALL
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, headerSize: "BIG" })}
                    className={`py-1.5 rounded-lg text-xs font-black transition-all ${
                      settings.headerSize === "BIG"
                        ? "bg-[#C8102E] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    BIG
                  </button>
                </div>
              </div>

              {/* Info Type */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                  পরীক্ষা ও শিক্ষার্থীর তথ্যের টাইপ
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, infoType: "DIGITAL" })}
                    className={`py-1.5 rounded-lg text-xs font-black transition-all ${
                      settings.infoType === "DIGITAL"
                        ? "bg-[#C8102E] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    DIGITAL
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, infoType: "MANUAL" })}
                    className={`py-1.5 rounded-lg text-xs font-black transition-all ${
                      settings.infoType === "MANUAL"
                        ? "bg-[#C8102E] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    MANUAL
                  </button>
                </div>
              </div>

              {/* Question Count Buttons */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                  প্রশ্ন সংখ্যা
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[40, 50, 60, 80, 100].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          questionCount: count as any,
                        })
                      }
                      className={`py-1.5 rounded-lg text-xs font-black transition-all ${
                        settings.questionCount === count
                          ? "bg-[#C8102E] text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bubble Format: ক-খ-গ-ঘ vs A-B-C-D */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                  বাবল ফরম্যাট
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({ ...settings, bubbleFormat: "BANGLA" })
                    }
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                      settings.bubbleFormat === "BANGLA"
                        ? "bg-emerald-600 text-white font-black"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    বাংলা (ক, খ, গ, ঘ)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({ ...settings, bubbleFormat: "ENGLISH" })
                    }
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                      settings.bubbleFormat === "ENGLISH"
                        ? "bg-emerald-600 text-white font-black"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    English (A, B, C, D)
                  </button>
                </div>
              </div>
            </div>

            {/* Scannable Verification Badge matching Screenshot 3 */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-center gap-2 text-emerald-700 text-xs font-bold">
              <FaCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>This OMR is scannable.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
