"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaChevronRight } from "react-icons/fa6";

interface OmrFeatureItem {
  text: string;
}

const OMR_FEATURES: OmrFeatureItem[] = [
  { text: "রিয়েল-টাইম স্ক্যানিং ও মূল্যায়ন" },
  { text: "সঠিকভাবে দাগানো ও ভুল দাগানো সনাক্তকরণ" },
  { text: "সঠিক ও ভুল উত্তর বিশ্লেষণ" },
  { text: "Negative Marking (-০.২৫, -০.৫, -১) সুবিধা" },
  { text: "কাস্টমাইজড OMR-এ পরীক্ষা নেয়ার সুযোগ" },
  { text: "স্কুল, কলেজ ও ইনস্টিটিউটের জন্য উপযোগী" },
];

type BubbleState = "empty" | "correct" | "wrong" | "missedRight" | "blackDot";
type ScanPhase = "marked" | "scanning" | "evaluated";

interface OmrRowData {
  no: string;
  bubbles: [BubbleState, BubbleState, BubbleState, BubbleState];
  yellowMark?: boolean;
}

const LEFT_OMR_ROWS: OmrRowData[] = [
  { no: "১", bubbles: ["correct", "empty", "empty", "empty"] },
  { no: "২", bubbles: ["wrong", "missedRight", "empty", "empty"] },
  { no: "৩", bubbles: ["empty", "wrong", "missedRight", "empty"] },
  { no: "৪", bubbles: ["empty", "empty", "wrong", "missedRight"] },
  { no: "৫", bubbles: ["empty", "empty", "correct", "empty"] },
  { no: "৬", bubbles: ["empty", "wrong", "missedRight", "empty"] },
  { no: "৭", bubbles: ["empty", "missedRight", "wrong", "empty"] },
  { no: "৮", bubbles: ["empty", "empty", "empty", "correct"] },
  { no: "৯", bubbles: ["empty", "empty", "empty", "missedRight"] },
  {
    no: "১০",
    bubbles: ["blackDot", "empty", "missedRight", "empty"],
    yellowMark: true,
  },
];

const RIGHT_OMR_ROWS: OmrRowData[] = [
  { no: "১১", bubbles: ["empty", "empty", "empty", "correct"] },
  { no: "১২", bubbles: ["empty", "correct", "empty", "empty"] },
  { no: "১৩", bubbles: ["empty", "missedRight", "empty", "wrong"] },
  { no: "১৪", bubbles: ["wrong", "empty", "missedRight", "empty"] },
  { no: "১৫", bubbles: ["empty", "empty", "empty", "missedRight"] },
  { no: "১৬", bubbles: ["empty", "empty", "correct", "empty"] },
  { no: "১৭", bubbles: ["empty", "missedRight", "empty", "empty"] },
  { no: "১৮", bubbles: ["empty", "wrong", "missedRight", "empty"] },
  { no: "১৯", bubbles: ["empty", "correct", "empty", "empty"] },
  {
    no: "২০",
    bubbles: ["missedRight", "empty", "empty", "blackDot"],
    yellowMark: true,
  },
];

const BUBBLE_LABELS = ["ক", "খ", "গ", "ঘ"];

