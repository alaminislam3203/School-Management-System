"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaListOl, FaPrint, FaArrowRight, FaChair } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function RankSorterPage() {
  const [title, setTitle] = useState("সাপ্তাহিক ক্লাস টেস্ট — মেধাতালিকা");
  const [fullMarks, setFullMarks] = useState(100);
  const [rawInput, setRawInput] = useState(
    "তানভীর আহমেদ, 92\nরাকিবুল হাসান, 86\nসুমাইয়া আক্তার, 95\nমেহেদী হাসান, 78\nনুসরাত জাহান, 88"
  );

  const ranked = useMemo(() => {
    const lines = rawInput
      .split(/\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed = lines.map((line, idx) => {
      const parts = line.split(/[,:\t-]+/).map((p) => p.trim());
      const score = Number.parseFloat(parts[parts.length - 1]) || 0;
      const name =
        parts.length > 1
          ? parts.slice(0, parts.length - 1).join(" ")
          : `শিক্ষার্থী ${idx + 1}`;
      const pct = fullMarks > 0 ? Math.round((score / fullMarks) * 100) : 0;
      let grade = "F";
      if (pct >= 80) grade = "A+";
      else if (pct >= 70) grade = "A";
      else if (pct >= 60) grade = "A-";
      else if (pct >= 50) grade = "B";
      else if (pct >= 40) grade = "C";
      else if (pct >= 33) grade = "D";
      return { name, score, pct, grade };
    });

    return parsed.sort((a, b) => b.score - a.score);
  }, [rawInput, fullMarks]);

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Rank Sorter</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            কুইক মেধাক্রম / Rank Sorter
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            শিক্ষার্থীর নাম ও নম্বর বসালেই অটোমেটিক ১ম, ২য়, ৩য় মেধাতালিকা ও গ্রেড শিট তৈরি হবে।
          </p>
        </div>

        <Link
          href="/tools/seat-plan"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaChair className="w-3.5 h-3.5" />
          <span>সিট প্ল্যান মেকার</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 no-print">
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                তালিকার শিরোনাম
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                পূর্ণমান
              </label>
              <input
                type="number"
                min={1}
                value={fullMarks}
                onChange={(e) => setFullMarks(Number(e.target.value) || 100)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              প্রতি লাইনে লিখুন: নাম, নম্বর
            </label>
            <textarea
              rows={8}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 text-xs font-semibold leading-relaxed"
            />
          </div>
        </div>

        <div
          id="printableArea"
          className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-1.5">
                <FaListOl className="text-[#772B91]" />
                <span>{title}</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                মোট পরীক্ষার্থী: {ranked.length} জন • পূর্ণমান: {fullMarks}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-bold cursor-pointer"
            >
              <FaPrint /> প্রিন্ট
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="px-3 py-2 rounded-l-lg">মেধাক্রম</th>
                  <th className="px-3 py-2">শিক্ষার্থীর নাম</th>
                  <th className="px-3 py-2 text-center">নম্বর</th>
                  <th className="px-3 py-2 text-center">শতকরা</th>
                  <th className="px-3 py-2 rounded-r-lg text-center">গ্রেড</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ranked.map((r, i) => (
                  <tr key={`${r.name}-${i}`} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-black text-[#772B91]">#{i + 1}</td>
                    <td className="px-3 py-2 font-bold text-slate-800">{r.name}</td>
                    <td className="px-3 py-2 text-center font-black">{r.score}</td>
                    <td className="px-3 py-2 text-center">{r.pct}%</td>
                    <td className="px-3 py-2 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          r.grade === "F"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {r.grade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="no-print">
        <AllToolsPillBar />
      </div>
    </div>
  );
}
