"use client";

import React, { useState, useRef } from "react";
import {
  FaFilePdf,
  FaImages,
  FaLayerGroup,
  FaCompress,
  FaUpload,
  FaDownload,
  FaTrash,
  FaSpinner,
  FaShieldHalved,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  imagesToPdf,
  mergePdfFiles,
  compressPdfFile,
  downloadPdfBlob,
} from "@/lib/clientPdfTools";

type UtilityTab = "img2pdf" | "merge" | "compress";

export default function PdfUtilityPage() {
  const [tab, setTab] = useState<UtilityTab>("img2pdf");
  const [imgFiles, setImgFiles] = useState<File[]>([]);
  const [pageMode, setPageMode] = useState<"A4" | "FIT">("A4");
  const [pdfFiles, setPdfFiles] = useState<File[]>([]);
  const [compressTarget, setCompressTarget] = useState<File | null>(null);
  const [compressStats, setCompressStats] = useState<{
    beforeKb: number;
    afterKb: number;
  } | null>(null);
  const [working, setWorking] = useState(false);

  const imgInputRef = useRef<HTMLInputElement>(null);
  const mergeInputRef = useRef<HTMLInputElement>(null);
  const compressInputRef = useRef<HTMLInputElement>(null);

  const handleImages = async () => {
    if (imgFiles.length === 0) return;
    setWorking(true);
    try {
      const blob = await imagesToPdf(imgFiles, pageMode);
      downloadPdfBlob(blob, `shikkhanova-images-${Date.now()}.pdf`);
      toast.success("ছবিগুলো থেকে সফলভাবে PDF তৈরি হয়েছে!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "PDF তৈরি করা যায়নি");
    } finally {
      setWorking(false);
    }
  };

  const handleMerge = async () => {
    if (pdfFiles.length < 2) {
      toast.error("একত্রিত করতে কমপক্ষে ২টি PDF ফাইল নির্বাচন করুন।");
      return;
    }
    setWorking(true);
    try {
      const blob = await mergePdfFiles(pdfFiles);
      downloadPdfBlob(blob, `shikkhanova-merged-${Date.now()}.pdf`);
      toast.success("PDF ফাইলগুলো সফলভাবে একত্রিত হয়েছে!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "PDF Merge ব্যর্থ হয়েছে");
    } finally {
      setWorking(false);
    }
  };

  const handleCompress = async () => {
    if (!compressTarget) return;
    setWorking(true);
    try {
      const res = await compressPdfFile(compressTarget);
      const beforeKb = Math.round(res.originalBytes / 1024);
      const afterKb = Math.round(res.compressedBytes / 1024);
      setCompressStats({ beforeKb, afterKb });
      downloadPdfBlob(
        res.blob,
        `${compressTarget.name.replace(/\.pdf$/i, "")}-compressed.pdf`
      );
      toast.success(`PDF অপ্টিমাইজ সম্পন্ন! (${beforeKb} KB → ${afterKb} KB)`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Compress ব্যর্থ হয়েছে");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#051e36] via-[#0A1E3C] to-[#163E7A] text-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-md space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-[#facc15]">
          <FaFilePdf className="w-3 h-3" /> অল-ইন-ওয়ান PDF ইউটিলিটি
        </span>
        <h1 className="text-xl sm:text-3xl font-black">
          Image to PDF, PDF Merge ও Compress টুল
        </h1>
        <p className="text-xs sm:text-sm text-sky-100 max-w-2xl">
          অ্যাসাইনমেন্ট, নোট বা অফিসিয়াল ডকুমেন্ট জমা দেওয়ার জন্য একাধিক ছবি থেকে PDF, একাধিক PDF একত্রিত করা ও ফাইল সাইজ অপ্টিমাইজ করুন।
        </p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { id: "img2pdf" as const, label: "Image to PDF", icon: FaImages },
          { id: "merge" as const, label: "PDF Merge", icon: FaLayerGroup },
          { id: "compress" as const, label: "PDF Compress", icon: FaCompress },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl border text-xs sm:text-sm font-black transition cursor-pointer ${
                active
                  ? "bg-[#0A1E3C] border-[#0d6efd] text-white shadow-sm"
                  : "bg-white border-slate-200 text-slate-700 hover:border-[#0d6efd]"
              }`}
            >
              <Icon className={active ? "text-[#facc15]" : "text-[#0d6efd]"} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: IMAGE TO PDF */}
      {tab === "img2pdf" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div
            onClick={() => imgInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-[#0d6efd] rounded-2xl p-6 text-center cursor-pointer bg-slate-50/70 space-y-2"
          >
            <input
              ref={imgInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                const list = Array.from(e.target.files || []);
                if (list.length) setImgFiles((prev) => [...prev, ...list]);
              }}
            />
            <FaUpload className="w-6 h-6 text-[#0d6efd] mx-auto" />
            <p className="text-sm font-black text-slate-800">
              একাধিক ছবি নির্বাচন করুন (JPG, PNG, WebP)
            </p>
          </div>

          {imgFiles.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">
                  নির্বাচিত ছবি: {imgFiles.length}টি
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPageMode("A4")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      pageMode === "A4"
                        ? "bg-[#0d6efd] text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    A4 পেইজ
                  </button>
                  <button
                    type="button"
                    onClick={() => setPageMode("FIT")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      pageMode === "FIT"
                        ? "bg-[#0d6efd] text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    ছবির মাপ অনুযায়ী
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto">
                {imgFiles.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold text-slate-700 truncate">
                      {idx + 1}. {f.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setImgFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <FaTrash className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={working}
                onClick={handleImages}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-sm font-black cursor-pointer disabled:opacity-50"
              >
                {working ? <FaSpinner className="animate-spin" /> : <FaDownload />}
                <span>PDF তৈরি ও ডাউনলোড করুন</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PDF MERGE */}
      {tab === "merge" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div
            onClick={() => mergeInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-[#0d6efd] rounded-2xl p-6 text-center cursor-pointer bg-slate-50/70 space-y-2"
          >
            <input
              ref={mergeInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                const list = Array.from(e.target.files || []);
                if (list.length) setPdfFiles((prev) => [...prev, ...list]);
              }}
            />
            <FaUpload className="w-6 h-6 text-[#0d6efd] mx-auto" />
            <p className="text-sm font-black text-slate-800">
              একত্রিত করার জন্য ২ বা ততোধিক PDF ফাইল নির্বাচন করুন
            </p>
          </div>

          {pdfFiles.length > 0 && (
            <div className="space-y-3">
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {pdfFiles.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold text-slate-700 truncate">
                      {idx + 1}. {f.name} ({Math.round(f.size / 1024)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPdfFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <FaTrash className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={working || pdfFiles.length < 2}
                onClick={handleMerge}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-sm font-black cursor-pointer disabled:opacity-50"
              >
                {working ? <FaSpinner className="animate-spin" /> : <FaDownload />}
                <span>সব PDF একত্রিত করে ডাউনলোড করুন</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PDF COMPRESS */}
      {tab === "compress" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div
            onClick={() => compressInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-[#0d6efd] rounded-2xl p-6 text-center cursor-pointer bg-slate-50/70 space-y-2"
          >
            <input
              ref={compressInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setCompressTarget(file);
                setCompressStats(null);
              }}
            />
            <FaUpload className="w-6 h-6 text-[#0d6efd] mx-auto" />
            <p className="text-sm font-black text-slate-800">
              সাইজ কমানোর জন্য একটি PDF ফাইল নির্বাচন করুন
            </p>
          </div>

          {compressTarget && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs font-bold">
                <span className="truncate">{compressTarget.name}</span>
                <span className="text-[#0d6efd] shrink-0">
                  মূল সাইজ: {Math.round(compressTarget.size / 1024)} KB
                </span>
              </div>

              {compressStats && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                  কমপ্রেস সম্পন্ন: {compressStats.beforeKb} KB → {compressStats.afterKb} KB
                </div>
              )}

              <button
                type="button"
                disabled={working}
                onClick={handleCompress}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-sm font-black cursor-pointer disabled:opacity-50"
              >
                {working ? <FaSpinner className="animate-spin" /> : <FaDownload />}
                <span>PDF অপ্টিমাইজ ও ডাউনলোড করুন</span>
              </button>
            </div>
          )}
        </div>
      )}

      <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
        <FaShieldHalved className="text-emerald-600" />
        <span>আপনার সব ফাইল আপনার ডিভাইস/ব্রাউজারেই প্রসেস হয় — সার্ভারে সেভ হয় না।</span>
      </p>
    </div>
  );
}