function BurstCheckIcon() {
  return (
    <svg
      viewBox="0 0 40 40"
      className="w-8 h-8 sm:w-9 sm:h-9 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle radiating ticks */}
      <g
        stroke="#facc15"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.65"
      >
        <line x1="20" y1="2.5" x2="20" y2="6" />
        <line x1="20" y1="34" x2="20" y2="37.5" />
        <line x1="2.5" y1="20" x2="6" y2="20" />
        <line x1="34" y1="20" x2="37.5" y2="20" />
        <line x1="7.6" y1="7.6" x2="10.2" y2="10.2" />
        <line x1="29.8" y1="29.8" x2="32.4" y2="32.4" />
        <line x1="32.4" y1="7.6" x2="29.8" y2="10.2" />
        <line x1="10.2" y1="29.8" x2="7.6" y2="32.4" />
      </g>
      {/* Green Stylized Check */}
      <path
        d="M12.5 21.2L17.8 26.5L28.5 13.5"
        stroke="#facc15"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 21.2L17.8 26.5L28.5 13.5"
        stroke="#1e293b"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function OmrBubble({
  label,
  state,
  phase,
  isCalibrationRow,
}: {
  label: string;
  state: BubbleState;
  phase: ScanPhase;
  isCalibrationRow?: boolean;
}) {
  // Phase 1 & 2 ("marked" | "scanning"): show raw black student-filled circles (just like before evaluation)
  if (phase !== "evaluated") {
    const isMarkedByStudent =
      state === "correct" ||
      state === "wrong" ||
      state === "blackDot" ||
      (isCalibrationRow && state === "missedRight");

    if (isMarkedByStudent) {
      return (
        <span className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] rounded-full bg-slate-950 border border-slate-950 inline-block transition-colors duration-300" />
      );
    }

    return (
      <span className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] rounded-full border border-slate-500 bg-white inline-flex items-center justify-center text-[8px] sm:text-[9px] font-bold text-slate-600 leading-none select-none transition-colors duration-300">
        {label}
      </span>
    );
  }

  // Phase 3 ("evaluated"): reveal Green (Correct), Red (Wrong), and Green center dot on right answer
  if (state === "correct") {
    return (
      <span className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] rounded-full bg-yellow-400 border border-yellow-300 inline-block shadow-2xs transition-colors duration-300" />
    );
  }
  if (state === "wrong") {
    return (
      <span className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] rounded-full bg-[#ef4444] border border-[#b91c1c] inline-block shadow-2xs transition-colors duration-300" />
    );
  }
  if (state === "blackDot") {
    return (
      <span className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] rounded-full bg-slate-950 border border-slate-950 inline-block transition-colors duration-300" />
    );
  }
  if (state === "missedRight") {
    if (isCalibrationRow) {
      return (
        <span className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] rounded-full bg-slate-950 border border-slate-950 inline-flex items-center justify-center transition-colors duration-300">
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
        </span>
      );
    }
    return (
      <span className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] rounded-full border border-slate-700 bg-white inline-flex items-center justify-center transition-colors duration-300">
        <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
      </span>
    );
  }

  return (
    <span className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] rounded-full border border-slate-500 bg-white inline-flex items-center justify-center text-[8px] sm:text-[9px] font-bold text-slate-600 leading-none select-none transition-colors duration-300">
      {label}
    </span>
  );
}

