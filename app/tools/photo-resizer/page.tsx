"use client";

import React, { useState, useRef, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FaImage,
  FaSignature,
  FaSliders,
  FaDownload,
  FaUpload,
  FaCheck,
  FaArrowRight,
  FaShieldHalved,
  FaFilePdf,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

type PresetId = "photo" | "signature" | "custom";
type FitMode = "cover" | "contain";

interface PresetConfig {
  id: PresetId;
  label: string;
  desc: string;
  width: number;
  height: number;
  maxKb: number;
}

const PRESETS: PresetConfig[] = [
  {
    id: "photo",
    label: "পাসপোর্ট ছবি (300×300)",
    desc: "ভর্তি, BCS, ব্যাংক ও সরকারি চাকরির আবেদন",
    width: 300,
    height: 300,
    maxKb: 100,
  },
  {
    id: "signature",
    label: "স্বাক্ষর (300×80)",
    desc: "অনলাইন ফর্মের নির্ধারিত সিগনেচার মাপ",
    width: 300,
    height: 80,
    maxKb: 60,
  },
  {
    id: "custom",
    label: "কাস্টম মাপ",
    desc: "নিজের পছন্দমতো Width, Height ও KB সেট করুন",
    width: 400,
    height: 400,
    maxKb: 150,
  },
];

function PresetQuerySync({ onSignature }: { onSignature: () => void }) {
  const sp = useSearchParams();
  const preset = sp.get("preset");
  useEffect(() => {
    if (preset === "signature") onSignature();
  }, [preset, onSignature]);
  return null;
}

export default function PhotoResizerPage() {
  const [preset, setPreset] = useState<PresetId>("photo");
  const [width, setWidth] = useState(300);
  const [height, setHeight] = useState(300);
  const [maxKb, setMaxKb] = useState(100);
  const [fitMode, setFitMode] = useState<FitMode>("cover");

  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState("resized-image");
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputKb, setOutputKb] = useState<number>(0);
  const [processing, setProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectPreset = useCallback((p: PresetConfig) => {
    setPreset(p.id);
    if (p.id !== "custom") {
      setWidth(p.width);
      setHeight(p.height);
      setMaxKb(p.maxKb);
    }
  }, []);

  const activateSignature = useCallback(() => {
    selectPreset(PRESETS[1]);
  }, [selectPreset]);

  const processImage = useCallback(async () => {
    if (!sourceUrl || width < 10 || height < 10) return;
    setProcessing(true);

    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("ছবি লোড করা যায়নি"));
        img.src = sourceUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      const scale =
        fitMode === "cover"
          ? Math.max(width / img.width, height / img.height)
          : Math.min(width / img.width, height / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const dx = (width - drawW) / 2;
      const dy = (height - drawH) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, drawW, drawH);

      const toBlobWithQuality = (q: number) =>
        new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("Blob failed"))),
            "image/jpeg",
            q
          );
        });

      const targetBytes = Math.max(5, maxKb) * 1024;
      let low = 0.15;
      let high = 0.96;
      let bestBlob = await toBlobWithQuality(0.92);

      if (bestBlob.size > targetBytes) {
        for (let i = 0; i < 8; i++) {
          const mid = (low + high) / 2;
          const candidate = await toBlobWithQuality(mid);
          if (candidate.size <= targetBytes) {
            bestBlob = candidate;
            low = mid;
          } else {
            high = mid;
          }
        }
        if (bestBlob.size > targetBytes) {
          bestBlob = await toBlobWithQuality(low);
        }
      }

      const nextUrl = URL.createObjectURL(bestBlob);
      setOutputUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
      setOutputKb(Math.round((bestBlob.size / 1024) * 10) / 10);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "রিসাইজ ব্যর্থ হয়েছে");
    } finally {
      setProcessing(false);
    }
  }, [sourceUrl, width, height, maxKb, fitMode]);

  useEffect(() => {
    void processImage();
  }, [processImage]);

  const handleFile = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("অনুগ্রহ করে JPG, PNG বা WebP ছবি নির্বাচন করুন।");
      return;
    }
    setSourceName(file.name.replace(/\.[^.]+$/, "") || "resized");
    const url = URL.createObjectURL(file);
    setSourceUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const handleDownload = () => {
    if (!outputUrl) return;
    const a = document.createElement("a");
    a.href = outputUrl;
    a.download = `${sourceName}_${width}x${height}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast.success("ছবি সফলভাবে ডাউনলোড হয়েছে!");
  };

  return (
    <div className="w-full space-y-6 pb-12">
      <Suspense fallback={null}>
        <PresetQuerySync onSignature={activateSignature} />
      </Suspense>

      {/* Header matching /tools/pdf-booklet */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800 transition-colors">
              হোম
            </Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Photo &amp; Signature Resizer</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            ভর্তি ও পরীক্ষার ফর্মের ছবি ও স্বাক্ষর রিসাইজার
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            স্কুল, কলেজ, বিশ্ববিদ্যালয় ভর্তি ও চাকরির আবেদনের নির্ধারিত ৩০০×৩০০ ছবি ও ৩০০×৮০ স্বাক্ষর তৈরি করুন।
          </p>
        </div>

        <Link
          href="/tools/pdf-utility"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors shrink-0 self-start sm:self-auto"
        >
          <FaFilePdf className="w-3.5 h-3.5" />
          <span>PDF ইউটিলিটি</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Presets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {PRESETS.map((p) => {
          const active = preset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPreset(p)}
              className={`text-left p-4 rounded-2xl border transition cursor-pointer ${
                active
                  ? "bg-[#0A1E3C] border-[#772B91] text-white shadow-md"
                  : "bg-white border-slate-200 text-slate-800 hover:border-[#772B91]"
              }`}
            >
              <div className="flex items-center gap-2 font-black text-sm">
                {p.id === "photo" ? (
                  <FaImage className={active ? "text-[#facc15]" : "text-[#772B91]"} />
                ) : p.id === "signature" ? (
                  <FaSignature className={active ? "text-[#facc15]" : "text-[#772B91]"} />
                ) : (
                  <FaSliders className={active ? "text-[#facc15]" : "text-[#772B91]"} />
                )}
                <span>{p.label}</span>
              </div>
              <p className={`text-xs mt-1 ${active ? "text-sky-200" : "text-slate-500"}`}>
                {p.desc}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls & Upload */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-[#772B91] rounded-2xl p-6 text-center cursor-pointer bg-slate-50/70 hover:bg-blue-50/40 transition space-y-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-[#772B91] flex items-center justify-center mx-auto">
              <FaUpload className="w-5 h-5" />
            </div>
            <p className="text-sm font-black text-slate-800">
              ছবি বা স্বাক্ষর আপলোড করতে ক্লিক করুন
            </p>
            <p className="text-xs text-slate-500">JPG, PNG বা WebP ফাইল</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                প্রস্থ (Width px)
              </label>
              <input
                type="number"
                min={20}
                max={2000}
                value={width}
                onChange={(e) => {
                  setPreset("custom");
                  setWidth(Number(e.target.value) || 300);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                উচ্চতা (Height px)
              </label>
              <input
                type="number"
                min={20}
                max={2000}
                value={height}
                onChange={(e) => {
                  setPreset("custom");
                  setHeight(Number(e.target.value) || 300);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                সর্বোচ্চ সাইজ (KB)
              </label>
              <input
                type="number"
                min={5}
                max={2000}
                value={maxKb}
                onChange={(e) => setMaxKb(Number(e.target.value) || 100)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600">ফিট মোড:</span>
            <button
              type="button"
              onClick={() => setFitMode("cover")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                fitMode === "cover"
                  ? "bg-[#772B91] text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              ক্রপ করে পূর্ণ করুন (Cover)
            </button>
            <button
              type="button"
              onClick={() => setFitMode("contain")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                fitMode === "contain"
                  ? "bg-[#772B91] text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              সম্পূর্ণ রাখুন (Contain)
            </button>
          </div>
        </div>

        {/* Live Output Preview */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-900">
              আউটপুট প্রিভিউ ({width}×{height} px)
            </h2>
            {outputUrl && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                <FaCheck className="w-3 h-3" /> {outputKb} KB
              </span>
            )}
          </div>

          <div className="min-h-[220px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center p-4 overflow-hidden">
            {outputUrl ? (
              <img
                src={outputUrl}
                alt="Resized preview"
                className="max-h-[240px] rounded-lg shadow-sm border border-slate-300 bg-white"
              />
            ) : (
              <p className="text-xs text-slate-400 font-semibold">
                {processing ? "প্রসেস হচ্ছে..." : "ছবি আপলোড করলে এখানে প্রিভিউ দেখাবে"}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!outputUrl || processing}
            onClick={handleDownload}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#772B91] hover:bg-[#0A1E3C] text-white text-sm font-black shadow-sm transition cursor-pointer disabled:opacity-50"
          >
            <FaDownload className="w-4 h-4" />
            <span>রিসাইজ করা JPG ডাউনলোড করুন</span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <FaShieldHalved className="text-emerald-600" />
            <span>আপনার কোনো ছবি সার্ভারে আপলোড হয় না — ১০০% প্রাইভেট।</span>
          </p>
        </div>
      </div>

      {/* Guide & Tips Section matching /tools/pdf-booklet */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2.5">
          <h3 className="text-sm font-black text-slate-800">
            📐 কীভাবে ছবি ও স্বাক্ষর রিসাইজ করবেন?
          </h3>
          <div className="overflow-hidden rounded-xl border border-slate-200 text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="px-3 py-2">ধরন</th>
                  <th className="px-3 py-2">আদর্শ মাপ ও সাইজ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-3 py-1.5 font-semibold">পাসপোর্ট ছবি</td>
                  <td className="px-3 py-1.5">300 × 300 px (≤ 100 KB)</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 font-semibold">স্বাক্ষর (Signature)</td>
                  <td className="px-3 py-1.5">300 × 80 px (≤ 60 KB)</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 font-semibold">কাস্টম ফর্ম</td>
                  <td className="px-3 py-1.5">যেকোনো Width × Height ও KB</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-black text-slate-800">
            💡 সেরা ফলাফলের জন্য পরামর্শ
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-5 leading-relaxed">
            <li>স্বাক্ষরের জন্য সাদা কাগজে কালো কলমে স্বাক্ষর করে পরিষ্কার ছবি তুলুন।</li>
            <li>ছবি অপ্রয়োজনীয়ভাবে কেটে গেলে <strong>সম্পূর্ণ রাখুন (Contain)</strong> মোড ব্যবহার করুন।</li>
            <li>প্রয়োজনে সর্বোচ্চ KB কমিয়ে দিলে স্বয়ংক্রিয়ভাবে কোয়ালিটি ব্যালেন্স হয়ে সাইজ কমবে।</li>
          </ul>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
