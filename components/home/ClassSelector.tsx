"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { AnimationItem } from "lottie-web";
import {
  FaBookOpen,
  FaArrowRight,
  FaFilePdf,
  FaCircleQuestion,
} from "react-icons/fa6";

let lottiePromise: Promise<typeof import("lottie-web")> | null = null;
const animationCache = new Map<string, Promise<Record<string, unknown> | null>>();

function loadLottieWeb() {
  if (!lottiePromise) {
    lottiePromise = import("lottie-web");
  }
  return lottiePromise;
}

function loadAnimationJson(path: string) {
  let cached = animationCache.get(path);
  if (!cached) {
    cached = fetch(path)
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
    animationCache.set(path, cached);
  }
  return cached;
}

function HoverLottieIcon({ type }: { type: "sheet" | "mcq" }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let destroyed = false;
    let animInstance: AnimationItem | null = null;
    const path =
      type === "sheet" ? "/animations/sheet.json" : "/animations/mcq.json";

    Promise.all([loadLottieWeb(), loadAnimationJson(path)]).then(
      ([lottieMod, rawData]) => {
        if (destroyed || !containerRef.current || !rawData) return;
        const lottie = lottieMod.default || lottieMod;
        const clonedData =
          typeof structuredClone === "function"
            ? structuredClone(rawData)
            : JSON.parse(JSON.stringify(rawData));

        containerRef.current.innerHTML = "";
        animInstance = lottie.loadAnimation({
          container: containerRef.current,
          renderer: "svg",
          loop: true,
          autoplay: true,
          animationData: clonedData,
          rendererSettings: {
            preserveAspectRatio: "xMidYMid meet",
          },
        });
      }
    );

    return () => {
      destroyed = true;
      if (animInstance) {
        animInstance.destroy();
        animInstance = null;
      }
    };
  }, [type]);

  return (
    <div
      className={`w-full h-full rounded-xl bg-white/95 border flex items-center justify-center p-1.5 shadow-2xs ${
        type === "mcq"
          ? "border-rose-200/80"
          : "border-sky-200/80"
      }`}
    >
      <div ref={containerRef} className="w-24 h-24 sm:w-28 sm:h-28 max-w-full max-h-full" />
    </div>
  );
}

type StageFilter = "all" | "pre_primary" | "primary" | "junior" | "ssc";

interface ClassItem {
  id: string;
  grade: number;
  pdfGrade: string;
  stage: Exclude<StageFilter, "all">;
  shortNumber: string;
  title: string;
  subtitle: string;
  badge: string | null;
  accent: {
    pillBg: string;
    numText: string;
    cardTint: string;
    borderHover: string;
    badgeBg: string;
    badgeText: string;
    glowBg: string;
  };
}

const STAGE_TABS: { id: StageFilter; label: string }[] = [
  { id: "all", label: "সকল (প্লে-১০ম)" },
  { id: "pre_primary", label: "প্লে-কেজি" },
  { id: "primary", label: "প্রাথমিক (১ম-৫ম)" },
  { id: "junior", label: "মাধ্যমিক (৬ষ্ঠ-৮ম)" },
  { id: "ssc", label: "SSC (৯ম-১০ম)" },
];

