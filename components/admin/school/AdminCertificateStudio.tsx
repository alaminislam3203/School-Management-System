"use client";

import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import QrCodeBox from "@/components/common/QrCodeBox";
import { printPrintableArea } from "@/lib/printHelper";
import {
  FaCertificate,
  FaPrint,
  FaScissors,
  FaCrown,
  FaBookOpen,
  FaMagnifyingGlass,
  FaUsers,
  FaUser,
  FaXmark,
} from "react-icons/fa6";

type CertType = "merit" | "participation" | "studentship" | "character" | "testimonial";
type BorderStyle =
  | "alpona"
  | "alpona-crown"
  | "calligraphy"
  | "floral"
  | "bornomala"
  | "corner-floral"
  | "geometric-wave"
  | "minimal-clean";
type RibbonStyle = "banner" | "pill" | "notched" | "outlined" | "double-line";

interface TemplatePreset {
  id: string;
  name: string;
  certType: CertType;
  borderStyle: BorderStyle;
  ribbonStyle: RibbonStyle;
  color: string;
  officeCopy: boolean;
  gradingScale: boolean;
}

const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    id: "nca-royal",
    name: "নীলফামারী ক্যাডেট (রয়্যাল)",
    certType: "merit",
    borderStyle: "alpona-crown",
    ribbonStyle: "notched",
    color: "#772B91",
    officeCopy: false,
    gradingScale: false,
  },
  {
    id: "gyanpradip",
    name: "মেরুন আলপনা (কৃতিত্ব)",
    certType: "merit",
    borderStyle: "alpona",
    ribbonStyle: "banner",
    color: "#7F1D1D",
    officeCopy: false,
    gradingScale: false,
  },
  {
    id: "swapnodana",
    name: "গাঢ় সবুজ আলপনা",
    certType: "merit",
    borderStyle: "alpona",
    ribbonStyle: "banner",
    color: "#14532D",
    officeCopy: false,
    gradingScale: false,
  },
  {
    id: "shuktara",
    name: "বর্ণমালা বর্ডার (অ আ ই)",
    certType: "merit",
    borderStyle: "bornomala",
    ribbonStyle: "double-line",
    color: "#1E293B",
    officeCopy: false,
    gradingScale: false,
  },
  {
    id: "medhakanon",
    name: "কর্নার ফ্লোরাল (অংশগ্রহণ)",
    certType: "participation",
    borderStyle: "corner-floral",
    ribbonStyle: "double-line",
    color: "#6B21A8",
    officeCopy: false,
    gradingScale: false,
  },
  {
    id: "sonalibhor",
    name: "ক্লাসিক গোল্ড লাইন (অধ্যয়ন)",
    certType: "studentship",
    borderStyle: "minimal-clean",
    ribbonStyle: "double-line",
    color: "#1E3A8A",
    officeCopy: false,
    gradingScale: false,
  },
  {
    id: "alordisha",
    name: "অফিস কপি স্লিপ সহ (✂)",
    certType: "studentship",
    borderStyle: "geometric-wave",
    ribbonStyle: "outlined",
    color: "#1E293B",
    officeCopy: true,
    gradingScale: false,
  },
  {
    id: "nabadhara",
    name: "লতা-পাতা ফ্লোরাল (চারিত্রিক)",
    certType: "character",
    borderStyle: "floral",
    ribbonStyle: "pill",
    color: "#14532D",
    officeCopy: false,
    gradingScale: false,
  },
  {
    id: "palashranga",
    name: "প্রত্যয়নপত্র + গ্রেডিং স্কেল",
    certType: "testimonial",
    borderStyle: "calligraphy",
    ribbonStyle: "notched",
    color: "#14532D",
    officeCopy: false,
    gradingScale: true,
  },
  {
    id: "muktodhara",
    name: "প্রত্যয়নপত্র + অফিস কপি + স্কেল",
    certType: "testimonial",
    borderStyle: "calligraphy",
    ribbonStyle: "double-line",
    color: "#0F172A",
    officeCopy: true,
    gradingScale: true,
  },
];

const CERT_TITLES: Record<CertType, string> = {
  merit: "কৃতিত্ব সনদ",
  participation: "অংশগ্রহণ সনদ",
  studentship: "অধ্যয়ন সনদপত্র",
  character: "চারিত্রিক সনদপত্র",
  testimonial: "প্রত্যয়নপত্র",
};

const COLOR_THEMES = [
  { id: "purple", label: "অ্যাকাডেমি পার্পল", hex: "#772B91" },
  { id: "maroon", label: "মেরুন লাল", hex: "#7F1D1D" },
  { id: "green", label: "গাঢ় সবুজ", hex: "#14532D" },
  { id: "navy", label: "নেভি ব্লু", hex: "#1E3A8A" },
  { id: "gold", label: "সোনালি বাদামি", hex: "#78350F" },
  { id: "slate", label: "চারকোল ব্ল্যাক", hex: "#1E293B" },
];

const BORNOMALA_TOP = [
  "অ","আ","ই","ঈ","উ","ঊ","ঋ","এ","ঐ","ও","ঔ","ক","খ","গ","ঘ","ঙ","চ","ছ","জ","ঝ","ঞ","ট","ঠ","ড","ঢ","ণ","ত","থ","দ","ধ","ন","প","ফ","ব","ভ","ম",
];
const BORNOMALA_SIDE = [
  "প","ফ","ব","ভ","ম","য","র","ল","শ","ষ","স","হ","ড়","ঢ়","য়","ৎ","অ","আ","ই","ঈ","উ","ঊ",
];

