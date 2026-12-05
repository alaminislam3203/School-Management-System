"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaDownload,
  FaCheck,
  FaSliders,
  FaArrowLeft,
  FaKey,
  FaQrcode,
  FaRotateRight,
} from "react-icons/fa6";
import DynamicQRCode from "@/components/common/DynamicQRCode";
import { DEFAULT_OMR_SETTINGS, OmrSettings } from "@/lib/teacherTypes";

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number): string {
  return num
    .toString()
    .split("")
    .map((c) => BANGLA_NUMS[parseInt(c)] || c)
    .join("");
}

// 10 Exact Colors from Screenshots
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
  const router = useRouter();
  const [omrSheetCode, setOmrSheetCode] = useState<string>("OMR-14120");
  const [settings, setSettings] = useState<OmrSettings>({
    ...DEFAULT_OMR_SETTINGS,
    themeColor: "#e65364", // exact coral red from screenshot
    headerSize: "SMALL", // default small as seen in screenshots 1, 3, 4
    infoType: "MANUAL",
    questionCount: 40, // default 40 questions as seen in screenshots
    templateType: "SIGNATURE",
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
            institutionEnglishName:
              data.institution.institutionEnglishName || "",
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

  // Always exactly 4 columns matching Screenshot 1, 2, 3, 4:
  // 40 questions -> 10 per col (1-10, 11-20, 21-30, 31-40)
  // 60 questions -> 15 per col (1-15, 16-30, 31-45, 46-60)
  // 80 questions -> 20 per col (1-20, 21-40, 41-60, 61-80)
  // 100 questions -> 25 per col (1-25, 26-50, 51-75, 76-100)
  const totalQuestions = settings.questionCount;
  const colsCount = 4;
  const questionsPerCol = Math.ceil(totalQuestions / 4);

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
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
            padding: 5mm;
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

      {/* Main Two-Column Layout matching Screenshots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: A4 Printable OMR Sheet (8 Cols) */}
        <div className="lg:col-span-8 flex justify-center">
          <div
            id="printable-omr-sheet"
            ref={printRef}
            className="w-full max-w-[730px] bg-white rounded-lg border shadow-lg p-4 sm:p-6 relative select-none font-sans"
            style={{ borderColor: settings.themeColor }}
          >
            {/* Top Warning Banner matching Screenshots 1-4 */}
            <div className="text-center text-[10px] font-bold text-red-600 mb-1">
              এই বাক্সে কোনো দাগ দেয়া যাবে না।
            </div>

            {/* Top Timing Track Bar (Optical calibration marks: squares and circles) */}
            {settings.templateType === "SIGNATURE" && (
              <div className="flex items-center justify-center gap-1.5 mb-2.5 px-6">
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
            )}

            {/* Corner Registration Markers matching Screenshots */}
            {settings.templateType === "SIGNATURE" && (
              <>
                <div className="absolute top-3 left-3 w-5 h-5 bg-black flex items-center justify-center">
                  <div className="w-2 h-2 bg-white" />
                </div>
                <div className="absolute top-3 right-3 w-5 h-5 bg-black flex flex-col justify-between p-0.5">
                  <div className="w-1.5 h-1.5 bg-white" />
                  <div className="w-1.5 h-1.5 bg-white self-end" />
                </div>
                <div className="absolute bottom-3 left-3 w-5 h-5 bg-black flex items-center justify-center">
                  <div className="w-2.5 h-2.5 border-2 border-white" />
                </div>
                <div className="absolute bottom-3 right-3 w-5 h-5 bg-black flex items-center justify-center">
                  <div className="w-2.5 h-2.5 border-t-2 border-l-2 border-white" />
                </div>

                {/* Left & Right Vertical Timing Tracks */}
                <div className="absolute left-1.5 top-56 bottom-40 w-2.5 flex flex-col justify-between py-1 pointer-events-none">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={idx} className="w-2.5 h-3 bg-black" />
                  ))}
                </div>
                <div className="absolute right-1.5 top-56 bottom-40 w-2.5 flex flex-col justify-between py-1 pointer-events-none">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={idx} className="w-2.5 h-3 bg-black" />
                  ))}
                </div>
              </>
            )}

            {/* Institution Branding */}
            {(settings.institutionName || settings.institutionAddress) && (
              <div className="text-center mb-2.5">
                {settings.institutionName && (
                  <h2
                    className="font-black tracking-wide"
                    style={{
                      fontSize: `${nameSize}px`,
                      color: settings.themeColor,
                    }}
                  >
                    {settings.institutionName}
                  </h2>
                )}
                {settings.institutionAddress && (
                  <p
                    className="text-slate-600 font-semibold"
                    style={{ fontSize: `${addressSize}px` }}
                  >
                    {settings.institutionAddress}
                  </p>
                )}
              </div>
            )}

            {/* ─────────────────────────────────────────────────────────────
                HEADER VARIATION A: SMALL HEADER (Screenshots 1, 3, 4)
            ───────────────────────────────────────────────────────────── */}
            {settings.headerSize === "SMALL" ? (
              <div className="space-y-2 mb-3">
                {/* Top Row: Checkboxes on Left, Instructions + QR + Set Code on Right */}
                <div className="grid grid-cols-12 gap-2 items-stretch">
                  {/* Left: 4 Exam Checkboxes */}
                  <div
                    className="col-span-5 border rounded-xs p-2 flex flex-col justify-center space-y-2 text-[10.5px] font-bold text-slate-800"
                    style={{ borderColor: settings.themeColor }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 border-2 border-red-500 rounded-xs inline-block" />
                        <span>অর্ধ-বার্ষিক পরীক্ষা</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 border-2 border-red-500 rounded-xs inline-block" />
                        <span>মডেল টেস্ট পরীক্ষা</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 border-2 border-red-500 rounded-xs inline-block" />
                        <span>বার্ষিক পরীক্ষা</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 border-2 border-red-500 rounded-xs inline-block" />
                        <span>.................. পরীক্ষা</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Instructions + QR Code + Question Set Code */}
                  <div
                    className="col-span-7 border rounded-xs p-1.5 flex flex-col justify-between"
                    style={{ borderColor: settings.themeColor }}
                  >
                    <div className="flex items-start gap-2">
                      {/* Vertical Red Tag 'নিয়মাবলী' matching Screenshot 1 */}
                      <div
                        className="py-1 px-1 rounded-xs text-[9px] font-black text-white shrink-0 flex flex-col items-center justify-center leading-none uppercase"
                        style={{
                          backgroundColor: settings.themeColor,
                          writingMode: "vertical-rl",
                          transform: "rotate(180deg)",
                        }}
                      >
                        নিয়মাবলী
                      </div>

                      {/* 4 Rules Text */}
                      <div className="text-[8px] leading-tight text-slate-800 space-y-0.5 flex-1">
                        <p>
                          ১। বৃত্তাকার ঘরগুলো এমন ভাবে ভরাট করতে হবে যাতে ভেতরের
                          লেখাটি দেখা না যায়।
                        </p>
                        <p>২। উত্তরপত্রে কোন অবাঞ্ছিত দাগ দেয়া যাবেনা।</p>
                        <p>৩। উত্তরপত্র কোন ভাবেই ভাঁজ করা যাবেনা।</p>
                        <p>৪। সেট কোড না ভরাট করলে উত্তরপত্র বাতিল হবে।</p>
                      </div>

                      {/* Authentic Dynamic QR Code Block with OMR Code */}
                      <div className="w-12 h-12 shrink-0 border border-black p-0.5 bg-white flex items-center justify-center">
                        <DynamicQRCode
                          value={`OMR:${omrSheetCode}:${settings.questionCount}:${settings.templateType}`}
                          size={44}
                          title={`OMR Code: ${omrSheetCode}`}
                        />
                      </div>
                    </div>

                    {/* Set Code Bubbles matching Screenshot 1 */}
                    <div
                      className="mt-1.5 pt-1 border-t flex items-center justify-between text-[9px] font-bold"
                      style={{ borderColor: settings.themeColor }}
                    >
                      <span style={{ color: settings.themeColor }}>
                        প্রশ্নের সেট কোড
                      </span>
                      <div className="flex items-center gap-3">
                        {["ক", "খ", "গ", "ঘ"].map((st) => (
                          <div
                            key={st}
                            className="w-4 h-4 rounded-full border text-[8.5px] font-bold flex items-center justify-center leading-none"
                            style={{
                              borderColor: settings.themeColor,
                              color: settings.themeColor,
                            }}
                          >
                            {st}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Name, Roll, Class, Subject, Department (Dashed lines matching Screenshot 1) */}
                <div
                  className="border-t-2 border-b-2 py-1.5 space-y-1.5 text-[10.5px] font-bold text-slate-800"
                  style={{ borderColor: settings.themeColor }}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <span className="shrink-0 mr-1">নাম:</span>
                      <div
                        className="flex-1 border-b border-dashed"
                        style={{ borderColor: settings.themeColor }}
                      />
                    </div>
                    <div className="flex items-center">
                      <span className="shrink-0 mr-1">রোল:</span>
                      <div
                        className="flex-1 border-b border-dashed"
                        style={{ borderColor: settings.themeColor }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex items-center">
                      <span className="shrink-0 mr-1">শ্রেণি:</span>
                      <div
                        className="flex-1 border-b border-dashed"
                        style={{ borderColor: settings.themeColor }}
                      />
                    </div>
                    <div className="flex items-center">
                      <span className="shrink-0 mr-1">বিষয়:</span>
                      <div
                        className="flex-1 border-b border-dashed"
                        style={{ borderColor: settings.themeColor }}
                      />
                    </div>
                    <div className="flex items-center">
                      <span className="shrink-0 mr-1">বিভাগ:</span>
                      <div
                        className="flex-1 border-b border-dashed"
                        style={{ borderColor: settings.themeColor }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : settings.infoType === "MANUAL" ? (
              /* ─────────────────────────────────────────────────────────────
                  HEADER VARIATION B: BIG HEADER + MANUAL INFO (Screenshot 2)
              ───────────────────────────────────────────────────────────── */
              <div className="grid grid-cols-12 gap-3 mb-3 items-stretch">
                {/* Left (8 cols): পরীক্ষার্থীর তথ্য Box */}
                <div
                  className="col-span-8 border rounded-xs p-3 space-y-2.5"
                  style={{ borderColor: settings.themeColor }}
                >
                  <div
                    className="font-black text-center text-xs tracking-wide pb-1 border-b"
                    style={{
                      borderColor: settings.themeColor,
                      color: settings.themeColor,
                    }}
                  >
                    পরীক্ষার্থীর তথ্য
                  </div>

                  <div className="space-y-2 text-[10.5px] font-bold text-slate-800">
                    <div className="flex items-center">
                      <span className="shrink-0 mr-2">নাম:</span>
                      <div
                        className="flex-1 border-b border-dashed"
                        style={{ borderColor: settings.themeColor }}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="flex items-center">
                        <span className="shrink-0 mr-1">শ্রেণি:</span>
                        <div
                          className="flex-1 border-b border-dashed"
                          style={{ borderColor: settings.themeColor }}
                        />
                      </div>
                      <div className="flex items-center">
                        <span className="shrink-0 mr-1">রোল:</span>
                        <div
                          className="flex-1 border-b border-dashed"
                          style={{ borderColor: settings.themeColor }}
                        />
                      </div>
                      <div className="flex items-center">
                        <span className="shrink-0 mr-1">বিভাগ:</span>
                        <div
                          className="flex-1 border-b border-dashed"
                          style={{ borderColor: settings.themeColor }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="flex items-center">
                        <span className="shrink-0 mr-1">বিষয়:</span>
                        <div
                          className="flex-1 border-b border-dashed"
                          style={{ borderColor: settings.themeColor }}
                        />
                      </div>
                      <div className="flex items-center">
                        <span className="shrink-0 mr-1">পত্র:</span>
                        <div
                          className="flex-1 border-b border-dashed"
                          style={{ borderColor: settings.themeColor }}
                        />
                      </div>
                      <div className="flex items-center">
                        <span className="shrink-0 mr-1">বিষয় কোড:</span>
                        <div
                          className="flex-1 border-b border-dashed"
                          style={{ borderColor: settings.themeColor }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center">
                      <span className="shrink-0 mr-2">তারিখ:</span>
                      <div
                        className="flex-1 border-b border-dashed"
                        style={{ borderColor: settings.themeColor }}
                      />
                    </div>
                  </div>
                </div>

                {/* Right (4 cols): নিয়মাবলী + পরিদর্শকের স্বাক্ষর */}
                <div className="col-span-4 flex flex-col justify-between space-y-2">
                  {/* Instructions with QR */}
                  <div
                    className="border rounded-xs overflow-hidden flex-1"
                    style={{ borderColor: settings.themeColor }}
                  >
                    <div
                      className="font-black text-center text-[9px] py-0.5 text-white"
                      style={{ backgroundColor: settings.themeColor }}
                    >
                      নিয়মাবলী
                    </div>
                    <div className="p-1.5 flex items-start gap-1">
                      <div className="text-[7.5px] leading-tight text-slate-800 space-y-0.5 flex-1">
                        <p>
                          ১। বৃত্তাকার ঘরগুলো এমন ভাবে ভরাট করতে হবে যাতে ভেতরের
                          লেখাটি দেখা না যায়।
                        </p>
                        <p>২। উত্তরপত্রে অবাঞ্ছিত দাগ দেয়া যাবেনা।</p>
                        <p>৩। উত্তরপত্র ভাঁজ করা যাবেনা।</p>
                        <p>৪। সেট কোডবিহীন উত্তরপত্র বাতিল হবে।</p>
                      </div>
                      <div className="w-10 h-10 shrink-0 border border-black p-0.5 bg-white flex items-center justify-center">
                        <DynamicQRCode
                          value={`OMR:${omrSheetCode}:${settings.questionCount}:${settings.templateType}`}
                          size={36}
                          title={`OMR Code: ${omrSheetCode}`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Signature Box */}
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
            ) : (
              /* ─────────────────────────────────────────────────────────────
                  HEADER VARIATION C: BIG HEADER + DIGITAL BUBBLE GRIDS
              ───────────────────────────────────────────────────────────── */
              <div className="grid grid-cols-12 gap-2 text-center text-xs mb-3">
                {/* 1. শ্রেণি - 2 cols */}
                <div
                  className="col-span-2 border rounded-xs p-1"
                  style={{ borderColor: settings.themeColor }}
                >
                  <div
                    className="font-black text-[10px] pb-1 border-b mb-1"
                    style={{
                      color: settings.themeColor,
                      borderColor: settings.themeColor,
                    }}
                  >
                    শ্রেণি
                  </div>
                  <div className="space-y-0.5">
                    {[6, 7, 8, 9, 10, 11, 12].map((cls) => (
                      <div
                        key={cls}
                        className="w-4 h-4 mx-auto rounded-full border text-[9px] font-bold flex items-center justify-center leading-none"
                        style={{
                          borderColor: settings.themeColor,
                          color: settings.themeColor,
                        }}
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
                    style={{
                      color: settings.themeColor,
                      borderColor: settings.themeColor,
                    }}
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
                            style={{
                              borderColor: settings.themeColor,
                              color: settings.themeColor,
                            }}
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
                    style={{
                      color: settings.themeColor,
                      borderColor: settings.themeColor,
                    }}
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
                            style={{
                              borderColor: settings.themeColor,
                              color: settings.themeColor,
                            }}
                          >
                            {toBnNum(digit)}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. সেট কোড - 2 cols */}
                <div
                  className="col-span-2 border rounded-xs p-1"
                  style={{ borderColor: settings.themeColor }}
                >
                  <div
                    className="font-black text-[10px] pb-1 border-b mb-1"
                    style={{
                      color: settings.themeColor,
                      borderColor: settings.themeColor,
                    }}
                  >
                    সেট কোড
                  </div>
                  <div
                    className="h-4 border border-dashed mb-1"
                    style={{ borderColor: settings.themeColor }}
                  />
                  <div className="space-y-1 pt-0.5">
                    {["ক", "খ", "গ", "ঘ"].map((st) => (
                      <div
                        key={st}
                        className="w-4 h-4 mx-auto rounded-full border text-[9px] font-bold flex items-center justify-center leading-none"
                        style={{
                          borderColor: settings.themeColor,
                          color: settings.themeColor,
                        }}
                      >
                        {st}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. নিয়মাবলী ও পরিদর্শকের স্বাক্ষর - 3 cols */}
                <div className="col-span-3 flex flex-col justify-between">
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
                      <p>
                        ১। বৃত্তাকার ঘরগুলো এমনভাবে ভরাট করতে হবে যাতে ভেতরের
                        লেখাটি দেখা না যায়।
                      </p>
                      <p>২। উত্তরপত্রে অবাঞ্ছিত দাগ দেওয়া যাবে না।</p>
                      <p>৩। উত্তরপত্র ভাঁজ করা যাবে না।</p>
                      <p>৪। সেট কোডবিহীন উত্তরপত্র বাতিল হবে।</p>
                    </div>
                  </div>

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
            )}

            {/* Section Title: বহুনির্বাচনি অভীক্ষার উত্তরপত্র matching Screenshots 1-4 */}
            <div
              className="text-center font-black text-xs sm:text-sm tracking-wide mb-2"
              style={{ color: settings.themeColor }}
            >
              বহুনির্বাচনি অভীক্ষার উত্তরপত্র
            </div>

            {/* MCQ Answer Grid (Always 4 Columns matching Screenshots 1, 2, 3, 4) */}
            <div
              className="grid grid-cols-4 gap-1.5 border-t pt-1.5"
              style={{ borderColor: settings.themeColor }}
            >
              {Array.from({ length: colsCount }).map((_, colIdx) => {
                const startNum = colIdx * questionsPerCol + 1;
                const endNum = Math.min(
                  (colIdx + 1) * questionsPerCol,
                  totalQuestions,
                );
                const colQuestions = Array.from(
                  { length: endNum - startNum + 1 },
                  (_, i) => startNum + i,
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
                    <div
                      className="divide-y"
                      style={{ borderColor: `${settings.themeColor}30` }}
                    >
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
                            {["ক", "খ", "গ", "ঘ"].map((opt) => (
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

        {/* ─────────────────────────────────────────────────────────────
            RIGHT COLUMN: SETTINGS PANEL matching Screenshots 1, 2, 3, 4
        ───────────────────────────────────────────────────────────── */}
        <div className="lg:col-span-4 no-print space-y-4">
          <div className="bg-white rounded-xl border border-slate-300 shadow-xs overflow-hidden">
            {/* Header: Gray bar with centered text 'সেটিংস' */}
            <div className="bg-[#e9edf3] py-2 px-4 text-center border-b border-slate-300">
              <h3 className="font-bold text-xs text-slate-700">সেটিংস</h3>
            </div>

            <div className="p-4 space-y-4">
              {/* Green Download Button */}
              <button
                onClick={handlePrint}
                className="w-full py-2.5 bg-yellow-400 hover:bg-[#0A1E3C] text-white font-bold text-xs rounded-md flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <FaDownload className="w-3.5 h-3.5" />
                <span>ডাউনলোড</span>
              </button>

              {/* 1. ব্র্যান্ডিং Section */}
              <div className="space-y-2">
                <h4 className="text-[11px] font-medium text-slate-500">
                  ব্র্যান্ডিং
                </h4>

                {/* Institution Name Input */}
                <input
                  type="text"
                  value={settings.institutionName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      institutionName: e.target.value,
                    })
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
                    setSettings({
                      ...settings,
                      institutionAddress: e.target.value,
                    })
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

              {/* 2. টেমপ্লেট নির্বাচন করুন Section */}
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
                      ই-প্রশ্নব্যাংক সিগনেচার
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

              {/* 3. সিগনেচার কাস্টমাইজ অপশনস */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-800">
                  সিগনেচার কাস্টমাইজ অপশনস
                </h4>

                {/* Theme Colors: 10 Swatches in 2 rows of 5 */}
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1.5">
                    থিম নির্বাচন করুন
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {EXACT_OMR_COLORS.map((col) => (
                      <button
                        key={col.hex}
                        type="button"
                        onClick={() =>
                          setSettings({ ...settings, themeColor: col.hex })
                        }
                        className={`h-7 rounded-sm transition-all cursor-pointer ${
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
                      onClick={() =>
                        setSettings({ ...settings, headerSize: "SMALL" })
                      }
                      className={`py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                        settings.headerSize === "SMALL"
                          ? "bg-[#e65364] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      SMALL
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({ ...settings, headerSize: "BIG" })
                      }
                      className={`py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                        settings.headerSize === "BIG"
                          ? "bg-[#e65364] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      BIG
                    </button>
                  </div>
                </div>

                {/* Info Type: [DIGITAL] [MANUAL] (Only shown when BIG header is chosen, as seen in Screenshot 2) */}
                {settings.headerSize === "BIG" && (
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">
                      পরীক্ষা ও শিক্ষার্থীর তথ্যের টাইপ
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSettings({ ...settings, infoType: "DIGITAL" })
                        }
                        className={`py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                          settings.infoType === "DIGITAL"
                            ? "bg-[#e65364] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        DIGITAL
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSettings({ ...settings, infoType: "MANUAL" })
                        }
                        className={`py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                          settings.infoType === "MANUAL"
                            ? "bg-[#e65364] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        MANUAL
                      </button>
                    </div>
                  </div>
                )}

                {/* Question Count: [40] [60] [80] [100] matching Screenshots 1, 2, 3, 4 */}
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
                          setSettings({
                            ...settings,
                            questionCount: cnt as any,
                          })
                        }
                        className={`py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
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

              {/* Dynamic OMR Sheet Code & QR Code Generation */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="block text-[11px] font-bold text-slate-700 font-bangla">
                  ডায়নামিক OMR কোড ও QR Code
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={omrSheetCode}
                    onChange={(e) => setOmrSheetCode(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs font-mono font-bold border border-slate-300 rounded focus:outline-none focus:border-slate-800"
                    placeholder="OMR কোড"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setOmrSheetCode(
                        "OMR-" + Math.floor(10000 + Math.random() * 90000),
                      )
                    }
                    title="নতুন কোড তৈরি করুন"
                    className="p-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
                  >
                    <FaRotateRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action: Create Token with this OMR (Connecting Step 1 -> Step 2) */}
              <button
                type="button"
                onClick={() => {
                  router.push(
                    `/teacher/omr/tokens?code=${omrSheetCode}&template=${settings.templateType.toLowerCase()}&questions=${settings.questionCount}`,
                  );
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-[#051e36] hover:bg-slate-800 text-white text-xs font-bold font-bangla flex items-center justify-center gap-2 shadow-2xs transition-colors"
              >
                <FaKey className="w-3.5 h-3.5 text-amber-400" />
                <span>এই OMR দিয়ে টোকেন তৈরি করুন (Step 2)</span>
              </button>

              {/* Scannable Verification Badge */}
              <div className="border border-yellow-500 rounded p-2 text-center text-xs text-yellow-700 font-bold flex items-center justify-center gap-1.5 bg-yellow-50/30">
                <FaCheck className="w-3.5 h-3.5 text-yellow-600" />
                <span>This OMR is scannable.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
