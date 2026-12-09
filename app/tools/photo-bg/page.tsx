"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { FaFillDrip, FaUpload, FaDownload, FaArrowRight, FaImage } from "react-icons/fa6";
import toast from "react-hot-toast";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function PhotoBgPage() {
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [tolerance, setTolerance] = useState(42);
  const fileRef = useRef<HTMLInputElement>(null);

  const processBg = useCallback(async () => {
    if (!sourceUrl) return;
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject();
      img.src = sourceUrl;
    }).catch(() => null);
    if (!img.width) return;

    const size = 400;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = Math.max(size / img.width, size / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);

    const frame = ctx.getImageData(0, 0, size, size);
    const d = frame.data;

    // Sample corner pixel as original background color
    const r0 = d[0];
    const g0 = d[1];
    const b0 = d[2];

    const targetRgb = [
      Number.parseInt(bgColor.slice(1, 3), 16),
      Number.parseInt(bgColor.slice(3, 5), 16),
      Number.parseInt(bgColor.slice(5, 7), 16),
    ];

    for (let i = 0; i < d.length; i += 4) {
      const dist = Math.sqrt(
        (d[i] - r0) ** 2 + (d[i + 1] - g0) ** 2 + (d[i + 2] - b0) ** 2
      );
      if (dist <= tolerance) {
        d[i] = targetRgb[0];
        d[i + 1] = targetRgb[1];
        d[i + 2] = targetRgb[2];
      }
    }
    ctx.putImageData(frame, 0, 0);
    setOutputUrl(canvas.toDataURL("image/jpeg", 0.92));
  }, [sourceUrl, bgColor, tolerance]);

  useEffect(() => {
    void processBg();
  }, [processBg]);

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Passport Photo BG</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            পাসপোর্ট ছবির ব্যাকগ্রাউন্ড চেঞ্জার
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            সলিড ব্যাকগ্রাউন্ডের ছবির পেছনের রঙ ১ ক্লিকে সাদা বা হালকা নীল রঙে পরিবর্তন করুন।
          </p>
        </div>

        <Link
          href="/tools/photo-resizer"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaImage className="w-3.5 h-3.5" />
          <span>৩০০×৩০০ রিসাইজার</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-[#0d6efd] rounded-xl p-6 text-center cursor-pointer bg-slate-50/70"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f && f.type.startsWith("image/")) {
                  setSourceUrl((prev) => {
                    if (prev) URL.revokeObjectURL(prev);
                    return URL.createObjectURL(f);
                  });
                }
              }}
            />
            <FaUpload className="w-8 h-8 text-[#0d6efd] mx-auto mb-2" />
            <p className="text-xs sm:text-sm font-bold text-slate-700">
              পাসপোর্ট ছবি আপলোড করুন
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <FaFillDrip className="text-[#0d6efd]" /> নতুন ব্যাকগ্রাউন্ড:
            </span>
            {[
              { label: "সাদা (White)", hex: "#ffffff" },
              { label: "আকাশি (Sky Blue)", hex: "#bae6fd" },
              { label: "নীল (Blue)", hex: "#2563eb" },
            ].map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setBgColor(c.hex)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  bgColor === c.hex
                    ? "border-[#0d6efd] bg-blue-50 text-[#0d6efd]"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
              <span>ম্যাচিং সেন্সিটিভিটি</span>
              <span>{tolerance}</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="min-h-[240px] rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center p-4">
            {outputUrl ? (
              <img
                src={outputUrl}
                alt="Updated BG"
                className="w-56 h-56 object-cover rounded-xl shadow-sm border border-slate-300"
              />
            ) : (
              <p className="text-xs text-slate-400 font-semibold">
                ছবি আপলোড করলে এখানে প্রিভিউ দেখাবে
              </p>
            )}
          </div>

          {outputUrl && (
            <a
              href={outputUrl}
              download={`passport-bg-${Date.now()}.jpg`}
              onClick={() => toast.success("ছবি ডাউনলোড হয়েছে!")}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-xs font-black"
            >
              <FaDownload /> ডাউনলোড করুন
            </a>
          )}
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