const CLASSES: ClassItem[] = [
  {
    id: "class-play",
    grade: 0,
    pdfGrade: "play",
    stage: "pre_primary",
    shortNumber: "প্লে",
    title: "প্লে গ্রুপ",
    subtitle: "প্রারম্ভিক শিক্ষা",
    badge: null,
    accent: {
      pillBg: "bg-nova-50 border-nova-200",
      numText: "text-[#772B91]",
      cardTint: "from-nova-50/40 via-white to-white",
      borderHover: "hover:border-[#772B91] hover:shadow-md",
      badgeBg: "bg-nova-50",
      badgeText: "text-[#772B91] border-nova-200",
      glowBg: "bg-nova-400/10",
    },
  },
  {
    id: "class-nursery",
    grade: 0,
    pdfGrade: "nursery",
    stage: "pre_primary",
    shortNumber: "নার্সারি",
    title: "নার্সারি",
    subtitle: "প্রাক-প্রাথমিক",
    badge: null,
    accent: {
      pillBg: "bg-nova-50 border-nova-200",
      numText: "text-[#772B91]",
      cardTint: "from-nova-50/40 via-white to-white",
      borderHover: "hover:border-[#772B91] hover:shadow-md",
      badgeBg: "bg-nova-50",
      badgeText: "text-[#772B91] border-nova-200",
      glowBg: "bg-nova-400/10",
    },
  },
  {
    id: "class-kg",
    grade: 0,
    pdfGrade: "kg",
    stage: "pre_primary",
    shortNumber: "কেজি",
    title: "কেজি শ্রেণি",
    subtitle: "শিশু শিক্ষা",
    badge: null,
    accent: {
      pillBg: "bg-nova-50 border-nova-200",
      numText: "text-[#772B91]",
      cardTint: "from-nova-50/40 via-white to-white",
      borderHover: "hover:border-[#772B91] hover:shadow-md",
      badgeBg: "bg-nova-50",
      badgeText: "text-[#772B91] border-nova-200",
      glowBg: "bg-nova-400/10",
    },
  },
  {
    id: "class-1",
    grade: 1,
    pdfGrade: "1",
    stage: "primary",
    shortNumber: "১ম",
    title: "১ম শ্রেণি",
    subtitle: "প্রাথমিক শিক্ষা",
    badge: null,
    accent: {
      pillBg: "bg-emerald-50 border-emerald-200/80",
      numText: "text-emerald-700",
      cardTint: "from-emerald-50/45 via-white to-white",
      borderHover:
        "hover:border-emerald-300 hover:shadow-[0_14px_30px_-10px_rgba(16,185,129,0.2)]",
      badgeBg: "bg-emerald-50",
      badgeText: "text-emerald-700 border-emerald-200",
      glowBg: "bg-emerald-400/10",
    },
  },
  {
    id: "class-2",
    grade: 2,
    pdfGrade: "2",
    stage: "primary",
    shortNumber: "২য়",
    title: "২য় শ্রেণি",
    subtitle: "প্রাথমিক শিক্ষা",
    badge: null,
    accent: {
      pillBg: "bg-teal-50 border-teal-200/80",
      numText: "text-teal-700",
      cardTint: "from-teal-50/45 via-white to-white",
      borderHover:
        "hover:border-teal-300 hover:shadow-[0_14px_30px_-10px_rgba(20,184,166,0.2)]",
      badgeBg: "bg-teal-50",
      badgeText: "text-teal-700 border-teal-200",
      glowBg: "bg-teal-400/10",
    },
  },
  {
    id: "class-3",
    grade: 3,
    pdfGrade: "3",
    stage: "primary",
    shortNumber: "৩য়",
    title: "৩য় শ্রেণি",
    subtitle: "প্রাথমিক শিক্ষা",
    badge: null,
    accent: {
      pillBg: "bg-cyan-50 border-cyan-200/80",
      numText: "text-cyan-700",
      cardTint: "from-cyan-50/45 via-white to-white",
      borderHover:
        "hover:border-cyan-300 hover:shadow-[0_14px_30px_-10px_rgba(6,182,212,0.2)]",
      badgeBg: "bg-cyan-50",
      badgeText: "text-cyan-700 border-cyan-200",
      glowBg: "bg-cyan-400/10",
    },
  },
  {
    id: "class-4",
    grade: 4,
    pdfGrade: "4",
    stage: "primary",
    shortNumber: "৪র্থ",
    title: "৪র্থ শ্রেণি",
    subtitle: "প্রাথমিক ভিত্তি",
    badge: null,
    accent: {
      pillBg: "bg-emerald-50 border-emerald-200/80",
      numText: "text-emerald-700",
      cardTint: "from-emerald-50/45 via-white to-white",
      borderHover:
        "hover:border-emerald-300 hover:shadow-[0_14px_30px_-10px_rgba(16,185,129,0.2)]",
      badgeBg: "bg-emerald-50",
      badgeText: "text-emerald-700 border-emerald-200",
      glowBg: "bg-emerald-400/10",
    },
  },
  {
    id: "class-5",
    grade: 5,
    pdfGrade: "5",
    stage: "primary",
    shortNumber: "৫ম",
    title: "৫ম শ্রেণি",
    subtitle: "বৃত্তি ও সমাপনী",
    badge: null,
    accent: {
      pillBg: "bg-teal-50 border-teal-200/80",
      numText: "text-teal-700",
      cardTint: "from-teal-50/45 via-white to-white",
      borderHover:
        "hover:border-teal-300 hover:shadow-[0_14px_30px_-10px_rgba(20,184,166,0.2)]",
      badgeBg: "bg-teal-50",
      badgeText: "text-teal-700 border-teal-200",
      glowBg: "bg-teal-400/10",
    },
  },
  {
    id: "class-6",
    grade: 6,
    pdfGrade: "6",
    stage: "junior",
    shortNumber: "৬ষ্ঠ",
    title: "৬ষ্ঠ শ্রেণি",
    subtitle: "নতুন কারিকুলাম",
    badge: null,
    accent: {
      pillBg: "bg-sky-50 border-sky-200/80",
      numText: "text-sky-700",
      cardTint: "from-sky-50/45 via-white to-white",
      borderHover:
        "hover:border-sky-300 hover:shadow-[0_14px_30px_-10px_rgba(14,165,233,0.2)]",
      badgeBg: "bg-sky-50",
      badgeText: "text-sky-700 border-sky-200",
      glowBg: "bg-sky-400/10",
    },
  },
  {
    id: "class-7",
    grade: 7,
    pdfGrade: "7",
    stage: "junior",
    shortNumber: "৭ম",
    title: "৭ম শ্রেণি",
    subtitle: "বিজ্ঞান ও গণিত",
    badge: null,
    accent: {
      pillBg: "bg-blue-50 border-blue-200/80",
      numText: "text-blue-700",
      cardTint: "from-blue-50/45 via-white to-white",
      borderHover:
        "hover:border-blue-300 hover:shadow-[0_14px_30px_-10px_rgba(59,130,246,0.2)]",
      badgeBg: "bg-blue-50",
      badgeText: "text-blue-700 border-blue-200",
      glowBg: "bg-blue-400/10",
    },
  },
  {
    id: "class-8",
    grade: 8,
    pdfGrade: "8",
    stage: "junior",
    shortNumber: "৮ম",
    title: "৮ম শ্রেণি",
    subtitle: "জুনিয়র প্রস্তুতি",
    badge: null,
    accent: {
      pillBg: "bg-indigo-50 border-indigo-200/80",
      numText: "text-indigo-700",
      cardTint: "from-indigo-50/45 via-white to-white",
      borderHover:
        "hover:border-indigo-300 hover:shadow-[0_14px_30px_-10px_rgba(99,102,241,0.2)]",
      badgeBg: "bg-indigo-50",
      badgeText: "text-indigo-700 border-indigo-200",
      glowBg: "bg-indigo-400/10",
    },
  },
  {
    id: "class-9-10",
    grade: 10,
    pdfGrade: "9-10",
    stage: "ssc",
    shortNumber: "৯ম-১০ম",
    title: "৯ম-১০ম শ্রেণি",
    subtitle: "বোর্ড ও মডেল টেস্ট",
    badge: "SSC",
    accent: {
      pillBg: "bg-amber-50 border-amber-200/90",
      numText: "text-amber-700",
      cardTint: "from-amber-50/50 via-white to-white",
      borderHover:
        "hover:border-amber-300 hover:shadow-[0_14px_30px_-10px_rgba(245,158,11,0.22)]",
      badgeBg: "bg-amber-100/90",
      badgeText: "text-amber-800 border-amber-300",
      glowBg: "bg-amber-400/15",
    },
  },
];

