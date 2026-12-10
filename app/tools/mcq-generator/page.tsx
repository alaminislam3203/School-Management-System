"use client";

import React, { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FaListCheck, FaSpinner, FaWandMagicSparkles, FaArrowRight, FaCheck, FaXmark } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

interface McqItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export default function McqGeneratorPage() {
  const [topic, setTopic] = useState("");
  const [classLabel, setClassLabel] = useState("সপ্তম শ্রেণি");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [mcqs, setMcqs] = useState<McqItem[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast.error("অনুগ্রহ করে বিষয় বা অধ্যায়ের নাম লিখুন");
      return;
    }
    setLoading(true);
    setAnswers({});
    try {
      const prompt = `Class: ${classLabel}\nTopic: ${topic.trim()}\nCount: ${count}\nLanguage: Bengali (unless English subject).\nGenerate ${count} standard 4-option MCQs.`;
      const res = await fetch("/api/tools/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: "mcq-generator", prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "তৈরি করা যায়নি");

      const raw = String(data.result || "").trim();
      const jsonMatch = raw.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMcqs(parsed);
          return;
        }
      }
      throw new Error("MCQ ফরম্যাট পাওয়া যায়নি, আবার চেষ্টা করুন");
    } catch (err: any) {
      toast.error(err?.message || "সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  const score = mcqs.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">MCQ Generator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            এমসিকিউ প্র্যাকটিস জেনারেটর (MCQ Practice Generator)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            যেকোনো টপিক বা অধ্যায় লিখে তাৎক্ষণিক ৪-অপশন MCQ তৈরি করে সরাসরি প্র্যাকটিস করুন।
          </p>
        </div>

        <Link
          href="/quiz"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#C8102E] border border-rose-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaListCheck className="w-3.5 h-3.5" />
          <span>অনলাইন মডেল টেস্ট</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <form
        onSubmit={handleGenerate}
        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-5">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            টপিক বা অধ্যায় *
          </label>
          <input
            type="text"
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="যেমন: আলোর প্রতিফলন / বাংলাদেশের মুক্তিযুদ্ধ"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">শ্রেণি</label>
          <select
            value={classLabel}
            onChange={(e) => setClassLabel(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
          >
            <option value="ষষ্ঠ শ্রেণি">ষষ্ঠ শ্রেণি</option>
            <option value="সপ্তম শ্রেণি">সপ্তম শ্রেণি</option>
            <option value="অষ্টম শ্রেণি">অষ্টম শ্রেণি</option>
            <option value="নবম-দশম শ্রেণি (SSC)">নবম-দশম শ্রেণি (SSC)</option>
            <option value="একাদশ-দ্বাদশ শ্রেণি (HSC)">একাদশ-দ্বাদশ শ্রেণি (HSC)</option>
            <option value="ভর্তি পরীক্ষা / চাকরি">ভর্তি পরীক্ষা / চাকরি</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">প্রশ্ন সংখ্যা</label>
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
          >
            <option value={5}>৫টি MCQ</option>
            <option value={8}>৮টি MCQ</option>
            <option value={10}>১০টি MCQ</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-slate-800 text-white text-xs sm:text-sm font-black cursor-pointer disabled:opacity-60"
          >
            {loading ? <FaSpinner className="w-3.5 h-3.5 animate-spin" /> : <FaWandMagicSparkles className="w-3.5 h-3.5" />}
            <span>{loading ? "তৈরি হচ্ছে..." : "তৈরি করুন"}</span>
          </button>
        </div>
      </form>

      {mcqs.length > 0 && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
            <span className="text-sm font-black text-slate-800">
              মোট প্রশ্ন: {mcqs.length}টি
            </span>
            <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              সঠিক উত্তর: {score} / {mcqs.length}
            </span>
          </div>

          {mcqs.map((q, qi) => {
            const chosen = answers[qi];
            const answered = chosen !== undefined;
            return (
              <div
                key={qi}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3"
              >
                <p className="text-sm font-black text-slate-800">
                  {qi + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oi) => {
                    const isCorrect = oi === q.correctIndex;
                    const isPicked = chosen === oi;
                    let cls = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50";
                    if (answered) {
                      if (isCorrect) cls = "bg-emerald-50 border-emerald-400 text-emerald-900 font-bold";
                      else if (isPicked) cls = "bg-rose-50 border-rose-400 text-rose-900";
                    }
                    return (
                      <button
                        key={oi}
                        type="button"
                        disabled={answered}
                        onClick={() => setAnswers((p) => ({ ...p, [qi]: oi }))}
                        className={`p-3 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && <FaCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                        {answered && isPicked && !isCorrect && <FaXmark className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {answered && q.explanation && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200/70">
                    <strong>ব্যাখ্যা:</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <AllToolsPillBar />
    </div>
  );
}
