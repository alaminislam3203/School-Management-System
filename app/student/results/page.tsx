"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaAward,
  FaSpinner,
  FaArrowRight,
  FaPrint,
  FaBookOpen,
} from "react-icons/fa6";
import MarksheetView from "@/components/results/MarksheetView";
import type { MarksheetData, SubjectMark } from "@/types";

interface ExamResultRow {
  id: string;
  examTitle: string;
  classGrade: number;
  rollNumber: number;
  studentName: string;
  totalMarks: number;
  obtainedMarks: number;
  grade: string;
  gpa: number;
  subjectMarks: string | null;
  createdAt: string;
}

export default function StudentResultsPage() {
  const [results, setResults] = useState<ExamResultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<MarksheetData | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/student/overview", { cache: "no-store" });
        const data = await res.json();
        if (data?.success && Array.isArray(data.recentResults)) {
          setResults(data.recentResults);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const openMarksheet = (r: ExamResultRow) => {
    let subjects: SubjectMark[] = [];
    if (r.subjectMarks) {
      try {
        const parsed = JSON.parse(r.subjectMarks);
        if (Array.isArray(parsed)) {
          subjects = parsed.map((s: any) => ({
            subject: String(s.subject || s.name || "বিষয়"),
            totalMarks: Number(s.totalMarks ?? s.total) || 100,
            obtainedMarks: Number(s.obtainedMarks ?? s.marks) || 0,
            grade: String(s.grade || r.grade || "A"),
            gpa: Number(s.gpa ?? r.gpa ?? 4.0),
          }));
        }
      } catch {}
    }

    setSelected({
      id: r.id,
      studentName: r.studentName,
      classGrade: r.classGrade,
      rollNumber: r.rollNumber,
      examTitle: r.examTitle,
      totalMarks: r.totalMarks,
      obtainedMarks: r.obtainedMarks,
      gpa: r.gpa,
      grade: r.grade,
      subjectMarks: subjects,
      createdAt: r.createdAt,
    });
  };

  if (loading) {
    return (
      <div className="py-24 text-center space-y-2">
        <FaSpinner className="w-7 h-7 animate-spin text-[#0d6efd] mx-auto" />
        <p className="text-xs font-bold text-slate-500">
          আপনার পরীক্ষার ফলাফল লোড হচ্ছে...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#051e36] via-[#0A1E3C] to-[#163E7A] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-[#facc15] border border-white/15">
            <FaAward /> আমার মার্কশিট ও ফলাফল
          </span>
          <h1 className="text-xl sm:text-2xl font-black">
            পরীক্ষার ফলাফল ও প্রোগ্রেস কার্ড
          </h1>
          <p className="text-xs text-sky-100">
            আপনার সকল পরীক্ষার নম্বর, গ্রেড, GPA ও প্রিন্টেবল ডিজিটাল মার্কশিট।
          </p>
        </div>

        <Link
          href="/results"
          className="inline-flex items-center gap-1.5 bg-[#facc15] hover:bg-amber-300 text-slate-950 text-xs font-black px-4 py-2.5 rounded-xl shadow-sm transition shrink-0"
        >
          <span>রোল দিয়ে অন্য ফলাফল খুঁজুন</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {selected ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between no-print">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
            >
              ← ফলাফল তালিকায় ফিরুন
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-xs font-bold cursor-pointer"
            >
              <FaPrint className="w-3.5 h-3.5" />
              <span>মার্কশিট প্রিন্ট করুন</span>
            </button>
          </div>
          <MarksheetView data={selected} />
        </div>
      ) : results.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 shadow-xs">
          <FaBookOpen className="w-9 h-9 text-slate-300 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-800">
            এখনো আপনার কোনো পরীক্ষার ফলাফল পাওয়া যায়নি
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            প্রতিষ্ঠান বা অ্যাডমিন ফলাফল প্রকাশ করলে অথবা কুইজ দিলে এখানে ফলাফল দেখতে পাবেন।
          </p>
          <Link
            href="/quiz"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0d6efd] text-white text-xs font-bold"
          >
            অনলাইন কুইজ দিন <FaArrowRight className="w-3 h-3" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((r) => {
            const pct = r.totalMarks
              ? Math.round((r.obtainedMarks / r.totalMarks) * 100)
              : 0;
            return (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#0d6efd] border border-blue-200">
                      শ্রেণি {r.classGrade} • রোল {r.rollNumber}
                    </span>
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      গ্রেড: {r.grade} (GPA {r.gpa.toFixed(2)})
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    {r.examTitle}
                  </h3>
                  <div className="flex items-center gap-4 text-xs font-bold text-slate-600">
                    <span>
                      প্রাপ্ত নম্বর: {r.obtainedMarks} / {r.totalMarks}
                    </span>
                    <span className="text-[#0d6efd]">({pct}%)</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openMarksheet(r)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0A1E3C] hover:bg-[#0d6efd] text-white text-xs font-bold transition cursor-pointer"
                >
                  ডিজিটাল মার্কশিট দেখুন ও প্রিন্ট করুন
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
