"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaFont, FaCopy, FaTrash, FaArrowRight, FaQrcode } from "react-icons/fa6";
import toast from "react-hot-toast";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function WordCounterPage() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, "").length;
    const sentences = trimmed
      ? trimmed.split(/[.!?।]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const lines = text ? text.split(/\n/).length : 0;
    const readMin = Math.max(1, Math.ceil(words / 180));
    return { words, chars, charsNoSpace, sentences, lines, readMin };
  }, [text]);

  const handleCopy = () => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    toast.success("টেক্সট কপি হয়েছে!");
  };

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Word Counter</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            বাংলা ও ইংরেজি শব্দ ও অক্ষর গণনা (Word Counter)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            রচনা, অনুচ্ছেদ বা অ্যাসাইনমেন্টের শব্দ, অক্ষর, বাক্য ও পড়ার সময় তাৎক্ষণিক হিসাব করুন।
          </p>
        </div>

        <Link
          href="/tools/qr-generator"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaQrcode className="w-3.5 h-3.5" />
          <span>QR জেনারেটর</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "মোট শব্দ", value: stats.words },
          { label: "মোট অক্ষর", value: stats.chars },
          { label: "স্পেস ছাড়া", value: stats.charsNoSpace },
          { label: "বাক্য", value: stats.sentences },
          { label: "লাইন", value: stats.lines },
          { label: "পড়ার সময়", value: `${stats.words ? stats.readMin : 0} মি.` },
        ].map((box) => (
          <div
            key={box.label}
            className="bg-white rounded-2xl border border-slate-200 p-4 text-center shadow-xs"
          >
            <div className="text-2xl font-black text-[#772B91]">{box.value}</div>
            <div className="text-[11px] font-bold text-slate-500 mt-0.5">{box.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-slate-700">
            <FaFont className="text-[#772B91]" /> আপনার লেখা লিখুন বা পেস্ট করুন
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <FaCopy className="w-3 h-3" /> কপি
            </button>
            <button
              type="button"
              onClick={() => setText("")}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-600 cursor-pointer"
            >
              <FaTrash className="w-3 h-3" /> মুছুন
            </button>
          </div>
        </div>

        <textarea
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="এখানে বাংলা বা ইংরেজি লেখা টাইপ বা পেস্ট করুন..."
          className="w-full p-4 rounded-xl border border-slate-300 text-sm leading-relaxed focus:outline-none focus:border-[#772B91]"
        />
      </div>

      <AllToolsPillBar />
    </div>
  );
}
