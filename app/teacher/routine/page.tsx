"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import {
  FaCalendarDays,
  FaPlus,
  FaTrash,
  FaPrint,
  FaDownload,
  FaFloppyDisk,
  FaWandMagicSparkles,
  FaArrowUp,
  FaArrowDown,
  FaClock,
  FaBuildingColumns,
  FaFolderOpen,
  FaRotateRight,
  FaSpinner,
  FaArrowLeft,
  FaChalkboardUser,
  FaFileLines,
} from "react-icons/fa6";
import {
  TeacherRoutine,
  RoutineType,
  RoutineOrientation,
  RoutineExamRow,
  RoutineClassPeriod,
  RoutineClassCell,
  TeacherInstitution,
} from "@/lib/teacherTypes";
import { NCTB_CLASSES } from "@/lib/nctbSubjects";
import {
  AcademicGroup,
  getSubjectsForClassAndGroup,
} from "@/lib/defaultQuizData";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const BN_DAYS = [
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
  "শনিবার",
];
const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

const ALL_WEEK_DAYS = [
  "শনিবার",
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
];

const ROUTINE_THEME_COLORS = [
  { name: "নেভি ব্লু", hex: "#0f2c59" },
  { name: "এমারেল্ড", hex: "#047857" },
  { name: "ক্রিমসন", hex: "#be123c" },
  { name: "রয়্যাল ব্লু", hex: "#1d4ed8" },
  { name: "পার্পল", hex: "#6d28d9" },
  { name: "টিল", hex: "#0f766e" },
  { name: "গোল্ডেন ব্রাউন", hex: "#92400e" },
  { name: "ডার্ক স্লেট", hex: "#1e293b" },
];

const DEFAULT_EXAM_INSTRUCTIONS = [
  "পরীক্ষা শুরুর অন্তত ২০ মিনিট পূর্বে সকল পরীক্ষার্থীকে নিজ আসন গ্রহণ করতে হবে।",
  "প্রবেশপত্র ও প্রয়োজনীয় লেখার সামগ্রী ব্যতীত কোনো ইলেকট্রনিক ডিভাইস/মোবাইল ফোন আনা সম্পূর্ণ নিষেধ।",
  "অনিবার্য কারণবশত কর্তৃপক্ষ পরীক্ষার সময়সূচি পরিবর্তন করার অধিকার সংরক্ষণ করে।",
];

const DEFAULT_CLASS_INSTRUCTIONS = [
  "সকল শিক্ষার্থীকে নির্ধারিত সময়ের ১০ মিনিট পূর্বে শ্রেণিকক্ষে উপস্থিত থাকতে হবে।",
  "প্রত্যেক ক্লাসে নির্ধারিত পাঠ্যবই, খাতা ও ডায়েরি সাথে আনতে হবে।",
];

function toBnNum(val: number | string): string {
  return String(val).replace(/\d/g, (d) => BN_DIGITS[parseInt(d, 10)] || d);
}

function getBengaliDayFromDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return "";
  return BN_DAYS[dt.getDay()] || "";
}

function formatBengaliDate(isoDate: string): string {
  if (!isoDate) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-").map(Number);
  const monthName = BN_MONTHS[m - 1];
  if (!monthName) return toBnNum(isoDate);
  return `${toBnNum(String(d).padStart(2, "0"))} ${monthName} ${toBnNum(y)}`;
}

