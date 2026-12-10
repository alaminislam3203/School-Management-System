"use client";

import React, { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FaWandMagicSparkles, FaCopy, FaRotateLeft, FaSpinner, FaArrowRight } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";
import type { AiToolKind } from "@/app/api/tools/ai/route";

interface AiToolWorkbenchProps {
  tool: AiToolKind;
  breadcrumbLabel: string;
  title: string;
  subtitle: string;
  inputLabel: string;
  placeholder: string;
  submitLabel: string;
  examples: string[];
  relatedHref: string;
  relatedLabel: string;
}

export default function AiToolWorkbench({
  tool,
  breadcrumbLabel,
  title,
  subtitle,
  inputLabel,
  placeholder,
  submitLabel,
  examples,
  relatedHref,
  relatedLabel,
}: AiToolWorkbenchProps) {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRun = async (e?: React.FormEvent, overridePrompt?: string) => {
    if (e) e.preventDefault();
    const q = (overridePrompt ?? prompt).trim();
    if (!q) {
      toast.error("অনুগ্রহ করে আগে প্রয়োজনীয় তথ্য লিখুন");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/tools/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool, prompt: q }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "সমস্যা হয়েছে");
      }
      setResult(data.result || "");
    } catch (err: any) {
      toast.error(err?.message || "উত্তর তৈরি করা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard?.writeText(result);
    toast.success("উত্তর কপি হয়েছে!");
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
            <span className="text-slate-800">{breadcrumbLabel}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            {title}
          </h1>
          <p className="text-xs text-slate-500 font-medium">{subtitle}</p>
        </div>

        <Link
          href={relatedHref}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <span>{relatedLabel}</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleRun}
          className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4"
        >
          <label className="block text-xs font-black text-slate-700">
            {inputLabel}
          </label>
          <textarea
            rows={6}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={placeholder}
            className="w-full p-3.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-[#0d6efd]"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-slate-800 text-white text-xs sm:text-sm font-black cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <FaSpinner className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FaWandMagicSparkles className="w-3.5 h-3.5" />
              )}
              <span>{loading ? "তৈরি হচ্ছে..." : submitLabel}</span>
            </button>
            {prompt && (
              <button
                type="button"
                onClick={() => {
                  setPrompt("");
                  setResult("");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaRotateLeft className="w-3 h-3" />
                <span>রিসেট</span>
              </button>
            )}
          </div>

          {examples.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-[11px] font-bold text-slate-500 block">
                নমুনা উদাহরণ (ক্লিক করে দেখুন):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {examples.map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setPrompt(ex);
                      handleRun(undefined, ex);
                    }}
                    className="text-left text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#0d6efd] border border-slate-200 cursor-pointer"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3 min-h-[280px]">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-sm font-black text-slate-800">ফলাফল</h2>
            {result && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaCopy className="w-3 h-3" />
                <span>কপি</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-14 flex flex-col items-center justify-center gap-2 text-slate-500">
              <FaSpinner className="w-6 h-6 animate-spin text-[#0d6efd]" />
              <span className="text-xs font-bold">সমাধান তৈরি হচ্ছে...</span>
            </div>
          ) : result ? (
            <div className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed font-medium">
              {result}
            </div>
          ) : (
            <div className="py-14 text-center text-xs text-slate-400 font-medium">
              বাম পাশের বক্সে লিখে সাবমিট করলে এখানে বিস্তারিত উত্তর দেখাবে।
            </div>
          )}
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
