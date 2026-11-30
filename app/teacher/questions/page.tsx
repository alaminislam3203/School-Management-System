"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  FaSquarePlus,
  FaPrint,
  FaDownload,
  FaRotateRight,
  FaBookOpen,
  FaClock,
  FaBuildingColumns,
  FaFileLines,
  FaSliders,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import { TeacherInstitution } from "@/lib/teacherTypes";
import { SUBJECT_LIST } from "@/lib/defaultQuizData";

const SAMPLE_MCQ_QUESTIONS = [
  {
    q: "নিচের কোনটি বলের এসআই (SI) একক?",
    options: ["প্যাসকেল", "নিউটন", "জুল", "ওয়াট"],
    ans: "নিউটন",
  },
  {
    q: "শালোকসংশ্লেষণ প্রক্রিয়ায় কোন গ্যাস নির্গত হয়?",
    options: ["কার্বন ডাই-অক্সাইড", "অক্সিজেন", "নাইট্রোজেন", "মিথেন"],
    ans: "অক্সিজেন",
  },
  {
    q: "পানির রাসায়নিক সংকেত কোনটি?",
    options: ["H2O", "CO2", "NaCl", "HCl"],
    ans: "H2O",
  },
  {
    q: "বৃত্তের ক্ষেত্রফলের সূত্র কোনটি?",
    options: ["2πr", "πr²", "4/3πr³", "πd"],
    ans: "πr²",
  },
  {
    q: "কোন ভিটামিনের অভাবে স্কার্ভি রোগ হয়?",
    options: ["ভিটামিন এ", "ভিটামিন বি", "ভিটামিন সি", "ভিটামিন ডি"],
    ans: "ভিটামিন সি",
  },
  {
    q: "সূর্যের আলো থেকে আমরা কোন ভিটামিন পাই?",
    options: ["ভিটামিন এ", "ভিটামিন সি", "ভিটামিন ডি", "ভিটামিন ই"],
    ans: "ভিটামিন ডি",
  },
  {
    q: "কম্পিউটারের মস্তিষ্ক কাকে বলা হয়?",
    options: ["রম", "র‍্যাম", "সিপিইউ (CPU)", "হার্ডডিস্ক"],
    ans: "সিপিইউ (CPU)",
  },
  {
    q: "কোন গ্রহকে লাল গ্রহ বলা হয়?",
    options: ["মঙ্গল", "বুধ", "শুক্র", "বৃহস্পতি"],
    ans: "মঙ্গল",
  },
  {
    q: "শব্দের বেগ সবচেয়ে বেশি কোন মাধ্যমে?",
    options: ["বায়ু মাধ্যমে", "কঠিন মাধ্যমে", "তরল মাধ্যমে", "শূন্য মাধ্যমে"],
    ans: "কঠিন মাধ্যমে",
  },
  {
    q: "বাংলাদেশের জাতীয় কবির নাম কী?",
    options: [
      "রবীন্দ্রনাথ ঠাকুর",
      "কাজী নজরুল ইসলাম",
      "জসীমউদ্দীন",
      "জীবনানন্দ দাশ",
    ],
    ans: "কাজী নজরুল ইসলাম",
  },
];

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number): string {
  return num
    .toString()
    .split("")
    .map((c) => BANGLA_NUMS[parseInt(c)] || c)
    .join("");
}

