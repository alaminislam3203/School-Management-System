"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FaBookOpen,
  FaCheck,
  FaTrash,
  FaArrowRight,
  FaCircleCheck,
  FaCircleXmark,
} from "react-icons/fa6";
import {
  getMistakes,
  markMistakeMastered,
  removeMistake,
  clearMasteredMistakes,
  type MistakeItem,
} from "@/lib/mistakeNotebook";
import { recordStudyActivity } from "@/lib/recordStudyStreak";

const OPTION_LETTERS = ["ক", "খ", "গ", "ঘ"];

export default function StudentMistakesPage() {
  const [mistakes, setMistakes] = useState<MistakeItem[]>([]);
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [practiceChoices, setPracticeChoices] = useState<Record<string, number>>({});

  useEffect(() => {
    setMistakes(getMistakes());
  }, []);

  const subjects = useMemo(() => {
    const set = new Set(mistakes.map((m) => m.subject).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [mistakes]);

  const filtered = useMemo(() => {
    return mistakes.filter(
      (m) => subjectFilter === "all" || m.subject === subjectFilter
    );
  }, [mistakes, subjectFilter]);

  const activeCount = mistakes.filter((m) => !m.mastered).length;
  const masteredCount = mistakes.filter((m) => m.mastered).length;

  const handlePracticePick = (item: MistakeItem, optIdx: number) => {
    setPracticeChoices((prev) => ({ ...prev, [item.id]: optIdx }));
    if (optIdx === item.correctAnswer && !item.mastered) {
      markMistakeMastered(item.id);
      setMistakes(getMistakes());
      void recordStudyActivity("quiz");
    }
  };

  const handleRemove = (id: string) => {
    removeMistake(id);
    setMistakes(getMistakes());
  };

  const handleClearMastered = () => {
    clearMasteredMistakes();
    setMistakes(getMistakes());
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#051e36] via-[#772B91] to-[#163E7A] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-[#facc15] border border-white/15">
            <FaBookOpen /> ভুল প্রশ্নের খাতা (Mistake Notebook)
          </span>
          <h1 className="text-xl sm:text-2xl font-black">
            ভুল করা প্রশ্নগুলো পুনরায় অনুশীলন করুন
          </h1>
          <p className="text-xs text-sky-100">
            কুইজে ভুল হওয়া প্রশ্নগুলো এখানে স্বয়ংক্রিয়ভাবে জমা থাকে। সঠিক উত্তর দিলে সেগুলো Mastered হবে।
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-300/30 text-xs font-bold">
            বাকি: {activeCount}টি
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-300/30 text-xs font-bold">
            সমাধান: {masteredCount}টি
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {subjects.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubjectFilter(sub)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                subjectFilter === sub
                  ? "bg-[#772B91] text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {sub === "all" ? "সকল বিষয়" : sub}
            </button>
          ))}
        </div>

        {masteredCount > 0 && (
          <button
            type="button"
            onClick={handleClearMastered}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold cursor-pointer"
          >
            <FaCheck className="w-3 h-3" />
            <span>সমাধানকৃত ({masteredCount}টি) পরিষ্কার করুন</span>
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 shadow-xs">
          <FaCircleCheck className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-800">
            দারুণ! আপনার ভুল প্রশ্নের খাতা একদম পরিষ্কার
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            নতুন কুইজ দিলে কোনো উত্তর ভুল হলে তা স্বয়ংক্রিয়ভাবে এখানে অনুশীলনের জন্য যুক্ত হবে।
          </p>
          <Link
            href="/quiz"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#772B91] text-white text-xs font-bold"
          >
            কুইজ প্র্যাকটিস করুন <FaArrowRight className="w-3 h-3" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const picked = practiceChoices[item.id];
            const hasPicked = typeof picked === "number";
            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs space-y-3 ${
                  item.mastered ? "border-emerald-200 bg-emerald-50/20" : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#772B91] border border-blue-200 text-[11px] font-bold">
                      শ্রেণি {item.classGrade} • {item.subject}
                    </span>
                    {item.mastered && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                        <FaCheck className="w-2.5 h-2.5" /> Mastered
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="মুছে ফেলুন"
                  >
                    <FaTrash className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {item.question}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.options.map((opt, idx) => {
                    const isCorrect = idx === item.correctAnswer;
                    const isPicked = picked === idx;
                    let cls =
                      "border-slate-200 bg-slate-50 hover:bg-blue-50/60 text-slate-800";
                    if (hasPicked) {
                      if (isCorrect) {
                        cls =
                          "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
                      } else if (isPicked) {
                        cls = "border-rose-500 bg-rose-50 text-rose-900";
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handlePracticePick(item, idx)}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                      >
                        <span>
                          <strong className="mr-1.5">
                            {OPTION_LETTERS[idx] || idx + 1}.
                          </strong>
                          {opt}
                        </span>
                        {hasPicked && isCorrect && (
                          <FaCircleCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {hasPicked && isPicked && !isCorrect && (
                          <FaCircleXmark className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {item.explanation && hasPicked && (
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700">
                    <strong>ব্যাখ্যা:</strong> {item.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
