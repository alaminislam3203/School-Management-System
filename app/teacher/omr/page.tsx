"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  FaDownload,
  FaCheck,
  FaSliders,
  FaArrowLeft,
} from "react-icons/fa6";
import {
  DEFAULT_OMR_SETTINGS,
  OmrSettings,
} from "@/lib/teacherTypes";

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number): string {
  return num
    .toString()
    .split("")
    .map((c) => BANGLA_NUMS[parseInt(c)] || c)
    .join("");
}

// 10 Exact Colors from Screenshot 3
const EXACT_OMR_COLORS = [
  // Row 1:
  { name: "Coral Red", hex: "#e65364" },
  { name: "Slate Gray", hex: "#7d8794" },
  { name: "Royal Blue", hex: "#4a90e2" },
  { name: "Emerald Green", hex: "#34c759" },
  { name: "Lavender Purple", hex: "#9b72cf" },
  // Row 2:
  { name: "Orange", hex: "#f38230" },
  { name: "Cyan", hex: "#32b4e4" },
  { name: "Magenta Pink", hex: "#e85d9e" },
  { name: "Gold Yellow", hex: "#d8b22a" },
  { name: "Lime Green", hex: "#9bc53d" },
];

export default function OmrGeneratorPage() {
  const [settings, setSettings] = useState<OmrSettings>({
    ...DEFAULT_OMR_SETTINGS,
    themeColor: "#e65364", // exact coral red from screenshot
    questionCount: 100,
  });
  const [nameSize, setNameSize] = useState<number>(14);
  const [addressSize, setAddressSize] = useState<number>(14);
  const printRef = useRef<HTMLDivElement>(null);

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

  const totalQuestions = settings.questionCount;
  const questionsPerCol = totalQuestions <= 40 ? 20 : 25;
  const colsCount = Math.ceil(totalQuestions / questionsPerCol);

  return (
    <div className="space-y-6 pb-16">
      {/* Print Specific CSS */}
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
            margin: 5mm;
          }
        }
      `}</style>

      {/* Main Two-Column Layout matching Screenshot 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: A4 Printable OMR Sheet (8 Cols) */}
        <div className="lg:col-span-8 flex justify-center">
          <div
            id="printable-omr-sheet"
            ref={printRef}
            className="w-full max-w-[720px] bg-white rounded-lg border border-slate-300 shadow-lg p-5 sm:p-7 relative select-none font-sans"
            style={{ borderColor: settings.themeColor }}
          >
            {/* Top Warning Banner matching Screenshot 3 */}
            <div className="text-center text-[10px] font-bold text-red-600 mb-1">
              এই বাক্সে কোনো দাগ দেয়া যাবে না।
            </div>

            {/* Top Timing Track Bar (Optical calibration marks: squares and circles) */}
            <div className="flex items-center justify-center gap-1.5 mb-3 px-8">
              {Array.from({ length: 24 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`w-3 h-2.5 ${
                    idx % 3 === 0
                      ? "bg-black"
                      : idx % 3 === 1
                      ? "border border-black rounded-full"
                      : "bg-black"
                  }`}
                />
              ))}
            </div>

            {/* Corner Registration Markers matching Screenshot 3 */}
            <div className="absolute top-4 left-4 w-5 h-5 bg-black" />
            <div className="absolute top-4 right-4 w-5 h-5 border-t-4 border-r-4 border-black" />
            <div className="absolute bottom-4 left-4 w-5 h-5 border-b-4 border-l-4 border-black" />
            <div className="absolute bottom-4 right-4 w-5 h-5 border-b-4 border-r-4 border-black flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-black" />
            </div>

            {/* Left & Right Vertical Timing Tracks matching Screenshot 3 */}
            <div className="absolute left-1.5 top-56 bottom-40 w-3 flex flex-col justify-between py-1 pointer-events-none">
              {Array.from({ length: 12 }).map((_, idx) => (
                <div key={idx} className="w-3 h-1.5 bg-black" />
              ))}
            </div>
            <div className="absolute right-1.5 top-56 bottom-40 w-3 flex flex-col justify-between py-1 pointer-events-none">
              {Array.from({ length: 12 }).map((_, idx) => (
                <div key={idx} className="w-3 h-1.5 bg-black" />
              ))}
            </div>

            {/* Institution Header matching Screenshot 3 */}
            <div className="text-center mb-3">
              <h2
                className="font-black tracking-wide"
                style={{
                  fontSize: `${nameSize}px`,
                  color: settings.themeColor,
                }}
              >
                {settings.institutionName || "প্রতিষ্ঠানের নাম"}
              </h2>
              {settings.institutionAddress && (
                <p
                  className="text-slate-600 font-semibold"
                  style={{ fontSize: `${addressSize}px` }}
                >
                  {settings.institutionAddress}
                </p>
              )}
            </div>

            {/* Top Grid: শ্রেণি, রোল নম্বর, বিষয় কোড, সেট কোড, নিয়মাবলী, স্বাক্ষর */}
            <div className="grid grid-cols-12 gap-2 text-center text-xs mb-3">
              {/* 1. শ্রেণি - 2 cols */}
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
                <div className="space-y-0.5">
                  {[6, 7, 8, 9, 10, 11, 12].map((cls) => (
                    <div
                      key={cls}
                      className="w-4 h-4 mx-auto rounded-full border text-[9px] font-bold flex items-center justify-center leading-none"
                      style={{ borderColor: settings.themeColor, color: settings.themeColor }}
                    >
                      {toBnNum(cls)}
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. রোল নম্বর - 3 cols */}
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
                <div className="grid grid-cols-6 gap-0.5 mb-1">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-4 border border-dashed"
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

              {/* 3. বিষয় কোড - 2 cols */}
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
                <div className="grid grid-cols-3 gap-0.5 mb-1">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-4 border border-dashed"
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

              {/* 4. সেট কোড - 1.5 cols */}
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
                <div className="h-4 border border-dashed mb-1" style={{ borderColor: settings.themeColor }} />
                <div className="space-y-1 pt-0.5">
                  {(settings.bubbleFormat === "BANGLA"
                    ? ["ক", "খ", "গ", "ঘ"]
                    : ["A", "B", "C", "D"]
                  ).map((st) => (
                    <div
                      key={st}
                      className="w-4 h-4 mx-auto rounded-full border text-[9px] font-bold flex items-center justify-center leading-none"
                      style={{ borderColor: settings.themeColor, color: settings.themeColor }}
                    >
                      {st}
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. নিয়মাবলী ও পরিদর্শকের স্বাক্ষর - 3 cols */}
              <div className="col-span-3 flex flex-col justify-between">
                {/* Instructions Box matching Screenshot 3 */}
                <div
                  className="border rounded-xs text-left text-[8px] leading-tight overflow-hidden"
                  style={{ borderColor: settings.themeColor }}
                >
                  <div
                    className="font-black text-center text-[9px] py-0.5 text-white"
                    style={{ backgroundColor: settings.themeColor }}
                  >
                    নিয়মাবলী
                  </div>
                  <div className="p-1 space-y-0.5 text-slate-800">
                    <p>১। বৃত্তাকার ঘরগুলো এমনভাবে ভরাট করতে হবে যাতে ভেতরের লেখাটি দেখা না যায়।</p>
                    <p>২। উত্তরপত্রে অপ্রাসঙ্গিক দাগ দেওয়া যাবে না।</p>
                    <p>৩। উত্তরপত্র ভাঁজ করা যাবে না।</p>
                    <p>৪। সেট কোডবিহীন উত্তরপত্র বাতিল হবে।</p>
                  </div>
                </div>

                {/* Invigilator Signature Box */}
                <div
                  className="border rounded-xs p-1.5 text-center flex flex-col justify-end h-14"
                  style={{ borderColor: settings.themeColor }}
                >
                  <div className="border-t border-dashed pt-0.5 text-[8px] text-slate-600 font-medium">
                    কক্ষ পরিদর্শকের স্বাক্ষর তারিখসহ
                  </div>
                </div>
              </div>
            </div>

            {/* Section Title: বহুনির্বাচনি অভীক্ষার উত্তরপত্র matching Screenshot 3 */}
            <div
              className="text-center font-black text-xs sm:text-sm tracking-wide mb-2"
              style={{ color: settings.themeColor }}
            >
              বহুনির্বাচনি অভীক্ষার উত্তরপত্র
            </div>

            {/* MCQ Answer Grid (Cols 1-25, 26-50, 51-75, 76-100) */}
            <div
              className="grid gap-1.5 border-t pt-1.5"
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

                    {/* Question Rows */}
                    <div className="divide-y" style={{ borderColor: `${settings.themeColor}30` }}>
                      {colQuestions.map((qNum) => (
                        <div
                          key={qNum}
                          className="grid grid-cols-6 items-center py-0.5 px-0.5 text-center"
                        >
                          <span
                            className="col-span-1 text-[8.5px] font-bold"
                            style={{ color: settings.themeColor }}
                          >
                            {toBnNum(qNum)}
                          </span>

                          <div className="col-span-5 flex items-center justify-around px-0.5">
                            {(settings.bubbleFormat === "BANGLA"
                              ? ["ক", "খ", "গ", "ঘ"]
                              : ["A", "B", "C", "D"]
                            ).map((opt) => (
                              <div
                                key={opt}
                                className="w-3.5 h-3.5 rounded-full border text-[7.5px] font-bold flex items-center justify-center leading-none"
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
          </div>
        </div>

        {/* RIGHT COLUMN: Settings Panel matching Screenshot 3 (4 Cols) */}
        <div className="lg:col-span-4 no-print space-y-4">
          <div className="bg-white rounded-xl border border-slate-300 shadow-xs overflow-hidden">
            {/* Header matching Screenshot 3: Gray bar with centered text 'সেটিংস' */}
            <div className="bg-[#e9edf3] py-2 px-4 text-center border-b border-slate-300">
              <h3 className="font-bold text-xs text-slate-700">সেটিংস</h3>
            </div>

            <div className="p-4 space-y-4">
              {/* Green Download Button matching Screenshot 3 */}
              <button
                onClick={handlePrint}
                className="w-full py-2.5 bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs rounded-md flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <FaDownload className="w-3.5 h-3.5" />
                <span>ডাউনলোড</span>
              </button>

              {/* 1. ব্র্যান্ডিং Section matching Screenshot 3 */}
              <div className="space-y-2">
                <h4 className="text-[11px] font-medium text-slate-500">
                  ব্র্যান্ডিং
                </h4>

                {/* Institution Name Input */}
                <input
                  type="text"
                  value={settings.institutionName}
                  onChange={(e) =>
                    setSettings({ ...settings, institutionName: e.target.value })
                  }
                  placeholder="প্রতিষ্ঠানের নাম"
                  className="w-full px-3 py-1.5 rounded-md border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />

                {/* Name Size Slider */}
                <div className="flex items-center justify-between gap-3 text-xs text-slate-600">
                  <span className="text-[11px]">Size</span>
                  <input
                    type="range"
                    min={11}
                    max={22}
                    value={nameSize}
                    onChange={(e) => setNameSize(Number(e.target.value))}
                    className="flex-1 accent-[#3b82f6] cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[11px] font-bold w-4 text-right">
                    {nameSize}
                  </span>
                </div>

                {/* Address Input */}
                <input
                  type="text"
                  value={settings.institutionAddress}
                  onChange={(e) =>
                    setSettings({ ...settings, institutionAddress: e.target.value })
                  }
                  placeholder="ঠিকানা বা কাস্টম কোনো লেখা"
                  className="w-full px-3 py-1.5 rounded-md border border-slate-300 text-xs focus:outline-hidden focus:border-emerald-600"
                />

                {/* Address Size Slider */}
                <div className="flex items-center justify-between gap-3 text-xs text-slate-600">
                  <span className="text-[11px]">Size</span>
                  <input
                    type="range"
                    min={10}
                    max={18}
                    value={addressSize}
                    onChange={(e) => setAddressSize(Number(e.target.value))}
                    className="flex-1 accent-[#3b82f6] cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[11px] font-bold w-4 text-right">
                    {addressSize}
                  </span>
                </div>
              </div>

              {/* 2. টেমপ্লেট নির্বাচন করুন Section matching Screenshot 3 */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h4 className="text-[11px] font-medium text-slate-500">
                  টেমপ্লেট নির্বাচন করুন
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {/* Inspection Signature Card */}
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({ ...settings, templateType: "SIGNATURE" })
                    }
                    className={`p-2 rounded-md border text-center transition-all cursor-pointer ${
                      settings.templateType === "SIGNATURE"
                        ? "border-slate-800 bg-slate-50 ring-1 ring-slate-800"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="w-full h-16 bg-white border border-slate-200 rounded mb-1 p-1 flex flex-col justify-between">
                      <div className="h-1 bg-red-400 w-full rounded" />
                      <div className="grid grid-cols-4 gap-0.5">
                        <div className="h-8 bg-red-100 rounded-xs" />
                        <div className="h-8 bg-red-100 rounded-xs" />
                        <div className="h-8 bg-red-100 rounded-xs" />
                        <div className="h-8 bg-red-100 rounded-xs" />
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 block">
                      ইন্সপেকশন সিগনেচার
                    </span>
                  </button>

                  {/* Standard Template Card */}
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({ ...settings, templateType: "STANDARD" })
                    }
                    className={`p-2 rounded-md border text-center transition-all cursor-pointer ${
                      settings.templateType === "STANDARD"
                        ? "border-slate-800 bg-slate-50 ring-1 ring-slate-800"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="w-full h-16 bg-white border border-slate-200 rounded mb-1 p-1 flex flex-col justify-between">
                      <div className="h-1 bg-slate-300 w-full rounded" />
                      <div className="grid grid-cols-3 gap-0.5">
                        <div className="h-8 bg-slate-100 rounded-xs" />
                        <div className="h-8 bg-slate-100 rounded-xs" />
                        <div className="h-8 bg-slate-100 rounded-xs" />
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 block">
                      সাধারণ
                    </span>
                  </button>
                </div>
              </div>

              {/* 3. সিগনেচার কাস্টমাইজ অপশনস matching Screenshot 3 */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-800">
                  সিগনেচার কাস্টমাইজ অপশনস
                </h4>

                {/* Theme Colors: 10 Swatches in 2 rows of 5 matching Screenshot 3 */}
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1.5">
                    থিম নির্বাচন করুন
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {EXACT_OMR_COLORS.map((col) => (
                      <button
                        key={col.hex}
                        type="button"
                        onClick={() => setSettings({ ...settings, themeColor: col.hex })}
                        className={`h-7 rounded-sm transition-all ${
                          settings.themeColor === col.hex
                            ? "ring-2 ring-slate-800 ring-offset-1 scale-105"
                            : "opacity-90 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Header Size: [SMALL] [BIG] */}
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    হেডার নির্বাচন করুন
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSettings({ ...settings, headerSize: "SMALL" })}
                      className={`py-1 rounded text-xs font-bold transition-all ${
                        settings.headerSize === "SMALL"
                          ? "bg-[#e65364] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      SMALL
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings({ ...settings, headerSize: "BIG" })}
                      className={`py-1 rounded text-xs font-bold transition-all ${
                        settings.headerSize === "BIG"
                          ? "bg-[#e65364] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      BIG
                    </button>
                  </div>
                </div>

                {/* Info Type: [DIGITAL] [MANUAL] */}
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    পরীক্ষা ও শিক্ষার্থীর তথ্যের টাইপ
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSettings({ ...settings, infoType: "DIGITAL" })}
                      className={`py-1 rounded text-xs font-bold transition-all ${
                        settings.infoType === "DIGITAL"
                          ? "bg-[#e65364] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      DIGITAL
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings({ ...settings, infoType: "MANUAL" })}
                      className={`py-1 rounded text-xs font-bold transition-all ${
                        settings.infoType === "MANUAL"
                          ? "bg-[#e65364] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      MANUAL
                    </button>
                  </div>
                </div>

                {/* Question Count: [40] [60] [80] [100] matching Screenshot 3 */}
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    প্রশ্ন সংখ্যা
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[40, 60, 80, 100].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() =>
                          setSettings({ ...settings, questionCount: cnt as any })
                        }
                        className={`py-1 rounded text-xs font-bold transition-all ${
                          settings.questionCount === cnt
                            ? "bg-[#e65364] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Scannable Verification Badge matching Screenshot 3 */}
              <div className="border border-emerald-500 rounded p-2 text-center text-xs text-emerald-700 font-bold flex items-center justify-center gap-1.5 bg-emerald-50/30">
                <FaCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>This OMR is scannable.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
