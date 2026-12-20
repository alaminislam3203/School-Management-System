"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  FaWandMagicSparkles,
  FaUpload,
  FaDownload,
  FaArrowRight,
  FaFilePdf,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

type ScanPreset = "bw" | "magic" | "original";

export default function DocumentScannerPage() {
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [preset, setPreset] = useState<ScanPreset>("bw");
  const [contrast, setContrast] = useState(145);
  const [brightness, setBrightness] = useState(112);
  const fileRef = useRef<HTMLInputElement>(null);

  const renderScan = useCallback(async () => {
    if (!sourceUrl) return;
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject();
      img.src = sourceUrl;
    }).catch(() => null);
    if (!img.width) return;

    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (preset === "bw") {
      ctx.filter = `grayscale(100%) contrast(${contrast}%) brightness(${brightness}%)`;
    } else if (preset === "magic") {
      ctx.filter = `saturate(115%) contrast(${contrast}%) brightness(${brightness}%)`;
    } else {
      ctx.filter = "none";
    }
    ctx.drawImage(img, 0, 0);
    setOutputUrl(canvas.toDataURL("image/jpeg", 0.92));
  }, [sourceUrl, preset, contrast, brightness]);

  useEffect(() => {
    void renderScan();
  }, [renderScan]);

  const handleFile = (f?: File | null) => {
    if (!f || !f.type.startsWith("image/")) return;
    setSourceUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(f);
    });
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
            <span className="text-slate-800">Document Scanner</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            মোবাইল ডকুমেন্ট স্ক্যানার (Photo to Clean Scan)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            ফোনে তোলা বই, নোট বা খাতার ছায়াযুক্ত ছবিকে প্রিন্ট-রেডি পরিষ্কার স্ক্যান ডকুমেন্টে রূপান্তর করুন।
          </p>
        </div>

        <Link
          href="/tools/pdf-utility?tab=img2pdf"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaFilePdf className="w-3.5 h-3.5" />
          <span>Image to PDF</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-[#772B91] rounded-xl p-6 text-center cursor-pointer bg-slate-50/70"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <FaUpload className="w-8 h-8 text-[#772B91] mx-auto mb-2" />
            <p className="text-xs sm:text-sm font-bold text-slate-700">
              বই, খাতা বা কাগজের ছবি আপলোড করুন
            </p>
          </div>

          <div className="flex gap-2">
            {[
              { id: "bw" as const, label: "সাদা-কালো স্ক্যান" },
              { id: "magic" as const, label: "ম্যাজিক কালার" },
              { id: "original" as const, label: "মূল ছবি" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p.id)}
                className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold cursor-pointer ${
                  preset === p.id
                    ? "bg-[#0A1E3C] text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>কনট্রাস্ট (Contrast)</span>
                <span>{contrast}%</span>
              </div>
              <input
                type="range"
                min={90}
                max={240}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>উজ্জ্বলতা (Brightness)</span>
                <span>{brightness}%</span>
              </div>
              <input
                type="range"
                min={80}
                max={160}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
              <FaWandMagicSparkles className="text-[#772B91]" /> স্ক্যান প্রিভিউ
            </h2>
            {outputUrl && (
              <a
                href={outputUrl}
                download={`scanned-doc-${Date.now()}.jpg`}
                onClick={() => toast.success("স্ক্যান কপি ডাউনলোড হয়েছে!")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#0A1E3C] text-white text-xs font-bold"
              >
                <FaDownload className="w-3.5 h-3.5" /> ডাউনলোড করুন
              </a>
            )}
          </div>

          <div className="min-h-[300px] rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center p-4">
            {outputUrl ? (
              <img
                src={outputUrl}
                alt="Scanned preview"
                className="max-h-[380px] rounded-lg shadow-sm"
              />
            ) : (
              <p className="text-xs text-slate-400 font-semibold">
                ছবি আপলোড করলে এখানে পরিষ্কার স্ক্যান প্রিভিউ দেখাবে
              </p>
            )}
          </div>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