function addDaysSkippingFriday(startIso: string, steps: number): string {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(startIso)
    ? new Date(`${startIso}T00:00:00`)
    : new Date();
  const dt = new Date(base.getTime());
  let remaining = steps;
  while (remaining > 0) {
    dt.setDate(dt.getDate() + 1);
    if (dt.getDay() !== 5) {
      remaining--;
    }
  }
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createInitialExamRows(startIso: string): RoutineExamRow[] {
  const subjects = [
    { name: "বাংলা ১ম পত্র", code: "১০১" },
    { name: "ইংরেজি ১ম পত্র", code: "১০৭" },
    { name: "সাধারণ গণিত", code: "১০৯" },
    { name: "সাধারণ বিজ্ঞান", code: "১২৭" },
    { name: "তথ্য ও যোগাযোগ প্রযুক্তি (ICT)", code: "১৫৪" },
  ];
  return subjects.map((sub, idx) => {
    const dateStr = addDaysSkippingFriday(startIso, idx * 2);
    return {
      id: `row-${Date.now()}-${idx}`,
      date: dateStr,
      dayName: getBengaliDayFromDate(dateStr),
      timeSlot: "সকাল ১০:০০ - দুপুর ১:০০",
      className: "নবম-দশম শ্রেণি",
      subjectName: sub.name,
      subjectCode: sub.code,
      note: "১০০ নম্বর",
    };
  });
}

function createInitialClassPeriods(): RoutineClassPeriod[] {
  return [
    { id: "p1", label: "১ম পিরিয়ড", timeRange: "৯:০০ - ৯:৪৫" },
    { id: "p2", label: "২য় পিরিয়ড", timeRange: "৯:৪৫ - ১০:৩০" },
    { id: "p3", label: "৩য় পিরিয়ড", timeRange: "১০:৩০ - ১১:১৫" },
    { id: "break", label: "টিফিন বিরতি", timeRange: "১১:১৫ - ১১:৪৫", isBreak: true },
    { id: "p4", label: "৪র্থ পিরিয়ড", timeRange: "১১:৪৫ - ১২:৩০" },
    { id: "p5", label: "৫ম পিরিয়ড", timeRange: "১২:৩০ - ১:১৫" },
  ];
}

function createSampleClassGrid(): Record<string, RoutineClassCell> {
  const sampleSubjects = [
    { subject: "বাংলা", teacher: "রবিউল স্যার", roomOrClass: "রুম ১০১" },
    { subject: "ইংরেজি", teacher: "তানভীর স্যার", roomOrClass: "রুম ১০১" },
    { subject: "গণিত", teacher: "সাকিব স্যার", roomOrClass: "রুম ১০২" },
    { subject: "বিজ্ঞান", teacher: "নুসরাত ম্যাম", roomOrClass: "ল্যাব-১" },
    { subject: "ICT", teacher: "আরিফ স্যার", roomOrClass: "কম্পিউটার ল্যাব" },
  ];
  const grid: Record<string, RoutineClassCell> = {};
  const days = ["শনিবার", "রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার"];
  const pids = ["p1", "p2", "p3", "p4", "p5"];
  days.forEach((day, dIdx) => {
    pids.forEach((pid, pIdx) => {
      const pick = sampleSubjects[(dIdx + pIdx) % sampleSubjects.length];
      grid[`${day}::${pid}`] = { ...pick };
    });
  });
  return grid;
}

function buildPrintableHtml(routine: TeacherRoutine, siteOrigin: string): string {
  const isLandscape = routine.orientation === "LANDSCAPE";
  const resolvedLogo = routine.institutionLogo
    ? routine.institutionLogo.startsWith("http") ||
      routine.institutionLogo.startsWith("data:")
      ? routine.institutionLogo
      : `${siteOrigin}${routine.institutionLogo}`
    : "";

  const examTableRows = routine.examRows
    .map(
      (r, idx) => `
      <tr>
        <td style="text-align:center;font-weight:700;">${toBnNum(idx + 1)}</td>
        ${
          routine.showDateColumn !== false
            ? `<td><div style="font-weight:700;">${escapeHtml(
                formatBengaliDate(r.date)
              )}</div><div style="font-size:11px;color:#475569;">${escapeHtml(
                r.dayName
              )}</div></td>`
            : ""
        }
        <td>${escapeHtml(r.timeSlot)}</td>
        <td style="font-weight:600;">${escapeHtml(r.className)}</td>
        <td style="font-weight:700;">${escapeHtml(r.subjectName)}</td>
        ${
          routine.showCodeColumn !== false
            ? `<td style="text-align:center;font-weight:700;">${escapeHtml(
                toBnNum(r.subjectCode || "—")
              )}</td>`
            : ""
        }
        <td>${escapeHtml(r.note || "—")}</td>
      </tr>`
    )
    .join("");

  const classTableRows = routine.classDays
    .map((day) => {
      const cells = routine.classPeriods
        .map((p) => {
          if (p.isBreak) {
            return `<td style="background:#fef3c7;text-align:center;font-weight:700;color:#92400e;font-size:11px;">বিরতি</td>`;
          }
          const cell = routine.classGrid[`${day}::${p.id}`];
          if (!cell || !cell.subject) {
            return `<td style="text-align:center;color:#94a3b8;">—</td>`;
          }
          return `
            <td style="text-align:center;">
              <div style="font-weight:700;color:#0f172a;font-size:12px;">${escapeHtml(
                cell.subject
              )}</div>
              ${
                cell.teacher
                  ? `<div style="font-size:10px;color:#475569;margin-top:2px;">${escapeHtml(
                      cell.teacher
                    )}</div>`
                  : ""
              }
              ${
                cell.roomOrClass
                  ? `<div style="font-size:10px;color:${routine.themeColor};font-weight:600;">${escapeHtml(
                      cell.roomOrClass
                    )}</div>`
                  : ""
              }
            </td>`;
        })
        .join("");

      return `
        <tr>
          <td style="font-weight:800;background:#f8fafc;color:${routine.themeColor};white-space:nowrap;">${escapeHtml(
            day
          )}</td>
          ${cells}
        </tr>`;
    })
    .join("");

  const tableHtml =
    routine.routineType === "EXAM"
      ? `
      <table>
        <thead>
          <tr>
            <th style="width:42px;text-align:center;">ক্রম</th>
            ${
              routine.showDateColumn !== false
                ? `<th style="width:130px;">তারিখ ও বার</th>`
                : ""
            }
            <th style="width:140px;">সময়</th>
            <th>শ্রেণি / ব্যাচ</th>
            <th>বিষয়</th>
            ${
              routine.showCodeColumn !== false
                ? `<th style="width:72px;text-align:center;">কোড</th>`
                : ""
            }
            <th>পূর্ণমান / মন্তব্য</th>
          </tr>
        </thead>
        <tbody>
          ${examTableRows}
        </tbody>
      </table>`
      : `
      <table>
        <thead>
          <tr>
            <th style="width:90px;">বার / দিন</th>
            ${routine.classPeriods
              .map(
                (p) =>
                  `<th style="text-align:center;"><div>${escapeHtml(
                    p.label
                  )}</div><div style="font-size:10px;font-weight:500;opacity:0.9;">${escapeHtml(
                    p.timeRange
                  )}</div></th>`
              )
              .join("")}
          </tr>
        </thead>
        <tbody>
          ${classTableRows}
        </tbody>
      </table>`;

  const instructionsHtml =
    routine.instructions.filter((i) => i.trim()).length > 0
      ? `
      <div class="notes">
        <div class="notes-title">বিশেষ নির্দেশনাবলি:</div>
        <ul>
          ${routine.instructions
            .filter((i) => i.trim())
            .map((item) => `<li>${escapeHtml(item)}</li>`)
            .join("")}
        </ul>
      </div>`
      : "";

  const baseOrigin = siteOrigin ? siteOrigin.replace(/\/$/, "") : "";
  const adorFontUrl = (fileName: string) =>
    `${baseOrigin}/api/appearance/font-file?root=app_fonts&file=${encodeURIComponent(
      `Li Ador Noirrit/${fileName}`
    )}`;

  return `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(routine.title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @font-face {
      font-family: 'Li Ador Noirrit';
      src: url('${adorFontUrl("Li Ador Noirrit Light.ttf")}') format('truetype');
      font-weight: 300;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'Li Ador Noirrit';
      src: url('${adorFontUrl("Li Ador Noirrit Regular.ttf")}') format('truetype');
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'Li Ador Noirrit';
      src: url('${adorFontUrl("Li Ador Noirrit SemiBold.ttf")}') format('truetype');
      font-weight: 600;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'Li Ador Noirrit';
      src: url('${adorFontUrl("Li Ador Noirrit Bold.ttf")}') format('truetype');
      font-weight: 700 900;
      font-style: normal;
      font-display: swap;
    }
    @page { size: A4 ${isLandscape ? "landscape" : "portrait"}; margin: 7mm; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      color: #0f172a;
      background: #ffffff;
    }
    body, h1, h2, h3, p, table, th, td, div, span, li {
      font-family: 'Li Ador Noirrit', 'Hind Siliguri', 'Noto Sans Bengali', 'SolaimanLipi', sans-serif;
    }
    .sheet {
      position: relative;
      border: 2px solid ${routine.themeColor};
      border-radius: 10px;
      padding: 14px 16px;
      min-height: ${isLandscape ? "174mm" : "256mm"};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-28deg);
      font-size: 46px;
      font-weight: 800;
      color: ${routine.themeColor};
      opacity: 0.06;
      pointer-events: none;
      white-space: nowrap;
      z-index: 0;
    }
    .content { position: relative; z-index: 1; }
    .header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      border-bottom: 2px solid ${routine.themeColor};
      padding-bottom: 9px;
      margin-bottom: 10px;
      text-align: center;
    }
    .header img {
      width: 48px;
      height: 48px;
      object-fit: contain;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      padding: 3px;
    }
    .inst-name {
      font-size: 20px;
      font-weight: 800;
      color: ${routine.themeColor};
      margin: 0;
      line-height: 1.25;
    }
    .inst-addr {
      font-size: 11.5px;
      color: #475569;
      margin: 2px 0 0;
    }
    .title-box {
      text-align: center;
      margin-bottom: 10px;
    }
    .title-pill {
      display: inline-block;
      background: ${routine.themeColor};
      color: #ffffff;
      padding: 4px 16px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 700;
    }
    .sub-line {
      font-size: 11.5px;
      font-weight: 600;
      color: #334155;
      margin-top: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 4px;
      font-size: 11.5px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 5.5px 7px;
      vertical-align: middle;
    }
    thead th {
      background: ${routine.themeColor};
      color: #ffffff;
      font-weight: 700;
      text-align: left;
    }
    tbody tr:nth-child(even) td {
      background: #f8fafc;
    }
    .notes {
      margin-top: 10px;
      padding: 8px 11px;
      border: 1px dashed #cbd5e1;
      border-radius: 8px;
      background: #f8fafc;
    }
    .notes-title {
      font-size: 11.5px;
      font-weight: 700;
      color: ${routine.themeColor};
      margin-bottom: 3px;
    }
    .notes ul {
      margin: 0;
      padding-left: 16px;
      font-size: 10.5px;
      color: #334155;
      line-height: 1.5;
    }
    .signatures {
      position: relative;
      z-index: 1;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 18px;
      padding-top: 8px;
    }
    .sig-box {
      text-align: center;
      width: 190px;
      border-top: 1.5px solid #334155;
      padding-top: 5px;
      font-size: 12px;
      font-weight: 700;
      color: #1e293b;
    }
    .footer-brand {
      text-align: center;
      font-size: 10px;
      color: #64748b;
      margin-top: 10px;
    }
  </style>
</head>
<body>
  <div class="sheet">
    ${
      routine.watermarkText
        ? `<div class="watermark">${escapeHtml(routine.watermarkText)}</div>`
        : ""
    }
    <div class="content">
      <div class="header">
        ${resolvedLogo ? `<img src="${escapeHtml(resolvedLogo)}" alt="Logo" />` : ""}
        <div>
          <h1 class="inst-name">${escapeHtml(routine.institutionName)}</h1>
          ${
            routine.institutionAddress
              ? `<p class="inst-addr">${escapeHtml(routine.institutionAddress)}</p>`
              : ""
          }
        </div>
      </div>

      <div class="title-box">
        <div class="title-pill">${escapeHtml(routine.title)}</div>
        ${
          routine.subtitle || routine.classLabel
            ? `<div class="sub-line">${escapeHtml(
                [routine.classLabel, routine.subtitle].filter(Boolean).join(" • ")
              )}</div>`
            : ""
        }
      </div>

      ${tableHtml}
      ${instructionsHtml}
    </div>

    <div>
      <div class="signatures">
        <div class="sig-box">${escapeHtml(routine.leftSignatureLabel)}</div>
        <div class="sig-box">${escapeHtml(routine.rightSignatureLabel)}</div>
      </div>
      <div class="footer-brand">Prepared with Nilphamari Cadet Academy Smart Teacher Portal</div>
    </div>
  </div>
</body>
</html>`;
}

export default function TeacherRoutineMakerPage() {
  const { status } = useSession();

  const todayIso = useMemo(() => {
    const dt = new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }, []);

  const [routine, setRoutine] = useState<TeacherRoutine>(() => ({
    id: "",
    routineType: "EXAM",
    title: "বার্ষিক পরীক্ষা ২০২৬ — সময়সূচি (রুটিন)",
    subtitle: "শিক্ষাবর্ষ ২০২৬",
    classLabel: "৯ম-১০ম শ্রেণি (SSC)",
    institutionName: "নীলফামারী ক্যাডেট একাডেমি মডেল একাডেমি",
    institutionAddress: "ঢাকা, বাংলাদেশ",
    institutionLogo: "",
    themeColor: "#0f2c59",
    orientation: "PORTRAIT",
    watermarkText: "নীলফামারী ক্যাডেট একাডেমি মডেল একাডেমি",
    showDateColumn: true,
    showCodeColumn: true,
    examRows: createInitialExamRows(todayIso),
    classDays: ["শনিবার", "রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার"],
    classPeriods: createInitialClassPeriods(),
    classGrid: createSampleClassGrid(),
    instructions: [...DEFAULT_EXAM_INSTRUCTIONS],
    leftSignatureLabel: "পরীক্ষা নিয়ন্ত্রক / শ্রেণি শিক্ষক",
    rightSignatureLabel: "প্রধান শিক্ষক / পরিচালক",
    createdAt: "",
    updatedAt: "",
  }));

  // Quick NCTB Auto-Fill controls
  const [nctbClass, setNctbClass] = useState<number>(10);
  const [nctbGroup, setNctbGroup] = useState<"all" | AcademicGroup>("all");
  const [examStartDate, setExamStartDate] = useState<string>(todayIso);
  const [defaultExamTime, setDefaultExamTime] = useState<string>(
    "সকাল ১০:০০ - দুপুর ১:০০"
  );

  // Saved routines & loading states
  const [savedRoutines, setSavedRoutines] = useState<TeacherRoutine[]>([]);
  const [showSavedDrawer, setShowSavedDrawer] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [exportingPdf, setExportingPdf] = useState<boolean>(false);

  // Load teacher institution profile & saved routines
  useEffect(() => {
    if (status !== "authenticated") return;
    async function loadTeacherData() {
      try {
        const [instRes, rtnRes] = await Promise.all([
          fetch("/api/teacher/institution"),
          fetch("/api/teacher/routines", { cache: "no-store" }),
        ]);
        const instData = await instRes.json().catch(() => null);
        if (instData?.success && instData?.institution) {
          const inst: TeacherInstitution = instData.institution;
          setRoutine((prev) => ({
            ...prev,
            institutionName: inst.institutionName || prev.institutionName,
            institutionAddress:
              [inst.address, inst.upazila, inst.district]
                .filter(Boolean)
                .join(", ") || prev.institutionAddress,
            institutionLogo: inst.institutionLogo || prev.institutionLogo,
            watermarkText: inst.institutionName || prev.watermarkText,
          }));
        }
        const rtnData = await rtnRes.json().catch(() => null);
        if (rtnData?.success && Array.isArray(rtnData.routines)) {
          setSavedRoutines(rtnData.routines);
        }
      } catch {
        // Non-fatal
      }
    }
    loadTeacherData();
  }, [status]);

  const handleModeChange = (mode: RoutineType) => {
    setRoutine((prev) => ({
      ...prev,
      routineType: mode,
      orientation: mode === "CLASS" ? "LANDSCAPE" : "PORTRAIT",
      title:
        mode === "CLASS"
          ? "সাপ্তাহিক ক্লাস রুটিন ২০২৬"
          : "বার্ষিক পরীক্ষা ২০২৬ — সময়সূচি (রুটিন)",
      instructions:
        mode === "CLASS"
          ? [...DEFAULT_CLASS_INSTRUCTIONS]
          : [...DEFAULT_EXAM_INSTRUCTIONS],
      leftSignatureLabel:
        mode === "CLASS" ? "শ্রেণি শিক্ষক / সমন্বয়কারী" : "পরীক্ষা নিয়ন্ত্রক / শ্রেণি শিক্ষক",
    }));
  };

  // Auto-generate exam routine rows from NCTB Class + Group
  const handleAutoLoadNctbSubjects = () => {
    const list = getSubjectsForClassAndGroup(nctbClass, nctbGroup);
    if (!list || list.length === 0) {
      toast.error("এই শ্রেণির জন্য বিষয় পাওয়া যায়নি");
      return;
    }
    const clsObj = NCTB_CLASSES.find((c) => c.grade === nctbClass);
    const clsLabel = clsObj?.label || `${toBnNum(nctbClass)}ম শ্রেণি`;

    const generatedRows: RoutineExamRow[] = list.map((sub, idx) => {
      const dateStr = addDaysSkippingFriday(examStartDate, idx * 2);
      return {
        id: `nctb-${Date.now()}-${idx}`,
        date: dateStr,
        dayName: getBengaliDayFromDate(dateStr),
        timeSlot: defaultExamTime,
        className: clsLabel,
        subjectName: sub.name,
        subjectCode: sub.code || "",
        note: "১০০ নম্বর",
      };
    });

    setRoutine((prev) => ({
      ...prev,
      classLabel: clsLabel,
      examRows: generatedRows,
    }));
    toast.success(`${toBnNum(generatedRows.length)}টি NCTB বিষয় রুটিনে যুক্ত হয়েছে!`);
  };

  const handleExamRowChange = (
    idx: number,
    field: keyof RoutineExamRow,
    value: string
  ) => {
    setRoutine((prev) => {
      const nextRows = [...prev.examRows];
      const current = { ...nextRows[idx], [field]: value };
      if (field === "date") {
        const autoDay = getBengaliDayFromDate(value);
        if (autoDay) current.dayName = autoDay;
      }
      nextRows[idx] = current;
      return { ...prev, examRows: nextRows };
    });
  };

  const handleAddExamRow = () => {
    const lastDate =
      routine.examRows[routine.examRows.length - 1]?.date || examStartDate;
    const nextDate = addDaysSkippingFriday(lastDate, 2);
    const lastClass =
      routine.examRows[routine.examRows.length - 1]?.className ||
      routine.classLabel ||
      "৯ম-১০ম শ্রেণি";

    setRoutine((prev) => ({
      ...prev,
      examRows: [
        ...prev.examRows,
        {
          id: `row-${Date.now()}`,
          date: nextDate,
          dayName: getBengaliDayFromDate(nextDate),
          timeSlot: defaultExamTime,
          className: lastClass,
          subjectName: "",
          subjectCode: "",
          note: "১০০ নম্বর",
        },
      ],
    }));
  };

  const handleMoveExamRow = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= routine.examRows.length) return;
    setRoutine((prev) => {
      const next = [...prev.examRows];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, examRows: next };
    });
  };

  const handleRemoveExamRow = (idx: number) => {
    if (routine.examRows.length <= 1) {
      toast.error("কমপক্ষে ১টি সারি থাকতে হবে");
      return;
    }
    setRoutine((prev) => ({
      ...prev,
      examRows: prev.examRows.filter((_, i) => i !== idx),
    }));
  };

  const handleApplyTimeToAllRows = () => {
    setRoutine((prev) => ({
      ...prev,
      examRows: prev.examRows.map((r) => ({ ...r, timeSlot: defaultExamTime })),
    }));
    toast.success("সব পরীক্ষার সময় একসাথে আপডেট করা হয়েছে!");
  };

  // Class Routine helpers
  const toggleClassDay = (day: string) => {
    setRoutine((prev) => {
      const exists = prev.classDays.includes(day);
      if (exists && prev.classDays.length <= 1) {
        toast.error("কমপক্ষে ১টি বার নির্বাচিত থাকতে হবে");
        return prev;
      }
      const nextDays = exists
        ? prev.classDays.filter((d) => d !== day)
        : ALL_WEEK_DAYS.filter(
            (d) => d === day || prev.classDays.includes(d)
          );
      return { ...prev, classDays: nextDays };
    });
  };

  const handleAddClassPeriod = (isBreak = false) => {
    const count = routine.classPeriods.filter((p) => !p.isBreak).length + 1;
    const newPeriod: RoutineClassPeriod = {
      id: `p-${Date.now()}`,
      label: isBreak ? "টিফিন বিরতি" : `${toBnNum(count)}ম পিরিয়ড`,
      timeRange: isBreak ? "১১:১৫ - ১১:৪৫" : "১:১৫ - ২:০০",
      isBreak,
    };
    setRoutine((prev) => ({
      ...prev,
      classPeriods: [...prev.classPeriods, newPeriod],
    }));
  };

  const handleUpdatePeriod = (
    id: string,
    field: keyof RoutineClassPeriod,
    value: string | boolean
  ) => {
    setRoutine((prev) => ({
      ...prev,
      classPeriods: prev.classPeriods.map((p) =>
        p.id === id ? { ...p, [field]: value } : p
      ),
    }));
  };

  const handleRemovePeriod = (id: string) => {
    if (routine.classPeriods.length <= 1) return;
    setRoutine((prev) => ({
      ...prev,
      classPeriods: prev.classPeriods.filter((p) => p.id !== id),
    }));
  };

  const handleCellChange = (
    day: string,
    periodId: string,
    field: keyof RoutineClassCell,
    value: string
  ) => {
    const key = `${day}::${periodId}`;
    setRoutine((prev) => ({
      ...prev,
      classGrid: {
        ...prev.classGrid,
        [key]: {
          ...(prev.classGrid[key] || { subject: "" }),
          [field]: value,
        },
      },
    }));
  };

  // Cloud Save, Load, Delete
  const handleSaveCloud = async () => {
    if (!routine.title.trim()) {
      toast.error("রুটিনের শিরোনাম লিখুন");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/teacher/routines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ routine }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "সেভ করা যায়নি");
        return;
      }
      const saved: TeacherRoutine = data.routine;
      setRoutine(saved);
      setSavedRoutines((prev) => {
        const filtered = prev.filter((item) => item.id !== saved.id);
        return [saved, ...filtered];
      });
      toast.success("রুটিনটি ক্লাউডে সফলভাবে সেভ হয়েছে!");
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটির কারণে সেভ করা যায়নি");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSavedRoutine = async (id: string) => {
    try {
      const res = await fetch(
        `/api/teacher/routines?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setSavedRoutines((prev) => prev.filter((r) => r.id !== id));
        if (routine.id === id) {
          setRoutine((prev) => ({ ...prev, id: "" }));
        }
        toast.success("সংরক্ষিত রুটিন মুছে ফেলা হয়েছে");
      }
    } catch {
      toast.error("মুছতে সমস্যা হয়েছে");
    }
  };

  const handlePrint = () => {
    if (typeof window === "undefined") return;
    const origin = window.location.origin;
    const html = buildPrintableHtml(routine, origin);

    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.style.opacity = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      iframe.remove();
      window.print();
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    let printed = false;
    const triggerPrint = () => {
      if (printed) return;
      printed = true;
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.print();
      }
      setTimeout(() => {
        iframe.remove();
      }, 1500);
    };

    const fontsReady = (doc as Document & { fonts?: { ready: Promise<unknown> } })
      .fonts?.ready;
    if (fontsReady) {
      void fontsReady.then(() => setTimeout(triggerPrint, 180));
    }
    iframe.onload = () => setTimeout(triggerPrint, 250);
    setTimeout(triggerPrint, 900);
  };

  const handleDownloadPdf = async () => {
    setExportingPdf(true);
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const html = buildPrintableHtml(routine, origin);
      const res = await fetch("/api/teacher/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          html,
          paperSize: "A4",
          fileName: routine.title || "shikkhanova-routine",
        }),
      });

      if (!res.ok) {
        toast("সরাসরি প্রিন্ট / Save as PDF ডায়ালগ খোলা হচ্ছে...", {
          icon: "🖨️",
        });
        handlePrint();
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(routine.title || "routine").slice(0, 60)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("HD PDF ডাউনলোড সম্পন্ন হয়েছে!");
    } catch {
      toast("প্রিন্ট ডায়ালগ থেকে Save as PDF নির্বাচন করুন।", { icon: "🖨️" });
      handlePrint();
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div
      className="space-y-6 pb-20 animate-fadeIn routine-ador-font"
      style={{
        fontFamily:
          "var(--font-li-ador-noirrit), 'Li Ador Noirrit', var(--font-hind-siliguri), sans-serif",
      }}
    >
      {/* Dynamic Print & Font CSS: Li Ador Noirrit for preview, print & Portrait/Landscape A4 */}
      <style jsx global>{`
        .routine-ador-font,
        .routine-ador-font *,
        #printable-routine-sheet,
        #printable-routine-sheet * {
          font-family: var(--font-li-ador-noirrit), 'Li Ador Noirrit', var(--font-hind-siliguri), sans-serif !important;
        }
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-routine-sheet,
          #printable-routine-sheet * {
            visibility: visible;
            font-family: var(--font-li-ador-noirrit), 'Li Ador Noirrit', var(--font-hind-siliguri), sans-serif !important;
          }
          #printable-routine-sheet {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            box-shadow: none !important;
            border-radius: 6px !important;
            z-index: 99999 !important;
          }
          @page {
            size: A4 ${routine.orientation === "LANDSCAPE" ? "landscape" : "portrait"};
            margin: 8mm;
          }
        }
      `}</style>

      {/* Top Navigation & Action Bar */}
      <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href="/teacher"
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors shrink-0"
            title="ড্যাশবোর্ডে ফিরুন"
          >
            <FaArrowLeft className="w-3.5 h-3.5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-xl font-black text-slate-900">
                রুটিন মেকার স্টুডিও (Routine Maker)
              </h1>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                EXAM + CLASS
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              ১ ক্লিকে পরীক্ষার ও সাপ্তাহিক ক্লাস রুটিন তৈরি, ক্লাউড সেভ ও A4 PDF ডাউনলোড করুন
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSavedDrawer((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition cursor-pointer"
          >
            <FaFolderOpen className="w-3.5 h-3.5 text-amber-600" />
            <span>সংরক্ষিত ({toBnNum(savedRoutines.length)})</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveCloud}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <FaSpinner className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FaFloppyDisk className="w-3.5 h-3.5" />
            )}
            <span>{saving ? "সেভ হচ্ছে..." : "ক্লাউডে সেভ"}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#051e36] hover:bg-[#0f2c59] text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <FaPrint className="w-3.5 h-3.5" />
            <span>প্রিন্ট</span>
          </button>

          <button
            type="button"
            disabled={exportingPdf}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#772B91] hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-60"
          >
            {exportingPdf ? (
              <FaSpinner className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FaDownload className="w-3.5 h-3.5" />
            )}
            <span>{exportingPdf ? "তৈরি হচ্ছে..." : "PDF ডাউনলোড"}</span>
          </button>
        </div>
      </div>

      {/* Saved Routines Panel */}
      {showSavedDrawer && (
        <div className="no-print bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-800 flex items-center gap-2">
              <FaFolderOpen className="text-amber-500" />
              <span>সংরক্ষিত রুটিনসমূহ</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowSavedDrawer(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
          {savedRoutines.length === 0 ? (
            <p className="text-xs text-slate-500 py-3">
              এখনো কোনো রুটিন ক্লাউডে সেভ করা হয়নি। রুটিন তৈরি করে &quot;ক্লাউডে সেভ&quot; বাটনে ক্লিক করুন।
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {savedRoutines.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-black px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      {item.routineType === "CLASS" ? "ক্লাস রুটিন" : "পরীক্ষার রুটিন"}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 truncate mt-1">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.classLabel || item.institutionName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRoutine(item);
                        setShowSavedDrawer(false);
                        toast.success("রুটিন লোড করা হয়েছে!");
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#051e36] text-white text-[11px] font-bold hover:bg-[#772B91] cursor-pointer"
                    >
                      লোড
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedRoutine(item.id)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 cursor-pointer"
                      title="মুছে ফেলুন"
                    >
                      <FaTrash className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mode Switcher + Settings Controls */}
      <div className="no-print grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT EDITOR PANEL (6 cols) */}
        <div className="xl:col-span-6 space-y-5">
          {/* Mode Tabs */}
          <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleModeChange("EXAM")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition cursor-pointer ${
                routine.routineType === "EXAM"
                  ? "bg-[#051e36] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <FaFileLines />
              <span>পরীক্ষার রুটিন (Exam)</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("CLASS")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition cursor-pointer ${
                routine.routineType === "CLASS"
                  ? "bg-[#051e36] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <FaChalkboardUser />
              <span>সাপ্তাহিক ক্লাস রুটিন</span>
            </button>
          </div>

          {/* Institution & Sheet Style Card */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-3.5">
            <h2 className="text-sm font-black text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <FaBuildingColumns className="text-yellow-600" />
              <span>প্রতিষ্ঠান ও রুটিন হেডার সেটিংস</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  প্রতিষ্ঠানের নাম
                </label>
                <input
                  type="text"
                  value={routine.institutionName}
                  onChange={(e) =>
                    setRoutine({ ...routine, institutionName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-hidden focus:border-[#772B91]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  ঠিকানা / মোবাইল
                </label>
                <input
                  type="text"
                  value={routine.institutionAddress}
                  onChange={(e) =>
                    setRoutine({ ...routine, institutionAddress: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-[#772B91]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  রুটিনের শিরোনাম (যেমন: অর্ধ-বার্ষিক পরীক্ষা ২০২৬)
                </label>
                <input
                  type="text"
                  value={routine.title}
                  onChange={(e) =>
                    setRoutine({ ...routine, title: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-hidden focus:border-[#772B91]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  শ্রেণি / ব্যাচ
                </label>
                <input
                  type="text"
                  value={routine.classLabel || ""}
                  onChange={(e) =>
                    setRoutine({ ...routine, classLabel: e.target.value })
                  }
                  placeholder="যেমন: ৯ম-১০ম শ্রেণি"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-[#772B91]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  উপ-শিরোনাম / শিক্ষাবর্ষ
                </label>
                <input
                  type="text"
                  value={routine.subtitle || ""}
                  onChange={(e) =>
                    setRoutine({ ...routine, subtitle: e.target.value })
                  }
                  placeholder="শিক্ষাবর্ষ ২০২৬"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-[#772B91]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  জলছাপ (Watermark)
                </label>
                <input
                  type="text"
                  value={routine.watermarkText || ""}
                  onChange={(e) =>
                    setRoutine({ ...routine, watermarkText: e.target.value })
                  }
                  placeholder="ফাঁকা রাখলে জলছাপ থাকবে না"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-[#772B91]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  পেপার লেআউট (A4)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["PORTRAIT", "LANDSCAPE"] as RoutineOrientation[]).map(
                    (ori) => (
                      <button
                        key={ori}
                        type="button"
                        onClick={() =>
                          setRoutine({ ...routine, orientation: ori })
                        }
                        className={`py-2 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                          routine.orientation === ori
                            ? "bg-[#051e36] text-white border-[#051e36]"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {ori === "PORTRAIT" ? "খাড়া (Portrait)" : "আড়াআড়ি (Wide)"}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Theme Color Picker */}
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1.5">
                থিম কালার বেছে নিন
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {ROUTINE_THEME_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.name}
                    onClick={() => setRoutine({ ...routine, themeColor: c.hex })}
                    className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                      routine.themeColor === c.hex
                        ? "border-slate-900 scale-110 shadow-sm"
                        : "border-white shadow-2xs hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* EXAM ROUTINE EDITOR */}
          {routine.routineType === "EXAM" ? (
            <div className="space-y-4">
              {/* 1-Click NCTB Generator Box */}
              <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                    <FaWandMagicSparkles className="text-amber-600" />
                    <span>১ ক্লিকে NCTB বিষয়সহ পরীক্ষার রুটিন তৈরি</span>
                  </h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">
                      শ্রেণি
                    </label>
                    <select
                      value={nctbClass}
                      onChange={(e) => setNctbClass(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-bold"
                    >
                      {NCTB_CLASSES.map((c) => (
                        <option key={c.grade} value={c.grade}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">
                      বিভাগ
                    </label>
                    <select
                      value={nctbGroup}
                      onChange={(e) =>
                        setNctbGroup(e.target.value as "all" | AcademicGroup)
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-bold"
                    >
                      <option value="all">সকল বিষয়</option>
                      <option value="compulsory">আবশ্যিক</option>
                      <option value="science">বিজ্ঞান</option>
                      <option value="humanities">মানবিক</option>
                      <option value="commerce">ব্যবসায় শিক্ষা</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">
                      শুরুর তারিখ
                    </label>
                    <input
                      type="date"
                      value={examStartDate}
                      onChange={(e) => setExamStartDate(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">
                      ডিফল্ট সময়
                    </label>
                    <input
                      type="text"
                      value={defaultExamTime}
                      onChange={(e) => setDefaultExamTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleAutoLoadNctbSubjects}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black shadow-2xs transition cursor-pointer"
                  >
                    <FaWandMagicSparkles className="w-3 h-3" />
                    <span>অটো-জেনারেট করুন</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyTimeToAllRows}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-amber-300 transition cursor-pointer"
                  >
                    <FaClock className="w-3 h-3 text-amber-600" />
                    <span>সব সারিতে সময় সেট</span>
                  </button>
                </div>
              </div>

              {/* Exam Rows Editor */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <h3 className="text-sm font-black text-slate-800">
                    পরীক্ষার সময়সূচি সারি ({toBnNum(routine.examRows.length)}টি)
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] font-bold text-slate-600">
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={routine.showCodeColumn !== false}
                        onChange={(e) =>
                          setRoutine({
                            ...routine,
                            showCodeColumn: e.target.checked,
                          })
                        }
                      />
                      <span>বিষয় কোড</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleAddExamRow}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#051e36] text-white text-xs font-bold hover:bg-[#772B91] cursor-pointer"
                    >
                      <FaPlus className="w-3 h-3" />
                      <span>নতুন সারি</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
                  {routine.examRows.map((row, idx) => (
                    <div
                      key={row.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-slate-700">
                          পরীক্ষা #{toBnNum(idx + 1)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveExamRow(idx, -1)}
                            className="p-1 rounded bg-white border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
                            title="উপরে তুলুন"
                          >
                            <FaArrowUp className="w-2.5 h-2.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveExamRow(idx, 1)}
                            className="p-1 rounded bg-white border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
                            title="নিচে নামান"
                          >
                            <FaArrowDown className="w-2.5 h-2.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveExamRow(idx)}
                            className="p-1 rounded bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer"
                            title="মুছুন"
                          >
                            <FaTrash className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <input
                          type="date"
                          value={row.date}
                          onChange={(e) =>
                            handleExamRowChange(idx, "date", e.target.value)
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={row.dayName}
                          onChange={(e) =>
                            handleExamRowChange(idx, "dayName", e.target.value)
                          }
                          placeholder="বার (যেমন: রবিবার)"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        />
                        <input
                          type="text"
                          value={row.timeSlot}
                          onChange={(e) =>
                            handleExamRowChange(idx, "timeSlot", e.target.value)
                          }
                          placeholder="সময়"
                          className="col-span-2 sm:col-span-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          value={row.className}
                          onChange={(e) =>
                            handleExamRowChange(idx, "className", e.target.value)
                          }
                          placeholder="শ্রেণি"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        />
                        <input
                          type="text"
                          value={row.subjectName}
                          onChange={(e) =>
                            handleExamRowChange(
                              idx,
                              "subjectName",
                              e.target.value
                            )
                          }
                          placeholder="বিষয়ের নাম"
                          className="col-span-2 sm:col-span-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={row.subjectCode || ""}
                          onChange={(e) =>
                            handleExamRowChange(
                              idx,
                              "subjectCode",
                              e.target.value
                            )
                          }
                          placeholder="কোড (১০১)"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        />
                        <input
                          type="text"
                          value={row.note || ""}
                          onChange={(e) =>
                            handleExamRowChange(idx, "note", e.target.value)
                          }
                          placeholder="পূর্ণমান / মন্তব্য"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* CLASS ROUTINE EDITOR */
            <div className="space-y-4">
              {/* Days & Periods Config */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-4">
                <div>
                  <label className="text-xs font-black text-slate-800 block mb-2">
                    সপ্তাহের দিন নির্বাচন করুন
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_WEEK_DAYS.map((day) => {
                      const active = routine.classDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleClassDay(day)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                            active
                              ? "bg-[#051e36] text-white border-[#051e36]"
                              : "bg-slate-50 text-slate-600 border-slate-200"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Periods Manager */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-800">
                      পিরিয়ড ও সময় স্লট
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setRoutine((prev) => ({
                            ...prev,
                            classPeriods: createInitialClassPeriods(),
                            classGrid: createSampleClassGrid(),
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FaRotateRight className="w-2.5 h-2.5" />
                        <span>নমুনা লোড</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddClassPeriod(true)}
                        className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-[11px] font-bold text-amber-900 cursor-pointer"
                      >
                        + বিরতি
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddClassPeriod(false)}
                        className="px-2.5 py-1 rounded-lg bg-[#051e36] hover:bg-[#772B91] text-[11px] font-bold text-white cursor-pointer"
                      >
                        + পিরিয়ড
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {routine.classPeriods.map((p) => (
                      <div
                        key={p.id}
                        className={`p-2 rounded-xl border flex items-center gap-2 ${
                          p.isBreak
                            ? "bg-amber-50 border-amber-200"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="flex-1 grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={p.label}
                            onChange={(e) =>
                              handleUpdatePeriod(p.id, "label", e.target.value)
                            }
                            className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold"
                          />
                          <input
                            type="text"
                            value={p.timeRange}
                            onChange={(e) =>
                              handleUpdatePeriod(
                                p.id,
                                "timeRange",
                                e.target.value
                              )
                            }
                            className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemovePeriod(p.id)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 cursor-pointer"
                          title="মুছুন"
                        >
                          <FaTrash className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Day-by-Day Period Grid Editor */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-3">
                <h3 className="text-sm font-black text-slate-800">
                  দিন ও পিরিয়ড অনুযায়ী বিষয় ও শিক্ষক লিখুন
                </h3>
                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {routine.classDays.map((day) => (
                    <div
                      key={day}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <div className="text-xs font-black text-[#051e36]">
                        {day}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {routine.classPeriods
                          .filter((p) => !p.isBreak)
                          .map((p) => {
                            const cell = routine.classGrid[
                              `${day}::${p.id}`
                            ] || {
                              subject: "",
                              teacher: "",
                              roomOrClass: "",
                            };
                            return (
                              <div
                                key={p.id}
                                className="p-2 rounded-lg bg-white border border-slate-200 space-y-1.5"
                              >
                                <div className="text-[10px] font-bold text-slate-500 flex justify-between">
                                  <span>{p.label}</span>
                                  <span>{p.timeRange}</span>
                                </div>
                                <input
                                  type="text"
                                  value={cell.subject}
                                  onChange={(e) =>
                                    handleCellChange(
                                      day,
                                      p.id,
                                      "subject",
                                      e.target.value
                                    )
                                  }
                                  placeholder="বিষয় (যেমন: গণিত)"
                                  className="w-full px-2 py-1 rounded border border-slate-200 text-xs font-bold"
                                />
                                <div className="grid grid-cols-2 gap-1.5">
                                  <input
                                    type="text"
                                    value={cell.teacher || ""}
                                    onChange={(e) =>
                                      handleCellChange(
                                        day,
                                        p.id,
                                        "teacher",
                                        e.target.value
                                      )
                                    }
                                    placeholder="শিক্ষক"
                                    className="px-2 py-1 rounded border border-slate-200 text-[11px]"
                                  />
                                  <input
                                    type="text"
                                    value={cell.roomOrClass || ""}
                                    onChange={(e) =>
                                      handleCellChange(
                                        day,
                                        p.id,
                                        "roomOrClass",
                                        e.target.value
                                      )
                                    }
                                    placeholder="রুম/ব্যাচ"
                                    className="px-2 py-1 rounded border border-slate-200 text-[11px]"
                                  />
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Instructions & Signatures Card */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-3">
            <h3 className="text-xs font-black text-slate-800">
              বিশেষ নির্দেশনাবলি ও স্বাক্ষর
            </h3>
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                নির্দেশনাবলি (প্রতি লাইনে ১টি নিয়ম)
              </label>
              <textarea
                rows={3}
                value={routine.instructions.join("\n")}
                onChange={(e) =>
                  setRoutine({
                    ...routine,
                    instructions: e.target.value.split("\n"),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-[#772B91]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  বাম স্বাক্ষর পদবি
                </label>
                <input
                  type="text"
                  value={routine.leftSignatureLabel}
                  onChange={(e) =>
                    setRoutine({
                      ...routine,
                      leftSignatureLabel: e.target.value,
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  ডান স্বাক্ষর পদবি
                </label>
                <input
                  type="text"
                  value={routine.rightSignatureLabel}
                  onChange={(e) =>
                    setRoutine({
                      ...routine,
                      rightSignatureLabel: e.target.value,
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT LIVE A4 PRINT PREVIEW (6 cols) */}
        <div className="xl:col-span-6 space-y-3">
          <div className="no-print flex items-center justify-between px-1">
            <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
              <FaCalendarDays className="text-[#772B91]" />
              <span>লাইভ প্রিন্ট-রেডি প্রিভিউ ({routine.orientation === "LANDSCAPE" ? "A4 Landscape" : "A4 Portrait"})</span>
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              সরাসরি প্রিন্ট বা PDF ডাউনলোডের জন্য প্রস্তুত
            </span>
          </div>

          <div className="overflow-x-auto pb-2">
            <div
              id="printable-routine-sheet"
              className={`bg-white rounded-xl border-2 shadow-lg p-5 sm:p-7 relative overflow-hidden flex flex-col justify-between mx-auto ${
                routine.orientation === "LANDSCAPE"
                  ? "min-w-[680px] min-h-[480px]"
                  : "max-w-[740px] min-h-[680px]"
              }`}
              style={{ borderColor: routine.themeColor }}
            >
              {/* Watermark */}
              {routine.watermarkText && (
                <div
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden z-0"
                  aria-hidden="true"
                >
                  <span
                    className="text-3xl sm:text-5xl font-black -rotate-25 opacity-[0.06] whitespace-nowrap"
                    style={{ color: routine.themeColor }}
                  >
                    {routine.watermarkText}
                  </span>
                </div>
              )}

              <div className="relative z-10 space-y-4">
                {/* Sheet Header */}
                <div
                  className="flex items-center justify-center gap-3 pb-3 border-b-2 text-center"
                  style={{ borderColor: routine.themeColor }}
                >
                  {routine.institutionLogo && (
                    <img
                      src={routine.institutionLogo}
                      alt={routine.institutionName}
                      className="w-12 h-12 sm:w-14 sm:h-14 object-contain rounded-lg border border-slate-200 p-1 bg-white shrink-0"
                    />
                  )}
                  <div>
                    <h2
                      className="text-lg sm:text-2xl font-black leading-tight"
                      style={{ color: routine.themeColor }}
                    >
                      {routine.institutionName}
                    </h2>
                    {routine.institutionAddress && (
                      <p className="text-[11px] sm:text-xs text-slate-600 font-medium mt-0.5">
                        {routine.institutionAddress}
                      </p>
                    )}
                  </div>
                </div>

                {/* Title Badge */}
                <div className="text-center space-y-1">
                  <span
                    className="inline-block px-5 py-1.5 rounded-full text-white text-xs sm:text-sm font-black shadow-2xs"
                    style={{ backgroundColor: routine.themeColor }}
                  >
                    {routine.title}
                  </span>
                  {(routine.classLabel || routine.subtitle) && (
                    <p className="text-xs font-bold text-slate-700 pt-1">
                      {[routine.classLabel, routine.subtitle]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  )}
                </div>

                {/* Routine Table */}
                {routine.routineType === "EXAM" ? (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr style={{ backgroundColor: routine.themeColor }}>
                          <th className="border border-slate-300 px-2 py-2 text-white font-bold text-center w-10">
                            ক্রম
                          </th>
                          {routine.showDateColumn !== false && (
                            <th className="border border-slate-300 px-2.5 py-2 text-white font-bold text-left">
                              তারিখ ও বার
                            </th>
                          )}
                          <th className="border border-slate-300 px-2.5 py-2 text-white font-bold text-left">
                            সময়
                          </th>
                          <th className="border border-slate-300 px-2.5 py-2 text-white font-bold text-left">
                            শ্রেণি
                          </th>
                          <th className="border border-slate-300 px-2.5 py-2 text-white font-bold text-left">
                            বিষয়
                          </th>
                          {routine.showCodeColumn !== false && (
                            <th className="border border-slate-300 px-2 py-2 text-white font-bold text-center w-14">
                              কোড
                            </th>
                          )}
                          <th className="border border-slate-300 px-2.5 py-2 text-white font-bold text-left">
                            মন্তব্য
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {routine.examRows.map((r, idx) => (
                          <tr
                            key={rowKey(r, idx)}
                            className={idx % 2 === 1 ? "bg-slate-50/80" : "bg-white"}
                          >
                            <td className="border border-slate-300 px-2 py-2 text-center font-bold text-slate-700">
                              {toBnNum(idx + 1)}
                            </td>
                            {routine.showDateColumn !== false && (
                              <td className="border border-slate-300 px-2.5 py-2">
                                <div className="font-bold text-slate-900">
                                  {formatBengaliDate(r.date)}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {r.dayName}
                                </div>
                              </td>
                            )}
                            <td className="border border-slate-300 px-2.5 py-2 text-slate-700">
                              {r.timeSlot}
                            </td>
                            <td className="border border-slate-300 px-2.5 py-2 font-semibold text-slate-800">
                              {r.className}
                            </td>
                            <td className="border border-slate-300 px-2.5 py-2 font-bold text-slate-900">
                              {r.subjectName || "—"}
                            </td>
                            {routine.showCodeColumn !== false && (
                              <td className="border border-slate-300 px-2 py-2 text-center font-bold text-slate-700">
                                {r.subjectCode ? toBnNum(r.subjectCode) : "—"}
                              </td>
                            )}
                            <td className="border border-slate-300 px-2.5 py-2 text-slate-600">
                              {r.note || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-[11px]">
                      <thead>
                        <tr style={{ backgroundColor: routine.themeColor }}>
                          <th className="border border-slate-300 px-2 py-2 text-white font-bold text-left">
                            বার / দিন
                          </th>
                          {routine.classPeriods.map((p) => (
                            <th
                              key={p.id}
                              className="border border-slate-300 px-2 py-2 text-white font-bold text-center"
                            >
                              <div>{p.label}</div>
                              <div className="text-[9.5px] font-medium opacity-90">
                                {p.timeRange}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {routine.classDays.map((day, dIdx) => (
                          <tr
                            key={day}
                            className={dIdx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}
                          >
                            <td
                              className="border border-slate-300 px-2 py-2 font-black whitespace-nowrap"
                              style={{ color: routine.themeColor }}
                            >
                              {day}
                            </td>
                            {routine.classPeriods.map((p) => {
                              if (p.isBreak) {
                                return (
                                  <td
                                    key={p.id}
                                    className="border border-slate-300 px-2 py-2 text-center font-bold bg-amber-50 text-amber-800"
                                  >
                                    বিরতি
                                  </td>
                                );
                              }
                              const cell = routine.classGrid[`${day}::${p.id}`];
                              return (
                                <td
                                  key={p.id}
                                  className="border border-slate-300 px-1.5 py-2 text-center"
                                >
                                  {cell?.subject ? (
                                    <div>
                                      <div className="font-bold text-slate-900">
                                        {cell.subject}
                                      </div>
                                      {cell.teacher && (
                                        <div className="text-[10px] text-slate-500">
                                          {cell.teacher}
                                        </div>
                                      )}
                                      {cell.roomOrClass && (
                                        <div
                                          className="text-[10px] font-semibold"
                                          style={{ color: routine.themeColor }}
                                        >
                                          {cell.roomOrClass}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-slate-300">—</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Instructions Box */}
                {routine.instructions.some((i) => i.trim()) && (
                  <div className="p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 space-y-1">
                    <div
                      className="text-xs font-black"
                      style={{ color: routine.themeColor }}
                    >
                      বিশেষ নির্দেশনাবলি:
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-700">
                      {routine.instructions
                        .filter((i) => i.trim())
                        .map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Signatures Footer */}
              <div className="relative z-10 pt-8 mt-6">
                <div className="flex items-end justify-between gap-4">
                  <div className="w-40 sm:w-48 border-t border-slate-700 pt-1.5 text-center text-[11px] font-bold text-slate-800">
                    {routine.leftSignatureLabel}
                  </div>
                  <div className="w-40 sm:w-48 border-t border-slate-700 pt-1.5 text-center text-[11px] font-bold text-slate-800">
                    {routine.rightSignatureLabel}
                  </div>
                </div>
                <p className="text-center text-[9.5px] text-slate-400 mt-3">
                  Prepared with Nilphamari Cadet Academy Smart Teacher Portal
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function rowKey(row: RoutineExamRow, idx: number): string {
  return row.id || `r-${idx}`;
}
