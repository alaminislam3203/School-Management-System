"use client";

import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import BarcodeBox from "@/components/common/BarcodeBox";
import QrCodeBox from "@/components/common/QrCodeBox";
import SearchableSelect from "@/components/common/SearchableSelect";
import { printPrintableArea } from "@/lib/printHelper";
import {
  FaPrint,
  FaMagnifyingGlass,
  FaXmark,
  FaUsers,
  FaUser,
  FaSliders,
  FaBarcode,
  FaFloppyDisk,
  FaRotateLeft,
  FaFileSignature,
  FaCheck,
  FaCrown,
  FaBookOpen,
} from "react-icons/fa6";

export type DocKind = "TC" | "TESTIMONIAL";
export type TcBorderStyle =
  | "diamond-frame"
  | "gold-double"
  | "corner-ornament"
  | "royal-alpona"
  | "crown-crest"
  | "minimal-pillar"
  | "bornomala-frame"
  | "floral-scroll";
type CodeMode = "both" | "barcode" | "qr" | "none";

interface TcTemplatePreset {
  id: string;
  name: string;
  borderStyle: TcBorderStyle;
  primaryColor: string;
  goldColor: string;
}

const TC_TEMPLATE_PRESETS: TcTemplatePreset[] = [
  { id: "p-diamond", name: "১. ডায়মন্ড ক্লাসিক (রেফারেন্স)", borderStyle: "diamond-frame", primaryColor: "#1B2A4A", goldColor: "#B8860B" },
  { id: "p-purple", name: "২. রয়্যাল পার্পল গোল্ড", borderStyle: "gold-double", primaryColor: "#772B91", goldColor: "#C59B27" },
  { id: "p-corner", name: "৩. সবুজ কর্নার অর্নামেন্ট", borderStyle: "corner-ornament", primaryColor: "#14532D", goldColor: "#B8860B" },
  { id: "p-alpona", name: "৪. মেরুন আলপনা হেরিটেজ", borderStyle: "royal-alpona", primaryColor: "#7F1D1D", goldColor: "#B8860B" },
  { id: "p-crown", name: "৫. অক্সফোর্ড ক্রাউন ফ্রেম", borderStyle: "crown-crest", primaryColor: "#1E3A8A", goldColor: "#D4A017" },
  { id: "p-pillar", name: "৬. আধুনিক মিনিমাল পিলার", borderStyle: "minimal-pillar", primaryColor: "#0F172A", goldColor: "#B8860B" },
  { id: "p-bornomala", name: "৭. বর্ণমালা ঐতিহ্য (অ আ ই)", borderStyle: "bornomala-frame", primaryColor: "#14532D", goldColor: "#B8860B" },
  { id: "p-floral", name: "৮. টিল ফ্লোরাল ক্লাসিক", borderStyle: "floral-scroll", primaryColor: "#0F5E59", goldColor: "#C59B27" },
];

const COLOR_SWATCHES = [
  { id: "navy", label: "অক্সফোর্ড নেভি", primary: "#1B2A4A", gold: "#B8860B" },
  { id: "purple", label: "অ্যাকাডেমি পার্পল", primary: "#772B91", gold: "#C59B27" },
  { id: "green", label: "গাঢ় সবুজ", primary: "#14532D", gold: "#B8860B" },
  { id: "maroon", label: "মেরুন লাল", primary: "#7F1D1D", gold: "#B8860B" },
  { id: "slate", label: "চারকোল ব্ল্যাক", primary: "#0F172A", gold: "#B8860B" },
];

export interface TcStudioSettings {
  docKind: DocKind;
  borderStyle: TcBorderStyle;
  primaryColor: string;
  goldColor: string;
  schoolNameBn: string;
  addressBn: string;
  eiin: string;
  phone: string;
  headingFont: string;
  bodyFont: string;
  codeMode: CodeMode;
  showWatermark: boolean;
  showSeal: boolean;
  showDuesNote: boolean;
  showFooterNote: boolean;
  preparerLabel: string;
  principalLabel: string;
}

export const DEFAULT_TC_SETTINGS: TcStudioSettings = {
  docKind: "TC",
  borderStyle: "diamond-frame",
  primaryColor: "#1B2A4A",
  goldColor: "#B8860B",
  schoolNameBn: "নীলফামারী ক্যাডেট একাডেমি",
  addressBn: "আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী সদর",
  eiin: "134567",
  phone: "01723464173",
  headingFont: "'ShohidTahmidTamin', 'Li Ador Noirrit', sans-serif",
  bodyFont: "'Nikosh', var(--font-hind-siliguri), sans-serif",
  codeMode: "both",
  showWatermark: true,
  showSeal: true,
  showDuesNote: true,
  showFooterNote: true,
  preparerLabel: "প্রস্তুতকারী",
  principalLabel: "প্রতিষ্ঠান প্রধান",
};

const STORAGE_KEY = "nca_tc_testimonial_studio_v1";

export function loadSavedTcSettings(): TcStudioSettings {
  if (typeof window === "undefined") return DEFAULT_TC_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_TC_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_TC_SETTINGS;
}

