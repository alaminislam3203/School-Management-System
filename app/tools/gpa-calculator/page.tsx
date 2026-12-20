"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  FaCalculator,
  FaPlus,
  FaTrash,
  FaRotateLeft,
  FaPrint,
  FaArrowRight,
  FaImage,
} from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

type ExamLevel = "SSC" | "HSC" | "DAKHIL";
type GroupType = "science" | "humanities" | "commerce";

interface SubjectRow {
  id: string;
  name: string;
  marks: number;
  isFourth?: boolean;
}

function marksToGrade(marks: number): { grade: string; gp: number } {
  if (marks >= 80) return { grade: "A+", gp: 5.0 };
  if (marks >= 70) return { grade: "A", gp: 4.0 };
  if (marks >= 60) return { grade: "A-", gp: 3.5 };
  if (marks >= 50) return { grade: "B", gp: 3.0 };
  if (marks >= 40) return { grade: "C", gp: 2.0 };
  if (marks >= 33) return { grade: "D", gp: 1.0 };
  return { grade: "F", gp: 0.0 };
}

function getPresetSubjects(level: ExamLevel, group: GroupType): SubjectRow[] {
  if (level === "HSC") {
    const base: SubjectRow[] = [
      { id: "1", name: "বাংলা", marks: 82 },
      { id: "2", name: "ইংরেজি", marks: 78 },
      { id: "3", name: "তথ্য ও যোগাযোগ প্রযুক্তি (ICT)", marks: 85 },
    ];
    if (group === "science") {
      return [
        ...base,
        { id: "4", name: "পদার্থবিজ্ঞান", marks: 81 },
        { id: "5", name: "রসায়ন", marks: 79 },
        { id: "6", name: "জীববিজ্ঞান", marks: 84 },
        { id: "7", name: "উচ্চতর গণিত (৪র্থ বিষয়)", marks: 80, isFourth: true },
      ];
    }
    if (group === "commerce") {
      return [
        ...base,
        { id: "4", name: "হিসাববিজ্ঞান", marks: 82 },
        { id: "5", name: "ব্যবসায় সংগঠন ও ব্যবস্থাপনা", marks: 77 },
        { id: "6", name: "ফিন্যান্স, ব্যাংকিং ও বিমা", marks: 80 },
        { id: "7", name: "উৎপাদন ব্যবস্থাপনা ও বিপণন (৪র্থ)", marks: 75, isFourth: true },
      ];
    }
    return [
      ...base,
      { id: "4", name: "ইতিহাস / ইসলামের ইতিহাস", marks: 80 },
      { id: "5", name: "পৌরনীতি ও সুশাসন", marks: 76 },
      { id: "6", name: "অর্থনীতি", marks: 78 },
      { id: "7", name: "যুক্তিবিদ্যা / সমাজবিজ্ঞান (৪র্থ)", marks: 82, isFourth: true },
    ];
  }

  const base: SubjectRow[] = [
    { id: "1", name: "বাংলা", marks: 82 },
    { id: "2", name: "ইংরেজি", marks: 76 },
    { id: "3", name: "গণিত", marks: 88 },
    {
      id: "4",
      name: level === "DAKHIL" ? "কুরআন মাজিদ ও হাদিস" : "ধর্ম ও নৈতিক শিক্ষা",
      marks: 85,
    },
    { id: "5", name: "তথ্য ও যোগাযোগ প্রযুক্তি (ICT)", marks: 84 },
  ];

  if (group === "science") {
    return [
      ...base,
      { id: "6", name: "পদার্থবিজ্ঞান", marks: 81 },
      { id: "7", name: "রসায়ন", marks: 79 },
      { id: "8", name: "জীববিজ্ঞান", marks: 83 },
      { id: "9", name: "উচ্চতর গণিত (৪র্থ বিষয়)", marks: 80, isFourth: true },
    ];
  }
  if (group === "commerce") {
    return [
      ...base,
      { id: "6", name: "হিসাববিজ্ঞান", marks: 80 },
      { id: "7", name: "ফিন্যান্স ও ব্যাংকিং", marks: 77 },
      { id: "8", name: "ব্যবসায় উদ্যোগ", marks: 82 },
      { id: "9", name: "কৃষিশিক্ষা (৪র্থ বিষয়)", marks: 84, isFourth: true },
    ];
  }
  return [
    ...base,
    { id: "6", name: "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা", marks: 78 },
    { id: "7", name: "ভূগোল ও পরিবেশ", marks: 75 },
    { id: "8", name: "পৌরনীতি ও নাগরিকতা", marks: 80 },
    { id: "9", name: "কৃষিশিক্ষা / গার্হস্থ্য (৪র্থ)", marks: 83, isFourth: true },
  ];
}

