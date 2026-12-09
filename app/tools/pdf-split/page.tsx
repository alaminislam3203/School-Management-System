"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaScissors,
  FaUpload,
  FaDownload,
  FaSpinner,
  FaArrowRight,
  FaLayerGroup,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  inspectPdfMeta,
  splitPdfPages,
  downloadPdfBlob,
} from "@/lib/clientPdfTools";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function PdfSplitPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [rangeText, setRangeText] = useState("1-3");
  const [working, setWorking] = useState(false);

  const onFilePick = async (f?: File | null) => {
    if (!f) return;
    setFile(f);
    try {
      const meta = await inspectPdfMeta(f);
      setPageCount(meta.pageCount);
      setRangeText(meta.pageCount > 1 ? `1-${Math.min(3, meta.pageCount)}` : "1");
    } catch {
      toast.error("PDF ফাইল পড়া যায়নি");
    }
  };

  const handleSplit = async () => {
    if (!file) return;
    setWorking(true);
    try {
      const res = await splitPdfPages(file, rangeText);
      downloadPdfBlob(
        res.blob,
        `${file.name.replace(/\.pdf$/i, "")}-pages-${rangeText.replace(/[^0-9,-]/g, "")}.pdf`
      );
      toast.success(`${res.extractedCount}টি পৃষ্ঠা সফলভাবে আলাদা করা হয়েছে!`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Split ব্যর্থ হয়েছে");
    } finally {
      setWorking(false);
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
            <span className="text-slate-800">Split PDF</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            Split PDF — নির্দিষ্ট পৃষ্ঠা আলাদা করার টুল
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            বড় বই বা মডেল টেস্ট PDF থেকে শুধু প্রয়োজনীয় অধ্যায় বা পৃষ্ঠা আলাদা PDF হিসেবে ডাউনলোড করুন।
          </p>
        </div>

        <Link
          href="/tools/pdf-utility?tab=merge"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaLayerGroup className="w-3.5 h-3.5" />
          <span>Merge PDF</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="border-2 border-dashed border-slate-200 hover:border-[#0d6efd] rounded-xl p-6 text-center bg-slate-50/50 cursor-pointer">
          <input
            type="file"
            accept=".pdf,application/pdf"
            id="split-pdf-input"
            className="hidden"
            onChange={(e) => void onFilePick(e.target.files?.[0])}
          />
          <label htmlFor="split-pdf-input" className="cursor-pointer block">
            <FaUpload className="w-8 h-8 text-[#0d6efd] mx-auto mb-2" />
            <span className="text-xs sm:text-sm font-bold text-slate-700 block">
              {file ? `${file.name} (মোট ${pageCount} পৃষ্ঠা)` : "PDF ফাইল নির্বাচন করুন"}
            </span>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              যে পৃষ্ঠাগুলো বের করতে চান (উদাহরণ: 1-3, 5, 8-10)
            </label>
            <input
              type="text"
              value={rangeText}
              onChange={(e) => setRangeText(e.target.value)}
              placeholder="1-3, 5"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
            />
          </div>

          <button
            type="button"
            disabled={!file || working}
            onClick={handleSplit}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-xs sm:text-sm font-black cursor-pointer disabled:opacity-50"
          >
            {working ? <FaSpinner className="animate-spin" /> : <FaScissors />}
            <span>Split ও ডাউনলোড</span>
            <FaDownload className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h3 className="text-sm font-black text-slate-800">✂️ কীভাবে ব্যবহার করবেন?</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            যেকোনো PDF আপলোড করে আপনার প্রয়োজনীয় পৃষ্ঠা নম্বর কমা বা হাইফেন দিয়ে লিখুন (যেমন: <strong>1-5</strong> অথবা <strong>2, 4, 6-9</strong>) এবং ডাউনলোড বাটনে ক্লিক করুন।
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-black text-slate-800">💡 সুবিধা</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            অধ্যায়ভিত্তিক নোট আলাদা করা, পরীক্ষার সাজেশন থেকে নির্দিষ্ট অংশ রাখা ও প্রিন্ট খরচ কমাতে এটি দারুণ কার্যকর।
          </p>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
