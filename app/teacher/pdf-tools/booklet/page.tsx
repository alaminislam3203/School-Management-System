"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaBookOpen,
  FaFileShield,
  FaUpload,
  FaPrint,
  FaArrowRight,
  FaSpinner,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  convertPdfToBooklet,
  downloadPdfBlob,
} from "@/lib/clientPdfTools";

export default function PdfBookletPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleGenerateBooklet = async () => {
    if (!selectedFile) {
      toast.error("অনুগ্রহ করে বুকলেটের জন্য একটি পিডিএফ ফাইল নির্বাচন করুন");
      return;
    }
    if (selectedFile.size > 25 * 1024 * 1024) {
      toast.error("ফাইল সাইজ ২৫ এমবি-এর কম হতে হবে");
      return;
    }

    setProcessing(true);
    const toastId = toast.loading("A4 বুকলেট লেআউট তৈরি হচ্ছে...");
    try {
      const { blob, originalPages, bookletSheets } =
        await convertPdfToBooklet(selectedFile);
      const baseName = selectedFile.name.replace(/\.pdf$/i, "");
      downloadPdfBlob(blob, `${baseName}-booklet.pdf`);
      toast.success(
        `${originalPages} পৃষ্ঠা → ${bookletSheets}টি A4 বুকলেট শিট ডাউনলোড শুরু হয়েছে!`,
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
            <span className="text-slate-800">PDF to Booklet</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            PDF to Booklet Maker
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            শিটকে মাঝখান দিয়ে ভাঁজ করে ছোট বই বা হ্যান্ডনোট আকারে প্রিন্ট দেওয়ার
            ফরম্যাট তৈরি ও ডাউনলোড করুন।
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

      {/* Standalone Card */}
      <div className="max-w-2xl bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center shrink-0">
            <FaBookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-slate-800">
              বুকলেট লেআউট কনভার্টার
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              A4 ডুপ্লেক্স প্রিন্টের জন্য অটোমেটিক পেজ অর্ডারিং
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
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setSelectedFile(file);
                  setFileName(file.name);
                }
              }}
            />
            <label htmlFor="booklet-pdf-input" className="cursor-pointer block">
              <FaUpload className="w-9 h-9 text-indigo-500 mx-auto mb-2" />
              <span className="text-xs sm:text-sm font-bold text-slate-700 block">
                {fileName ? fileName : "বুকলেট বানানোর জন্য শিট ফাইল দিন"}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                ৮, ১২, ১৬ বা ২০ পৃষ্ঠার শিটের জন্য উপযুক্ত
              </span>
            </label>
          </div>

          <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-3.5 text-xs text-indigo-900 font-medium leading-relaxed">
            💡 <strong>বুকলেট প্রিন্টিং টিপস:</strong> A4 সাইজ কাগজের দুই পাশে
            (Duplex) প্রিন্ট করে মাঝখান দিয়ে স্ট্যাপলার পিন মারলে চমৎকার
            হ্যান্ডনোট বই তৈরি হয়।
          </div>

          <button
            type="button"
            onClick={handleGenerateBooklet}
            disabled={processing}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
          >
            {processing ? (
              <FaSpinner className="w-4 h-4 animate-spin" />
            ) : (
              <FaPrint className="w-4 h-4" />
            )}
            <span>
              {processing
                ? "বুকলেট তৈরি ও ডাউনলোড হচ্ছে..."
                : "বুকলেট লেআউট ডাউনলোড"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