function OrnamentalFrame({
  styleType,
  color,
  children,
}: {
  styleType: BorderStyle;
  color: string;
  children: React.ReactNode;
}) {
  if (styleType === "bornomala") {
    return (
      <div className="bg-white p-1 border-2" style={{ borderColor: color }}>
        <div className="grid grid-flow-col auto-cols-fr border-b" style={{ borderColor: color, backgroundColor: color }}>
          {BORNOMALA_TOP.map((ch, i) => (
            <div key={i} className="text-[9px] font-black text-white text-center py-0.5 border-r border-white/30 last:border-r-0">
              {ch}
            </div>
          ))}
        </div>
        <div className="flex items-stretch">
          <div className="w-5 flex flex-col justify-between border-r" style={{ borderColor: color, backgroundColor: color }}>
            {BORNOMALA_SIDE.map((ch, i) => (
              <div key={i} className="text-[8.5px] font-black text-white text-center leading-tight border-b border-white/25 last:border-b-0 flex-1 flex items-center justify-center">
                {ch}
              </div>
            ))}
          </div>
          <div className="flex-1 p-1.5 bg-white">
            <div className="border p-5 sm:p-6 relative overflow-hidden" style={{ borderColor: color }}>
              {children}
            </div>
          </div>
          <div className="w-5 flex flex-col justify-between border-l" style={{ borderColor: color, backgroundColor: color }}>
            {[...BORNOMALA_SIDE].reverse().map((ch, i) => (
              <div key={i} className="text-[8.5px] font-black text-white text-center leading-tight border-b border-white/25 last:border-b-0 flex-1 flex items-center justify-center">
                {ch}
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-flow-col auto-cols-fr border-t" style={{ borderColor: color, backgroundColor: color }}>
          {[...BORNOMALA_TOP].reverse().map((ch, i) => (
            <div key={i} className="text-[9px] font-black text-white text-center py-0.5 border-r border-white/30 last:border-r-0">
              {ch}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (styleType === "minimal-clean") {
    return (
      <div className="bg-white p-1.5 border-2" style={{ borderColor: color }}>
        <div className="border border-amber-500/70 p-5 sm:p-7 relative overflow-hidden">
          {children}
        </div>
      </div>
    );
  }

  if (styleType === "corner-floral") {
    return (
      <div className="bg-white p-2 border-2 relative" style={{ borderColor: color }}>
        <div className="border-2 p-5 sm:p-7 relative overflow-hidden" style={{ borderColor: color }}>
          {[
            "top-0 left-0",
            "top-0 right-0 rotate-90",
            "bottom-0 right-0 rotate-180",
            "bottom-0 left-0 -rotate-90",
          ].map((pos, idx) => (
            <svg key={idx} viewBox="0 0 64 64" className={`w-14 h-14 absolute pointer-events-none ${pos}`} fill="none">
              <path d="M4 4 H44 C26 10 10 26 4 44 Z" fill={color} opacity="0.9" />
              <path d="M8 8 C20 12 28 20 34 34 C20 28 12 20 8 8 Z" fill="#ffffff" opacity="0.45" />
              <circle cx="14" cy="14" r="3" fill="#ffffff" />
            </svg>
          ))}
          {children}
        </div>
      </div>
    );
  }

  const patternSvg =
    styleType === "alpona" || styleType === "alpona-crown"
      ? `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><rect width='24' height='24' fill='${encodeURIComponent(color)}'/><circle cx='12' cy='12' r='7' fill='none' stroke='%23ffffff' stroke-width='1.2'/><path d='M12 3 L15 12 L12 21 L9 12 Z' fill='%23fef3c7' opacity='0.85'/><path d='M3 12 L12 9 L21 12 L12 15 Z' fill='%23fef3c7' opacity='0.85'/><circle cx='12' cy='12' r='2.2' fill='${encodeURIComponent(color)}'/></svg>`
      : styleType === "calligraphy"
      ? `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'><rect width='22' height='22' fill='${encodeURIComponent(color)}'/><circle cx='11' cy='11' r='5.5' fill='none' stroke='%23ffffff' stroke-width='1.5'/><circle cx='11' cy='11' r='2' fill='%23ffffff'/><circle cx='2' cy='2' r='1.5' fill='%23fef3c7'/><circle cx='20' cy='2' r='1.5' fill='%23fef3c7'/><circle cx='2' cy='20' r='1.5' fill='%23fef3c7'/><circle cx='20' cy='20' r='1.5' fill='%23fef3c7'/></svg>`
      : styleType === "geometric-wave"
      ? `<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><rect width='20' height='20' fill='%23ffffff'/><path d='M0 10 L10 0 L20 10 L10 20 Z' fill='none' stroke='${encodeURIComponent(color)}' stroke-width='1.5'/><circle cx='10' cy='10' r='2.5' fill='${encodeURIComponent(color)}'/></svg>`
      : `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><rect width='24' height='24' fill='%23f8fafc'/><rect x='1' y='1' width='22' height='22' fill='none' stroke='${encodeURIComponent(color)}' stroke-width='1.5'/><path d='M12 4 C15 8 15 16 12 20 C9 16 9 8 12 4 Z' fill='${encodeURIComponent(color)}' opacity='0.85'/><path d='M4 12 C8 9 16 9 20 12 C16 15 8 15 4 12 Z' fill='${encodeURIComponent(color)}' opacity='0.45'/></svg>`;

  return (
    <div
      className="p-3.5 relative bg-white"
      style={{
        backgroundImage: `url("data:image/svg+xml,${patternSvg}")`,
        backgroundRepeat: "repeat",
        border: `2px solid ${color}`,
      }}
    >
      {styleType === "alpona-crown" && (
        <>
          <div
            className="absolute -top-0.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-b-md text-amber-300 z-20 flex items-center justify-center shadow"
            style={{ backgroundColor: color }}
          >
            <FaCrown className="w-3.5 h-3.5" />
          </div>
          <div
            className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-t-md text-white z-20 flex items-center justify-center shadow"
            style={{ backgroundColor: color }}
          >
            <FaBookOpen className="w-3.5 h-3.5" />
          </div>
        </>
      )}
      <div className="bg-white p-1 border-2" style={{ borderColor: color }}>
        <div className="border p-5 sm:p-6 relative overflow-hidden" style={{ borderColor: color }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function TitleRibbon({
  title,
  styleType,
  color,
}: {
  title: string;
  styleType: RibbonStyle;
  color: string;
}) {
  if (styleType === "double-line") {
    return (
      <div className="flex items-center justify-center gap-4 py-1">
        <div className="h-[3px] w-24 border-y border-amber-500/80" />
        <span
          className="text-lg sm:text-xl font-black font-[family-name:var(--font-li-ador-noirrit)]"
          style={{ color }}
        >
          {title}
        </span>
        <div className="h-[3px] w-24 border-y border-amber-500/80" />
      </div>
    );
  }
  if (styleType === "outlined") {
    return (
      <div className="text-center py-0.5">
        <span
          className="inline-block px-8 py-1 rounded-md border-2 text-base sm:text-lg font-black font-[family-name:var(--font-li-ador-noirrit)] bg-white"
          style={{ borderColor: color, color }}
        >
          {title}
        </span>
      </div>
    );
  }
  if (styleType === "pill") {
    return (
      <div className="text-center py-0.5">
        <span
          className="inline-block px-10 py-1.5 rounded-full text-white text-base sm:text-lg font-extrabold shadow-xs font-[family-name:var(--font-li-ador-noirrit)]"
          style={{ backgroundColor: color }}
        >
          {title}
        </span>
      </div>
    );
  }
  if (styleType === "notched") {
    return (
      <div className="text-center py-0.5">
        <span
          className="inline-block px-10 py-1.5 text-white text-base sm:text-lg font-extrabold shadow-xs font-[family-name:var(--font-li-ador-noirrit)]"
          style={{
            backgroundColor: color,
            clipPath: "polygon(6% 0%, 94% 0%, 100% 50%, 94% 100%, 6% 100%, 0% 50%)",
          }}
        >
          {title}
        </span>
      </div>
    );
  }
  // banner
  return (
    <div className="text-center py-0.5">
      <span
        className="inline-block px-9 py-1.5 rounded-t-md text-white text-base sm:text-lg font-extrabold shadow-xs font-[family-name:var(--font-li-ador-noirrit)]"
        style={{
          backgroundColor: color,
          clipPath: "polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)",
          paddingBottom: "10px",
        }}
      >
        {title}
      </span>
    </div>
  );
}

interface CertFormState {
  serialNo: string;
  day: string;
  month: string;
  year: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  className: string;
  section: string;
  roll: string;
  regNo: string;
  dob: string;
  academicYear: string;
  village: string;
  postOffice: string;
  upazila: string;
  district: string;
  eventTitle: string;
  position: string;
  examName: string;
  gpa: string;
  grade: string;
  leftSigner: string;
  rightSigner: string;
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBanglaDigits(val: string | number): string {
  return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}
function toEnglishDigits(val: string): string {
  return String(val).replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

function buildFormForStudent(baseForm: CertFormState, st: any, index?: number): CertFormState {
  const baseNum = parseInt(toEnglishDigits(baseForm.serialNo).replace(/\D/g, ""), 10);
  const serialNo =
    typeof index === "number"
      ? toBanglaDigits(
          String((Number.isFinite(baseNum) ? baseNum : 1) + index).padStart(2, "0")
        )
      : baseForm.serialNo;
  return {
    ...baseForm,
    serialNo,
    studentName: st.nameBn || st.name || baseForm.studentName,
    fatherName: st.fatherName || baseForm.fatherName,
    motherName: st.motherName || baseForm.motherName,
    className: st.classGrade ? `শ্রেণি ${st.classGrade}` : baseForm.className,
    section: st.section || "ক",
    roll: String(st.rollNumber || baseForm.roll || ""),
    regNo: st.studentId || baseForm.regNo,
    dob: st.dateOfBirth || baseForm.dob,
    academicYear: st.academicYear || baseForm.academicYear,
    village: st.address || baseForm.village,
  };
}

function CertificateSheet({
  form,
  certType,
  borderStyle,
  ribbonStyle,
  themeHex,
  showOfficeCopy,
  showGradingScale,
  showQr,
  headingFont,
  bodyFont,
  handFont,
  origin,
}: {
  form: CertFormState;
  certType: CertType;
  borderStyle: BorderStyle;
  ribbonStyle: RibbonStyle;
  themeHex: string;
  showOfficeCopy: boolean;
  showGradingScale: boolean;
  showQr: boolean;
  headingFont: string;
  bodyFont: string;
  handFont: string;
  origin: string;
}) {
  const issueDateStr = `${form.day}/${form.month}/${form.year}`;
  const verifyUrl = `${origin}/verify/certificate?serial=${encodeURIComponent(
    form.serialNo
  )}&type=${encodeURIComponent(CERT_TITLES[certType])}&name=${encodeURIComponent(
    form.studentName
  )}&cls=${encodeURIComponent(form.className)}&roll=${encodeURIComponent(
    form.roll
  )}&date=${encodeURIComponent(issueDateStr)}`;

  const handFontClass =
    "italic font-bold border-b border-dotted border-slate-500 px-2 text-slate-900 inline-block";

  return (
    <div
      className="bg-white text-slate-900 flex items-stretch overflow-x-auto mx-auto"
      style={{ maxWidth: "1060px" }}
    >
      {showOfficeCopy && (
        <div className="w-52 shrink-0 border-r-2 border-dashed border-slate-400 p-4 flex flex-col justify-between text-[11px] bg-white relative">
          <FaScissors className="absolute -right-2 top-1/2 -translate-y-1/2 text-slate-400 bg-white py-0.5 rotate-90" />
          <div className="space-y-2">
            <div className="text-center border-b pb-2">
              <div
                className="font-extrabold text-xs font-[family-name:var(--font-li-ador-noirrit)]"
                style={{ color: themeHex }}
              >
                নীলফামারী ক্যাডেট একাডেমি
              </div>
              <div className="text-[10px] font-bold text-slate-600">
                {CERT_TITLES[certType]} (অফিস কপি)
              </div>
            </div>
            <div>
              ক্রমিক নং: <strong>{form.serialNo}</strong>
            </div>
            <div>
              তারিখ: <strong>{issueDateStr}</strong>
            </div>
            <div>
              শিক্ষার্থীর নাম: <strong>{form.studentName}</strong>
            </div>
            <div>
              পিতার নাম: <strong>{form.fatherName}</strong>
            </div>
            <div>
              মাতার নাম: <strong>{form.motherName}</strong>
            </div>
            <div>
              শ্রেণি: <strong>{form.className}</strong>
            </div>
            <div>
              রোল নম্বর: <strong>{form.roll}</strong>
            </div>
            <div>
              শিক্ষাবর্ষ: <strong>{form.academicYear}</strong>
            </div>
            {certType === "testimonial" && (
              <div>
                জিপিএ: <strong>{form.gpa} ({form.grade})</strong>
              </div>
            )}
          </div>
          <div className="pt-8 text-center">
            <div className="border-t border-slate-500 pt-1 font-bold text-[10px]">
              গ্রহীতার স্বাক্ষর
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 min-w-[720px] bg-white">
        <OrnamentalFrame styleType={borderStyle} color={themeHex}>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.07] z-0">
            <img src="/logo.png" alt="" className="w-64 h-64 object-contain" />
          </div>

          <div className="relative z-10 space-y-4" style={{ fontFamily: bodyFont }}>
            {/* Top Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-300 pb-3">
              <div
                className="w-16 h-16 rounded-full border-2 p-1 bg-white flex items-center justify-center shrink-0 shadow-2xs"
                style={{ borderColor: themeHex }}
              >
                <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
              </div>

              <div className="text-center flex-1">
                <h1
                  className="text-2xl sm:text-3xl font-black leading-tight"
                  style={{ color: themeHex, fontFamily: headingFont }}
                >
                  নীলফামারী ক্যাডেট একাডেমি
                </h1>
                <p className="text-xs text-slate-700 font-semibold mt-0.5">
                  আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী সদর, নীলফামারী
                </p>
                <p className="text-[11px] text-slate-500 font-bold">স্থাপিত: ২০১৯</p>
              </div>

              {certType === "testimonial" && showGradingScale ? (
                <table className="border-collapse border border-slate-600 text-[9px] text-center shrink-0 bg-white">
                  <thead>
                    <tr className="bg-slate-100 font-bold">
                      <th className="border border-slate-600 px-1.5 py-0.5">নম্বর</th>
                      <th className="border border-slate-600 px-1.5 py-0.5">গ্রেড</th>
                      <th className="border border-slate-600 px-1.5 py-0.5">গ্রেড পয়েন্ট</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["৮০-১০০", "A+", "৫.০০"],
                      ["৭০-৭৯", "A", "৪.০০"],
                      ["৬০-৬৯", "A-", "৩.৫০"],
                      ["৫০-৫৯", "B", "৩.০০"],
                      ["৪০-৪৯", "C", "২.০০"],
                      ["৩৩-৩৯", "D", "১.০০"],
                      ["০-৩২", "F", "০.০০"],
                    ].map(([m, g, p]) => (
                      <tr key={g}>
                        <td className="border border-slate-600 px-1.5">{m}</td>
                        <td className="border border-slate-600 px-1.5 font-bold">{g}</td>
                        <td className="border border-slate-600 px-1.5">{p}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="w-16 shrink-0" />
              )}
            </div>

            {/* Serial & Date Row */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-bold">ক্রমিক নং:</span>
                <span className="border border-slate-500 rounded-md px-3.5 py-0.5 font-bold bg-white">
                  {form.serialNo}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-bold mr-1">তারিখ:</span>
                <span className="border border-slate-500 rounded px-2 py-0.5 font-bold bg-white">{form.day}</span>
                <span className="border border-slate-500 rounded px-2 py-0.5 font-bold bg-white">{form.month}</span>
                <span className="border border-slate-500 rounded px-2 py-0.5 font-bold bg-white">{form.year}</span>
              </div>
            </div>

            {/* Title Ribbon */}
            <div style={{ fontFamily: headingFont }}>
              <TitleRibbon
                title={CERT_TITLES[certType]}
                styleType={ribbonStyle}
                color={themeHex}
              />
            </div>

            {/* Body */}
            {certType === "merit" && (
              <div className="text-center space-y-2.5 py-1 leading-loose text-sm sm:text-base">
                <p className="text-slate-700">অত্যন্ত আনন্দের সঙ্গে এই সনদ প্রদান করা হচ্ছে</p>
                <div
                  className="text-2xl sm:text-3xl font-black italic"
                  style={{ color: themeHex, fontFamily: handFont }}
                >
                  {form.studentName}
                </div>
                <div className="font-bold text-slate-800">
                  {form.className}, রোল {form.roll}
                </div>
                <p className="leading-relaxed max-w-2xl mx-auto">
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> সালের{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.eventTitle}</span>-এ{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.position}</span> স্থান অর্জন করায় তাকে আন্তরিক অভিনন্দন। তার এই সাফল্যের ধারা অব্যাহত থাকুক।
                </p>
              </div>
            )}

            {certType === "participation" && (
              <div className="text-center space-y-2.5 py-1 leading-loose text-sm sm:text-base">
                <p className="text-slate-700">এই সনদ প্রদান করা হচ্ছে</p>
                <div
                  className="text-2xl sm:text-3xl font-black italic"
                  style={{ color: themeHex, fontFamily: handFont }}
                >
                  {form.studentName}
                </div>
                <div className="font-bold text-slate-800">
                  {form.className}, রোল {form.roll}
                </div>
                <p className="leading-relaxed max-w-2xl mx-auto">
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> সালের{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.eventTitle}</span>-এ সক্রিয়ভাবে অংশগ্রহণের স্বীকৃতিস্বরূপ। আমরা তার উত্তরোত্তর সাফল্য কামনা করি।
                </p>
              </div>
            )}

            {certType === "studentship" && (
              <div className="space-y-2.5 py-1 text-sm leading-[2.15]">
                <p>
                  এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.studentName}</span>, পিতা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.fatherName}</span>, মাতা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.motherName}</span>, গ্রাম:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.village}</span>, ডাকঘর:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.postOffice}</span>, উপজেলা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.upazila}</span>, জেলা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.district}</span>, এই প্রতিষ্ঠানে{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> শিক্ষাবর্ষে{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.className}</span>-তে অধ্যয়নরত। তার রোল নম্বর{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.roll}</span>, রেজিস্ট্রেশন / আইডি নম্বর{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.regNo}</span> এবং প্রতিষ্ঠানের নথি অনুযায়ী জন্ম তারিখ{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.dob}</span>।
                </p>
                <p className="font-semibold text-slate-800">আমি তার সার্বিক সাফল্য কামনা করি।</p>
              </div>
            )}

            {certType === "character" && (
              <div className="space-y-2.5 py-1 text-sm leading-[2.15]">
                <p>
                  এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.studentName}</span>, পিতা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.fatherName}</span>, মাতা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.motherName}</span>, গ্রাম:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.village}</span>, ডাকঘর:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.postOffice}</span>, উপজেলা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.upazila}</span>, জেলা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.district}</span>। সে{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> শিক্ষাবর্ষে এই প্রতিষ্ঠানের{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.className}</span>-তে অধ্যয়ন করেছে এবং তার রোল নম্বর{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.roll}</span>।
                </p>
                <p>
                  আমার জানামতে সে উত্তম চরিত্রের অধিকারী এবং প্রতিষ্ঠানের শৃঙ্খলাবিরোধী কোনো কাজে জড়িত ছিল না। আমি তার উজ্জ্বল ভবিষ্যৎ কামনা করি।
                </p>
              </div>
            )}

            {certType === "testimonial" && (
              <div className="space-y-2.5 py-1 text-sm leading-[2.15]">
                <p>
                  এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, নাম:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.studentName}</span>, পিতা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.fatherName}</span>, মাতা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.motherName}</span>, গ্রাম:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.village}</span>, ডাকঘর:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.postOffice}</span>, উপজেলা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.upazila}</span>, জেলা:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.district}</span>। তার জন্ম তারিখ:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.dob}</span>, রোল নম্বর:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.roll}</span>, রেজিস্ট্রেশন নম্বর:{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.regNo}</span>। সে এই বিদ্যালয়ে{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> শিক্ষাবর্ষে{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.className}</span> শ্রেণিতে অধ্যয়ন করেছে এবং{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.examName}</span> পরীক্ষায় জিপিএ{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.gpa}</span> ও লেটার গ্রেড{" "}
                  <span className={handFontClass} style={{ fontFamily: handFont }}>{form.grade}</span> অর্জন করেছে।
                </p>
                <p className="text-center font-bold text-slate-800">
                  আমি তার সর্বাঙ্গীণ সাফল্য কামনা করি।
                </p>
              </div>
            )}

            {/* Bottom Signatures + QR */}
            <div className="pt-6 flex items-end justify-between gap-4">
              <div className="w-40 border-t border-slate-600 pt-1 text-center text-xs font-bold">
                {form.leftSigner}
              </div>
              {showQr && <QrCodeBox value={verifyUrl} size={60} label="ভেরিফাই QR" />}
              <div className="w-44 border-t border-slate-600 pt-1 text-center text-xs font-bold">
                {form.rightSigner}
                <div className="text-[10px] font-normal text-slate-500">
                  নীলফামারী ক্যাডেট একাডেমি
                </div>
              </div>
            </div>
          </div>
        </OrnamentalFrame>
      </div>
    </div>
  );
}

