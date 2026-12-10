"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FaLanguage, FaUpload, FaCopy, FaSpinner, FaFilePdf, FaArrowRight } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function PdfTranslatorPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [direction, setDirection] = useState<"en-bn" | "bn-en">("en-bn");
  const [sourceText, setSourceText] = useState("");
  const [translated, setTranslated] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtracting(true);
    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const maxPages = Math.min(pdf.numPages, 5);
      let combined = "";
      for (let i = 1; i <= maxPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item: any) => item.str || "")
          .join(" ");
        combined += pageText + "\n\n";
      }
      setSourceText(combined.trim().slice(0, 10000));
      toast.success(`PDF থেকে ${maxPages} পৃষ্ঠার লেখা নেওয়া হয়েছে!`);
    } catch {
      toast.error("PDF থেকে লেখা পড়া যায়নি। অনুগ্রহ করে লেখা কপি-পেস্ট করুন।");
    } finally {
      setExtracting(false);
    }
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceText.trim()) {
      toast.error("অনুবাদের জন্য PDF আপলোড করুন অথবা লেখা দিন");
      return;
    }
    setLoading(true);
    try {
      const targetLang = direction === "en-bn" ? "Bengali (বাংলা)" : "English";
      const res = await fetch("/api/tools/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tool: "pdf-translator",
          prompt: `Translate the following text into ${targetLang}:\n\n${sourceText.trim()}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "অনুবাদ করা যায়নি");
      setTranslated(data.result || "");
    } catch (err: any) {
      toast.error(err?.message || "সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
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
            <span className="text-slate-800">PDF Translator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            পিডিএফ ট্রান্সলেটর (PDF Translator)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            PDF ফাইল আপলোড করে বা টেক্সট পেস্ট করে সহজেই বাংলা ↔ ইংরেজি অনুবাদ করুন।
          </p>
        </div>

        <Link
          href="/tools/pdf-utility"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#C8102E] border border-rose-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaFilePdf className="w-3.5 h-3.5" />
          <span>PDF ইউটিলিটি</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <form onSubmit={handleTranslate} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDirection("en-bn")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  direction === "en-bn" ? "bg-[#0A1E3C] text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                ইংরেজি → বাংলা
              </button>
              <button
                type="button"
                onClick={() => setDirection("bn-en")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  direction === "bn-en" ? "bg-[#0A1E3C] text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                বাংলা → ইংরেজি
              </button>
            </div>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={extracting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0d6efd] text-xs font-bold cursor-pointer"
            >
              <FaUpload className="w-3 h-3" />
              <span>{extracting ? "পড়া হচ্ছে..." : "PDF আপলোড"}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              onChange={handlePdfUpload}
              className="hidden"
            />
          </div>

          <textarea
            rows={9}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="PDF আপলোড করুন অথবা এখানে লেখা পেস্ট করুন..."
            className="w-full p-3.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-[#0d6efd]"
          />

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-slate-800 text-white text-xs sm:text-sm font-black cursor-pointer disabled:opacity-60"
          >
            {loading ? <FaSpinner className="w-3.5 h-3.5 animate-spin" /> : <FaLanguage className="w-4 h-4" />}
            <span>{loading ? "অনুবাদ হচ্ছে..." : "অনুবাদ করুন"}</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-sm font-black text-slate-800">অনূদিত ফলাফল</h2>
            {translated && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(translated);
                  toast.success("অনুবাদ কপি হয়েছে!");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaCopy className="w-3 h-3" />
                <span>কপি</span>
              </button>
            )}
          </div>
          {translated ? (
            <div className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed font-medium">
              {translated}
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-400 font-medium">
              অনুবাদ বাটনে ক্লিক করলে এখানে ফলাফল দেখাবে।
            </div>
          )}
        </div>
      </form>

      <AllToolsPillBar />
    </div>
  );
}