function OmrColumn({ rows, phase }: { rows: OmrRowData[]; phase: ScanPhase }) {
  return (
    <div className="space-y-1">
      {rows.map((row) => (
        <div key={row.no} className="flex items-center gap-1 relative">
          <span className="w-4 text-[9px] sm:text-[10px] font-black text-slate-800 text-right pr-0.5 tabular-nums">
            {row.no}
          </span>
          {row.yellowMark && (
            <span
              className={`w-3 h-3 bg-yellow-300 border border-yellow-500 rounded-[2px] -ml-1.5 shrink-0 transition-opacity duration-300 ${
                phase === "evaluated" ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
          <div className="flex items-center gap-1">
            {row.bubbles.map((state, idx) => (
              <OmrBubble
                key={idx}
                label={BUBBLE_LABELS[idx]}
                state={state}
                phase={phase}
                isCalibrationRow={Boolean(row.yellowMark)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function OmrEvaluatorShowcaseSection() {
  const [phase, setPhase] = useState<ScanPhase>("marked");

  // Loop: Marked (1.3s) -> Scanning Green Sweep (2.2s) -> Evaluated Green/Red (2.8s) -> Repeat
  useEffect(() => {
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let t3: ReturnType<typeof setTimeout>;

    const runCycle = () => {
      setPhase("marked");
      t1 = setTimeout(() => {
        setPhase("scanning");
      }, 1300);
      t2 = setTimeout(() => {
        setPhase("evaluated");
      }, 3500);
      t3 = setTimeout(() => {
        runCycle();
      }, 6400);
    };

    runCycle();

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <section
      suppressHydrationWarning
      className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-8 lg:p-10 space-y-7 sm:space-y-9 overflow-hidden"
    >
      {/* Keyframes for green OMR scanner sweep beam */}
      <style jsx>{`
        @keyframes omrScanSweep {
          0% {
            top: 8%;
            opacity: 0;
          }
          12% {
            opacity: 0.95;
          }
          88% {
            opacity: 0.95;
          }
          100% {
            top: 76%;
            opacity: 0;
          }
        }
        .omr-scan-beam {
          animation: omrScanSweep 2.1s ease-in-out forwards;
        }
      `}</style>

      {/* Top Header matching reference screenshot */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <p className="text-xs sm:text-sm font-bold text-slate-600 tracking-wide">
          OMR Evaluator
        </p>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900">
          চোখের পলকে হবে OMR{" "}
          <span className="text-slate-800 font-extrabold">Evaluation !</span>
        </h2>

        <div className="pt-0.5">
          <span className="inline-block px-3 py-0.5 rounded-md bg-[#f43f5e] text-white text-xs font-black tracking-wide shadow-xs">
            Free !
          </span>
        </div>
      </div>

      {/* Main Content: 6 Feature Cards + Interactive Animated OMR Scan Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left on desktop, second on mobile: 6 Feature Cards (2x3 Grid) */}
        <div className="order-2 lg:order-1 lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
          {OMR_FEATURES.map((feat, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-white border border-slate-200/90 hover:border-yellow-300 hover:shadow-md px-4 py-3.5 sm:py-4 transition-all duration-200 flex items-center gap-3 shadow-2xs"
            >
              <BurstCheckIcon />
              <p className="text-xs sm:text-[13px] font-semibold text-slate-700 leading-snug">
                — {feat.text}
              </p>
            </div>
          ))}
        </div>

        {/* Right on desktop, top/first on mobile: Animated 3-Step OMR Scan & Evaluation Visual */}
        <div className="order-1 lg:order-2 lg:col-span-4 flex flex-col items-center justify-center gap-2.5">
          <Link
            href="/teacher/omr/evaluate"
            title="ক্যামেরা বা ছবি দিয়ে OMR খাতা মূল্যায়ন করুন"
            className="group relative bg-white border-2 border-slate-800 rounded-md p-2.5 sm:p-3 shadow-[0_10px_30px_rgba(15,23,42,0.1)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
          >
            {/* Top Fiducial Calibration Squares */}
            <div className="flex items-center justify-between px-1 pb-1.5 mb-1.5 border-b border-dashed border-slate-300">
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-slate-900 inline-block" />
                <span className="w-1.5 h-2.5 bg-slate-900 inline-block ml-3" />
                <span className="w-1.5 h-2.5 bg-slate-900 inline-block" />
              </div>
              <span className="w-2.5 h-2.5 bg-slate-900 inline-block" />
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-2.5 bg-slate-900 inline-block" />
                <span className="w-2.5 h-2.5 bg-slate-900 inline-block" />
              </div>
            </div>

            {/* 2-Column OMR Grid (1-10 & 11-20) */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 px-0.5 relative z-10">
              <OmrColumn rows={LEFT_OMR_ROWS} phase={phase} />
              <OmrColumn rows={RIGHT_OMR_ROWS} phase={phase} />
            </div>

            {/* Glowing Green Horizontal Scan Beam Overlay (Active only during 'scanning' phase) */}
            {phase === "scanning" && (
              <div
                aria-hidden="true"
                className="omr-scan-beam pointer-events-none absolute left-0 right-0 h-12 sm:h-14 z-20"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(250,204,21,0) 0%, rgba(250,204,21,0.48) 35%, rgba(234,179,8,0.72) 50%, rgba(250,204,21,0.48) 65%, rgba(250,204,21,0) 100%)",
                }}
              />
            )}

            <span className="sr-only">OMR Evaluate করুন</span>
          </Link>

          {/* Subtle Phase Status Pill */}
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border bg-slate-50 border-slate-200 text-slate-600">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                phase === "scanning"
                  ? "bg-yellow-400 animate-ping"
                  : phase === "evaluated"
                    ? "bg-yellow-500"
                    : "bg-slate-800"
              }`}
            />
            <span>
              {phase === "marked"
                ? "১. শিক্ষার্থীর দাগানো OMR শিট"
                : phase === "scanning"
                  ? "২. স্মার্ট স্ক্যানিং চলছে..."
                  : "৩. সঠিক (সবুজ) ও ভুল (লাল) ফলাফল"}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Green CTA Button matching reference */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
        <Link
          href="/teacher/omr/evaluate"
          className="inline-flex items-center gap-2 px-7 py-2.5 rounded-lg bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow-md transition active:scale-98 cursor-pointer"
        >
          <span>OMR Evaluate করুন</span>
          <FaChevronRight className="w-3 h-3" />
        </Link>
      </div>
    </section>
  );
}
