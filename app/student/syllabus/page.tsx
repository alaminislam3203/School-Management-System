"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  FaListCheck,
  FaCheck,
  FaBookOpen,
  FaRotate,
  FaSpinner,
} from "react-icons/fa6";
import { NCTB_CLASSES, NCTB_SUBJECT_DATABASE } from "@/lib/nctbSubjects";
import { recordStudyActivity } from "@/lib/recordStudyStreak";
import type { SyllabusProgressMap } from "@/app/api/student/syllabus/route";

export default function StudentSyllabusPage() {
  const [selectedGrade, setSelectedGrade] = useState<number>(7);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("all");
  const [progress, setProgress] = useState<SyllabusProgressMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/student/syllabus", { cache: "no-store" });
        const data = await res.json();
        if (data?.success) {
          if (data.classGrade) {
            const g = Number(data.classGrade);
            setSelectedGrade(g === 9 ? 10 : g === 11 ? 12 : g);
          }
          if (data.progress) setProgress(data.progress);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const subjectsForGrade = useMemo(() => {
    return NCTB_SUBJECT_DATABASE.filter((sub) =>
      sub.classGrades.includes(selectedGrade)
    );
  }, [selectedGrade]);

  const visibleSubjects = useMemo(() => {
    if (selectedSubjectId === "all") return subjectsForGrade;
    return subjectsForGrade.filter((s) => s.id === selectedSubjectId);
  }, [subjectsForGrade, selectedSubjectId]);

  const stats = useMemo(() => {
    let totalChapters = 0;
    let readCount = 0;
    let revisedCount = 0;

    for (const sub of subjectsForGrade) {
      for (let i = 0; i < sub.chapters.length; i++) {
        totalChapters++;
        const k = `${selectedGrade}:${sub.id}:${i}`;
        if (progress[k]?.read) readCount++;
        if (progress[k]?.revised) revisedCount++;
      }
    }

    return {
      totalChapters,
      readCount,
      revisedCount,
      readPct:
        totalChapters > 0 ? Math.round((readCount / totalChapters) * 100) : 0,
      revisedPct:
        totalChapters > 0
          ? Math.round((revisedCount / totalChapters) * 100)
          : 0,
    };
  }, [subjectsForGrade, selectedGrade, progress]);

  const toggleChapter = async (
    chapterKey: string,
    field: "read" | "revised",
    nextVal: boolean
  ) => {
    setProgress((prev) => ({
      ...prev,
      [chapterKey]: {
        read: prev[chapterKey]?.read ?? false,
        revised: prev[chapterKey]?.revised ?? false,
        [field]: nextVal,
      },
    }));

    if (nextVal) {
      void recordStudyActivity("note");
    }

    try {
      await fetch("/api/student/syllabus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterKey, field, value: nextVal }),
      });
    } catch {}
  };

  if (loading) {
    return (
      <div className="py-24 text-center space-y-2">
        <FaSpinner className="w-7 h-7 animate-spin text-[#772B91] mx-auto" />
        <p className="text-xs font-bold text-slate-500">
          সিলেবাস ট্র্যাকার লোড হচ্ছে...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#051e36] via-[#772B91] to-[#163E7A] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-[#facc15] border border-white/15">
            <FaListCheck /> সিলেবাস প্রগ্রেস ট্র্যাকার
          </span>
          <h1 className="text-xl sm:text-2xl font-black">
            অধ্যায়ভিত্তিক পড়া ও রিভিশন চেকলিস্ট
          </h1>
          <p className="text-xs text-sky-100">
            কোন বিষয়ের কয়টি অধ্যায় পড়া ও রিভিশন শেষ হয়েছে তা টিক দিয়ে ট্র্যাক করুন (প্রতিটি টিক-এ +১৫ XP)।
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-center">
            <p className="text-[10px] text-sky-200 font-bold">পড়া শেষ</p>
            <p className="text-lg font-black text-[#facc15]">{stats.readPct}%</p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-center">
            <p className="text-[10px] text-sky-200 font-bold">রিভিশন</p>
            <p className="text-lg font-black text-emerald-300">
              {stats.revisedPct}%
            </p>
          </div>
        </div>
      </div>

      {/* Class & Subject Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          {NCTB_CLASSES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedGrade(c.grade);
                setSelectedSubjectId("all");
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                selectedGrade === c.grade
                  ? "bg-[#772B91] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {c.shortName}
            </button>
          ))}
        </div>

        <select
          value={selectedSubjectId}
          onChange={(e) => setSelectedSubjectId(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-slate-50"
        >
          <option value="all">সকল বিষয় ({subjectsForGrade.length}টি)</option>
          {subjectsForGrade.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Subjects & Chapters */}
      <div className="space-y-5">
        {visibleSubjects.map((sub) => {
          const readInSub = sub.chapters.filter(
            (_, idx) => progress[`${selectedGrade}:${sub.id}:${idx}`]?.read
          ).length;
          const pct = sub.chapters.length
            ? Math.round((readInSub / sub.chapters.length) * 100)
            : 0;

          return (
            <div
              key={sub.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-slate-900">
                    {sub.name}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    মোট অধ্যায়: {sub.chapters.length}টি • পড়া শেষ: {readInSub}টি
                  </p>
                </div>
                <div className="flex items-center gap-2 min-w-[160px]">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#772B91] to-emerald-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-black text-[#772B91]">
                    {pct}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {sub.chapters.map((chap, idx) => {
                  const key = `${selectedGrade}:${sub.id}:${idx}`;
                  const state = progress[key] || { read: false, revised: false };
                  return (
                    <div
                      key={key}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition ${
                        state.read && state.revised
                          ? "bg-emerald-50/50 border-emerald-200"
                          : state.read
                            ? "bg-blue-50/40 border-blue-200"
                            : "bg-slate-50/70 border-slate-200/80"
                      }`}
                    >
                      <span className="text-xs font-bold text-slate-800 line-clamp-2">
                        {idx + 1}. {chap}
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            void toggleChapter(key, "read", !state.read)
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            state.read
                              ? "bg-[#772B91] border-[#772B91] text-white"
                              : "bg-white border-slate-300 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {state.read ? (
                            <FaCheck className="w-2.5 h-2.5" />
                          ) : (
                            <FaBookOpen className="w-2.5 h-2.5" />
                          )}
                          <span>পড়া</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void toggleChapter(key, "revised", !state.revised)
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            state.revised
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "bg-white border-slate-300 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {state.revised ? (
                            <FaCheck className="w-2.5 h-2.5" />
                          ) : (
                            <FaRotate className="w-2.5 h-2.5" />
                          )}
                          <span>রিভিশন</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
