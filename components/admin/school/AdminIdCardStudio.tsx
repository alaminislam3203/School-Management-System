"use client";

import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import BarcodeBox from "@/components/common/BarcodeBox";
import QrCodeBox from "@/components/common/QrCodeBox";
import SearchableSelect from "@/components/common/SearchableSelect";
import { printPrintableArea } from "@/lib/printHelper";
import {
  FaIdCard,
  FaPrint,
  FaMagnifyingGlass,
  FaXmark,
  FaUsers,
  FaUser,
  FaSliders,
  FaPalette,
  FaBarcode,
  FaFloppyDisk,
  FaRotateLeft,
  FaScissors,
  FaChalkboardUser,
  FaUserShield,
} from "react-icons/fa6";

export type IdCardTemplateId =
  | "h-classic"
  | "h-curve"
  | "h-panel"
  | "h-slant"
  | "h-clean"
  | "h-corner"
  | "h-bar"
  | "v-tower"
  | "v-arc"
  | "v-ribbon"
  | "v-frame"
  | "v-badge"
  | "v-split"
  | "v-corner";

type CardRole = "student" | "teacher" | "guardian";
type BackCodeMode = "barcode" | "qr" | "both";
type PhotoShape = "rounded" | "square" | "circle";
type BatchPrintLayout = "fold" | "grid-front" | "duplex";

interface TemplateMeta {
  id: IdCardTemplateId;
  label: string;
  orientation: "horizontal" | "vertical";
}

const TEMPLATES: TemplateMeta[] = [
  { id: "h-classic", label: "ক্লাসিক আড়াআড়ি", orientation: "horizontal" },
  { id: "h-curve", label: "কার্ভ আড়াআড়ি", orientation: "horizontal" },
  { id: "h-panel", label: "প্যানেল আড়াআড়ি", orientation: "horizontal" },
  { id: "h-slant", label: "স্ল্যান্ট আড়াআড়ি", orientation: "horizontal" },
  { id: "h-clean", label: "ক্লিন আড়াআড়ি", orientation: "horizontal" },
  { id: "h-corner", label: "কর্নার আড়াআড়ি", orientation: "horizontal" },
  { id: "h-bar", label: "বার আড়াআড়ি", orientation: "horizontal" },
  { id: "v-tower", label: "টাওয়ার খাড়া", orientation: "vertical" },
  { id: "v-arc", label: "আর্ক খাড়া", orientation: "vertical" },
  { id: "v-ribbon", label: "রিবন খাড়া", orientation: "vertical" },
  { id: "v-frame", label: "ফ্রেম খাড়া", orientation: "vertical" },
  { id: "v-badge", label: "ব্যাাজ খাড়া", orientation: "vertical" },
  { id: "v-split", label: "স্প্লিট খাড়া", orientation: "vertical" },
  { id: "v-corner", label: "কোণা খাড়া", orientation: "vertical" },
];

const COLOR_SWATCHES = [
  { id: "navy", label: "অক্সফোর্ড নেভি", hex: "#1B2A4A" },
  { id: "maroon", label: "মেরুন লাল", hex: "#6B112B" },
  { id: "green", label: "গাঢ় সবুজ", hex: "#0F5132" },
  { id: "teal", label: "ডিপ টিল", hex: "#0F5E59" },
  { id: "purple", label: "অ্যাকাডেমি পার্পল", hex: "#4C1D95" },
  { id: "blue", label: "রয়্যাল ব্লু", hex: "#1D4ED8" },
  { id: "slate", label: "চারকোল ব্ল্যাক", hex: "#0F172A" },
];

interface StudioSettings {
  templateId: IdCardTemplateId;
  primaryColor: string;
  accentColor: string;
  schoolNameBn: string;
  schoolNameEn: string;
  addressBn: string;
  addressEn: string;
  eiin: string;
  officePhone: string;
  validTill: string;
  shiftLabel: string;
  signerLabelBn: string;
  signerLabelEn: string;
  backNoticeBn: string;
  backNoticeEn: string;
  headingFont: string;
  bodyFont: string;
  backCodeMode: BackCodeMode;
  photoShape: PhotoShape;
  showWatermark: boolean;
  showFather: boolean;
  showClassRoll: boolean;
  showBloodGroup: boolean;
  showMobile: boolean;
  showAddress: boolean;
  showShift: boolean;
  showValidTill: boolean;
  showSignature: boolean;
}

const DEFAULT_SETTINGS: StudioSettings = {
  templateId: "h-classic",
  primaryColor: "#1B2A4A",
  accentColor: "#D4A017",
  schoolNameBn: "নীলফামারী ক্যাডেট একাডেমি",
  schoolNameEn: "Nilphamari Cadet Academy",
  addressBn: "আনন্দবাবুর পুল, নীলফামারী সদর",
  addressEn: "Anandababur Pool, Nilphamari",
  eiin: "134567",
  officePhone: "01723464173",
  validTill: "31 Dec 2026",
  shiftLabel: "Morning Shift",
  signerLabelBn: "প্রতিষ্ঠান প্রধান",
  signerLabelEn: "Head of the Institution",
  backNoticeBn: "এই কার্ডটি কেউ পেয়ে থাকলে অনুগ্রহ করে প্রতিষ্ঠানে জমা দিন।",
  backNoticeEn: "If found, please return this card to the institution.",
  headingFont: "'ShohidTahmidTamin', 'Li Ador Noirrit', sans-serif",
  bodyFont: "'Nikosh', var(--font-hind-siliguri), sans-serif",
  backCodeMode: "barcode",
  photoShape: "rounded",
  showWatermark: true,
  showFather: true,
  showClassRoll: true,
  showBloodGroup: true,
  showMobile: true,
  showAddress: true,
  showShift: true,
  showValidTill: true,
  showSignature: true,
};

const STORAGE_KEY = "nca_id_card_studio_v1";

export function loadSavedIdCardSettings(): StudioSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  } catch {}
  return DEFAULT_SETTINGS;
}

interface CardPerson {
  id: string;
  code: string;
  name: string;
  photo: string;
  fatherOrSub: string;
  classOrDesig: string;
  rollOrDept: string;
  bloodGroup: string;
  mobile: string;
  address: string;
  shift: string;
  role: CardRole;
}

const SAMPLE_PERSON: CardPerson = {
  id: "sample",
  code: "S00001",
  name: "Anika Ahmed",
  photo: "",
  fatherOrSub: "Md. Sakib Ahmed",
  classOrDesig: "Play · A",
  rollOrDept: "1",
  bloodGroup: "O+",
  mobile: "01712000001",
  address: "Anandababur Pool, Nilphamari",
  shift: "Morning Shift",
  role: "student",
};

export function mapStudentToPerson(st: any, role: CardRole = "student"): CardPerson {
  return {
    id: st.id,
    code: st.studentId || `S${String(st.rollNumber || "001").padStart(4, "0")}`,
    name: st.name || st.nameBn || "Student",
    photo: st.photoUrl || st.photo || "",
    fatherOrSub:
      role === "guardian"
        ? `শিক্ষার্থী: ${st.nameBn || st.name || ""}`
        : st.fatherName || "—",
    classOrDesig: `Class ${st.classGrade || ""}${st.section ? ` · ${st.section}` : ""}`,
    rollOrDept: String(st.rollNumber || "—"),
    bloodGroup: st.bloodGroup || "—",
    mobile: st.guardianPhone || st.phone || "—",
    address: st.address || "Nilphamari",
    shift: st.shift || "Morning Shift",
    role,
  };
}

export function mapTeacherToPerson(t: any): CardPerson {
  return {
    id: t.id,
    code: t.teacherId || "T0001",
    name: t.name || t.nameBn || "Teacher",
    photo: t.photo || "",
    fatherOrSub: t.subject || t.qualification || "Academic Faculty",
    classOrDesig: t.designation || "Assistant Teacher",
    rollOrDept: t.department || "Academic",
    bloodGroup: t.bloodGroup || "—",
    mobile: t.phone || "—",
    address: t.address || "Nilphamari",
    shift: "Full Time",
    role: "teacher",
  };
}

function PhotoAvatar({
  photo,
  name,
  shape,
  borderColor,
  sizeClass,
}: {
  photo: string;
  name: string;
  shape: PhotoShape;
  borderColor: string;
  sizeClass: string;
}) {
  const radiusClass =
    shape === "circle"
      ? "rounded-full"
      : shape === "square"
        ? "rounded-none"
        : "rounded-md";

  return (
    <div
      className={`${sizeClass} ${radiusClass} overflow-hidden bg-slate-100 border flex items-center justify-center shrink-0`}
      style={{ borderColor }}
    >
      {photo ? (
        <img src={photo} alt={name} className="w-full h-full object-cover" />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="w-3/4 h-3/4 text-slate-300"
          fill="currentColor"
        >
          <circle cx="32" cy="22" r="12" />
          <path d="M12 56c0-11 9-18 20-18s20 7 20 18H12z" />
        </svg>
      )}
    </div>
  );
}

