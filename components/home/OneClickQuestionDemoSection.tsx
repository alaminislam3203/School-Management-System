"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FaChevronRight, FaArrowRight, FaPrint } from "react-icons/fa6";

interface DemoQuestion {
  id: number;
  q: string;
  options: [string, string, string, string];
}

const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 1,
    q: "বাংলাদেশের রাজধানী কোনটি?",
    options: ["চট্টগ্রাম", "ঢাকা", "খুলনা", "রাজশাহী"],
  },
  {
    id: 2,
    q: "সূর্য কেন আলো দেয়?",
    options: [
      "তাপ বিকিরণ",
      "পরমাণু বিস্ফোরণ",
      "নিউক্লিয়ার ফিউশন",
      "বৈদ্যুতিক তরঙ্গ",
    ],
  },
  {
    id: 3,
    q: "নোবেল পুরস্কার কবে থেকে প্রদান করা শুরু হয়?",
    options: ["১৮৯৫", "১৯০১", "১৯১০", "১৯২৫"],
  },
  {
    id: 4,
    q: "বাংলা ভাষার প্রথম গ্রন্থ কোনটি?",
    options: ["মেঘনাদ বধ কাব্য", "চর্যাপদ", "গীতাঞ্জলি", "সোনার তরী"],
  },
  {
    id: 5,
    q: "বাংলাদেশের জাতীয় পতাকার রং কী কী?",
    options: ["লাল ও সাদা", "সবুজ ও লাল", "নীল ও সবুজ", "লাল ও হলুদ"],
  },
  {
    id: 6,
    q: "এক কিলোগ্রাম কয়টি গ্রাম?",
    options: ["১০০", "১০০০", "১০০০০", "১০"],
  },
  {
    id: 7,
    q: "পানি কত ডিগ্রি সেলসিয়াস তাপমাত্রায় ফুটে?",
    options: ["৫০° সে.", "৮০° সে.", "১০০° সে.", "১২০° সে."],
  },
  {
    id: 8,
    q: "বাংলাদেশের বৃহত্তম ও দীর্ঘতম নদী কোনটি?",
    options: ["যমুনা", "মেঘনা", "পদ্মা", "ব্রহ্মপুত্র"],
  },
  {
    id: 9,
    q: "কম্পিউটারের মস্তিষ্ক বলা হয় কাকে?",
    options: ["RAM", "CPU", "Monitor", "Keyboard"],
  },
  {
    id: 10,
    q: "মহাকর্ষ সূত্র কে আবিষ্কার করেন?",
    options: ["আইনস্টাইন", "গ্যালিলিও", "নিউটন", "প্যাসকেল"],
  },
];

const OPTION_PREFIXES = ["ক.", "খ.", "গ.", "ঘ."];
const PAGE_SIZE = 5;

function toBnNumber(num: number): string {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => bn[parseInt(d, 10)] || d);
}