export interface DocFormData {
  memoNo: string;
  issueDate: string;
  studentDbId: string;
  studentId: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  admissionDate: string;
  leavingDate: string;
  lastClass: string;
  rollAndYear: string;
  address: string;
  leavingReason: string;
  character: string;
  gpaOrMerit: string;
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBn(val: string | number): string {
  return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

function classLabelBn(grade: number | string): string {
  const g = Number(grade);
  if (g === -2) return "প্লে";
  if (g === -1) return "নার্সারি";
  if (g === 0) return "কেজি";
  const map: Record<number, string> = {
    1: "১ম শ্রেণি",
    2: "২য় শ্রেণি",
    3: "৩য় শ্রেণি",
    4: "৪র্থ শ্রেণি",
    5: "৫ম শ্রেণি",
    6: "৬ষ্ঠ শ্রেণি",
    7: "৭ম শ্রেণি",
    8: "৮ম শ্রেণি",
    9: "৯ম শ্রেণি",
    10: "১০ম শ্রেণি",
  };
  return map[g] || `শ্রেণি ${grade}`;
}

export function buildDocForStudent(base: DocFormData, st: any, idx?: number, kind: DocKind = "TC"): DocFormData {
  const prefix = kind === "TC" ? "TC" : "TST";
  const yr = String(new Date().getFullYear());
  const seq = typeof idx === "number" ? String(idx + 1).padStart(4, "0") : "0001";
  return {
    ...base,
    memoNo: `${prefix}-${yr}-${seq}`,
    studentDbId: st.id || "",
    studentId: st.studentId || base.studentId,
    studentName: st.nameBn || st.name || base.studentName,
    fatherName: st.fatherName || base.fatherName,
    motherName: st.motherName || base.motherName,
    dob: st.dateOfBirth || base.dob,
    lastClass: `${classLabelBn(st.classGrade)}, শাখা ${st.section || "ক"}`,
    rollAndYear: `${toBn(st.rollNumber || "1")} · ${toBn(st.academicYear || yr)}`,
    address: st.address || base.address,
  };
}

function TcFrame({
  styleType,
  primaryColor,
  goldColor,
  children,
}: {
  styleType: TcBorderStyle;
  primaryColor: string;
  goldColor: string;
  children: React.ReactNode;
}) {
  if (styleType === "gold-double") {
    return (
      <div className="bg-white p-3 border-[3px]" style={{ borderColor: primaryColor }}>
        <div className="border-2 p-6 sm:p-8 relative overflow-hidden" style={{ borderColor: goldColor }}>
          {children}
        </div>
      </div>
    );
  }

  if (styleType === "corner-ornament") {
    return (
      <div className="bg-white p-2.5 border-2 relative" style={{ borderColor: primaryColor }}>
        <div className="border p-6 sm:p-8 relative overflow-hidden" style={{ borderColor: goldColor }}>
          {[
            "top-0 left-0",
            "top-0 right-0 rotate-90",
            "bottom-0 right-0 rotate-180",
            "bottom-0 left-0 -rotate-90",
          ].map((pos, i) => (
            <svg key={i} viewBox="0 0 60 60" className={`w-12 h-12 absolute pointer-events-none ${pos}`}>
              <path d="M2 2 H42 C24 8 8 24 2 42 Z" fill={primaryColor} />
              <path d="M6 6 C18 10 24 16 30 30 C16 24 10 18 6 6 Z" fill={goldColor} opacity="0.75" />
            </svg>
          ))}
          {children}
        </div>
      </div>
    );
  }

  if (styleType === "royal-alpona") {
    const patternSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'><rect width='22' height='22' fill='${encodeURIComponent(primaryColor)}'/><circle cx='11' cy='11' r='6' fill='none' stroke='%23ffffff' stroke-width='1.1'/><circle cx='11' cy='11' r='2' fill='${encodeURIComponent(goldColor)}'/></svg>`;
    return (
      <div
        className="p-3 bg-white"
        style={{
          backgroundImage: `url("data:image/svg+xml,${patternSvg}")`,
          backgroundRepeat: "repeat",
          border: `2px solid ${primaryColor}`,
        }}
      >
        <div className="bg-white p-1 border-2" style={{ borderColor: goldColor }}>
          <div className="border p-6 sm:p-8 relative overflow-hidden" style={{ borderColor: primaryColor }}>
            {children}
          </div>
        </div>
      </div>
    );
  }

  if (styleType === "crown-crest") {
    return (
      <div className="bg-white p-3 border-[3px] relative" style={{ borderColor: primaryColor }}>
        <div
          className="absolute -top-0.5 left-1/2 -translate-x-1/2 px-4 py-0.5 rounded-b-lg text-amber-300 z-20 shadow"
          style={{ backgroundColor: primaryColor }}
        >
          <FaCrown className="w-3.5 h-3.5" />
        </div>
        <div
          className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 px-4 py-0.5 rounded-t-lg text-white z-20 shadow"
          style={{ backgroundColor: primaryColor }}
        >
          <FaBookOpen className="w-3.5 h-3.5" />
        </div>
        <div className="border-2 p-6 sm:p-8 relative overflow-hidden" style={{ borderColor: goldColor }}>
          {children}
        </div>
      </div>
    );
  }

  if (styleType === "minimal-pillar") {
    return (
      <div className="bg-white border border-slate-200 flex relative overflow-hidden">
        <div className="w-3 shrink-0" style={{ backgroundColor: primaryColor }} />
        <div className="w-1 shrink-0" style={{ backgroundColor: goldColor }} />
        <div className="flex-1 p-6 sm:p-8 relative">{children}</div>
        <div className="w-1 shrink-0" style={{ backgroundColor: goldColor }} />
        <div className="w-3 shrink-0" style={{ backgroundColor: primaryColor }} />
      </div>
    );
  }

  if (styleType === "bornomala-frame") {
    const chars = ["অ","আ","ই","ঈ","উ","ঊ","এ","ঐ","ও","ঔ","ক","খ","গ","ঘ","চ","ছ","জ","ঝ","ট","ঠ","ত","থ","দ","ধ","ন","প","ফ","ব","ভ","ম"];
    return (
      <div className="bg-white p-1 border-2" style={{ borderColor: primaryColor }}>
        <div className="grid grid-flow-col auto-cols-fr" style={{ backgroundColor: primaryColor }}>
          {chars.map((c, i) => (
            <div key={i} className="text-[8px] font-black text-white text-center py-0.5 border-r border-white/20 last:border-r-0">
              {c}
            </div>
          ))}
        </div>
        <div className="p-1.5">
          <div className="border p-6 sm:p-8 relative overflow-hidden" style={{ borderColor: goldColor }}>
            {children}
          </div>
        </div>
        <div className="grid grid-flow-col auto-cols-fr" style={{ backgroundColor: primaryColor }}>
          {[...chars].reverse().map((c, i) => (
            <div key={i} className="text-[8px] font-black text-white text-center py-0.5 border-r border-white/20 last:border-r-0">
              {c}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (styleType === "floral-scroll") {
    const floralSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><rect width='24' height='24' fill='%23ffffff'/><rect x='1' y='1' width='22' height='22' fill='none' stroke='${encodeURIComponent(primaryColor)}' stroke-width='1.2'/><path d='M12 4 C15 8 15 16 12 20 C9 16 9 8 12 4 Z' fill='${encodeURIComponent(primaryColor)}' opacity='0.8'/><path d='M4 12 C8 9 16 9 20 12 C16 15 8 15 4 12 Z' fill='${encodeURIComponent(goldColor)}' opacity='0.65'/></svg>`;
    return (
      <div
        className="p-3 bg-white"
        style={{
          backgroundImage: `url("data:image/svg+xml,${floralSvg}")`,
          backgroundRepeat: "repeat",
          border: `2px solid ${primaryColor}`,
        }}
      >
        <div className="bg-white p-1 border-2" style={{ borderColor: goldColor }}>
          <div className="border p-6 sm:p-8 relative overflow-hidden" style={{ borderColor: primaryColor }}>
            {children}
          </div>
        </div>
      </div>
    );
  }

  // Default: diamond-frame (exact match to reference screenshot!)
  return (
    <div className="bg-white p-3.5 relative border border-slate-200">
      <div className="relative p-1.5 border-[2px]" style={{ borderColor: primaryColor }}>
        <div className="border-[1.5px] p-6 sm:p-8 relative overflow-hidden" style={{ borderColor: goldColor }}>
          {/* 4 Corner Diamond Plaques */}
          {[
            "-top-[14px] -left-[14px]",
            "-top-[14px] -right-[14px]",
            "-bottom-[14px] -right-[14px]",
            "-bottom-[14px] -left-[14px]",
          ].map((pos, idx) => (
            <div
              key={idx}
              className={`w-8 h-8 bg-white border-[2px] flex items-center justify-center absolute z-20 ${pos}`}
              style={{ borderColor: primaryColor }}
            >
              <svg viewBox="0 0 28 28" className="w-6 h-6">
                <polygon points="14,2 26,14 14,26 2,14" fill="none" stroke={goldColor} strokeWidth="1.6" />
                <circle cx="14" cy="14" r="3" fill={primaryColor} />
              </svg>
            </div>
          ))}
          {children}
        </div>
      </div>
    </div>
  );
}

export function TcTestimonialSheet({
  form,
  s,
  origin,
}: {
  form: DocFormData;
  s: TcStudioSettings;
  origin: string;
}) {
  const isTc = s.docKind === "TC";
  const titleBn = isTc ? "ছাড়পত্র" : "প্রশংসাপত্র";
  const titleEn = isTc ? "T R A N S F E R   C E R T I F I C A T E" : "T E S T I M O N I A L";

  const verifyUrl = `${origin}/verify/certificate?serial=${encodeURIComponent(
    form.memoNo
  )}&type=${encodeURIComponent(titleBn)}&name=${encodeURIComponent(
    form.studentName
  )}&cls=${encodeURIComponent(form.lastClass)}&roll=${encodeURIComponent(
    form.rollAndYear
  )}&date=${encodeURIComponent(form.issueDate)}&sid=${encodeURIComponent(form.studentId)}`;

  const detailRows = isTc
    ? [
        { l1: "শিক্ষার্থীর আইডি", v1: form.studentId, l2: "জন্ম তারিখ", v2: form.dob },
        { l1: "ভর্তির তারিখ", v1: form.admissionDate, l2: "ছাড়ার তারিখ", v2: form.leavingDate },
        { l1: "শেষ যে শ্রেণিতে পড়েছে", v1: form.lastClass, l2: "রোল ও শিক্ষাবর্ষ", v2: form.rollAndYear },
        { l1: "ঠিকানা", v1: form.address, full: true },
        { l1: "ছাড়ার কারণ", v1: form.leavingReason, full: true },
        { l1: "স্বভাব-চরিত্র", v1: form.character, full: true },
      ]
    : [
        { l1: "শিক্ষার্থীর আইডি", v1: form.studentId, l2: "জন্ম তারিখ", v2: form.dob },
        { l1: "অধ্যয়নরত / উত্তীর্ণ শ্রেণি", v1: form.lastClass, l2: "রোল ও শিক্ষাবর্ষ", v2: form.rollAndYear },
        { l1: "ফলাফল / কৃতিত্ব", v1: form.gpaOrMerit, l2: "ভর্তির তারিখ", v2: form.admissionDate },
        { l1: "ঠিকানা", v1: form.address, full: true },
        { l1: "স্বভাব-চরিত্র", v1: form.character, full: true },
      ];

  return (
    <div className="bg-white text-slate-900 mx-auto" style={{ maxWidth: "780px" }}>
      <TcFrame styleType={s.borderStyle} primaryColor={s.primaryColor} goldColor={s.goldColor}>
        {/* Guilloche Rosette Watermark */}
        {s.showWatermark && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.07] z-0">
            <svg viewBox="0 0 240 240" className="w-[360px] h-[360px]">
              <circle cx="120" cy="120" r="108" fill="none" stroke={s.goldColor} strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="120" cy="120" r="92" fill="none" stroke={s.primaryColor} strokeWidth="1" />
              <circle cx="120" cy="120" r="76" fill="none" stroke={s.goldColor} strokeWidth="1" strokeDasharray="4 2" />
              {Array.from({ length: 24 }).map((_, i) => (
                <ellipse
                  key={i}
                  cx="120"
                  cy="120"
                  rx="95"
                  ry="32"
                  fill="none"
                  stroke={s.goldColor}
                  strokeWidth="0.6"
                  transform={`rotate(${i * 7.5} 120 120)`}
                />
              ))}
            </svg>
          </div>
        )}

        <div className="relative z-10 space-y-5" style={{ fontFamily: s.bodyFont }}>
          {/* Top Header */}
          <div className="flex items-center justify-center gap-4">
            <div
              className="w-16 h-16 rounded-full border-2 p-1 bg-white flex items-center justify-center shrink-0 shadow-2xs"
              style={{ borderColor: s.primaryColor }}
            >
              <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div className="text-center">
              <h1
                className="text-2xl sm:text-3xl font-black leading-tight"
                style={{ color: s.primaryColor, fontFamily: s.headingFont }}
              >
                {s.schoolNameBn}
              </h1>
              <p className="text-xs text-slate-600 font-semibold mt-0.5">{s.addressBn}</p>
              <p className="text-[11px] text-slate-500 font-semibold">
                EIIN: {s.eiin} · ফোন: {s.phone}
              </p>
            </div>
          </div>

          {/* Divider with Diamond */}
          <div className="flex items-center gap-2">
            <div className="h-[1.5px] flex-1" style={{ backgroundColor: s.goldColor }} />
            <div className="w-2.5 h-2.5 rotate-45" style={{ backgroundColor: s.primaryColor }} />
            <div className="h-[1.5px] flex-1" style={{ backgroundColor: s.goldColor }} />
          </div>

          {/* Memo No & Date */}
          <div className="flex items-center justify-between text-xs text-slate-700 font-semibold">
            <div>
              স্মারক নং: <span className="font-mono font-bold text-slate-900">{form.memoNo}</span>
            </div>
            <div>
              তারিখ: <span className="font-bold text-slate-900">{form.issueDate}</span>
            </div>
          </div>

          {/* Title Block */}
          <div className="flex flex-col items-center py-2">
            <div className="w-56 h-[1.5px] mb-2" style={{ backgroundColor: s.goldColor }} />
            <div className="flex items-center gap-4">
              <span className="w-2 h-2 rotate-45 inline-block" style={{ backgroundColor: s.goldColor }} />
              <h2
                className="text-2xl sm:text-[26px] font-black tracking-wide"
                style={{ color: s.primaryColor, fontFamily: s.headingFont }}
              >
                {titleBn}
              </h2>
              <span className="w-2 h-2 rotate-45 inline-block" style={{ backgroundColor: s.goldColor }} />
            </div>
            <div className="w-56 h-[1.5px] mt-2" style={{ backgroundColor: s.goldColor }} />
            <div
              className="text-[9.5px] font-bold tracking-[0.28em] mt-1.5"
              style={{ color: s.goldColor }}
            >
              {titleEn}
            </div>
          </div>

          {/* Intro Line */}
          <p className="text-[13.5px] leading-[2] text-slate-800">
            এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,{" "}
            <strong className="border-b border-dotted border-slate-500 px-1 text-slate-950">
              {form.studentName}
            </strong>
            , পিতা:{" "}
            <strong className="border-b border-dotted border-slate-500 px-1 text-slate-950">
              {form.fatherName}
            </strong>
            , মাতা:{" "}
            <strong className="border-b border-dotted border-slate-500 px-1 text-slate-950">
              {form.motherName}
            </strong>
            , {isTc ? "এই প্রতিষ্ঠানের একজন শিক্ষার্থী ছিল। তার বিবরণ নিচে দেওয়া হলো।" : "এই প্রতিষ্ঠানের একজন নিয়মিত শিক্ষার্থী। তার বিবরণ ও মূল্যায়ন নিচে দেওয়া হলো।"}
          </p>

          {/* 2-Column Dotted Detail Table */}
          <div className="border-t border-slate-200 pt-1 text-[12.5px]">
            {detailRows.map((row, i) =>
              row.full ? (
                <div
                  key={i}
                  className="grid grid-cols-[150px_1fr] gap-3 py-2 border-b border-dotted border-slate-300"
                >
                  <span className="text-slate-500 font-semibold">{row.l1}</span>
                  <span className="font-bold text-slate-900">{row.v1}</span>
                </div>
              ) : (
                <div
                  key={i}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2 border-b border-dotted border-slate-300"
                >
                  <div className="grid grid-cols-[145px_1fr] gap-2">
                    <span className="text-slate-500 font-semibold">{row.l1}</span>
                    <span className="font-bold text-slate-900">{row.v1}</span>
                  </div>
                  <div className="grid grid-cols-[115px_1fr] gap-2">
                    <span className="text-slate-500 font-semibold">{row.l2}</span>
                    <span className="font-bold text-slate-900">{row.v2}</span>
                  </div>
                </div>
              )
            )}
          </div>

          {/* Closing Declaration */}
          <div className="text-[13px] leading-[1.9] text-slate-800 space-y-1.5 pt-1">
            {isTc ? (
              <>
                {s.showDuesNote && (
                  <p>
                    প্রতিষ্ঠানের কাছে তার কোনো পাওনা নেই। অন্য প্রতিষ্ঠানে ভর্তি হতে তার কোনো বাধা নেই।
                  </p>
                )}
                <p>আমি তার ভবিষ্যৎ জীবনের সাফল্য কামনা করি।</p>
              </>
            ) : (
              <>
                <p>
                  তার স্বভাব-চরিত্র অত্যন্ত উত্তম এবং সে প্রতিষ্ঠানের সকল নিয়ম-শৃঙ্খলা মেনে চলেছে।
                </p>
                <p>আমি তার উজ্জ্বল ভবিষ্যৎ ও সর্বাঙ্গীণ সাফল্য কামনা করি।</p>
              </>
            )}
          </div>

          {/* Signatures + Seal + Barcode & QR */}
          <div className="pt-8 space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div className="w-40 text-center">
                <div className="border-t border-slate-700 pt-1 text-xs font-bold text-slate-800">
                  {s.preparerLabel}
                </div>
              </div>

              {s.showSeal && (
                <div className="w-16 h-16 rounded-full border border-dashed border-slate-400 flex items-center justify-center text-[11px] font-bold text-slate-400 shrink-0">
                  সিল
                </div>
              )}

              <div className="w-44 text-center">
                <div className="border-t border-slate-700 pt-1 text-xs font-bold text-slate-800">
                  {s.principalLabel}
                </div>
                <div className="text-[10px] text-slate-500">{s.schoolNameBn}</div>
              </div>
            </div>

            {s.codeMode !== "none" && (
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                {(s.codeMode === "barcode" || s.codeMode === "both") ? (
                  <div className="w-44">
                    <BarcodeBox value={form.memoNo} height={28} />
                  </div>
                ) : (
                  <div />
                )}

                {s.showFooterNote && (
                  <div className="text-[10px] text-slate-400 text-center flex-1">
                    সনদ নং {form.memoNo} — প্রতিষ্ঠানের সনদ রেজিস্টারে লেখা আছে।
                  </div>
                )}

                {(s.codeMode === "qr" || s.codeMode === "both") ? (
                  <QrCodeBox value={verifyUrl} size={52} label="যাচাই QR" />
                ) : (
                  <div />
                )}
              </div>
            )}

            {s.codeMode === "none" && s.showFooterNote && (
              <div className="text-[10px] text-slate-400 text-center pt-2">
                সনদ নং {form.memoNo} — প্রতিষ্ঠানের সনদ রেজিস্টারে লেখা আছে।
              </div>
            )}
          </div>
        </div>
      </TcFrame>
    </div>
  );
}

export default function AdminTcTestimonialStudio() {
  const [settings, setSettings] = useState<TcStudioSettings>(DEFAULT_TC_SETTINGS);
  const [students, setStudents] = useState<any[]>([]);
  const [localFonts, setLocalFonts] = useState<{ id: string; label: string; family: string }[]>([]);
  const [selectedClass, setSelectedClass] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [printMode, setPrintMode] = useState<"single" | "bulk">("single");
  const [excludedBulkIds, setExcludedBulkIds] = useState<Record<string, boolean>>({});
  const [issuingDb, setIssuingDb] = useState(false);

  const [form, setForm] = useState<DocFormData>({
    memoNo: `TC-${new Date().getFullYear()}-0001`,
    issueDate: "২৬ ডিসেম্বর ২০২৬",
    studentDbId: "",
    studentId: "NCA-C6-01",
    studentName: "জান্নাতুল ফেরদৌস",
    fatherName: "মোঃ তোফাজ্জল হোসেন",
    motherName: "কামরুন নাহার",
    dob: "১৫/০৬/২০১৩",
    admissionDate: "০৯ জানুয়ারি ২০২৫",
    leavingDate: "২৬ ডিসেম্বর ২০২৬",
    lastClass: "৬ষ্ঠ শ্রেণি, শাখা ক",
    rollAndYear: "১ · ২০২৬",
    address: "আনন্দবাবুর পুল, নীলফামারী সদর",
    leavingReason: "অভিভাবকের বদলি",
    character: "ভালো",
    gpaOrMerit: "GPA 5.00 (A+)",
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setSettings((prev) => ({ ...prev, ...JSON.parse(saved) }));
    } catch {}

    fetch("/api/school/students?status=ACTIVE")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.students) && d.students.length > 0) {
          setStudents(d.students);
          setSelectedStudentId(d.students[0].id);
          setForm((prev) => buildDocForStudent(prev, d.students[0], 0, settings.docKind));
        }
      })
      .catch(() => {});

    fetch("/api/appearance")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.localFonts?.families)) setLocalFonts(d.localFonts.families);
      })
      .catch(() => {});
  }, []);

  const availableClasses = useMemo(() => {
    const map = new Map<string, number>();
    for (const st of students) {
      const cls = String(st.classGrade ?? "").trim();
      if (cls) map.set(cls, (map.get(cls) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], undefined, { numeric: true })
    );
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((st) => {
      if (selectedClass !== "ALL" && String(st.classGrade ?? "").trim() !== selectedClass) {
        return false;
      }
      if (!q) return true;
      return `${st.name} ${st.nameBn || ""} ${st.studentId} ${st.rollNumber}`
        .toLowerCase()
        .includes(q);
    });
  }, [students, selectedClass, searchQuery]);

  const bulkTargets = useMemo(
    () => filteredStudents.filter((st) => !excludedBulkIds[st.id]),
    [filteredStudents, excludedBulkIds]
  );

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    const st = students.find((s) => s.id === id);
    if (st) {
      setForm((prev) => buildDocForStudent(prev, st, undefined, settings.docKind));
    }
  };

  const handleDocKindSwitch = (kind: DocKind) => {
    setSettings((prev) => ({ ...prev, docKind: kind }));
    const prefix = kind === "TC" ? "TC" : "TST";
    setForm((prev) => ({
      ...prev,
      memoNo: prev.memoNo.replace(/^(TC|TST)/, prefix),
    }));
  };

  const handleSaveSettings = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      toast.success("TC ও প্রশংসাপত্রের ডিজাইন সেটিংস সংরক্ষণ করা হয়েছে!");
    } catch {
      toast.error("সেটিংস সেভ করা যায়নি");
    }
  };

  const handleIssueToDb = async () => {
    if (!form.studentDbId) {
      toast.error("ডাটাবেজে সেভ করতে তালিকা থেকে একজন শিক্ষার্থী সিলেক্ট করুন");
      return;
    }
    setIssuingDb(true);
    try {
      const res = await fetch("/api/school/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: form.studentDbId,
          type: settings.docKind,
          leavingReason: form.leavingReason,
          characterNote: form.character,
          markTcIssued: false,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.certificate) {
        setForm((prev) => ({ ...prev, memoNo: data.certificate.certificateNo }));
        toast.success(`রেজিস্টারে সংরক্ষিত হয়েছে (${data.certificate.certificateNo})!`);
      } else {
        toast.error(data.error || "সংরক্ষণ ব্যর্থ হয়েছে");
      }
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setIssuingDb(false);
    }
  };

  const handlePrint = () => {
    if (printMode === "bulk") {
      if (bulkTargets.length === 0) {
        toast.error("প্রিন্ট করার জন্য অন্তত ১ জন শিক্ষার্থী সিলেক্ট করুন");
        return;
      }
      printPrintableArea(
        "tcBulkPrintArea",
        `${settings.docKind} Batch (${bulkTargets.length})`,
        "portrait"
      );
      return;
    }
    printPrintableArea(
      "tcSinglePrintArea",
      `${settings.docKind} - ${form.studentName} (${form.memoNo})`,
      "portrait"
    );
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "https://www.ncasn.com";

  return (
    <div className="space-y-5">
      {/* Top Bar + 8 Template Presets */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3.5 shadow-2xs print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-[#772B91] flex items-center gap-2">
              <FaFileSignature /> ছাড়পত্র (TC) ও প্রশংসাপত্র স্টুডিও (৮টি টেমপ্লেট — Portrait A4)
            </h2>
            <p className="text-xs text-slate-500">
              ১ ক্লিকে টেমপ্লেট বেছে নিন, ডান পাশের সেটিংস থেকে কাস্টমাইজ করুন এবং প্রিন্ট/PDF নিন
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleIssueToDb}
              disabled={issuingDb}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <FaCheck /> {issuingDb ? "সেভ হচ্ছে..." : "রেজিস্টারে ইস্যু করুন"}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <FaPrint />{" "}
              {printMode === "bulk"
                ? `ব্যাচ প্রিন্ট / PDF (${bulkTargets.length} জন)`
                : "প্রিন্ট / PDF (A4)"}
            </button>
          </div>
        </div>

        {/* 8 One-Click Template Presets */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-100">
          {TC_TEMPLATE_PRESETS.map((p) => {
            const active =
              settings.borderStyle === p.borderStyle &&
              settings.primaryColor === p.primaryColor;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    borderStyle: p.borderStyle,
                    primaryColor: p.primaryColor,
                    goldColor: p.goldColor,
                  }))
                }
                className={`p-2 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 ${
                  active
                    ? "border-[#772B91] bg-[#772B91]/5 ring-1 ring-[#772B91]"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full shrink-0 border border-white shadow-2xs"
                  style={{ backgroundColor: p.primaryColor }}
                />
                <span className="text-[11px] font-bold text-slate-800 leading-tight truncate">
                  {p.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Split Screen: Left Live A4 Preview + Right Sticky Settings */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT: Live Preview */}
        <div className="xl:col-span-7 bg-slate-100/80 rounded-2xl border border-slate-200 p-3 sm:p-5">
          {printMode === "single" ? (
            <div id="tcSinglePrintArea">
              <TcTestimonialSheet form={form} s={settings} origin={origin} />
            </div>
          ) : (
            <div id="tcBulkPrintArea" className="space-y-6">
              {bulkTargets.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center text-xs font-bold text-slate-500">
                  প্রিন্ট করার জন্য কোনো শিক্ষার্থী সিলেক্ট করা নেই।
                </div>
              ) : (
                bulkTargets.map((st, idx) => {
                  const stForm = buildDocForStudent(form, st, idx, settings.docKind);
                  const isLast = idx === bulkTargets.length - 1;
                  return (
                    <div
                      key={st.id}
                      style={{
                        pageBreakAfter: isLast ? "auto" : "always",
                        breakAfter: isLast ? "auto" : "page",
                      }}
                    >
                      <TcTestimonialSheet form={stForm} s={settings} origin={origin} />
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Sticky Settings Panel */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 space-y-4 shadow-2xs xl:sticky xl:top-4 print:hidden">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
              <FaSliders className="text-[#772B91]" /> ডিজাইন ও তথ্য কাস্টমাইজেশন
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleSaveSettings}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <FaFloppyDisk /> সেভ
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettings(DEFAULT_TC_SETTINGS);
                  localStorage.removeItem(STORAGE_KEY);
                  toast.success("ডিফল্ট ডিজাইনে রিসেট করা হয়েছে");
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                title="রিসেট"
              >
                <FaRotateLeft />
              </button>
            </div>
          </div>

          {/* 1. Doc Kind + Border + Colors */}
          <div className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDocKindSwitch("TC")}
                className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  settings.docKind === "TC"
                    ? "bg-[#1B2A4A] text-white border-[#1B2A4A]"
                    : "bg-white text-slate-700 border-slate-300"
                }`}
              >
                ছাড়পত্র (TC)
              </button>
              <button
                type="button"
                onClick={() => handleDocKindSwitch("TESTIMONIAL")}
                className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  settings.docKind === "TESTIMONIAL"
                    ? "bg-[#772B91] text-white border-[#772B91]"
                    : "bg-white text-slate-700 border-slate-300"
                }`}
              >
                প্রশংসাপত্র (Testimonial)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-0.5">বর্ডার ফ্রেম</label>
                <select
                  value={settings.borderStyle}
                  onChange={(e) =>
                    setSettings({ ...settings, borderStyle: e.target.value as TcBorderStyle })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold"
                >
                  <option value="diamond-frame">১. ডায়মন্ড ফ্রেম (রেফারেন্স)</option>
                  <option value="gold-double">২. গোল্ডেন ডাবল লাইন</option>
                  <option value="corner-ornament">৩. কর্নার অর্নামেন্ট</option>
                  <option value="royal-alpona">৪. রয়্যাল আলপনা</option>
                  <option value="crown-crest">৫. অক্সফোর্ড ক্রাউন ফ্রেম</option>
                  <option value="minimal-pillar">৬. আধুনিক মিনিমাল পিলার</option>
                  <option value="bornomala-frame">৭. বর্ণমালা ঐতিহ্য (অ আ ই)</option>
                  <option value="floral-scroll">৮. টিল ফ্লোরাল ক্লাসিক</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-0.5">থিম কালার</label>
                <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      onClick={() =>
                        setSettings({ ...settings, primaryColor: c.primary, goldColor: c.gold })
                      }
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                        settings.primaryColor === c.primary
                          ? "border-slate-900 scale-110"
                          : "border-white shadow-xs"
                      }`}
                      style={{ backgroundColor: c.primary }}
                    />
                  ))}
                  <input
                    type="color"
                    value={settings.primaryColor}
                    onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                    className="w-5 h-5 rounded-full p-0 border border-slate-300 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Student Filter & Search & Batch */}
          <div className="space-y-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setExcludedBulkIds({});
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
              >
                <option value="ALL">সকল শ্রেণি ({students.length})</option>
                {availableClasses.map(([cls, cnt]) => (
                  <option key={cls} value={cls}>
                    {classLabelBn(cls)} ({cnt})
                  </option>
                ))}
              </select>

              <div className="relative">
                <FaMagnifyingGlass className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="নাম, রোল বা আইডি..."
                  className="w-full pl-7 pr-6 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                  >
                    <FaXmark className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setPrintMode("single")}
                className={`py-1.5 rounded-lg text-[11px] font-bold border inline-flex items-center justify-center gap-1 cursor-pointer ${
                  printMode === "single"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-300"
                }`}
              >
                <FaUser className="w-3 h-3" /> ১ জন প্রিভিউ
              </button>
              <button
                type="button"
                onClick={() => setPrintMode("bulk")}
                className={`py-1.5 rounded-lg text-[11px] font-bold border inline-flex items-center justify-center gap-1 cursor-pointer ${
                  printMode === "bulk"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-300"
                }`}
              >
                <FaUsers className="w-3 h-3" /> ব্যাচ ({filteredStudents.length})
              </button>
            </div>

            {printMode === "single" && (
              <SearchableSelect
                value={selectedStudentId}
                onChange={handleSelectStudent}
                placeholder={`-- শিক্ষার্থী সার্চ ও সিলেক্ট (${filteredStudents.length}) --`}
                options={filteredStudents.map((st) => ({
                  value: st.id,
                  label: st.nameBn || st.name,
                  sublabel: `${classLabelBn(st.classGrade)}, রোল ${st.rollNumber}`,
                  keywords: `${st.studentId || ""} ${st.guardianPhone || ""}`,
                }))}
              />
            )}
          </div>

          {/* 3. Barcode, QR, Fonts & Toggles */}
          <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
            <div className="font-black text-slate-700 flex items-center gap-1.5">
              <FaBarcode className="text-[#772B91]" /> বারকোড, QR ও ফন্ট
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={settings.codeMode}
                onChange={(e) => setSettings({ ...settings, codeMode: e.target.value as CodeMode })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-bold"
              >
                <option value="both">বারকোড + QR উভয়ই</option>
                <option value="barcode">শুধু Code-128 বারকোড</option>
                <option value="qr">শুধু QR কোড</option>
                <option value="none">কোনোটিই নয়</option>
              </select>
              <select
                value={settings.headingFont}
                onChange={(e) => setSettings({ ...settings, headingFont: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-bold"
              >
                <option value="'ShohidTahmidTamin', 'Li Ador Noirrit', sans-serif">ShohidTahmidTamin</option>
                <option value="var(--font-li-ador-noirrit), sans-serif">Li Ador Noirrit</option>
                <option value="'Nikosh', sans-serif">Nikosh</option>
                <option value="var(--font-hind-siliguri), sans-serif">Hind Siliguri</option>
                {localFonts.map((f) => (
                  <option key={`tch-${f.id}`} value={`'${f.family}', sans-serif`}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px] font-bold text-slate-700">
              {[
                { key: "showWatermark" as const, label: "জলছাপ (Watermark)" },
                { key: "showSeal" as const, label: "অফিশিয়াল সিল" },
                { key: "showDuesNote" as const, label: "পাওনা নেই বিবৃতি" },
                { key: "showFooterNote" as const, label: "রেজিস্টার ফুটার নোট" },
              ].map((t) => (
                <label key={t.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings[t.key]}
                    onChange={(e) => setSettings({ ...settings, [t.key]: e.target.checked })}
                    className="accent-[#772B91]"
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 4. Editable Document Fields */}
          <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
            <div className="font-black text-slate-700">তথ্য সম্পাদনা</div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="স্মারক নং" value={form.memoNo} onChange={(e) => setForm({ ...form, memoNo: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono" />
              <input placeholder="ইস্যুর তারিখ" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="শিক্ষার্থীর নাম" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="শিক্ষার্থীর আইডি" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono" />
              <input placeholder="পিতার নাম" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="মাতার নাম" value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="জন্ম তারিখ" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="ভর্তির তারিখ" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="শ্রেণি ও শাখা" value={form.lastClass} onChange={(e) => setForm({ ...form, lastClass: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="রোল ও শিক্ষাবর্ষ" value={form.rollAndYear} onChange={(e) => setForm({ ...form, rollAndYear: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              {settings.docKind === "TC" ? (
                <>
                  <input placeholder="ছাড়ার তারিখ" value={form.leavingDate} onChange={(e) => setForm({ ...form, leavingDate: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
                  <input placeholder="ছাড়ার কারণ" value={form.leavingReason} onChange={(e) => setForm({ ...form, leavingReason: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
                </>
              ) : (
                <input placeholder="ফলাফল / কৃতিত্ব" value={form.gpaOrMerit} onChange={(e) => setForm({ ...form, gpaOrMerit: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300 col-span-2" />
              )}
              <input placeholder="স্বভাব-চরিত্র" value={form.character} onChange={(e) => setForm({ ...form, character: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
              <input placeholder="ঠিকানা" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