function CardInfoRows({
  person,
  s,
  compact = false,
  centered = false,
}: {
  person: CardPerson;
  s: StudioSettings;
  compact?: boolean;
  centered?: boolean;
}) {
  const rowCls = compact
    ? "text-[7.2px] leading-[1.32]"
    : "text-[8.2px] leading-[1.36]";
  const lblCls = "text-slate-400 font-semibold";
  const valCls = "text-slate-800 font-bold";

  const firstLabel =
    person.role === "teacher"
      ? "Subject"
      : person.role === "guardian"
        ? "Student"
        : "Father";
  const secondLabel = person.role === "teacher" ? "Desig" : "Class";

  if (centered) {
    return (
      <div
        className={`space-y-0.5 text-center ${rowCls}`}
        style={{ fontFamily: s.bodyFont }}
      >
        {s.showFather && (
          <div className="truncate">
            <span className={lblCls}>{firstLabel} </span>
            <span className={valCls}>{person.fatherOrSub}</span>
          </div>
        )}
        {s.showClassRoll && (
          <div className="truncate">
            <span className={lblCls}>{secondLabel} </span>
            <span className={valCls}>{person.classOrDesig}</span>
            {person.role !== "teacher" && (
              <>
                <span className={`${lblCls} ml-1.5`}>Roll </span>
                <span className={valCls}>{person.rollOrDept}</span>
              </>
            )}
          </div>
        )}
        {s.showBloodGroup && person.bloodGroup && person.bloodGroup !== "—" && (
          <div>
            <span className={lblCls}>Blood </span>
            <span className="text-rose-700 font-black">
              {person.bloodGroup}
            </span>
          </div>
        )}
        {s.showMobile && (
          <div>
            <span className={lblCls}>Mobile </span>
            <span className={valCls}>{person.mobile}</span>
          </div>
        )}
        {s.showAddress && (
          <div className="line-clamp-2 text-[7px] text-slate-600 font-semibold px-1">
            {person.address}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`space-y-[1.5px] ${rowCls}`}
      style={{ fontFamily: s.bodyFont }}
    >
      {s.showFather && (
        <div className="grid grid-cols-[40px_1fr] gap-1 items-baseline">
          <span className={lblCls}>{firstLabel}</span>
          <span className={`${valCls} truncate`}>{person.fatherOrSub}</span>
        </div>
      )}
      {s.showClassRoll && (
        <div className="grid grid-cols-[40px_1fr] gap-1 items-baseline">
          <span className={lblCls}>{secondLabel}</span>
          <div className="flex items-baseline justify-between gap-2 truncate">
            <span className={`${valCls} truncate`}>{person.classOrDesig}</span>
            {person.role !== "teacher" && (
              <span className="shrink-0">
                <span className={lblCls}>Roll </span>
                <span className={valCls}>{person.rollOrDept}</span>
              </span>
            )}
          </div>
        </div>
      )}
      {s.showBloodGroup && person.bloodGroup && person.bloodGroup !== "—" && (
        <div className="grid grid-cols-[40px_1fr] gap-1 items-baseline">
          <span className={lblCls}>Blood</span>
          <span className="text-rose-700 font-black">{person.bloodGroup}</span>
        </div>
      )}
      {s.showMobile && (
        <div className="grid grid-cols-[40px_1fr] gap-1 items-baseline">
          <span className={lblCls}>Mobile</span>
          <span className={valCls}>{person.mobile}</span>
        </div>
      )}
      {s.showAddress && (
        <div className="grid grid-cols-[40px_1fr] gap-1 items-start">
          <span className={lblCls}>Address</span>
          <span className={`${valCls} line-clamp-2 leading-[1.22]`}>
            {person.address}
          </span>
        </div>
      )}
    </div>
  );
}

export function IdCardFront({
  person,
  s,
  templateId,
  mini = false,
}: {
  person: CardPerson;
  s: StudioSettings;
  templateId?: IdCardTemplateId;
  mini?: boolean;
}) {
  const tpl = templateId || s.templateId;
  const meta = TEMPLATES.find((t) => t.id === tpl) || TEMPLATES[0];
  const isVert = meta.orientation === "vertical";
  const roleTitle =
    person.role === "teacher"
      ? "TEACHER ID CARD"
      : person.role === "guardian"
        ? "GUARDIAN PASS"
        : "STUDENT ID CARD";

  const sizeClass = isVert ? "w-[53mm] h-[87mm]" : "w-[87mm] h-[53mm]";
  const pColor = s.primaryColor;
  const aColor = s.accentColor;

  const Watermark = s.showWatermark ? (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] z-0">
      <img src="/logo.png" alt="" className="w-24 h-24 object-contain" />
    </div>
  ) : null;

  const IdPill = ({
    bg = pColor,
    text = "#ffffff",
    outlined = false,
  }: {
    bg?: string;
    text?: string;
    outlined?: boolean;
  }) => (
    <div
      className="px-2.5 py-[1.5px] rounded text-[8px] font-mono font-black tracking-wider inline-block"
      style={
        outlined
          ? {
              border: `1.2px solid ${bg}`,
              color: bg,
              backgroundColor: "#ffffff",
            }
          : { backgroundColor: bg, color: text }
      }
    >
      {person.code}
    </div>
  );

  // HORIZONTAL TEMPLATES
  if (!isVert) {
    if (tpl === "h-panel") {
      return (
        <div
          className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex select-none`}
        >
          {Watermark}
          <div
            className="w-[33%] h-full flex flex-col items-center justify-center gap-2 p-2 shrink-0 relative z-10"
            style={{
              backgroundColor: pColor,
              borderRight: `2.5px solid ${aColor}`,
            }}
          >
            <PhotoAvatar
              photo={person.photo}
              name={person.name}
              shape={s.photoShape}
              borderColor="#ffffff"
              sizeClass="w-[21mm] h-[25mm]"
            />
            <IdPill bg="#ffffff" text={pColor} />
          </div>
          <div className="flex-1 p-2.5 flex flex-col justify-between relative z-10 min-w-0">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-1.5">
              <img
                src="/logo.png"
                alt=""
                className="w-7 h-7 rounded-full object-contain bg-white border border-slate-200 p-0.5 shrink-0"
              />
              <div className="min-w-0">
                <div
                  className="text-[10.5px] font-black text-slate-900 truncate"
                  style={{ fontFamily: s.headingFont }}
                >
                  {s.schoolNameEn}
                </div>
                <div className="text-[7px] text-slate-500 truncate">
                  {s.addressEn}
                </div>
              </div>
            </div>
            <div className="space-y-1 my-auto">
              <div
                className="text-[11px] font-black truncate"
                style={{ color: pColor, fontFamily: s.headingFont }}
              >
                {person.name}
              </div>
              <CardInfoRows person={person} s={s} compact={mini} />
            </div>
            <div className="flex items-center justify-between text-[6.5px] font-bold pt-1 border-t border-slate-100 text-slate-600">
              <span style={{ color: pColor }}>{roleTitle}</span>
              {s.showShift && <span>{person.shift || s.shiftLabel}</span>}
              {s.showValidTill && <span>Valid till {s.validTill}</span>}
            </div>
          </div>
        </div>
      );
    }

    if (tpl === "h-curve") {
      return (
        <div
          className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
        >
          {Watermark}
          <div className="relative h-[15mm] shrink-0 z-10">
            <svg
              viewBox="0 0 330 60"
              preserveAspectRatio="none"
              className="w-full h-full block"
            >
              <path d="M0 0 H330 V42 Q165 65 0 42 Z" fill={aColor} />
              <path d="M0 0 H330 V37 Q165 60 0 37 Z" fill={pColor} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center gap-2 px-3 pb-1.5">
              <img
                src="/logo.png"
                alt=""
                className="w-7 h-7 rounded-full bg-white p-0.5 object-contain shrink-0"
              />
              <div className="text-white min-w-0">
                <div
                  className="text-[10.5px] font-black leading-tight truncate"
                  style={{ fontFamily: s.headingFont }}
                >
                  {s.schoolNameEn}
                </div>
                <div className="text-[7px] text-white/80 truncate">
                  {s.addressEn}
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 px-3 py-1.5 flex items-center gap-2.5 relative z-10 min-h-0">
            <div className="flex-1 min-w-0 space-y-1">
              <div
                className="text-[11px] font-black border-b border-slate-200 pb-0.5 truncate"
                style={{ color: pColor, fontFamily: s.headingFont }}
              >
                {person.name}
              </div>
              <CardInfoRows person={person} s={s} compact={mini} />
            </div>
            <div className="flex flex-col items-center gap-1 shrink-0">
              <PhotoAvatar
                photo={person.photo}
                name={person.name}
                shape={s.photoShape}
                borderColor={aColor}
                sizeClass="w-[19mm] h-[22mm]"
              />
              <IdPill />
            </div>
          </div>

          <div className="px-3 py-1 border-t border-slate-200 flex items-center justify-between text-[6.8px] font-bold text-slate-700 relative z-10">
            <span style={{ color: pColor }}>{roleTitle}</span>
            {s.showShift && <span>{person.shift || s.shiftLabel}</span>}
            {s.showValidTill && <span>Valid till {s.validTill}</span>}
          </div>
        </div>
      );
    }

    if (tpl === "h-slant") {
      return (
        <div
          className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
        >
          {Watermark}
          <div className="relative h-[13.5mm] shrink-0 z-10">
            <svg
              viewBox="0 0 330 54"
              preserveAspectRatio="none"
              className="w-full h-full block"
            >
              <polygon points="0,0 330,0 330,36 0,52" fill={aColor} />
              <polygon points="0,0 330,0 330,32 0,48" fill={pColor} />
            </svg>
            <div className="absolute inset-0 flex items-center gap-2 px-3 pb-1.5">
              <img
                src="/logo.png"
                alt=""
                className="w-7 h-7 rounded-full bg-white p-0.5 object-contain shrink-0"
              />
              <div className="text-white min-w-0">
                <div
                  className="text-[10.5px] font-black leading-tight truncate"
                  style={{ fontFamily: s.headingFont }}
                >
                  {s.schoolNameEn}
                </div>
                <div className="text-[7px] text-white/80 truncate">
                  {s.addressEn}
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 px-3 py-1 flex items-center gap-2.5 relative z-10 min-h-0">
            <div className="flex flex-col items-center gap-1 shrink-0">
              <PhotoAvatar
                photo={person.photo}
                name={person.name}
                shape={s.photoShape}
                borderColor={pColor}
                sizeClass="w-[19mm] h-[22mm]"
              />
              <IdPill />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div
                className="text-[11px] font-black border-b border-slate-200 pb-0.5 truncate"
                style={{ color: pColor, fontFamily: s.headingFont }}
              >
                {person.name}
              </div>
              <CardInfoRows person={person} s={s} compact={mini} />
            </div>
          </div>

          <div
            className="px-3 py-1 text-white flex items-center justify-between text-[6.8px] font-bold relative z-10"
            style={{ backgroundColor: pColor }}
          >
            <span>{roleTitle}</span>
            {s.showShift && <span>{person.shift || s.shiftLabel}</span>}
            {s.showValidTill && <span>Valid till {s.validTill}</span>}
          </div>
        </div>
      );
    }

    if (tpl === "h-clean") {
      return (
        <div
          className={`${sizeClass} bg-white rounded-xl p-1.5 relative shadow-sm flex flex-col select-none`}
          style={{ border: `2px solid ${pColor}` }}
        >
          {Watermark}
          <div
            className="flex-1 rounded-lg p-2 flex flex-col justify-between relative z-10"
            style={{ border: `1px solid ${aColor}` }}
          >
            <div
              className="flex items-center justify-center gap-2 border-b pb-1"
              style={{ borderColor: aColor }}
            >
              <img
                src="/logo.png"
                alt=""
                className="w-6 h-6 rounded-full object-contain shrink-0"
              />
              <div className="min-w-0">
                <div
                  className="text-[10.5px] font-black truncate"
                  style={{ color: pColor, fontFamily: s.headingFont }}
                >
                  {s.schoolNameEn}
                </div>
                <div className="text-[6.8px] text-slate-500 truncate">
                  {s.addressEn}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 my-auto">
              <div className="flex flex-col items-center gap-1 shrink-0">
                <PhotoAvatar
                  photo={person.photo}
                  name={person.name}
                  shape={s.photoShape}
                  borderColor={pColor}
                  sizeClass="w-[18mm] h-[21mm]"
                />
                <IdPill />
              </div>
              <div className="flex-1 min-w-0 space-y-0.5">
                <div
                  className="text-[10.5px] font-black truncate"
                  style={{ color: pColor, fontFamily: s.headingFont }}
                >
                  {person.name}
                </div>
                <CardInfoRows person={person} s={s} compact={mini} />
              </div>
            </div>
            <div className="flex items-center justify-between text-[6.5px] font-bold text-slate-600 border-t border-slate-200 pt-0.5">
              <span style={{ color: pColor }}>{roleTitle}</span>
              {s.showShift && <span>{person.shift || s.shiftLabel}</span>}
              {s.showValidTill && <span>Valid till {s.validTill}</span>}
            </div>
          </div>
        </div>
      );
    }

    if (tpl === "h-corner") {
      return (
        <div
          className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between p-2.5 select-none`}
        >
          {Watermark}
          <svg
            viewBox="0 0 80 80"
            className="w-12 h-12 absolute top-0 right-0 pointer-events-none"
          >
            <polygon points="15,0 80,0 80,65" fill={pColor} />
            <polygon points="0,0 15,0 80,65 80,75" fill={aColor} />
          </svg>
          <svg
            viewBox="0 0 80 80"
            className="w-12 h-12 absolute bottom-0 left-0 pointer-events-none"
          >
            <polygon points="0,15 0,80 65,80" fill={pColor} />
            <polygon points="0,5 65,80 75,80 0,15" fill={aColor} />
          </svg>

          <div className="flex items-center justify-center gap-2 relative z-10 pr-6">
            <img
              src="/logo.png"
              alt=""
              className="w-6 h-6 rounded-full object-contain shrink-0"
            />
            <div className="min-w-0">
              <div
                className="text-[10.5px] font-black truncate"
                style={{ color: pColor, fontFamily: s.headingFont }}
              >
                {s.schoolNameEn}
              </div>
              <div className="text-[6.8px] text-slate-500 truncate">
                {s.addressEn}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 relative z-10 my-auto">
            <div className="flex flex-col items-center gap-1 shrink-0">
              <PhotoAvatar
                photo={person.photo}
                name={person.name}
                shape="circle"
                borderColor={aColor}
                sizeClass="w-[19mm] h-[19mm]"
              />
              <IdPill />
            </div>
            <div className="flex-1 min-w-0 space-y-0.5">
              <div
                className="text-[10.5px] font-black border-b border-slate-200 pb-0.5 truncate"
                style={{ color: pColor, fontFamily: s.headingFont }}
              >
                {person.name}
              </div>
              <CardInfoRows person={person} s={s} compact={mini} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 text-[6.5px] font-bold text-slate-600 relative z-10">
            <span style={{ color: pColor }}>{roleTitle}</span>
            {s.showShift && <span>{person.shift || s.shiftLabel}</span>}
            {s.showValidTill && <span>Valid till {s.validTill}</span>}
          </div>
        </div>
      );
    }

    if (tpl === "h-bar") {
      return (
        <div
          className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex select-none`}
        >
          {Watermark}
          <div
            className="w-[4.5mm] h-full shrink-0"
            style={{ backgroundColor: pColor }}
          />
          <div
            className="w-[1mm] h-full shrink-0"
            style={{ backgroundColor: aColor }}
          />
          <div className="flex-1 p-2.5 flex flex-col justify-between relative z-10 min-w-0">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
              <img
                src="/logo.png"
                alt=""
                className="w-6 h-6 rounded-full object-contain shrink-0"
              />
              <div className="min-w-0">
                <div
                  className="text-[10.5px] font-black truncate"
                  style={{ color: pColor, fontFamily: s.headingFont }}
                >
                  {s.schoolNameEn}
                </div>
                <div className="text-[6.8px] text-slate-500 truncate">
                  {s.addressEn}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 my-auto">
              <div className="flex flex-col items-center gap-1 shrink-0">
                <PhotoAvatar
                  photo={person.photo}
                  name={person.name}
                  shape={s.photoShape}
                  borderColor={pColor}
                  sizeClass="w-[18mm] h-[21mm]"
                />
                <IdPill />
              </div>
              <div className="flex-1 min-w-0 space-y-0.5">
                <div
                  className="text-[10.5px] font-black truncate"
                  style={{ color: pColor, fontFamily: s.headingFont }}
                >
                  {person.name}
                </div>
                <CardInfoRows person={person} s={s} compact={mini} />
              </div>
            </div>
            <div className="flex items-center justify-between text-[6.5px] font-bold text-slate-600 border-t border-slate-100 pt-0.5">
              <span style={{ color: pColor }}>{roleTitle}</span>
              {s.showShift && <span>{person.shift || s.shiftLabel}</span>}
              {s.showValidTill && <span>Valid till {s.validTill}</span>}
            </div>
          </div>
        </div>
      );
    }

    // Default: h-classic
    return (
      <div
        className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
      >
        {Watermark}
        <div
          className="px-3 py-1.5 flex items-center justify-center gap-2 relative z-10"
          style={{
            backgroundColor: pColor,
            borderBottom: `2px solid ${aColor}`,
          }}
        >
          <img
            src="/logo.png"
            alt=""
            className="w-7 h-7 rounded-full bg-white p-0.5 object-contain shrink-0"
          />
          <div className="text-white min-w-0">
            <div
              className="text-[10.5px] font-black leading-tight truncate"
              style={{ fontFamily: s.headingFont }}
            >
              {s.schoolNameEn}
            </div>
            <div className="text-[7px] text-white/80 truncate">
              {s.addressEn}
            </div>
          </div>
        </div>

        <div className="flex-1 px-3 py-1.5 flex items-center gap-2.5 relative z-10 min-h-0">
          <div className="flex flex-col items-center gap-1 shrink-0">
            <PhotoAvatar
              photo={person.photo}
              name={person.name}
              shape={s.photoShape}
              borderColor={pColor}
              sizeClass="w-[19mm] h-[22mm]"
            />
            <IdPill />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div
              className="text-[11px] font-black border-b border-slate-200 pb-0.5 truncate"
              style={{ color: pColor, fontFamily: s.headingFont }}
            >
              {person.name}
            </div>
            <CardInfoRows person={person} s={s} compact={mini} />
          </div>
        </div>

        <div
          className="px-3 py-1 text-white flex items-center justify-between text-[6.8px] font-bold relative z-10"
          style={{ backgroundColor: pColor }}
        >
          <span>{roleTitle}</span>
          {s.showShift && <span>{person.shift || s.shiftLabel}</span>}
          {s.showValidTill && <span>Valid till {s.validTill}</span>}
        </div>
      </div>
    );
  }

  // VERTICAL TEMPLATES
  if (tpl === "v-arc") {
    return (
      <div
        className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
      >
        {Watermark}
        <div className="relative h-[22mm] shrink-0 z-10">
          <svg
            viewBox="0 0 200 84"
            preserveAspectRatio="none"
            className="w-full h-full block"
          >
            <path d="M0 0 H200 V58 Q100 84 0 58 Z" fill={aColor} />
            <path d="M0 0 H200 V54 Q100 80 0 54 Z" fill={pColor} />
          </svg>
          <div className="absolute top-2 inset-x-2 flex items-center justify-center gap-1.5">
            <img
              src="/logo.png"
              alt=""
              className="w-6 h-6 rounded-full bg-white p-0.5 object-contain shrink-0"
            />
            <div className="text-white min-w-0">
              <div
                className="text-[9.5px] font-black leading-tight truncate"
                style={{ fontFamily: s.headingFont }}
              >
                {s.schoolNameEn}
              </div>
              <div className="text-[6.5px] text-white/80 truncate">
                {s.addressEn}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 px-2.5 -mt-8 flex flex-col items-center justify-center gap-1.5 relative z-20">
          <PhotoAvatar
            photo={person.photo}
            name={person.name}
            shape="circle"
            borderColor={aColor}
            sizeClass="w-[21mm] h-[21mm]"
          />
          <IdPill bg={aColor} text="#ffffff" />
          <div
            className="text-[11px] font-black text-center leading-tight truncate w-full"
            style={{ color: pColor, fontFamily: s.headingFont }}
          >
            {person.name}
          </div>
          <CardInfoRows person={person} s={s} compact={mini} centered />
        </div>

        <div
          className="px-2 py-1.5 border-t text-center text-[6.5px] font-bold text-slate-600 relative z-10"
          style={{ borderColor: aColor }}
        >
          <div style={{ color: pColor }}>{roleTitle}</div>
          {s.showValidTill && <div>Valid till {s.validTill}</div>}
        </div>
      </div>
    );
  }

  if (tpl === "v-ribbon") {
    return (
      <div
        className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
      >
        {Watermark}
        <div className="px-2 pt-2.5 pb-1.5 flex items-center justify-center gap-1.5 relative z-10">
          <img
            src="/logo.png"
            alt=""
            className="w-6 h-6 rounded-full object-contain shrink-0"
          />
          <div className="min-w-0">
            <div
              className="text-[9.5px] font-black leading-tight truncate"
              style={{ color: pColor, fontFamily: s.headingFont }}
            >
              {s.schoolNameEn}
            </div>
            <div className="text-[6.5px] text-slate-500 truncate">
              {s.addressEn}
            </div>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center py-1 z-10">
          <div
            className="absolute inset-x-0 h-[12mm] top-1/2 -translate-y-1/2"
            style={{ backgroundColor: pColor }}
          />
          <div className="relative z-10">
            <PhotoAvatar
              photo={person.photo}
              name={person.name}
              shape={s.photoShape}
              borderColor="#ffffff"
              sizeClass="w-[20mm] h-[23mm]"
            />
          </div>
        </div>

        <div className="flex-1 px-2.5 py-1 flex flex-col items-center justify-center gap-1 relative z-10">
          <IdPill />
          <div
            className="text-[11px] font-black text-center truncate w-full"
            style={{ color: pColor, fontFamily: s.headingFont }}
          >
            {person.name}
          </div>
          <CardInfoRows person={person} s={s} compact={mini} centered />
        </div>

        <div
          className="px-2 py-1.5 text-center text-white text-[6.5px] font-bold relative z-10"
          style={{ backgroundColor: pColor }}
        >
          <div>{roleTitle}</div>
          {s.showValidTill && (
            <div className="text-white/80">Valid till {s.validTill}</div>
          )}
        </div>
      </div>
    );
  }

  if (tpl === "v-frame") {
    return (
      <div
        className={`${sizeClass} bg-white rounded-xl p-1.5 relative shadow-sm flex flex-col select-none`}
        style={{ border: `2px solid ${pColor}` }}
      >
        {Watermark}
        <div
          className="flex-1 rounded-lg p-2 flex flex-col justify-between relative z-10"
          style={{ border: `1.2px solid ${aColor}` }}
        >
          <div
            className="flex items-center justify-center gap-1.5 border-b pb-1"
            style={{ borderColor: aColor }}
          >
            <img
              src="/logo.png"
              alt=""
              className="w-6 h-6 rounded-full object-contain shrink-0"
            />
            <div className="min-w-0">
              <div
                className="text-[9.5px] font-black truncate"
                style={{ color: pColor, fontFamily: s.headingFont }}
              >
                {s.schoolNameEn}
              </div>
              <div className="text-[6.5px] text-slate-500 truncate">
                {s.addressEn}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-1.5 my-auto">
            <PhotoAvatar
              photo={person.photo}
              name={person.name}
              shape={s.photoShape}
              borderColor={pColor}
              sizeClass="w-[20mm] h-[23mm]"
            />
            <IdPill outlined />
            <div
              className="text-[11px] font-black text-center truncate w-full"
              style={{ color: pColor, fontFamily: s.headingFont }}
            >
              {person.name}
            </div>
            <CardInfoRows person={person} s={s} compact={mini} centered />
          </div>

          <div className="text-center text-[6.5px] font-bold text-slate-600 border-t border-slate-200 pt-1">
            <div style={{ color: pColor }}>{roleTitle}</div>
            {s.showValidTill && <div>Valid till {s.validTill}</div>}
          </div>
        </div>
      </div>
    );
  }

  if (tpl === "v-badge") {
    return (
      <div
        className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
      >
        {Watermark}
        <div
          className="px-2 pt-3 pb-6 flex flex-col items-center gap-2 relative z-10"
          style={{ backgroundColor: `${pColor}12` }}
        >
          <div className="flex items-center justify-center gap-1.5 w-full">
            <img
              src="/logo.png"
              alt=""
              className="w-6 h-6 rounded-full object-contain shrink-0"
            />
            <div className="min-w-0">
              <div
                className="text-[9.5px] font-black truncate"
                style={{ color: pColor, fontFamily: s.headingFont }}
              >
                {s.schoolNameEn}
              </div>
              <div className="text-[6.5px] text-slate-500 truncate">
                {s.addressEn}
              </div>
            </div>
          </div>
          <PhotoAvatar
            photo={person.photo}
            name={person.name}
            shape={s.photoShape}
            borderColor={pColor}
            sizeClass="w-[20mm] h-[23mm]"
          />
        </div>

        <div className="flex-1 px-2.5 -mt-4 flex flex-col items-center justify-start gap-1 relative z-20">
          <IdPill />
          <div
            className="text-[11px] font-black text-center truncate w-full"
            style={{ color: pColor, fontFamily: s.headingFont }}
          >
            {person.name}
          </div>
          <CardInfoRows person={person} s={s} compact={mini} centered />
        </div>

        <div
          className="px-2 py-1.5 text-center text-white text-[6.5px] font-bold relative z-10"
          style={{ backgroundColor: pColor, borderTop: `2px solid ${aColor}` }}
        >
          <div>{roleTitle}</div>
          {s.showValidTill && (
            <div className="text-white/80">Valid till {s.validTill}</div>
          )}
        </div>
      </div>
    );
  }

  if (tpl === "v-split") {
    return (
      <div
        className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
      >
        {Watermark}
        <div className="relative h-[24mm] shrink-0 z-10">
          <svg
            viewBox="0 0 200 90"
            preserveAspectRatio="none"
            className="w-full h-full block"
          >
            <polygon points="0,0 200,0 200,56 0,76" fill={aColor} />
            <polygon points="0,0 200,0 200,52 0,72" fill={pColor} />
          </svg>
          <div className="absolute top-2 inset-x-2 flex items-center justify-center gap-1.5">
            <img
              src="/logo.png"
              alt=""
              className="w-6 h-6 rounded-full bg-white p-0.5 object-contain shrink-0"
            />
            <div className="text-white min-w-0">
              <div
                className="text-[9.5px] font-black leading-tight truncate"
                style={{ fontFamily: s.headingFont }}
              >
                {s.schoolNameEn}
              </div>
              <div className="text-[6.5px] text-white/80 truncate">
                {s.addressEn}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 px-2.5 -mt-10 flex flex-col items-center justify-center gap-1.5 relative z-20">
          <PhotoAvatar
            photo={person.photo}
            name={person.name}
            shape={s.photoShape}
            borderColor="#ffffff"
            sizeClass="w-[20mm] h-[23mm]"
          />
          <IdPill bg={aColor} text="#ffffff" />
          <div
            className="text-[11px] font-black text-center truncate w-full"
            style={{ color: pColor, fontFamily: s.headingFont }}
          >
            {person.name}
          </div>
          <CardInfoRows person={person} s={s} compact={mini} centered />
        </div>

        <div className="px-2 py-1.5 text-center border-t border-slate-200 text-[6.5px] font-bold text-slate-600 relative z-10">
          <div style={{ color: pColor }}>{roleTitle}</div>
          {s.showValidTill && <div>Valid till {s.validTill}</div>}
        </div>
      </div>
    );
  }

  if (tpl === "v-corner") {
    return (
      <div
        className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between p-2.5 select-none`}
      >
        {Watermark}
        <svg
          viewBox="0 0 80 80"
          className="w-12 h-12 absolute top-0 right-0 pointer-events-none"
        >
          <polygon points="15,0 80,0 80,65" fill={pColor} />
          <polygon points="0,0 15,0 80,65 80,75" fill={aColor} />
        </svg>
        <svg
          viewBox="0 0 80 80"
          className="w-12 h-12 absolute bottom-0 left-0 pointer-events-none"
        >
          <polygon points="0,15 0,80 65,80" fill={pColor} />
          <polygon points="0,5 65,80 75,80 0,15" fill={aColor} />
        </svg>

        <div className="flex flex-col items-center text-center pt-1 relative z-10">
          <img
            src="/logo.png"
            alt=""
            className="w-6 h-6 rounded-full object-contain mb-0.5"
          />
          <div
            className="text-[9.5px] font-black truncate w-full"
            style={{ color: pColor, fontFamily: s.headingFont }}
          >
            {s.schoolNameEn}
          </div>
          <div className="text-[6.5px] text-slate-500 truncate w-full">
            {s.addressEn}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5 relative z-10 my-auto">
          <PhotoAvatar
            photo={person.photo}
            name={person.name}
            shape="circle"
            borderColor={pColor}
            sizeClass="w-[20mm] h-[20mm]"
          />
          <IdPill bg={aColor} text="#ffffff" />
          <div
            className="text-[11px] font-black text-center truncate w-full"
            style={{ color: pColor, fontFamily: s.headingFont }}
          >
            {person.name}
          </div>
          <CardInfoRows person={person} s={s} compact={mini} centered />
        </div>

        <div className="text-center text-[6.5px] font-bold text-slate-600 relative z-10">
          <div style={{ color: pColor }}>{roleTitle}</div>
          {s.showValidTill && <div>Valid till {s.validTill}</div>}
        </div>
      </div>
    );
  }

  // Default Vertical: v-tower
  return (
    <div
      className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
    >
      {Watermark}
      <div
        className="px-2.5 py-2 flex items-center justify-center gap-1.5 relative z-10"
        style={{ backgroundColor: pColor, borderBottom: `2px solid ${aColor}` }}
      >
        <img
          src="/logo.png"
          alt=""
          className="w-6 h-6 rounded-full bg-white p-0.5 object-contain shrink-0"
        />
        <div className="text-white min-w-0">
          <div
            className="text-[9.5px] font-black leading-tight truncate"
            style={{ fontFamily: s.headingFont }}
          >
            {s.schoolNameEn}
          </div>
          <div className="text-[6.5px] text-white/80 truncate">
            {s.addressEn}
          </div>
        </div>
      </div>

      <div className="flex-1 px-2.5 py-1.5 flex flex-col items-center justify-center gap-1.5 relative z-10">
        <PhotoAvatar
          photo={person.photo}
          name={person.name}
          shape={s.photoShape}
          borderColor={pColor}
          sizeClass="w-[20mm] h-[23mm]"
        />
        <IdPill />
        <div
          className="text-[11px] font-black text-center truncate w-full"
          style={{ color: pColor, fontFamily: s.headingFont }}
        >
          {person.name}
        </div>
        <CardInfoRows person={person} s={s} compact={mini} centered />
      </div>

      <div
        className="px-2 py-1.5 text-center text-white text-[6.5px] font-bold relative z-10"
        style={{ backgroundColor: pColor }}
      >
        <div>{roleTitle}</div>
        {s.showValidTill && (
          <div className="text-white/80">Valid till {s.validTill}</div>
        )}
      </div>
    </div>
  );
}