export default function OneClickQuestionDemoSection() {
  const [page, setPage] = useState<number>(1);
  // Auto-demo cycles through questions & updates right preview until user interacts manually
  const [isAutoDemo, setIsAutoDemo] = useState<boolean>(true);
  const [autoActiveId, setAutoActiveId] = useState<number | null>(1);
  const [selectedIds, setSelectedIds] = useState<number[]>([1]);
  const [submittedIds, setSubmittedIds] = useState<number[]>([1]);
  const [justGenerated, setJustGenerated] = useState<boolean>(false);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAutoDemo) return;

    const sequence: Array<{ page: number; ids: number[]; activeId: number }> = [
      { page: 1, ids: [1], activeId: 1 },
      { page: 1, ids: [1, 2], activeId: 2 },
      { page: 1, ids: [1, 2, 3], activeId: 3 },
      { page: 1, ids: [1, 2, 3, 4], activeId: 4 },
      { page: 2, ids: [1, 2, 3, 4, 6], activeId: 6 },
      { page: 2, ids: [1, 2, 3, 4, 6, 7], activeId: 7 },
    ];

    let stepIdx = 0;
    const timer = setInterval(() => {
      stepIdx = (stepIdx + 1) % sequence.length;
      const step = sequence[stepIdx];
      setPage(step.page);
      setSelectedIds(step.ids);
      setSubmittedIds(step.ids);
      setAutoActiveId(step.activeId);
    }, 1500);

    return () => clearInterval(timer);
  }, [isAutoDemo]);

  const totalPages = Math.ceil(DEMO_QUESTIONS.length / PAGE_SIZE);
  const paginatedQuestions = DEMO_QUESTIONS.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  const toggleQuestion = (id: number) => {
    if (isAutoDemo) {
      setIsAutoDemo(false);
      setAutoActiveId(null);
    }
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmitPaper = () => {
    if (isAutoDemo) {
      setIsAutoDemo(false);
      setAutoActiveId(null);
    }
    if (selectedIds.length === 0) {
      toast.error("কমপক্ষে ১টি প্রশ্ন সিলেক্ট করে সাবমিট করুন!");
      return;
    }

    // Preserve natural bank order for clean numbering
    const ordered = DEMO_QUESTIONS.filter((q) =>
      selectedIds.includes(q.id),
    ).map((q) => q.id);

    setSubmittedIds(ordered);
    setJustGenerated(true);
    setTimeout(() => setJustGenerated(false), 700);
    toast.success(
      `${toBnNumber(ordered.length)}টি প্রশ্নের প্রশ্নপত্র তৈরি হয়েছে!`,
    );

    // On mobile viewports, scroll gently to show the generated A4 paper preview
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      previewRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  };

  const generatedQuestions = DEMO_QUESTIONS.filter((q) =>
    submittedIds.includes(q.id),
  );
  const hasPendingChanges =
    selectedIds.length !== submittedIds.length ||
    selectedIds.some((id) => !submittedIds.includes(id));

  return (
    <section
      suppressHydrationWarning
      className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-8 lg:p-10 space-y-6 sm:space-y-8 overflow-hidden"
    >
      {/* Top Section Header matching reference */}
      <div className="relative text-center space-y-2.5 max-w-2xl mx-auto">
        {/* Decorative Click-Hand Icon on Desktop Top Right */}
        <div
          aria-hidden="true"
          className="hidden md:flex absolute -right-24 lg:-right-36 top-0 w-12 h-12 items-center justify-center text-slate-400 pointer-events-none select-none"
        >
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="w-11 h-11 opacity-75"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M26 8v5M16.5 11.5l3.5 3.5M35.5 11.5L32 15M13 21h5" />
            <path d="M26 19v18l-4.5-4.5a3.5 3.5 0 0 0-5 5l9.5 11.5c2 2.4 5 4 8.2 4h6.8c5.5 0 10-4.5 10-10V33a3 3 0 0 0-6 0v-2a3 3 0 0 0-6 0v-2a3 3 0 0 0-6 0V19a3 3 0 0 0-6 0Z" />
          </svg>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-800">
          ১ ক্লিকে{" "}
          <span className="text-slate-800 font-bold">প্রশ্ন তৈরী !</span>
        </h2>

        <p className="text-xs sm:text-sm md:text-base text-slate-600 font-medium">
          শুধু প্রশ্ন সিলেক্ট করুন, প্রশ্নপত্র তৈরী হবে অটোমেটিক !
        </p>

        <div className="pt-1">
          <Link
            href="/teacher/new-question"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white font-bold text-xs shadow-xs transition cursor-pointer"
          >
            <span>Live Demo</span>
            <FaChevronRight className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>

      {/* Main 2-Column Split Interactive Demo Box */}
      <div className="rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-2 lg:items-stretch bg-white shadow-xs">
        {/* Left Panel: Question Selector */}
        <div className="p-4 sm:p-6 lg:p-7 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="text-center space-y-0.5">
              <h3 className="text-base sm:text-lg font-black text-slate-800">
                প্রশ্ন সিলেক্ট করুন
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500">
                প্রশ্নগুলো সিলেক্ট করে সাবমিট করলেই প্রশ্ন তৈরী হয়ে যাবে !
              </p>
            </div>

            {/* Selectable Questions List */}
            <div className="space-y-2.5 min-h-[420px] sm:min-h-[440px]">
              {paginatedQuestions.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                const isAutoPulse = isAutoDemo && autoActiveId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleQuestion(item.id)}
                    className={`w-full text-left rounded-lg p-3 sm:p-3.5 transition-all cursor-pointer ${
                      isSelected
                        ? `border-2 border-yellow-400 bg-yellow-50/20 shadow-2xs ${
                            isAutoPulse ? "ring-2 ring-yellow-300/70 scale-[1.01]" : ""
                          }`
                        : "border-2 border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <p className="text-xs sm:text-[13px] font-bold text-slate-800 leading-snug mb-1.5">
                      {toBnNumber(item.id)}. {item.q}
                    </p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 pl-3 text-[11px] sm:text-xs text-slate-600">
                      {item.options.map((opt, idx) => (
                        <div key={idx} className="truncate">
                          <span className="font-semibold text-slate-700 mr-1">
                            {OPTION_PREFIXES[idx]}
                          </span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pagination & Submit Footer */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-center gap-3 text-xs">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  if (isAutoDemo) {
                    setIsAutoDemo(false);
                    setAutoActiveId(null);
                  }
                  setPage((p) => Math.max(1, p - 1));
                }}
                className="px-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition"
              >
                ← পূর্ববর্তী
              </button>
              <span className="font-bold text-slate-700 tabular-nums">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  if (isAutoDemo) {
                    setIsAutoDemo(false);
                    setAutoActiveId(null);
                  }
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                className="px-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition"
              >
                পরবর্তী →
              </button>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={handleSubmitPaper}
                className="px-7 py-2.5 rounded-lg bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white font-bold text-xs sm:text-sm shadow-xs transition active:scale-98 cursor-pointer"
              >
                সাবমিট করুন ({toBnNumber(selectedIds.length)}টি প্রশ্ন)
              </button>

              <p
                className={`text-[11px] font-semibold text-amber-700 min-h-[18px] transition-opacity ${
                  hasPendingChanges ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                পরিবর্তন দেখতে “সাবমিট করুন” বাটনে ক্লিক করুন
              </p>
            </div>
          </div>
        </div>

        {/* Right Panel: Live Generated A4 Question Paper Preview (Matched width & height to Left Panel) */}
        <div
          ref={previewRef}
          className="bg-[#f1f3f5] p-4 sm:p-6 lg:p-7 flex flex-col h-full"
        >
          <div
            className={`w-full flex-1 h-full bg-white rounded-lg border border-slate-200/90 shadow-[0_8px_28px_rgba(15,23,42,0.08)] p-5 sm:p-7 flex flex-col justify-between transition-all duration-300 ${
              justGenerated ? "ring-2 ring-[#facc15]" : ""
            }`}
          >
            <div className="flex-1 flex flex-col min-h-0">
              {/* Question Paper Header */}
              <div className="text-center space-y-0.5 mb-3">
                <h4 className="text-sm sm:text-base font-black text-slate-900">
                  নীলফামারী ক্যাডেট একাডেমি
                </h4>
                <p className="text-[11px] sm:text-xs font-semibold text-slate-700">
                  শ্রেণিঃ ৬ষ্ঠ
                </p>
                <p className="text-[11px] sm:text-xs font-semibold text-slate-700">
                  বিষয়ঃ সাধারণ জ্ঞান ও মেধা যাচাই
                </p>
              </div>

              {/* Time & Total Marks Row */}
              <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold text-slate-700 border-b border-slate-300 pb-1.5 mb-3.5">
                <span>সময়: {toBnNumber(generatedQuestions.length)} মিনিট</span>
                <span>পূর্ণমান: {toBnNumber(generatedQuestions.length)}</span>
              </div>

              {/* Generated Questions List (Fixed height so auto-demo never shifts page layout) */}
              {generatedQuestions.length === 0 ? (
                <div className="h-[340px] sm:h-[380px] flex items-center justify-center text-center text-xs text-slate-400 font-medium">
                  বাম পাশ থেকে প্রশ্ন সিলেক্ট করে &ldquo;সাবমিট করুন&rdquo;
                  বাটনে ক্লিক করুন...
                </div>
              ) : (
                <div className="space-y-3 text-slate-800 h-[340px] sm:h-[380px] overflow-y-auto pr-1">
                  {generatedQuestions.map((qItem, idx) => (
                    <div key={qItem.id} className="space-y-1">
                      <p className="text-[11px] sm:text-xs font-bold leading-snug">
                        {toBnNumber(idx + 1)}. {qItem.q}
                      </p>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 pl-3 text-[10.5px] sm:text-[11px] text-slate-700">
                        {qItem.options.map((opt, oIdx) => (
                          <div key={oIdx} className="truncate">
                            <span className="font-semibold mr-1">
                              {OPTION_PREFIXES[oIdx]}
                            </span>
                            <span>{opt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Subtle Bottom Studio Link inside A4 preview */}
            <div className="pt-4 mt-4 border-t border-dashed border-slate-200 flex items-center justify-between gap-2 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium">
                <FaPrint className="w-2.5 h-2.5 text-slate-400" />
                A4 প্রিন্ট-রেডি ফরম্যাট
              </span>
              <Link
                href="/teacher/new-question"
                className="inline-flex items-center gap-1 font-bold text-[#772B91] hover:underline"
              >
                <span>ফুল স্টুডিও খুলুন</span>
                <FaArrowRight className="w-2.5 h-2.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Trust & Call-To-Action Line */}
      <div className="text-center space-y-0.5 pt-1">
        <p className="text-xs sm:text-sm font-bold text-slate-700">
          সারাদেশে শিক্ষক ও শিক্ষাপ্রতিষ্ঠান এখন স্মার্ট ওয়েতে প্রশ্ন তৈরী করছে
          !
        </p>
        <p className="text-xs sm:text-sm font-semibold text-slate-500">
          আপনি কেন পিছিয়ে থাকবেন?{" "}
          <Link
            href="/teacher/register"
            className="text-[#facc15] font-bold hover:underline"
          >
            ৩ মাসের ফ্রি ট্রায়াল শুরু করুন →
          </Link>
        </p>
      </div>
    </section>
  );
}