export default function GpaCalculatorPage() {
  const [level, setLevel] = useState<ExamLevel>("SSC");
  const [group, setGroup] = useState<GroupType>("science");
  const [rows, setRows] = useState<SubjectRow[]>(() =>
    getPresetSubjects("SSC", "science")
  );

  const switchPreset = (nextLevel: ExamLevel, nextGroup: GroupType) => {
    setLevel(nextLevel);
    setGroup(nextGroup);
    setRows(getPresetSubjects(nextLevel, nextGroup));
  };

  const result = useMemo(() => {
    const mainRows = rows.filter((r) => !r.isFourth);
    const fourthRows = rows.filter((r) => r.isFourth);

    const hasFail = mainRows.some((r) => marksToGrade(r.marks).gp === 0);
    const mainSum = mainRows.reduce((s, r) => s + marksToGrade(r.marks).gp, 0);
    const fourthBonus = fourthRows.reduce(
      (s, r) => s + Math.max(0, marksToGrade(r.marks).gp - 2.0),
      0
    );

    const gpa =
      hasFail || mainRows.length === 0
        ? 0
        : Math.min(5.0, (mainSum + fourthBonus) / mainRows.length);

    let letter = "F";
    if (!hasFail && mainRows.length > 0) {
      if (gpa >= 5.0) letter = "A+";
      else if (gpa >= 4.0) letter = "A";
      else if (gpa >= 3.5) letter = "A-";
      else if (gpa >= 3.0) letter = "B";
      else if (gpa >= 2.0) letter = "C";
      else if (gpa >= 1.0) letter = "D";
    }

    const totalMarks = rows.reduce((s, r) => s + (Number(r.marks) || 0), 0);

    return {
      gpa: gpa.toFixed(2),
      letter,
      hasFail,
      fourthBonus: fourthBonus.toFixed(2),
      totalMarks,
    };
  }, [rows]);

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Header matching /tools/pdf-booklet */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800 transition-colors">
              হোম
            </Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">GPA Calculator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            SSC / HSC / দাখিল GPA ক্যালকুলেটর (4th Subject সহ)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            অতিরিক্ত বিষয় (4th Subject)-এর ২.০০ পয়েন্টের অতিরিক্ত বোনাস সমন্বয় করে বোর্ড নিয়মে সঠিক GPA হিসাব করুন।
          </p>
        </div>

        <Link
          href="/tools/photo-resizer"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors shrink-0 self-start sm:self-auto"
        >
          <FaImage className="w-3.5 h-3.5" />
          <span>ছবি রিসাইজার</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(["SSC", "HSC", "DAKHIL"] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => switchPreset(lv, group)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                level === lv
                  ? "bg-[#0A1E3C] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {lv === "DAKHIL" ? "দাখিল" : lv}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: "science" as const, label: "বিজ্ঞান" },
            { id: "humanities" as const, label: "মানবিক" },
            { id: "commerce" as const, label: "ব্যবসায় শিক্ষা" },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => switchPreset(level, g.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                group === g.id
                  ? "bg-[#772B91] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Subject Marks Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-sm font-black text-slate-900">
              বিষয় ও প্রাপ্ত নম্বর (০–১০০)
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setRows((prev) => [
                    ...prev,
                    {
                      id: String(Date.now()),
                      name: `অতিরিক্ত বিষয় ${prev.length + 1}`,
                      marks: 80,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#772B91] text-xs font-bold cursor-pointer"
              >
                <FaPlus className="w-2.5 h-2.5" /> বিষয় যোগ
              </button>
              <button
                type="button"
                onClick={() => setRows(getPresetSubjects(level, group))}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                title="রিসেট"
              >
                <FaRotateLeft className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {rows.map((row) => {
              const g = marksToGrade(row.marks);
              return (
                <div
                  key={row.id}
                  className={`p-2.5 rounded-xl border flex flex-wrap sm:flex-nowrap items-center gap-2 ${
                    row.isFourth
                      ? "bg-amber-50/60 border-amber-200"
                      : "bg-slate-50/70 border-slate-200/80"
                  }`}
                >
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, name: e.target.value } : r
                        )
                      )
                    }
                    className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
                  />

                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={row.marks}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, marks: val } : r
                        )
                      );
                    }}
                    className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-black text-center"
                  />

                  <span
                    className={`w-16 text-center px-2 py-1 rounded-lg text-[11px] font-black ${
                      g.gp === 0
                        ? "bg-rose-100 text-rose-700"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {g.grade} ({g.gp.toFixed(1)})
                  </span>

                  <label className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={Boolean(row.isFourth)}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r) =>
                            r.id === row.id
                              ? { ...r, isFourth: e.target.checked }
                              : r
                          )
                        )
                      }
                    />
                    <span>৪র্থ</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setRows((prev) => prev.filter((r) => r.id !== row.id))
                    }
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <FaTrash className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Result Card */}
        <div
          id="printableArea"
          className="lg:col-span-4 bg-gradient-to-br from-[#051e36] via-[#0A1E3C] to-[#163E7A] text-white rounded-2xl p-6 shadow-lg space-y-5 sticky top-24"
        >
          <div className="text-center space-y-1">
            <span className="text-[11px] font-bold text-[#facc15] uppercase tracking-wider">
              {level} রেজাল্ট সামারি
            </span>
            <div className="text-5xl font-black text-white tracking-tight">
              {result.gpa}
            </div>
            <div className="inline-block px-4 py-1 rounded-full bg-[#facc15] text-slate-950 text-xs font-black">
              গ্রেড: {result.letter}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-white/15 text-xs">
            <div className="flex justify-between">
              <span className="text-sky-200">মোট নম্বর:</span>
              <span className="font-black">{result.totalMarks}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sky-200">৪র্থ বিষয় বোনাস পয়েন্ট:</span>
              <span className="font-black text-[#facc15]">+{result.fourthBonus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sky-200">মোট বিষয়:</span>
              <span className="font-black">{rows.length}টি</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="w-full no-print inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold cursor-pointer transition"
          >
            <FaPrint className="w-3.5 h-3.5" />
            <span>রেজাল্ট প্রিন্ট করুন</span>
          </button>
        </div>
      </div>
      {/* Guide & Tips Section matching /tools/pdf-booklet */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2.5">
          <h3 className="text-sm font-black text-slate-800">
            🎓 বোর্ড নিয়মে GPA ও 4th Subject কীভাবে হিসাব হয়?
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            ৪র্থ বিষয়ে ২.০০ (C গ্রেড)-এর বেশি পাওয়া পয়েন্ট বোনাস হিসেবে মূল বিষয়গুলোর মোট গ্রেড পয়েন্টের সাথে যোগ করে মূল বিষয়ের সংখ্যা দিয়ে ভাগ করা হয় (সর্বোচ্চ GPA ৫.০০)। তবে কোনো আবশ্যিক বিষয়ে F পেলে মোট GPA ০.০০ হবে।
          </p>
        </div>
        <div className="space-y-2.5">
          <h3 className="text-sm font-black text-slate-800">
            📊 গ্রেডিং স্কেল (৮০–১০০ = A+)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            ৮০–১০০: A+ (৫.০০) • ৭০–৭৯: A (৪.০০) • ৬০–৬৯: A- (৩.৫০) • ৫০–৫৯: B (৩.০০) • ৪০–৪৯: C (২.০০) • ৩৩–৩৯: D (১.০০) • ০–৩২: F (০.০০)।
          </p>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