export default function AdminCertificateStudio() {
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedClass, setSelectedClass] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [printMode, setPrintMode] = useState<"single" | "bulk">("single");
  const [excludedBulkIds, setExcludedBulkIds] = useState<Record<string, boolean>>({});
  const [activePresetId, setActivePresetId] = useState("nca-royal");

  const [certType, setCertType] = useState<CertType>("merit");
  const [borderStyle, setBorderStyle] = useState<BorderStyle>("alpona-crown");
  const [ribbonStyle, setRibbonStyle] = useState<RibbonStyle>("notched");
  const [themeHex, setThemeHex] = useState("#772B91");
  const [showOfficeCopy, setShowOfficeCopy] = useState(false);
  const [showGradingScale, setShowGradingScale] = useState(true);
  const [showQr, setShowQr] = useState(true);
  const [localFonts, setLocalFonts] = useState<{ id: string; label: string; family: string }[]>([]);
  const [headingFont, setHeadingFont] = useState("'ShohidTahmidTamin', 'Li Ador Noirrit', sans-serif");
  const [bodyFont, setBodyFont] = useState("'Nikosh', var(--font-hind-siliguri), sans-serif");
  const [handFont, setHandFont] = useState("'Galada', 'Li Ador Noirrit', sans-serif");

  const today = new Date();
  const [form, setForm] = useState({
    serialNo: `০${Math.floor(10 + Math.random() * 89)}`,
    day: String(today.getDate()).padStart(2, "0"),
    month: String(today.getMonth() + 1).padStart(2, "0"),
    year: String(today.getFullYear()),
    studentName: "জান্নাতুল ফেরদৌস",
    fatherName: "মোঃ তোফাজ্জল হোসেন",
    motherName: "কামরুন নাহার",
    className: "৬ষ্ঠ শ্রেণি",
    section: "ক",
    roll: "১২",
    regNo: "২৫১৪৭৫৪",
    dob: "২৪/১২/২০১৪",
    academicYear: String(today.getFullYear()),
    village: "আনন্দবাবুর পুল",
    postOffice: "নীলফামারী",
    upazila: "নীলফামারী সদর",
    district: "নীলফামারী",
    eventTitle: "বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা",
    position: "প্রথম",
    examName: "বার্ষিক",
    gpa: "৫.০০",
    grade: "A+",
    leftSigner: "শ্রেণি শিক্ষক / আহ্বায়ক",
    rightSigner: "প্রধান শিক্ষক / অধ্যক্ষ",
  });

  useEffect(() => {
    fetch("/api/school/students?status=ACTIVE")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.students)) setStudents(d.students);
      })
      .catch(() => {});

    fetch("/api/appearance")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.localFonts?.families)) {
          setLocalFonts(d.localFonts.families);
        }
      })
      .catch(() => {});
  }, []);

  const applyPreset = (preset: TemplatePreset) => {
    setActivePresetId(preset.id);
    setCertType(preset.certType);
    setBorderStyle(preset.borderStyle);
    setRibbonStyle(preset.ribbonStyle);
    setThemeHex(preset.color);
    setShowOfficeCopy(preset.officeCopy);
    setShowGradingScale(preset.gradingScale);
  };

  const availableClasses = useMemo(() => {
    const map = new Map<string, number>();
    for (const st of students) {
      const cls = String(st.classGrade || "").trim();
      if (cls) map.set(cls, (map.get(cls) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], undefined, { numeric: true })
    );
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((st) => {
      if (selectedClass !== "ALL" && String(st.classGrade || "").trim() !== selectedClass) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        st.name,
        st.nameBn,
        st.rollNumber,
        st.studentId,
        st.fatherName,
        st.classGrade,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [students, selectedClass, searchQuery]);

  const bulkTargetStudents = useMemo(
    () => filteredStudents.filter((st) => !excludedBulkIds[st.id]),
    [filteredStudents, excludedBulkIds]
  );

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    const st = students.find((s) => s.id === id);
    if (!st) return;
    setForm((prev) => buildFormForStudent(prev, st));
    toast.success(`${st.name}-এর তথ্য অটো-ফিল হয়েছে!`);
  };

  const handlePrintAction = () => {
    if (printMode === "bulk") {
      if (bulkTargetStudents.length === 0) {
        toast.error("প্রিন্ট করার জন্য অন্তত ১ জন শিক্ষার্থী সিলেক্ট করুন!");
        return;
      }
      const clsLabel = selectedClass === "ALL" ? "সকল শ্রেণি" : `শ্রেণি ${selectedClass}`;
      printPrintableArea(
        "certificateBulkPrintArea",
        `${CERT_TITLES[certType]} - ${clsLabel} (${bulkTargetStudents.length} জন)`,
        "landscape"
      );
      return;
    }
    printPrintableArea(
      "certificatePrintArea",
      `${CERT_TITLES[certType]} - ${form.studentName}`,
      "landscape"
    );
  };

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://www.ncasn.com";

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 shadow-2xs print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <div>
            <h2 className="text-lg font-black text-[#772B91] flex items-center gap-2">
              <FaCertificate /> ডাইনামিক সনদপত্র স্টুডিও (সকল রেফারেন্স টেমপ্লেট — ল্যান্ডস্কেপ A4)
            </h2>
            <p className="text-xs text-slate-500">
              শ্রেণি সিলেক্ট ও সার্চ করে ১ জন বা শ্রেণির সব শিক্ষার্থীর সনদ একসাথে ল্যান্ডস্কেপ PDF / প্রিন্ট করুন
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrintAction}
              className="px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <FaPrint />{" "}
              {printMode === "bulk"
                ? `সবাইকে প্রিন্ট / PDF (${bulkTargetStudents.length} জন)`
                : "ল্যান্ডস্কেপ প্রিন্ট / PDF (১ জন)"}
            </button>
          </div>
        </div>

        {/* Class Filter + Search + Single/Bulk Mode */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-3">
              <label className="text-xs font-bold text-slate-700 block mb-1">
                ১. শ্রেণি নির্বাচন
              </label>
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setExcludedBulkIds({});
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
              >
                <option value="ALL">সকল শ্রেণি ({students.length} জন)</option>
                {availableClasses.map(([cls, count]) => (
                  <option key={cls} value={cls}>
                    শ্রেণি {cls} ({count} জন)
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="text-xs font-bold text-slate-700 block mb-1">
                ২. শিক্ষার্থী খুঁজুন (নাম / রোল / আইডি)
              </label>
              <div className="relative">
                <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="নাম, রোল বা আইডি লিখুন..."
                  className="w-full pl-8 pr-8 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#772B91]/30"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title="সার্চ মুছুন"
                  >
                    <FaXmark className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-5">
              <label className="text-xs font-bold text-slate-700 block mb-1">
                ৩. ডাউনলোড / প্রিন্ট মোড
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPrintMode("single")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    printMode === "single"
                      ? "bg-[#772B91] text-white border-[#772B91] shadow-2xs"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  <FaUser className="w-3 h-3" /> ১ জন শিক্ষার্থী
                </button>
                <button
                  type="button"
                  onClick={() => setPrintMode("bulk")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    printMode === "bulk"
                      ? "bg-[#772B91] text-white border-[#772B91] shadow-2xs"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  <FaUsers className="w-3.5 h-3.5" /> সবাই একসাথে ({filteredStudents.length} জন)
                </button>
              </div>
            </div>
          </div>

          {printMode === "bulk" && (
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-700">
                  নির্বাচিত: <span className="text-[#772B91]">{bulkTargetStudents.length}</span> /{" "}
                  {filteredStudents.length} জন (প্রতিটি সনদ আলাদা Landscape A4 পৃষ্ঠায় প্রিন্ট হবে)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExcludedBulkIds({})}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    সবাই সিলেক্ট
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next: Record<string, boolean> = {};
                      filteredStudents.forEach((s) => {
                        next[s.id] = true;
                      });
                      setExcludedBulkIds(next);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    সব বাদ দিন
                  </button>
                </div>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="text-xs text-rose-600 font-semibold py-1">
                  এই শ্রেণি বা সার্চে কোনো শিক্ষার্থী পাওয়া যায়নি।
                </div>
              ) : (
                <div className="max-h-32 overflow-y-auto flex flex-wrap gap-1.5 pt-0.5">
                  {filteredStudents.map((st) => {
                    const checked = !excludedBulkIds[st.id];
                    return (
                      <label
                        key={st.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer select-none transition ${
                          checked
                            ? "bg-[#772B91]/10 border-[#772B91]/40 text-slate-900"
                            : "bg-white border-slate-200 text-slate-400"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setExcludedBulkIds((prev) => ({
                              ...prev,
                              [st.id]: checked,
                            }))
                          }
                          className="w-3.5 h-3.5 accent-[#772B91]"
                        />
                        <span>{st.nameBn || st.name}</span>
                        <span className="text-[10px] text-slate-500">
                          ({st.classGrade}, রোল {st.rollNumber || "-"})
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 10 One-Click Template Presets from REFARENCE FILE */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-700">
            রেডিমেড রেফারেন্স টেমপ্লেট (১ ক্লিকে ডিজাইন বেছে নিন):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {TEMPLATE_PRESETS.map((p) => {
              const active = activePresetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 ${
                    active
                      ? "border-[#772B91] bg-[#772B91]/5 ring-1 ring-[#772B91]"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full shrink-0 border border-white shadow-2xs"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="text-[11px] font-bold text-slate-800 leading-tight line-clamp-2">
                    {p.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Certificate Type + Student Auto-fill + Border + Ribbon + Color */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">সনদের ধরন</label>
            <select
              value={certType}
              onChange={(e) => setCertType(e.target.value as CertType)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="merit">১. কৃতিত্ব সনদ</option>
              <option value="participation">২. অংশগ্রহণ সনদ</option>
              <option value="studentship">৩. অধ্যয়ন সনদপত্র</option>
              <option value="character">৪. চারিত্রিক সনদপত্র</option>
              <option value="testimonial">৫. প্রত্যয়নপত্র (GPA সহ)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">শিক্ষার্থী অটো-ফিল</label>
            <select
              value={selectedStudentId}
              onChange={(e) => handleSelectStudent(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="">-- শিক্ষার্থী সিলেক্ট --</option>
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} (শ্রেণি {st.classGrade}, রোল {st.rollNumber})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">বর্ডার ডিজাইন</label>
            <select
              value={borderStyle}
              onChange={(e) => setBorderStyle(e.target.value as BorderStyle)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="alpona-crown">১. মুকুট ও আলপনা</option>
              <option value="alpona">২. আলপনা ফুল বর্ডার</option>
              <option value="calligraphy">৩. ডট ও ডায়মন্ড বর্ডার</option>
              <option value="floral">৪. লতা-পাতা ফ্লোরাল</option>
              <option value="bornomala">৫. বর্ণমালা বর্ডার (অ আ ই)</option>
              <option value="corner-floral">৬. কর্নার ফ্লোরাল ফ্রেম</option>
              <option value="geometric-wave">৭. জিওমেট্রিক চেইন</option>
              <option value="minimal-clean">৮. ক্লাসিক গোল্ডেন লাইন</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">শিরোনাম রিবন</label>
            <select
              value={ribbonStyle}
              onChange={(e) => setRibbonStyle(e.target.value as RibbonStyle)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="notched">শেভ্রন / পয়েন্টেড রিবন</option>
              <option value="banner">পঞ্চভুজ ব্যানার</option>
              <option value="pill">রাউন্ডেড পিল</option>
              <option value="outlined">আউটলাইন বক্স</option>
              <option value="double-line">ডাবল গোল্ড লাইন</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">থিম কালার</label>
            <div className="flex items-center gap-1.5 pt-1 flex-wrap">
              {COLOR_THEMES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  onClick={() => setThemeHex(c.hex)}
                  className={`w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                    themeHex === c.hex ? "border-slate-900 scale-110" : "border-white shadow"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Toggles + Font Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              হেডিং ও শিরোনাম ফন্ট
            </label>
            <select
              value={headingFont}
              onChange={(e) => setHeadingFont(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="'ShohidTahmidTamin', 'Li Ador Noirrit', sans-serif">
                ShohidTahmidTamin (রেফারেন্স ডিসপ্লে)
              </option>
              <option value="var(--font-li-ador-noirrit), var(--font-hind-siliguri), sans-serif">
                Li Ador Noirrit
              </option>
              <option value="'Nikosh', var(--font-hind-siliguri), sans-serif">
                Nikosh
              </option>
              <option value="'Galada', sans-serif">
                Galada
              </option>
              <option value="var(--font-hind-siliguri), sans-serif">
                Hind Siliguri
              </option>
              {localFonts.map((f) => (
                <option key={`h-${f.id}`} value={`'${f.family}', sans-serif`}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              বডি ও লেবেল ফন্ট (প্রিন্টেড টেক্সট)
            </label>
            <select
              value={bodyFont}
              onChange={(e) => setBodyFont(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="'Nikosh', var(--font-hind-siliguri), sans-serif">
                Nikosh (রেফারেন্স অফিশিয়াল)
              </option>
              <option value="var(--font-hind-siliguri), sans-serif">
                Hind Siliguri
              </option>
              <option value="var(--font-li-ador-noirrit), sans-serif">
                Li Ador Noirrit
              </option>
              {localFonts.map((f) => (
                <option key={`m-${f.id}`} value={`'${f.family}', sans-serif`}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              ক্যালিগ্রাফি / পূরণকৃত তথ্যের ফন্ট
            </label>
            <select
              value={handFont}
              onChange={(e) => setHandFont(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="'Galada', 'Li Ador Noirrit', sans-serif">
                Galada (রেফারেন্স হাতের লেখা)
              </option>
              <option value="var(--font-li-ador-noirrit), var(--font-hind-siliguri), sans-serif">
                Li Ador Noirrit Italic
              </option>
              <option value="'ShohidTahmidTamin', sans-serif">
                ShohidTahmidTamin
              </option>
              <option value="'Nikosh', var(--font-hind-siliguri), sans-serif">
                Nikosh
              </option>
              {localFonts.map((f) => (
                <option key={`b-${f.id}`} value={`'${f.family}', sans-serif`}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-5 text-xs font-bold text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showOfficeCopy}
              onChange={(e) => setShowOfficeCopy(e.target.checked)}
              className="w-4 h-4 accent-[#772B91]"
            />
            বাম পাশে অফিস কপি (✂) দেখান
          </label>
          {certType === "testimonial" && (
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showGradingScale}
                onChange={(e) => setShowGradingScale(e.target.checked)}
                className="w-4 h-4 accent-[#772B91]"
              />
              ডান উপরে গ্রেডিং স্কেল টেবিল দেখান
            </label>
          )}
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showQr}
              onChange={(e) => setShowQr(e.target.checked)}
              className="w-4 h-4 accent-[#772B91]"
            />
            QR কোড ভেরিফিকেশন যুক্ত করুন
          </label>
        </div>

        {/* Editable Fields */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-xs">
          <input placeholder="ক্রমিক নং" value={form.serialNo} onChange={(e) => setForm({ ...form, serialNo: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
          <input placeholder="শিক্ষার্থীর নাম" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300 col-span-2" />
          <input placeholder="শ্রেণি" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
          <input placeholder="রোল" value={form.roll} onChange={(e) => setForm({ ...form, roll: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
          <input placeholder="শিক্ষাবর্ষ" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
          {(certType === "studentship" || certType === "character" || certType === "testimonial") && (
            <>
              <input placeholder="পিতার নাম" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="মাতার নাম" value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="গ্রাম / মহল্লা" value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="ডাকঘর" value={form.postOffice} onChange={(e) => setForm({ ...form, postOffice: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="উপজেলা" value={form.upazila} onChange={(e) => setForm({ ...form, upazila: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="জেলা" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
            </>
          )}
          {(certType === "merit" || certType === "participation") && (
            <>
              <input placeholder="প্রতিযোগিতার নাম" value={form.eventTitle} onChange={(e) => setForm({ ...form, eventTitle: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300 col-span-2" />
              {certType === "merit" && (
                <input placeholder="স্থান (যেমন: প্রথম)" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              )}
            </>
          )}
          {certType === "testimonial" && (
            <>
              <input placeholder="পরীক্ষার নাম" value={form.examName} onChange={(e) => setForm({ ...form, examName: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="GPA (যেমন: ৫.০০)" value={form.gpa} onChange={(e) => setForm({ ...form, gpa: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="লেটার গ্রেড (A+)" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
            </>
          )}
        </div>
      </div>

      {/* Live Landscape A4 Certificate Preview */}
      <div
        id="certificatePrintArea"
        className="bg-white text-slate-900 flex items-stretch overflow-x-auto mx-auto"
        style={{ maxWidth: "1060px" }}
      >
        {showOfficeCopy && (
          <div className="w-52 shrink-0 border-r-2 border-dashed border-slate-400 p-4 flex flex-col justify-between text-[11px] bg-white relative">
            <FaScissors className="absolute -right-2 top-1/2 -translate-y-1/2 text-slate-400 bg-white py-0.5 rotate-90" />
            <div className="space-y-2">
              <div className="text-center border-b pb-2">
                <div className="font-extrabold text-xs font-[family-name:var(--font-li-ador-noirrit)]" style={{ color: themeHex }}>
                  নীলফামারী ক্যাডেট একাডেমি
                </div>
                <div className="text-[10px] font-bold text-slate-600">
                  {CERT_TITLES[certType]} (অফিস কপি)
                </div>
              </div>
              <div>ক্রমিক নং: <strong>{form.serialNo}</strong></div>
              <div>তারিখ: <strong>{issueDateStr}</strong></div>
              <div>শিক্ষার্থীর নাম: <strong>{form.studentName}</strong></div>
              <div>পিতার নাম: <strong>{form.fatherName}</strong></div>
              <div>মাতার নাম: <strong>{form.motherName}</strong></div>
              <div>শ্রেণি: <strong>{form.className}</strong></div>
              <div>রোল নম্বর: <strong>{form.roll}</strong></div>
              <div>শিক্ষাবর্ষ: <strong>{form.academicYear}</strong></div>
              {certType === "testimonial" && (
                <div>জিপিএ: <strong>{form.gpa} ({form.grade})</strong></div>
              )}
            </div>
            <div className="pt-8 text-center">
              <div className="border-t border-slate-500 pt-1 font-bold text-[10px]">
                গ্রহীতার স্বাক্ষর
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 min-w-[720px] bg-white">
          <OrnamentalFrame styleType={borderStyle} color={themeHex}>
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.07] z-0">
              <img src="/logo.png" alt="" className="w-64 h-64 object-contain" />
            </div>

            <div className="relative z-10 space-y-4" style={{ fontFamily: bodyFont }}>
              {/* Top Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-300 pb-3">
                <div
                  className="w-16 h-16 rounded-full border-2 p-1 bg-white flex items-center justify-center shrink-0 shadow-2xs"
                  style={{ borderColor: themeHex }}
                >
                  <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
                </div>

                <div className="text-center flex-1">
                  <h1
                    className="text-2xl sm:text-3xl font-black leading-tight"
                    style={{ color: themeHex, fontFamily: headingFont }}
                  >
                    নীলফামারী ক্যাডেট একাডেমি
                  </h1>
                  <p className="text-xs text-slate-700 font-semibold mt-0.5">
                    আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী সদর, নীলফামারী
                  </p>
                  <p className="text-[11px] text-slate-500 font-bold">স্থাপিত: ২০১৯</p>
                </div>

                {certType === "testimonial" && showGradingScale ? (
                  <table className="border-collapse border border-slate-600 text-[9px] text-center shrink-0 bg-white">
                    <thead>
                      <tr className="bg-slate-100 font-bold">
                        <th className="border border-slate-600 px-1.5 py-0.5">নম্বর</th>
                        <th className="border border-slate-600 px-1.5 py-0.5">গ্রেড</th>
                        <th className="border border-slate-600 px-1.5 py-0.5">গ্রেড পয়েন্ট</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ["৮০-১০০", "A+", "৫.০০"],
                        ["৭০-৭৯", "A", "৪.০০"],
                        ["৬০-৬৯", "A-", "৩.৫০"],
                        ["৫০-৫৯", "B", "৩.০০"],
                        ["৪০-৪৯", "C", "২.০০"],
                        ["৩৩-৩৯", "D", "১.০০"],
                        ["০-৩২", "F", "০.০০"],
                      ].map(([m, g, p]) => (
                        <tr key={g}>
                          <td className="border border-slate-600 px-1.5">{m}</td>
                          <td className="border border-slate-600 px-1.5 font-bold">{g}</td>
                          <td className="border border-slate-600 px-1.5">{p}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="w-16 shrink-0" />
                )}
              </div>

              {/* Serial & Date Row */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold">ক্রমিক নং:</span>
                  <span className="border border-slate-500 rounded-md px-3.5 py-0.5 font-bold bg-white">
                    {form.serialNo}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-bold mr-1">তারিখ:</span>
                  <span className="border border-slate-500 rounded px-2 py-0.5 font-bold bg-white">{form.day}</span>
                  <span className="border border-slate-500 rounded px-2 py-0.5 font-bold bg-white">{form.month}</span>
                  <span className="border border-slate-500 rounded px-2 py-0.5 font-bold bg-white">{form.year}</span>
                </div>
              </div>

              {/* Title Ribbon */}
              <div style={{ fontFamily: headingFont }}>
                <TitleRibbon
                  title={CERT_TITLES[certType]}
                  styleType={ribbonStyle}
                  color={themeHex}
                />
              </div>

              {/* Body */}
              {certType === "merit" && (
                <div className="text-center space-y-2.5 py-1 leading-loose text-sm sm:text-base">
                  <p className="text-slate-700">অত্যন্ত আনন্দের সঙ্গে এই সনদ প্রদান করা হচ্ছে</p>
                  <div
                    className="text-2xl sm:text-3xl font-black italic"
                    style={{ color: themeHex, fontFamily: handFont }}
                  >
                    {form.studentName}
                  </div>
                  <div className="font-bold text-slate-800">
                    {form.className}, রোল {form.roll}
                  </div>
                  <p className="leading-relaxed max-w-2xl mx-auto">
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> সালের{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.eventTitle}</span>-এ{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.position}</span> স্থান অর্জন করায় তাকে আন্তরিক অভিনন্দন। তার এই সাফল্যের ধারা অব্যাহত থাকুক।
                  </p>
                </div>
              )}

              {certType === "participation" && (
                <div className="text-center space-y-2.5 py-1 leading-loose text-sm sm:text-base">
                  <p className="text-slate-700">এই সনদ প্রদান করা হচ্ছে</p>
                  <div
                    className="text-2xl sm:text-3xl font-black italic"
                    style={{ color: themeHex, fontFamily: handFont }}
                  >
                    {form.studentName}
                  </div>
                  <div className="font-bold text-slate-800">
                    {form.className}, রোল {form.roll}
                  </div>
                  <p className="leading-relaxed max-w-2xl mx-auto">
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> সালের{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.eventTitle}</span>-এ সক্রিয়ভাবে অংশগ্রহণের স্বীকৃতিস্বরূপ। আমরা তার উত্তরোত্তর সাফল্য কামনা করি।
                  </p>
                </div>
              )}

              {certType === "studentship" && (
                <div className="space-y-2.5 py-1 text-sm leading-[2.15]">
                  <p>
                    এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.studentName}</span>, পিতা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.fatherName}</span>, মাতা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.motherName}</span>, গ্রাম:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.village}</span>, ডাকঘর:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.postOffice}</span>, উপজেলা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.upazila}</span>, জেলা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.district}</span>, এই প্রতিষ্ঠানে{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> শিক্ষাবর্ষে{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.className}</span>-তে অধ্যয়নরত। তার রোল নম্বর{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.roll}</span>, রেজিস্ট্রেশন / আইডি নম্বর{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.regNo}</span> এবং প্রতিষ্ঠানের নথি অনুযায়ী জন্ম তারিখ{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.dob}</span>।
                  </p>
                  <p className="font-semibold text-slate-800">আমি তার সার্বিক সাফল্য কামনা করি।</p>
                </div>
              )}

              {certType === "character" && (
                <div className="space-y-2.5 py-1 text-sm leading-[2.15]">
                  <p>
                    এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.studentName}</span>, পিতা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.fatherName}</span>, মাতা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.motherName}</span>, গ্রাম:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.village}</span>, ডাকঘর:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.postOffice}</span>, উপজেলা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.upazila}</span>, জেলা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.district}</span>। সে{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> শিক্ষাবর্ষে এই প্রতিষ্ঠানের{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.className}</span>-তে অধ্যয়ন করেছে এবং তার রোল নম্বর{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.roll}</span>।
                  </p>
                  <p>
                    আমার জানামতে সে উত্তম চরিত্রের অধিকারী এবং প্রতিষ্ঠানের শৃঙ্খলাবিরোধী কোনো কাজে জড়িত ছিল না। আমি তার উজ্জ্বল ভবিষ্যৎ কামনা করি।
                  </p>
                </div>
              )}

              {certType === "testimonial" && (
                <div className="space-y-2.5 py-1 text-sm leading-[2.15]">
                  <p>
                    এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, নাম:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.studentName}</span>, পিতা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.fatherName}</span>, মাতা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.motherName}</span>, গ্রাম:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.village}</span>, ডাকঘর:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.postOffice}</span>, উপজেলা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.upazila}</span>, জেলা:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.district}</span>। তার জন্ম তারিখ:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.dob}</span>, রোল নম্বর:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.roll}</span>, রেজিস্ট্রেশন নম্বর:{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.regNo}</span>। সে এই বিদ্যালয়ে{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.academicYear}</span> শিক্ষাবর্ষে{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.className}</span> শ্রেণিতে অধ্যয়ন করেছে এবং{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.examName}</span> পরীক্ষায় জিপিএ{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.gpa}</span> ও লেটার গ্রেড{" "}
                    <span className={handFontClass} style={{ fontFamily: handFont }}>{form.grade}</span> অর্জন করেছে।
                  </p>
                  <p className="text-center font-bold text-slate-800">
                    আমি তার সর্বাঙ্গীণ সাফল্য কামনা করি।
                  </p>
                </div>
              )}

              {/* Bottom Signatures + QR */}
              <div className="pt-6 flex items-end justify-between gap-4">
                <div className="w-40 border-t border-slate-600 pt-1 text-center text-xs font-bold">
                  {form.leftSigner}
                </div>
                {showQr && <QrCodeBox value={verifyUrl} size={60} label="ভেরিফাই QR" />}
                <div className="w-44 border-t border-slate-600 pt-1 text-center text-xs font-bold">
                  {form.rightSigner}
                  <div className="text-[10px] font-normal text-slate-500">
                    নীলফামারী ক্যাডেট একাডেমি
                  </div>
                </div>
              </div>
            </div>
          </OrnamentalFrame>
        </div>
      </div>
    </div>
  );
}