export default function QuestionMakerPage() {
  const [institution, setInstitution] = useState<TeacherInstitution | null>(
    null,
  );
  const [selectedClass, setSelectedClass] = useState<number>(7);
  const [selectedSubject, setSelectedSubject] = useState<string>("বিজ্ঞান");
  const [examTitle, setExamTitle] = useState<string>(
    "অর্ধবার্ষিক মূল্যায়ন পরীক্ষা",
  );
  const [timeMinutes, setTimeMinutes] = useState<number>(30);
  const [totalMarks, setTotalMarks] = useState<number>(20);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [questionType, setQuestionType] = useState<
    "MCQ" | "CREATIVE" | "SHORT"
  >("MCQ");
  const [generatedQuestions, setGeneratedQuestions] =
    useState(SAMPLE_MCQ_QUESTIONS);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadInst() {
      try {
        const res = await fetch("/api/teacher/institution");
        const data = await res.json();
        if (data.success && data.institution) {
          setInstitution(data.institution);
        }
      } catch {}
    }
    loadInst();
  }, []);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    // Shuffle or regenerate
    const shuffled = [...SAMPLE_MCQ_QUESTIONS].sort(() => 0.5 - Math.random());
    setGeneratedQuestions(shuffled.slice(0, questionCount));
    toast.success("নতুন প্রশ্নপত্র সফলভাবে প্রস্তুত হয়েছে!");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Print Specific CSS */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-question-paper,
          #printable-question-paper * {
            visibility: visible;
          }
          #printable-question-paper {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 10mm;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 8mm;
          }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link
              href="/teacher"
              className="hover:text-slate-800 transition-colors"
            >
              ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <span className="text-slate-800">১ ক্লিকে প্রশ্নপত্র তৈরি</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            স্কুল ও বোর্ড মডেল প্রশ্নপত্র মেকার
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            শ্রেণি ও বিষয় নির্বাচন করে সরাসরি স্কুলের প্যাডে প্রিন্ট উপযোগী
            প্রশ্নপত্র তৈরি করুন।
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-slate-800 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
        >
          <FaPrint className="w-4 h-4" />
          <span>প্রিন্ট / PDF ডাউনলোড</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT / TOP: Filter & Controls Form (4 cols on lg) */}
        <div className="lg:col-span-4 no-print space-y-4">
          <form
            onSubmit={handleGenerate}
            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <FaSliders className="text-emerald-600 w-4 h-4" />
              <h3 className="font-black text-sm text-slate-800">
                প্রশ্নপত্রের মাপকাঠি
              </h3>
            </div>

            {/* Class Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                শ্রেণি নির্বাচন করুন
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white focus:outline-hidden focus:border-emerald-600"
              >
                {[4, 5, 6, 7, 8, 9, 10, 11, 12].map((cls) => (
                  <option key={cls} value={cls}>
                    {toBnNum(cls)}ম শ্রেণি
                  </option>
                ))}
              </select>
            </div>

            {/* Subject Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                বিষয়
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white focus:outline-hidden focus:border-emerald-600"
              >
                {SUBJECT_LIST.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* Exam Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                পরীক্ষার নাম
              </label>
              <input
                type="text"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-hidden focus:border-emerald-600"
              />
            </div>

            {/* Marks & Time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  পূর্ণমান
                </label>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:outline-hidden focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  সময় (মিনিট)
                </label>
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={timeMinutes}
                  onChange={(e) => setTimeMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:outline-hidden focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Question Count */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রশ্নের সংখ্যা
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[5, 10, 20].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                      questionCount === cnt
                        ? "bg-emerald-600 text-white font-black"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {cnt}টি
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3 bg-[#0a192f] hover:bg-slate-800 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
            >
              <FaSquarePlus className="w-4 h-4 text-emerald-400" />
              <span>১ ক্লিকে প্রশ্ন তৈরি করুন</span>
            </button>
          </form>
        </div>

        {/* RIGHT / MAIN: Live Printable Question Paper (8 cols on lg) */}
        <div className="lg:col-span-8 flex justify-center">
          <div
            id="printable-question-paper"
            ref={printRef}
            className="w-full max-w-[760px] bg-white rounded-xl border border-slate-300 shadow-xl p-6 sm:p-10 select-none font-serif text-slate-900"
          >
            {/* School Pad Header */}
            <div className="text-center pb-3 border-b-2 border-slate-900">
              <h2 className="text-xl sm:text-2xl font-black tracking-wide text-slate-900">
                {institution?.institutionName || "আদর্শ উচ্চ বিদ্যালয়"}
              </h2>
              {institution?.institutionEnglishName && (
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {institution.institutionEnglishName}
                </p>
              )}
              {institution?.address && (
                <p className="text-xs text-slate-600 font-medium">
                  {institution.address}
                </p>
              )}
              <h3 className="text-base font-black mt-2 text-slate-800">
                {examTitle}
              </h3>
            </div>

            {/* Subject, Class, Time, Marks Bar */}
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold border-b border-slate-300 py-2 mb-4">
              <div>
                বিষয়: {selectedSubject} • শ্রেণি: {toBnNum(selectedClass)}ম
              </div>
              <div>
                সময়: {toBnNum(timeMinutes)} মিনিট • পূর্ণমান:{" "}
                {toBnNum(totalMarks)}
              </div>
            </div>

            {/* Instructions */}
            <div className="text-xs text-slate-600 italic mb-5 text-center font-sans">
              [বিশেষ নির্দেশ: সকল প্রশ্নের উত্তর আবশ্যক। প্রতিটি প্রশ্নের মান
              ১।]
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              {generatedQuestions.slice(0, questionCount).map((item, idx) => (
                <div key={idx} className="space-y-1.5 text-sm">
                  {/* Question Title */}
                  <div className="font-bold flex items-start gap-1.5">
                    <span className="shrink-0">{toBnNum(idx + 1)}.</span>
                    <span>{item.q}</span>
                  </div>

                  {/* 4 Options Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-5 text-xs text-slate-800 font-sans">
                    {item.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-1.5">
                        <span className="font-bold">
                          ({["ক", "খ", "গ", "ঘ"][optIdx]})
                        </span>
                        <span>{opt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Pad Note */}
            <div className="mt-12 pt-4 border-t border-slate-200 text-center text-[10px] text-slate-500 font-sans">
              Shikkha Nova স্মার্ট শিক্ষক প্যানেল দ্বারা স্বয়ংক্রিয়ভাবে
              প্রস্তুতকৃত।
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