function toBengaliDigits(num: number): string {
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => bnDigits[parseInt(d, 10)] || d);
}

function ClassCardItem({
  c,
  sheetCount,
}: {
  c: ClassItem;
  sheetCount: number | null;
}) {
  const [hoveredType, setHoveredType] = useState<"sheet" | "mcq" | null>(null);

  // Form grammatical label like "৪র্থ শ্রেণির শিট দেখুন"
  const classLabel = c.title.endsWith("শ্রেণি")
    ? `${c.title}র`
    : `${c.title} শ্রেণির`;

  return (
    <div
      onMouseLeave={() => setHoveredType(null)}
      className={`relative bg-gradient-to-b ${c.accent.cardTint} border border-slate-200/85 ${c.accent.borderHover} p-3.5 sm:p-4 rounded-2xl text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 overflow-hidden min-h-[178px]`}
    >
      {/* Subtle Ambient Corner Glow on Hover */}
      <div
        className={`pointer-events-none absolute -right-6 -top-6 w-20 h-20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${c.accent.glowBg}`}
      />

      {/* Stage Badge (SSC / HSC) - Hidden when full-card Lottie is active */}
      {c.badge && (
        <span
          className={`absolute top-2.5 right-2.5 text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-full border shadow-2xs z-10 transition-opacity duration-200 ${
            c.accent.badgeBg
          } ${c.accent.badgeText} ${hoveredType ? "opacity-0 pointer-events-none" : "opacity-100"}`}
        >
          {c.badge}
        </span>
      )}

      {/* Upper Card Area: Default Info OR Full-Card Lottie Preview above Footer Button */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full pb-2.5">
        <div
          className={`flex flex-col items-center space-y-1.5 pt-1 transition-all duration-200 ${
            hoveredType
              ? "opacity-0 scale-95 pointer-events-none"
              : "opacity-100 scale-100"
          }`}
        >
          <div
            className={`px-3.5 py-2 rounded-xl border ${c.accent.pillBg} shadow-2xs transition-transform duration-300 group-hover:scale-105`}
          >
            <span
              className={`text-xl sm:text-2xl font-black ${c.accent.numText} inline-block tracking-tight leading-none`}
            >
              {c.shortNumber}
            </span>
          </div>

          <h3 className="text-xs sm:text-sm font-bold text-slate-800 leading-tight pt-0.5">
            {c.title}
          </h3>

          <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 flex items-center justify-center gap-1">
            <span>
              {sheetCount && sheetCount > 0
                ? `${toBengaliDigits(sheetCount)}টি শিট ও MCQ`
                : c.subtitle}
            </span>
          </p>
        </div>

        {/* Full-Card Lottie Animation above Bottom Button */}
        {hoveredType && (
          <div className="absolute inset-0 bottom-2.5 flex items-center justify-center animate-in fade-in zoom-in-95 duration-200 pointer-events-none">
            <HoverLottieIcon type={hoveredType} />
          </div>
        )}
      </div>

      {/* Footer Action Slot (Hides Sheet & MCQ when hoveredType is active) */}
      <div
        onMouseLeave={() => setHoveredType(null)}
        className="relative pt-2.5 border-t border-slate-100/90 mt-auto"
      >
        {/* Default Side-by-Side Buttons (Hidden smoothly when Hover CTA is shown) */}
        <div
          className={`grid grid-cols-2 gap-1.5 w-full transition-all duration-200 ${
            hoveredType
              ? "opacity-0 scale-95 pointer-events-none"
              : "opacity-100 scale-100"
          }`}
        >
          <Link
            href={`/pdfs?classGrade=${c.pdfGrade}`}
            onMouseEnter={() => setHoveredType("sheet")}
            className="py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-sky-50/90 hover:bg-[#051e36] hover:text-white text-[#092d50] border border-sky-200/80 flex items-center justify-center gap-1 transition-all shadow-2xs active:scale-95"
            title={`${c.title} শিট ও নোট`}
          >
            <FaFilePdf className="w-3 h-3 shrink-0 opacity-80" />
            <span>শিট</span>
          </Link>
          <Link
            href={`/quiz?class=${c.grade}`}
            onMouseEnter={() => setHoveredType("mcq")}
            className="py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-rose-50/90 hover:bg-[#C8102E] text-[#C8102E] hover:text-white border border-rose-200/80 flex items-center justify-center gap-1 transition-all shadow-2xs active:scale-95"
            title={`${c.title} MCQ`}
          >
            <FaCircleQuestion className="w-3 h-3 shrink-0 opacity-80" />
            <span>MCQ</span>
          </Link>
        </div>

        {/* Full-width Hover Action Button occupying the exact footer slot */}
        <Link
          href={
            hoveredType === "sheet"
              ? `/pdfs?classGrade=${c.pdfGrade}`
              : `/quiz?class=${c.grade}`
          }
          tabIndex={hoveredType ? 0 : -1}
          className={`absolute inset-x-0 bottom-0 top-2.5 rounded-xl px-2 text-white font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 z-20 shadow-md transition-all duration-200 ease-out ${
            hoveredType
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "translate-y-2 opacity-0 pointer-events-none"
          } ${
            hoveredType === "mcq"
              ? "bg-nova-gradient hover:brightness-110 active:scale-98"
              : "bg-brand-gradient hover:brightness-110 active:scale-98"
          }`}
        >
          <span className="truncate tracking-tight">
            {classLabel} {hoveredType === "sheet" ? "শিট দেখুন" : "MCQ দেখুন"}
          </span>
          <FaArrowRight className="w-3 h-3 shrink-0" />
        </Link>
      </div>
    </div>
  );
}

export default function ClassSelector() {
  const [stageFilter, setStageFilter] = useState<StageFilter>("all");
  const [sheetCounts, setSheetCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    // Warm up Lottie player + JSON animations for instant hover playback
    loadLottieWeb().catch(() => {});
    loadAnimationJson("/animations/sheet.json");
    loadAnimationJson("/animations/mcq.json");

    fetch("/api/pdfs")
      .then((res) => res.json())
      .then((data) => {
        if (!active || !Array.isArray(data?.pdfs)) return;
        const map: Record<string, number> = {};
        for (const item of data.pdfs) {
          const g = Number(item?.classGrade);
          if (!g) continue;
          const key = g === 9 || g === 10 ? "9-10" : g === 11 || g === 12 ? "11-12" : String(g);
          map[key] = (map[key] || 0) + 1;
        }
        setSheetCounts(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const visibleClasses = useMemo(() => {
    if (stageFilter === "all") return CLASSES;
    return CLASSES.filter((c) => c.stage === stageFilter);
  }, [stageFilter]);

  return (
    <section className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FaBookOpen className="text-[#772B91]" /> শ্রেণি নির্বাচন (প্লে - ১০ম শ্রেণি)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            আপনার শ্রেণি নির্বাচন করে সরাসরি শিট ও নোট অথবা MCQ কুইজ অনুশীলন
            করুন
          </p>
        </div>

        {/* Dynamic Stage Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {STAGE_TABS.map((tab) => {
            const active = stageFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStageFilter(tab.id)}
                className={`px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#772B91] text-white border-[#772B91] shadow-xs"
                    : "bg-white text-slate-600 border-slate-200 hover:border-[#772B91] hover:text-[#772B91]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`grid gap-2.5 sm:gap-3.5 ${
          visibleClasses.length <= 3
            ? "grid-cols-2 sm:grid-cols-3"
            : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
        }`}
      >
        {visibleClasses.map((c) => (
          <ClassCardItem
            key={c.id}
            c={c}
            sheetCount={sheetCounts[c.pdfGrade] ?? null}
          />
        ))}
      </div>
    </section>
  );
}