export function IdCardBack({
  person,
  s,
  origin,
}: {
  person: CardPerson;
  s: StudioSettings;
  origin: string;
}) {
  const meta = TEMPLATES.find((t) => t.id === s.templateId) || TEMPLATES[0];
  const isVert = meta.orientation === "vertical";
  const sizeClass = isVert ? "w-[53mm] h-[87mm]" : "w-[87mm] h-[53mm]";
  const pColor = s.primaryColor;
  const aColor = s.accentColor;

  const verifyUrl = `${origin}/verify/id-card?id=${encodeURIComponent(
    person.code,
  )}&role=${encodeURIComponent(person.role)}&name=${encodeURIComponent(
    person.name,
  )}&cls=${encodeURIComponent(person.classOrDesig)}&valid=${encodeURIComponent(s.validTill)}`;

  if (!isVert) {
    return (
      <div
        className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
        style={{
          borderTop: `4px solid ${pColor}`,
          borderBottom: `4px solid ${pColor}`,
        }}
      >
        <div
          className="h-[1.5px] w-full shrink-0"
          style={{ backgroundColor: aColor }}
        />
        <div className="flex-1 px-3 py-1.5 flex flex-col justify-between relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="text-right flex-1 min-w-0">
              <div
                className="text-[9.5px] font-black truncate"
                style={{ color: pColor, fontFamily: s.headingFont }}
              >
                {s.schoolNameBn}
              </div>
              <div className="text-[6.5px] text-slate-500 truncate">
                {s.addressBn}
              </div>
              <div className="text-[6.5px] text-slate-500">EIIN: {s.eiin}</div>
            </div>
            <img
              src="/logo.png"
              alt=""
              className="w-8 h-8 rounded-full border border-slate-200 p-0.5 object-contain bg-white shrink-0"
            />
            <div className="text-left flex-1 min-w-0">
              <div
                className="text-[9.5px] font-black truncate"
                style={{ color: pColor, fontFamily: s.headingFont }}
              >
                {s.schoolNameEn}
              </div>
              <div className="text-[6.5px] text-slate-500 truncate">
                {s.addressEn}
              </div>
              <div className="text-[6.5px] text-slate-500">EIIN: {s.eiin}</div>
            </div>
          </div>

          {/* Notice */}
          <div className="bg-slate-100/90 rounded-lg px-2 py-1 text-center border border-slate-200/70">
            <div className="text-[7px] font-bold text-slate-700 leading-tight">
              {s.backNoticeBn}
            </div>
            <div className="text-[6.5px] text-slate-500 leading-tight">
              {s.backNoticeEn}
            </div>
          </div>

          {/* Bottom Row */}
          <div className="flex items-end justify-between gap-2">
            <div className="space-y-0.5 text-[7px] shrink-0">
              <div>
                <div className="text-[6px] text-slate-400">
                  জরুরি · Emergency
                </div>
                <div className="font-bold text-slate-800">{person.mobile}</div>
              </div>
              <div>
                <div className="text-[6px] text-slate-400">অফিস · Office</div>
                <div className="font-bold text-slate-800">{s.officePhone}</div>
              </div>
              {s.showValidTill && (
                <div>
                  <div className="text-[6px] text-slate-400">
                    মেয়াদ · Valid till
                  </div>
                  <div className="font-bold text-slate-800">{s.validTill}</div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-1.5 flex-1 min-w-0">
              {(s.backCodeMode === "barcode" || s.backCodeMode === "both") && (
                <div
                  className={
                    s.backCodeMode === "both" ? "w-[22mm]" : "w-[32mm]"
                  }
                >
                  <BarcodeBox value={person.code} height={28} />
                </div>
              )}
              {(s.backCodeMode === "qr" || s.backCodeMode === "both") && (
                <QrCodeBox value={verifyUrl} size={40} />
              )}
            </div>

            {s.showSignature && (
              <div className="w-[21mm] text-center border-t border-slate-600 pt-0.5 shrink-0">
                <div className="text-[7px] font-bold text-slate-800">
                  {s.signerLabelBn}
                </div>
                <div className="text-[6px] text-slate-500 leading-tight">
                  {s.signerLabelEn}
                </div>
              </div>
            )}
          </div>
        </div>
        <div
          className="h-[1.5px] w-full shrink-0"
          style={{ backgroundColor: aColor }}
        />
      </div>
    );
  }

  // Vertical Back
  return (
    <div
      className={`${sizeClass} bg-white rounded-xl overflow-hidden relative shadow-sm border border-slate-200 flex flex-col justify-between select-none`}
      style={{
        borderTop: `4px solid ${pColor}`,
        borderBottom: `4px solid ${pColor}`,
      }}
    >
      <div
        className="h-[1.5px] w-full shrink-0"
        style={{ backgroundColor: aColor }}
      />
      <div className="flex-1 p-2.5 flex flex-col justify-between text-center">
        <div className="space-y-0.5">
          <img
            src="/logo.png"
            alt=""
            className="w-7 h-7 rounded-full border border-slate-200 p-0.5 object-contain mx-auto"
          />
          <div
            className="text-[8.5px] font-black leading-tight"
            style={{ color: pColor, fontFamily: s.headingFont }}
          >
            {s.schoolNameBn}
          </div>
          <div className="text-[6px] text-slate-500">{s.addressBn}</div>
          <div
            className="text-[8px] font-black leading-tight"
            style={{ color: pColor, fontFamily: s.headingFont }}
          >
            {s.schoolNameEn}
          </div>
          <div className="text-[6px] text-slate-500">EIIN: {s.eiin}</div>
        </div>

        <div className="bg-slate-100 rounded-md p-1.5 border border-slate-200/70">
          <div className="text-[6.5px] font-bold text-slate-700 leading-tight">
            {s.backNoticeBn}
          </div>
          <div className="text-[6px] text-slate-500 leading-tight mt-0.5">
            {s.backNoticeEn}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1 text-[6px]">
          <div>
            <div className="text-slate-400">Emergency</div>
            <div className="font-bold text-slate-800 truncate">
              {person.mobile}
            </div>
          </div>
          <div>
            <div className="text-slate-400">Office</div>
            <div className="font-bold text-slate-800 truncate">
              {s.officePhone}
            </div>
          </div>
          <div>
            <div className="text-slate-400">Valid till</div>
            <div className="font-bold text-slate-800 truncate">
              {s.validTill}
            </div>
          </div>
        </div>

        {s.showSignature && (
          <div className="pt-2 mx-auto w-3/4 border-t border-slate-500 text-[6px] text-slate-700 font-bold">
            {s.signerLabelBn} · {s.signerLabelEn}
          </div>
        )}

        <div className="flex items-center justify-center gap-2 pt-0.5">
          {(s.backCodeMode === "barcode" || s.backCodeMode === "both") && (
            <div
              className={s.backCodeMode === "both" ? "w-[24mm]" : "w-[36mm]"}
            >
              <BarcodeBox value={person.code} height={24} />
            </div>
          )}
          {(s.backCodeMode === "qr" || s.backCodeMode === "both") && (
            <QrCodeBox value={verifyUrl} size={36} />
          )}
        </div>
      </div>
      <div
        className="h-[1.5px] w-full shrink-0"
        style={{ backgroundColor: aColor }}
      />
    </div>
  );
}

export default function AdminIdCardStudio() {
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [role, setRole] = useState<CardRole>("student");
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [localFonts, setLocalFonts] = useState<
    { id: string; label: string; family: string }[]
  >([]);

  const [selectedClass, setSelectedClass] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPersonId, setSelectedPersonId] = useState("");
  const [printMode, setPrintMode] = useState<"single" | "bulk">("single");
  const [batchLayout, setBatchLayout] = useState<BatchPrintLayout>("fold");
  const [excludedBulkIds, setExcludedBulkIds] = useState<
    Record<string, boolean>
  >({});
  const [customPerson, setCustomPerson] = useState<CardPerson>(SAMPLE_PERSON);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setSettings((prev) => ({ ...prev, ...JSON.parse(saved) }));
      }
    } catch {}

    fetch("/api/school/students?status=ACTIVE")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.students)) {
          setStudents(d.students);
          if (d.students.length > 0) {
            setSelectedPersonId(d.students[0].id);
            setCustomPerson(mapStudentToPerson(d.students[0], "student"));
          }
        }
      })
      .catch(() => {});

    fetch("/api/school/teachers")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.teachers)) setTeachers(d.teachers);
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

  const availableClasses = useMemo(() => {
    const map = new Map<string, number>();
    for (const st of students) {
      const cls = String(st.classGrade || "").trim();
      if (cls) map.set(cls, (map.get(cls) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], undefined, { numeric: true }),
    );
  }, [students]);

  const peopleList: CardPerson[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (role === "teacher") {
      return teachers.map(mapTeacherToPerson).filter((p) => {
        if (!q) return true;
        return `${p.name} ${p.code} ${p.classOrDesig} ${p.mobile}`
          .toLowerCase()
          .includes(q);
      });
    }

    return students
      .filter(
        (st) =>
          selectedClass === "ALL" ||
          String(st.classGrade || "").trim() === selectedClass,
      )
      .map((st) => mapStudentToPerson(st, role))
      .filter((p) => {
        if (!q) return true;
        return `${p.name} ${p.code} ${p.classOrDesig} ${p.rollOrDept} ${p.mobile}`
          .toLowerCase()
          .includes(q);
      });
  }, [role, students, teachers, selectedClass, searchQuery]);

  const bulkTargetPeople = useMemo(
    () => peopleList.filter((p) => !excludedBulkIds[p.id]),
    [peopleList, excludedBulkIds],
  );

  const handleRoleSwitch = (nextRole: CardRole) => {
    setRole(nextRole);
    setExcludedBulkIds({});
    setSearchQuery("");
    if (nextRole === "teacher") {
      if (teachers.length > 0) {
        setSelectedPersonId(teachers[0].id);
        setCustomPerson(mapTeacherToPerson(teachers[0]));
      }
    } else if (students.length > 0) {
      setSelectedPersonId(students[0].id);
      setCustomPerson(mapStudentToPerson(students[0], nextRole));
    }
  };

  const handleSelectPerson = (id: string) => {
    setSelectedPersonId(id);
    const found = peopleList.find((p) => p.id === id);
    if (found) setCustomPerson(found);
  };

  const handleSaveSettings = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      toast.success("আইডি কার্ডের ডিজাইন ও সেটিংস সংরক্ষণ করা হয়েছে!");
    } catch {
      toast.error("সেটিংস সেভ করা যায়নি");
    }
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    toast.success("ডিফল্ট ডিজাইনে ফিরিয়ে আনা হয়েছে!");
  };

  const handlePrint = () => {
    if (printMode === "bulk") {
      if (bulkTargetPeople.length === 0) {
        toast.error("প্রিন্ট করার জন্য অন্তত ১ জন সিলেক্ট করুন!");
        return;
      }
      printPrintableArea(
        "idCardBulkPrintArea",
        `ID Cards Batch (${bulkTargetPeople.length})`,
        "portrait",
      );
      return;
    }
    printPrintableArea(
      "idCardSinglePrintArea",
      `ID Card - ${customPerson.name} (${customPerson.code})`,
      "portrait",
    );
  };

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://www.ncasn.com";
  const activeMeta =
    TEMPLATES.find((t) => t.id === settings.templateId) || TEMPLATES[0];

  return (
    <div className="space-y-5">
      {/* Top Header + 14-Template Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-2xs print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-black text-[#772B91] flex items-center gap-2">
              <FaIdCard /> প্রফেশনাল আইডি কার্ড স্টুডিও
            </h2>
            <p className="text-xs text-slate-500">
              মাপ ৮৭ × ৫৩ মিমি (CR80); আড়াআড়ি বা খাড়া • বাম পাশে লাইভ প্রিভিউ ও
              ডান পাশে ফুল কাস্টমাইজেশন সেটিংস
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Color Swatches */}
            <div className="flex items-center gap-1.5 mr-2">
              {COLOR_SWATCHES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, primaryColor: c.hex }))
                  }
                  className={`w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                    settings.primaryColor === c.hex
                      ? "border-slate-900 scale-110 ring-2 ring-slate-300"
                      : "border-white shadow-xs"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <input
                type="color"
                title="কাস্টম কালার"
                value={settings.primaryColor}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    primaryColor: e.target.value,
                  }))
                }
                className="w-6 h-6 rounded-full cursor-pointer border border-slate-300 p-0 overflow-hidden"
              />
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <FaPrint />{" "}
              {printMode === "bulk"
                ? `ব্যাচ প্রিন্ট / PDF (${bulkTargetPeople.length} জন)`
                : "প্রিন্ট / PDF (১ জন)"}
            </button>
          </div>
        </div>

        {/* 14 Clickable Template Thumbnails */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
          {TEMPLATES.map((tpl) => {
            const active = settings.templateId === tpl.id;
            const isVert = tpl.orientation === "vertical";
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() =>
                  setSettings((prev) => ({ ...prev, templateId: tpl.id }))
                }
                className={`p-2 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-between gap-1.5 ${
                  active
                    ? "border-2 border-[#772B91] bg-[#772B91]/5 shadow-xs"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="w-full h-24 flex items-center justify-center overflow-hidden">
                  <div
                    className="origin-center pointer-events-none"
                    style={{
                      transform: isVert ? "scale(0.27)" : "scale(0.32)",
                    }}
                  >
                    <IdCardFront
                      person={customPerson}
                      s={settings}
                      templateId={tpl.id}
                      mini
                    />
                  </div>
                </div>
                <span
                  className={`text-[11px] font-bold leading-tight ${
                    active ? "text-[#772B91]" : "text-slate-700"
                  }`}
                >
                  {tpl.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Split-Screen Workspace: Left Live Preview + Right Settings Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT: Live Preview Canvas */}
        <div className="xl:col-span-7 bg-slate-100/80 rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-5">
          {printMode === "single" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
                <span className="text-xs font-black text-slate-700">
                  লাইভ প্রিভিউ — {activeMeta.label} (
                  {activeMeta.orientation === "horizontal"
                    ? "৮৭ × ৫৩ মিমি"
                    : "৫৩ × ৮৭ মিমি"}
                  )
                </span>
                <span className="text-[11px] font-bold text-[#772B91] bg-white px-2.5 py-1 rounded-full border border-slate-200">
                  {customPerson.name} ({customPerson.code})
                </span>
              </div>

              <div
                id="idCardSinglePrintArea"
                className="flex flex-wrap items-center justify-center gap-6 py-4"
              >
                <div className="flex flex-col items-center gap-1.5">
                  <IdCardFront person={customPerson} s={settings} />
                  <span className="text-[11px] font-bold text-slate-500 print:hidden">
                    সামনের দিক
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <IdCardBack
                    person={customPerson}
                    s={settings}
                    origin={origin}
                  />
                  <span className="text-[11px] font-bold text-slate-500 print:hidden">
                    পেছনের দিক —{" "}
                    {settings.backCodeMode === "qr"
                      ? "QR ভেরিফিকেশন"
                      : settings.backCodeMode === "both"
                        ? "বারকোড ও QR"
                        : "বারকোডে আইডি"}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
                <span className="text-xs font-black text-slate-700">
                  ব্যাচ প্রিভিউ ({bulkTargetPeople.length} জন) — A4 প্রিন্ট রেডি
                </span>
                <div className="flex items-center gap-1.5 text-[11px]">
                  {[
                    { id: "fold" as const, label: "Front + Back (ভাঁজ)" },
                    {
                      id: "grid-front" as const,
                      label: "শুধু Front (A4 গ্রিড)",
                    },
                    { id: "duplex" as const, label: "আলাদা Front ও Back" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setBatchLayout(m.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                        batchLayout === m.id
                          ? "bg-[#772B91] text-white border-[#772B91]"
                          : "bg-white text-slate-600 border-slate-300"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div id="idCardBulkPrintArea" className="space-y-4">
                {bulkTargetPeople.length === 0 ? (
                  <div className="bg-white rounded-xl p-8 text-center text-xs font-bold text-slate-500">
                    প্রিন্টের জন্য কোনো শিক্ষার্থী বা শিক্ষক নির্বাচিত নেই।
                  </div>
                ) : batchLayout === "fold" ? (
                  <div className="flex flex-col items-center gap-3">
                    {bulkTargetPeople.map((p) => (
                      <div
                        key={p.id}
                        className="inline-flex items-center gap-1.5 p-1.5 bg-white border border-dashed border-slate-300 rounded-xl break-inside-avoid"
                      >
                        <IdCardFront person={p} s={settings} />
                        <div className="flex flex-col items-center justify-center text-slate-300 px-0.5">
                          <FaScissors className="w-2.5 h-2.5 rotate-90" />
                          <div className="w-px h-28 border-l border-dashed border-slate-300" />
                        </div>
                        <IdCardBack person={p} s={settings} origin={origin} />
                      </div>
                    ))}
                  </div>
                ) : batchLayout === "grid-front" ? (
                  <div className="flex flex-wrap justify-center gap-3">
                    {bulkTargetPeople.map((p) => (
                      <div
                        key={p.id}
                        className="p-1 border border-dashed border-slate-300 rounded-xl bg-white break-inside-avoid"
                      >
                        <IdCardFront person={p} s={settings} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div
                      className="flex flex-wrap justify-center gap-3"
                      style={{ pageBreakAfter: "always" }}
                    >
                      {bulkTargetPeople.map((p) => (
                        <div
                          key={`f-${p.id}`}
                          className="p-1 border border-dashed border-slate-300 rounded-xl bg-white break-inside-avoid"
                        >
                          <IdCardFront person={p} s={settings} />
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                      {bulkTargetPeople.map((p) => (
                        <div
                          key={`b-${p.id}`}
                          className="p-1 border border-dashed border-slate-300 rounded-xl bg-white break-inside-avoid"
                        >
                          <IdCardBack person={p} s={settings} origin={origin} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* RIGHT: Sticky Settings Panel */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 space-y-4 shadow-2xs xl:sticky xl:top-4 print:hidden">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
              <FaSliders className="text-[#772B91]" /> কার্ড কাস্টমাইজেশন সেটিংস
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
                onClick={handleResetSettings}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                title="ডিফল্ট সেটিংস"
              >
                <FaRotateLeft />
              </button>
            </div>
          </div>

          {/* 1. Role & Search & Class Filter */}
          <div className="space-y-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "student" as const, label: "শিক্ষার্থী", icon: FaUser },
                {
                  id: "teacher" as const,
                  label: "শিক্ষক/স্টাফ",
                  icon: FaChalkboardUser,
                },
                {
                  id: "guardian" as const,
                  label: "অভিভাবক পাস",
                  icon: FaUserShield,
                },
              ].map((r) => {
                const Icon = r.icon;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRoleSwitch(r.id)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border inline-flex items-center justify-center gap-1 cursor-pointer transition ${
                      role === r.id
                        ? "bg-[#772B91] text-white border-[#772B91]"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="w-3 h-3" /> {r.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {role !== "teacher" && (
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
                      শ্রেণি {cls} ({cnt})
                    </option>
                  ))}
                </select>
              )}

              <div
                className={`relative ${role === "teacher" ? "sm:col-span-2" : ""}`}
              >
                <FaMagnifyingGlass className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="নাম, রোল বা আইডি খুঁজুন..."
                  className="w-full pl-7 pr-7 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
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
                <FaUsers className="w-3 h-3" /> ব্যাচ প্রিন্ট (
                {peopleList.length})
              </button>
            </div>

            {printMode === "single" ? (
              <SearchableSelect
                value={selectedPersonId}
                onChange={handleSelectPerson}
                placeholder={`-- সার্চ ও অটো-ফিল (${peopleList.length}) --`}
                options={peopleList.map((p) => ({
                  value: p.id,
                  label: p.name,
                  sublabel: `${p.code} • ${p.classOrDesig}`,
                  keywords: `${p.mobile} ${p.rollOrDept}`,
                }))}
              />
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                  <span>নির্বাচিত: {bulkTargetPeople.length} জন</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setExcludedBulkIds({})}
                      className="text-[#772B91] hover:underline cursor-pointer"
                    >
                      সবাই সিলেক্ট
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next: Record<string, boolean> = {};
                        peopleList.forEach((p) => {
                          next[p.id] = true;
                        });
                        setExcludedBulkIds(next);
                      }}
                      className="text-rose-600 hover:underline cursor-pointer"
                    >
                      সব বাদ
                    </button>
                  </div>
                </div>
                <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1">
                  {peopleList.map((p) => {
                    const checked = !excludedBulkIds[p.id];
                    return (
                      <label
                        key={p.id}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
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
                              [p.id]: checked,
                            }))
                          }
                          className="accent-[#772B91]"
                        />
                        <span>{p.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. Barcode, Fonts, Photo Shape & Accent */}
          <div className="space-y-2.5 border-t border-slate-100 pt-3">
            <div className="text-xs font-black text-slate-700 flex items-center gap-1.5">
              <FaBarcode className="text-[#772B91]" /> বারকোড, ফন্ট ও ফটো স্টাইল
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-0.5">
                  পেছনে স্ক্যান কোড
                </label>
                <select
                  value={settings.backCodeMode}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      backCodeMode: e.target.value as BackCodeMode,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-bold"
                >
                  <option value="barcode">Code-128 বারকোড</option>
                  <option value="qr">QR কোড (অনলাইন ভেরিফাই)</option>
                  <option value="both">বারকোড + QR উভয়ই</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-0.5">
                  ছবির ফ্রেম
                </label>
                <select
                  value={settings.photoShape}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      photoShape: e.target.value as PhotoShape,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-bold"
                >
                  <option value="rounded">রাউন্ডেড</option>
                  <option value="square">চৌকো (Square)</option>
                  <option value="circle">গোল (Circle)</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-0.5">
                  হেডিং ফন্ট
                </label>
                <select
                  value={settings.headingFont}
                  onChange={(e) =>
                    setSettings({ ...settings, headingFont: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-bold"
                >
                  <option value="'ShohidTahmidTamin', 'Li Ador Noirrit', sans-serif">
                    ShohidTahmidTamin
                  </option>
                  <option value="var(--font-li-ador-noirrit), sans-serif">
                    Li Ador Noirrit
                  </option>
                  <option value="'Nikosh', sans-serif">Nikosh</option>
                  <option value="var(--font-hind-siliguri), sans-serif">
                    Hind Siliguri
                  </option>
                  {localFonts.map((f) => (
                    <option
                      key={`ih-${f.id}`}
                      value={`'${f.family}', sans-serif`}
                    >
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-0.5">
                  অ্যাক্সেন্ট / গোল্ড কালার
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.accentColor}
                    onChange={(e) =>
                      setSettings({ ...settings, accentColor: e.target.value })
                    }
                    className="w-8 h-8 rounded border border-slate-300 cursor-pointer p-0"
                  />
                  <span className="text-[11px] font-mono text-slate-600">
                    {settings.accentColor}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Field Visibility Toggles */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="text-xs font-black text-slate-700 flex items-center gap-1.5">
              <FaPalette className="text-[#772B91]" /> কার্ডে প্রদর্শিত তথ্য
              (Show / Hide)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] font-bold text-slate-700">
              {[
                { key: "showWatermark" as const, label: "লোগো জলছাপ" },
                { key: "showFather" as const, label: "পিতা / বিষয়" },
                { key: "showClassRoll" as const, label: "শ্রেণি ও রোল" },
                { key: "showBloodGroup" as const, label: "রক্তের গ্রুপ" },
                { key: "showMobile" as const, label: "মোবাইল নম্বর" },
                { key: "showAddress" as const, label: "ঠিকানা" },
                { key: "showShift" as const, label: "শিফট" },
                { key: "showValidTill" as const, label: "মেয়াদ (Valid)" },
                { key: "showSignature" as const, label: "প্রধানের স্বাক্ষর" },
              ].map((t) => (
                <label
                  key={t.key}
                  className="inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={settings[t.key]}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        [t.key]: e.target.checked,
                      }))
                    }
                    className="accent-[#772B91]"
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 4. School & Card Details Editor */}
          <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
            <div className="font-black text-slate-700">
              প্রতিষ্ঠান ও কার্ডের তথ্য এডিট
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="স্কুলের নাম (ইংরেজি)"
                value={settings.schoolNameEn}
                onChange={(e) =>
                  setSettings({ ...settings, schoolNameEn: e.target.value })
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="স্কুলের নাম (বাংলা)"
                value={settings.schoolNameBn}
                onChange={(e) =>
                  setSettings({ ...settings, schoolNameBn: e.target.value })
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="ঠিকানা (ইংরেজি)"
                value={settings.addressEn}
                onChange={(e) =>
                  setSettings({ ...settings, addressEn: e.target.value })
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="ঠিকানা (বাংলা)"
                value={settings.addressBn}
                onChange={(e) =>
                  setSettings({ ...settings, addressBn: e.target.value })
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="EIIN"
                value={settings.eiin}
                onChange={(e) =>
                  setSettings({ ...settings, eiin: e.target.value })
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="অফিস ফোন"
                value={settings.officePhone}
                onChange={(e) =>
                  setSettings({ ...settings, officePhone: e.target.value })
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="Valid Till"
                value={settings.validTill}
                onChange={(e) =>
                  setSettings({ ...settings, validTill: e.target.value })
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="Shift"
                value={settings.shiftLabel}
                onChange={(e) =>
                  setSettings({ ...settings, shiftLabel: e.target.value })
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
            </div>

            {printMode === "single" && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <input
                  placeholder="নাম"
                  value={customPerson.name}
                  onChange={(e) =>
                    setCustomPerson({ ...customPerson, name: e.target.value })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300"
                />
                <input
                  placeholder="আইডি (যেমন S00001)"
                  value={customPerson.code}
                  onChange={(e) =>
                    setCustomPerson({ ...customPerson, code: e.target.value })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono"
                />
                <input
                  placeholder="পিতার নাম / বিষয়"
                  value={customPerson.fatherOrSub}
                  onChange={(e) =>
                    setCustomPerson({
                      ...customPerson,
                      fatherOrSub: e.target.value,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300"
                />
                <input
                  placeholder="শ্রেণি / পদবি"
                  value={customPerson.classOrDesig}
                  onChange={(e) =>
                    setCustomPerson({
                      ...customPerson,
                      classOrDesig: e.target.value,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300"
                />
                <input
                  placeholder="রোল"
                  value={customPerson.rollOrDept}
                  onChange={(e) =>
                    setCustomPerson({
                      ...customPerson,
                      rollOrDept: e.target.value,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300"
                />
                <input
                  placeholder="রক্তের গ্রুপ (O+)"
                  value={customPerson.bloodGroup}
                  onChange={(e) =>
                    setCustomPerson({
                      ...customPerson,
                      bloodGroup: e.target.value,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300"
                />
                <input
                  placeholder="মোবাইল"
                  value={customPerson.mobile}
                  onChange={(e) =>
                    setCustomPerson({ ...customPerson, mobile: e.target.value })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300"
                />
                <input
                  placeholder="ঠিকানা"
                  value={customPerson.address}
                  onChange={(e) =>
                    setCustomPerson({
                      ...customPerson,
                      address: e.target.value,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
