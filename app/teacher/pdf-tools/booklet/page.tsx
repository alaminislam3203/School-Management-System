"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FaBookOpen,
  FaFileShield,
  FaUpload,
  FaArrowRight,
  FaSpinner,
  FaDownload,
  FaEye,
  FaCircleCheck,
  FaTriangleExclamation,
  FaRotateLeft,
  FaUpRightFromSquare,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  convertPdfToBooklet,
  downloadPdfBlob,
  inspectPdfMeta,
  type BookletSheetPlan,
  type PdfMetaInfo,
} from "@/lib/clientPdfTools";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBn = (n: number | string): string =>
  String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

interface GeneratedBooklet {
  blob: Blob;
  previewUrl: string;
  fileName: string;
  originalPages: number;
  bookletSheets: number;
  blankPagesAdded: number;
  sheetPlan: BookletSheetPlan[];
}

export default function PdfBookletPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [inspecting, setInspecting] = useState(false);
  const [meta, setMeta] = useState<PdfMetaInfo | null>(null);
  const [processing, setProcessing] = useState(false);
  const [generated, setGenerated] = useState<GeneratedBooklet | null>(null);
  const [previewTab, setPreviewTab] = useState<"map" | "pdf">("map");

  useEffect(() => {
    return () => {
      if (generated?.previewUrl) {
        URL.revokeObjectURL(generated.previewUrl);
      }
    };
  }, [generated]);

  const handleFilePick = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      toast.error("ফাইল সাইজ ২৫ এমবি-এর কম হতে হবে");
      return;
    }

    if (generated?.previewUrl) {
      URL.revokeObjectURL(generated.previewUrl);
    }
    setGenerated(null);
    setSelectedFile(file);
    setFileName(file.name);
    setMeta(null);
    setInspecting(true);

    try {
      const info = await inspectPdfMeta(file);
      setMeta(info);
    } catch (err: any) {
      toast.error(err?.message || "পিডিএফ ফাইলটি পড়া যায়নি");
    } finally {
      setInspecting(false);
    }
  };

  const handleGenerateBooklet = async () => {
    if (!selectedFile) {
      toast.error("অনুগ্রহ করে বুকলেটের জন্য একটি পিডিএফ ফাইল নির্বাচন করুন");
      return;
    }

    setProcessing(true);
    const toastId = toast.loading("বুকলেট লেআউট ও প্রিভিউ তৈরি হচ্ছে...");
    try {
      const {
        blob,
        originalPages,
        bookletSheets,
        blankPagesAdded,
        sheetPlan,
      } = await convertPdfToBooklet(selectedFile);

      if (generated?.previewUrl) {
        URL.revokeObjectURL(generated.previewUrl);
      }

      const baseName = selectedFile.name.replace(/\.pdf$/i, "");
      const previewUrl = URL.createObjectURL(blob);

      setGenerated({
        blob,
        previewUrl,
        fileName: `${baseName}-booklet.pdf`,
        originalPages,
        bookletSheets,
        blankPagesAdded,
        sheetPlan,
      });
      setPreviewTab("map");

      toast.success(
        `${toBn(originalPages)} পৃষ্ঠা → ${toBn(bookletSheets)}টি A4 বুকলেট শিট প্রস্তুত! নিচে প্রিভিউ দেখুন।`,
        { id: toastId }
      );
    } catch (err: any) {
      console.error("Booklet error:", err);
      toast.error(
        err?.message || "বুকলেট তৈরি করতে সমস্যা হয়েছে (ফাইলটি যাচাই করুন)",
        { id: toastId }
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadFinal = () => {
    if (!generated) return;
    downloadPdfBlob(generated.blob, generated.fileName);
    toast.success(`${generated.fileName} ডাউনলোড শুরু হয়েছে!`);
  };

  const handleReset = () => {
    if (generated?.previewUrl) {
      URL.revokeObjectURL(generated.previewUrl);
    }
    setGenerated(null);
    setSelectedFile(null);
    setFileName("");
    setMeta(null);
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link
              href="/teacher"
              className="hover:text-slate-800 transition-colors"
            >
              ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <Link
              href="/teacher/pdf-tools"
              className="hover:text-slate-800 transition-colors"
            >
              পিডিএফ টুলস
            </Link>
            <span>/</span>
            <span className="text-slate-800">Landscape / Booklet Generator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            Landscape / Booklet Generator
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            সাধারণ প্রশ্নপত্র PDF-কে A4 কাগজে A5 বুকলেট আকারে স্বয়ংক্রিয় Page Reordering ও প্রিভিউসহ প্রিন্ট-রেডি করুন।
          </p>
        </div>

        <Link
          href="/teacher/pdf-tools/protect"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors shrink-0 self-start sm:self-auto"
        >
          <FaFileShield className="w-3.5 h-3.5" />
          <span>PDF Protect</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Main Grid: Upload/Generate Left + Live Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upload & Generate Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center shrink-0">
              <FaBookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-800">
                ধাপ ১ ও ২: PDF আপলোড ও Generate
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                A4 ডুপ্লেক্স প্রিন্টের জন্য স্বয়ংক্রিয় বুকলেট বিন্যাস
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-6 text-center transition-colors cursor-pointer bg-slate-50/50">
              <input
                type="file"
                accept=".pdf,application/pdf"
                id="booklet-pdf-input"
                className="hidden"
                onChange={(e) => handleFilePick(e.target.files?.[0])}
              />
              <label htmlFor="booklet-pdf-input" className="cursor-pointer block">
                <FaUpload className="w-9 h-9 text-indigo-500 mx-auto mb-2" />
                <span className="text-xs sm:text-sm font-bold text-slate-700 block break-all">
                  {fileName ? fileName : "প্রশ্নপত্র PDF ফাইল নির্বাচন করুন"}
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  A5 সাইজ ও ৪, ৮, ১২, ১৬, ২০ পৃষ্ঠার PDF-এ সেরা ফলাফল
                </span>
              </label>
            </div>

            {inspecting && (
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-xl p-3">
                <FaSpinner className="w-3.5 h-3.5 animate-spin" />
                <span>PDF-এর পৃষ্ঠা ও সাইজ যাচাই হচ্ছে...</span>
              </div>
            )}

            {meta && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-700">
                    মোট পৃষ্ঠা: <strong className="text-slate-900">{toBn(meta.pageCount)}টি</strong>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${
                      meta.detectedSize === "A5"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    পেজ সাইজ: {meta.detectedSize}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-600">
                  <span>প্রস্তুত হবে: <strong>{toBn(meta.paddedTotal / 4)}টি</strong> A4 শিট (Front + Back)</span>
                </div>

                {meta.detectedSize !== "A5" && (
                  <p className="text-[11px] text-amber-700 flex items-start gap-1.5">
                    <FaTriangleExclamation className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      ফাইলটি {meta.detectedSize} সাইজের। বুকলেটে সুন্দর ফন্ট ও মার্জিনের জন্য A5 সাইজের PDF ব্যবহার করা উত্তম (তবে এটি অটো-স্কেল হয়ে যাবে)।
                    </span>
                  </p>
                )}

                {meta.blankPagesAdded > 0 && (
                  <p className="text-[11px] text-indigo-700">
                    ℹ️ পৃষ্ঠাসংখ্যা ৪-এর গুণিতক করতে শেষে <strong>{toBn(meta.blankPagesAdded)}টি</strong> খালি পৃষ্ঠা স্বয়ংক্রিয়ভাবে যুক্ত হবে।
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleGenerateBooklet}
                disabled={processing || !selectedFile}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
              >
                {processing ? (
                  <>
                    <FaSpinner className="w-4 h-4 animate-spin" />
                    <span>Generate হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <FaEye className="w-4 h-4" />
                    <span>Generate Now</span>
                  </>
                )}
              </button>

              {selectedFile && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaRotateLeft className="w-3.5 h-3.5" />
                  <span>রিসেট</span>
                </button>
              )}
            </div>

            {generated && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 text-xs font-black">
                  <FaCircleCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    বুকলেট প্রস্তুত! ({toBn(generated.originalPages)} পৃষ্ঠা → {toBn(generated.bookletSheets)}টি শিট)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadFinal}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <FaDownload className="w-4 h-4" />
                  <span>Download Booklet PDF</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Preview 1 (Sheet Order Map) & Preview 2 (Live PDF Preview) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-800">
                ধাপ ৩: বুকলেট Preview ও পেজ অর্ডার
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                ডাউনলোডের আগে Front ও Back পেজ বিন্যাস এবং পূর্ণাঙ্গ PDF যাচাই করুন
              </p>
            </div>

            {generated && (
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setPreviewTab("map")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    previewTab === "map"
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Preview 1: পেজ অর্ডার
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("pdf")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    previewTab === "pdf"
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Preview 2: লাইভ PDF
                </button>
              </div>
            )}
          </div>

          {!generated ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-10 text-center space-y-3">
              <FaBookOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-700">
                এখনো বুকলেট Generate করা হয়নি
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                বাম পাশ থেকে PDF আপলোড করে <strong>Generate Now</strong> বাটনে ক্লিক করলে এখানে শিট অনুযায়ী Front/Back পেজ অর্ডার এবং লাইভ PDF প্রিভিউ দেখাবে।
              </p>
            </div>
          ) : previewTab === "map" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {generated.sheetPlan.map((sheet) => (
                  <div
                    key={sheet.sheetNo}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-indigo-900">
                        📄 শিট {toBn(sheet.sheetNo)} (A4 Landscape)
                      </span>
                      <span className="text-[10px] font-bold text-slate-500">
                        Front + Back
                      </span>
                    </div>

                    {/* Front */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-emerald-700">
                        Front Side (সামনের দিক)
                      </span>
                      <div className="grid grid-cols-2 gap-1.5 bg-white border border-emerald-200 rounded-lg p-2 text-center">
                        <div className="border-r border-dashed border-slate-300 pr-1">
                          <span className="text-[10px] text-slate-400 block">বাম</span>
                          <strong className="text-sm text-slate-800">
                            {sheet.front[0] ? `পৃষ্ঠা ${toBn(sheet.front[0])}` : "খালি"}
                          </strong>
                        </div>
                        <div className="pl-1">
                          <span className="text-[10px] text-slate-400 block">ডান</span>
                          <strong className="text-sm text-slate-800">
                            {sheet.front[1] ? `পৃষ্ঠা ${toBn(sheet.front[1])}` : "খালি"}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Back */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-blue-700">
                        Back Side (পিছনের দিক)
                      </span>
                      <div className="grid grid-cols-2 gap-1.5 bg-white border border-blue-200 rounded-lg p-2 text-center">
                        <div className="border-r border-dashed border-slate-300 pr-1">
                          <span className="text-[10px] text-slate-400 block">বাম</span>
                          <strong className="text-sm text-slate-800">
                            {sheet.back[0] ? `পৃষ্ঠা ${toBn(sheet.back[0])}` : "খালি"}
                          </strong>
                        </div>
                        <div className="pl-1">
                          <span className="text-[10px] text-slate-400 block">ডান</span>
                          <strong className="text-sm text-slate-800">
                            {sheet.back[1] ? `পৃষ্ঠা ${toBn(sheet.back[1])}` : "খালি"}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewTab("pdf")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer"
                >
                  <FaEye className="w-3.5 h-3.5" />
                  <span>Preview 2: লাইভ PDF দেখুন →</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadFinal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <FaDownload className="w-3.5 h-3.5" />
                  <span>Download Booklet PDF</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600">
                  ফাইল: {generated.fileName}
                </span>
                <a
                  href={generated.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
                >
                  <span>নতুন ট্যাবে খুলুন</span>
                  <FaUpRightFromSquare className="w-3 h-3" />
                </a>
              </div>
              <iframe
                src={generated.previewUrl}
                title="Booklet PDF Preview"
                className="w-full h-[520px] rounded-xl border border-slate-200 bg-slate-100"
              />
            </div>
          )}
        </div>
      </div>

      {/* Guide & Tips Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2.5">
          <h3 className="text-sm font-black text-slate-800">
            📚 বুকলেট কীভাবে কাজ করে? (উদাহরণ: ৮ পৃষ্ঠা)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            A4 ল্যান্ডস্কেপ কাগজে ডুপ্লেক্স (উভয় পাশে) প্রিন্ট করে মাঝখান দিয়ে ভাঁজ করলে বইয়ের মতো ১ থেকে ৮ পৃষ্ঠা সিরিয়ালে থাকে:
          </p>
          <div className="overflow-hidden rounded-xl border border-slate-200 text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="px-3 py-2">Sheet Side</th>
                  <th className="px-3 py-2">Pages (বাম + ডান)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-3 py-1.5 font-semibold">Sheet 1 — Front</td>
                  <td className="px-3 py-1.5">পৃষ্ঠা ৮ + ১</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 font-semibold">Sheet 1 — Back</td>
                  <td className="px-3 py-1.5">পৃষ্ঠা ২ + ৭</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 font-semibold">Sheet 2 — Front</td>
                  <td className="px-3 py-1.5">পৃষ্ঠা ৬ + ৩</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 font-semibold">Sheet 2 — Back</td>
                  <td className="px-3 py-1.5">পৃষ্ঠা ৪ + ৫</td>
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
            <li>সম্ভব হলে প্রশ্নপত্র PDF তৈরির সময় <strong>A5 Page Size</strong> ব্যবহার করুন (ফন্ট ও মার্জিন নিখুঁত থাকে)।</li>
            <li>পৃষ্ঠাসংখ্যা <strong>৪, ৮, ১২, ১৬, ২০</strong> অর্থাৎ ৪-এর গুণিতক হলে কোনো খালি পাতা যোগ হয় না।</li>
            <li>প্রথমে <strong>Generate Now</strong> করে Preview 1 ও Preview 2 ভালোভাবে যাচাই করুন।</li>
            <li>বাল্ক প্রিন্টের আগে ১টি শিট <strong>Test Print</strong> (Flip on Short Edge) দিয়ে দেখে নিন।</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
