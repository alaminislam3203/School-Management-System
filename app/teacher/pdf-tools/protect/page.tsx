"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaFileShield,
  FaBookOpen,
  FaFilePdf,
  FaLock,
  FaArrowRight,
  FaDownload,
  FaSpinner,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  protectAndWatermarkPdf,
  downloadPdfBlob,
} from "@/lib/clientPdfTools";

export default function PdfProtectPage() {
  const [watermarkText, setWatermarkText] = useState("আদর্শ উচ্চ বিদ্যালয়");
  const [protectPassword, setProtectPassword] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleProtectAndDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error("অনুগ্রহ করে একটি পিডিএফ ফাইল নির্বাচন করুন");
      return;
    }
    if (selectedFile.size > 25 * 1024 * 1024) {
      toast.error("ফাইল সাইজ ২৫ এমবি-এর কম হতে হবে");
      return;
    }

    setProcessing(true);
    const toastId = toast.loading("ওয়াটারমার্ক ও প্রটেকশন যুক্ত হচ্ছে...");
    try {
      const { blob, pageCount } = await protectAndWatermarkPdf(selectedFile, {
        watermarkText,
        password: protectPassword,
      });
      const baseName = selectedFile.name.replace(/\.pdf$/i, "");
      downloadPdfBlob(blob, `${baseName}-protected.pdf`);
      toast.success(
        protectPassword.trim()
          ? `${pageCount} পৃষ্ঠার পাসওয়ার্ড-লকড পিডিএফ ডাউনলোড শুরু হয়েছে!`
          : `${pageCount} পৃষ্ঠার পিডিএফ ওয়াটারমার্কসহ ডাউনলোড শুরু হয়েছে!`,
        { id: toastId }
      );
    } catch (err: any) {
      console.error("PDF protect error:", err);
      toast.error(
        err?.message || "পিডিএফ প্রসেস করতে সমস্যা হয়েছে (ফাইলটি যাচাই করুন)",
        { id: toastId }
      );
    } finally {
      setProcessing(false);
    }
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
            <span className="text-slate-800">PDF Protect</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            PDF Protect & Watermark
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            আপনার শিট ও নোটে প্রতিষ্ঠানের ওয়াটারমার্ক যুক্ত করে সাথে সাথেই
            ডাউনলোড করুন।
          </p>
        </div>

        <Link
          href="/teacher/pdf-tools/booklet"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition-colors shrink-0 self-start sm:self-auto"
        >
          <FaBookOpen className="w-3.5 h-3.5" />
          <span>PDF to Booklet</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Standalone Card */}
      <div className="max-w-2xl bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
            <FaFileShield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-slate-800">
              পিডিএফ প্রটেকশন ও ওয়াটারমার্ক সেটআপ
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              পিডিএফের প্রতিটি পাতায় প্রতিষ্ঠানের নাম ও কপিরাইট ওয়াটারমার্ক যুক্ত
              হবে
            </p>
          </div>
        </div>

        <form onSubmit={handleProtectAndDownload} className="space-y-4">
          {/* File Upload Box */}
          <div className="border-2 border-dashed border-slate-200 hover:border-amber-400 rounded-xl p-6 text-center transition-colors cursor-pointer bg-slate-50/50">
            <input
              type="file"
              accept=".pdf,application/pdf"
              id="pdf-input"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setSelectedFile(file);
                  setFileName(file.name);
                }
              }}
            />
            <label htmlFor="pdf-input" className="cursor-pointer block">
              <FaFilePdf className="w-9 h-9 text-amber-500 mx-auto mb-2" />
              <span className="text-xs sm:text-sm font-bold text-slate-700 block">
                {fileName
                  ? fileName
                  : "পিডিএফ ফাইল সিলেক্ট করুন বা ড্র্যাগ করুন"}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                সর্বোচ্চ ২৫ এমবি পর্যন্ত
              </span>
            </label>
          </div>

          {/* Watermark Text */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ওয়াটারমার্ক টেক্সট
            </label>
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder="যেমন: আদর্শ উচ্চ বিদ্যালয়"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold focus:outline-hidden focus:border-amber-500"
            />
          </div>

          {/* Optional Password Lock */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              পাসওয়ার্ড প্রটেকশন (ঐচ্ছিক — দিলে PDF খুলতে পাসওয়ার্ড চাইবে)
            </label>
            <div className="relative">
              <input
                type="password"
                value={protectPassword}
                onChange={(e) => setProtectPassword(e.target.value)}
                placeholder="PDF খোলার পাসওয়ার্ড দিন"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold focus:outline-hidden focus:border-amber-500"
              />
              <FaLock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="w-full py-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-black text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
          >
            {processing ? (
              <FaSpinner className="w-4 h-4 animate-spin" />
            ) : (
              <FaDownload className="w-4 h-4" />
            )}
            <span>
              {processing
                ? "সুরক্ষিত ও ডাউনলোড হচ্ছে..."
                : "পিডিএফ সুরক্ষিত করুন ও ডাউনলোড"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
