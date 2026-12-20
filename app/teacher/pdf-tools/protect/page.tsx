"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaFileShield,
  FaBookOpen,
  FaFilePdf,
  FaLock,
  FaKey,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaDownload,
  FaSpinner,
  FaCircleInfo,
  FaShieldHalved,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  protectAndWatermarkPdf,
  downloadPdfBlob,
} from "@/lib/clientPdfTools";

export default function PdfProtectPage() {
  const [watermarkText, setWatermarkText] = useState("আদর্শ উচ্চ বিদ্যালয়");
  const [protectPassword, setProtectPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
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

    const cleanPass = protectPassword.trim();
    const cleanConfirm = confirmPassword.trim();
    if (cleanPass && cleanPass !== cleanConfirm) {
      toast.error("Password দুটি মেলেনি! অনুগ্রহ করে একই Password দিন।");
      return;
    }

    setProcessing(true);
    const toastId = toast.loading("ওয়াটারমার্ক ও প্রটেকশন যুক্ত হচ্ছে...");
    try {
      const { blob, pageCount } = await protectAndWatermarkPdf(selectedFile, {
        watermarkText,
        password: cleanPass,
      });
      const baseName = selectedFile.name.replace(/\.pdf$/i, "");
      downloadPdfBlob(blob, `${baseName}-protected.pdf`);
      toast.success(
        cleanPass
          ? `${pageCount} পৃষ্ঠার পাসওয়ার্ড-সুরক্ষিত পিডিএফ ডাউনলোড শুরু হয়েছে!`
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

  const passwordMismatch =
    Boolean(protectPassword.trim()) &&
    Boolean(confirmPassword.trim()) &&
    protectPassword.trim() !== confirmPassword.trim();

  return (
    <div className="w-full space-y-6 pb-16 animate-fadeIn">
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
            আপনার প্রশ্নপত্র, শিট ও নোটে পাসওয়ার্ড প্রটেকশন এবং প্রতিষ্ঠানের ওয়াটারমার্ক যুক্ত করে নিরাপদ করুন।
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

      {/* Full-Width Form Card */}
      <form
        onSubmit={handleProtectAndDownload}
        className="w-full bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6"
      >
        {/* Step 1: PDF Selection */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-xs font-black shrink-0">
              ১
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-800">
                একটি PDF নির্বাচন করুন
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                আপনার ডিভাইস থেকে প্রশ্নপত্র বা হ্যান্ডনোট PDF সিলেক্ট করুন
              </p>
            </div>
          </div>

          <div className="border-2 border-dashed border-slate-200 hover:border-emerald-400 rounded-2xl p-6 text-center transition-colors cursor-pointer bg-slate-50/50">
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
              <FaFilePdf className="w-9 h-9 text-emerald-600 mx-auto mb-2" />
              <span className="text-xs sm:text-sm font-bold text-slate-700 block break-all">
                {fileName
                  ? fileName
                  : "পিডিএফ ফাইল সিলেক্ট করুন বা এখানে ক্লিক করুন"}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                সর্বোচ্চ ২৫ এমবি পর্যন্ত (.pdf)
              </span>
            </label>
          </div>
        </div>

        {/* Step 2: Set Password (2-column matching design) */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-xs font-black shrink-0">
              ২
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-800">
                একটি Password সেট করুন
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                এই password ছাড়া PDF খোলা যাবে না (শুধু ওয়াটারমার্ক চাইলে ফাঁকা রাখতে পারেন)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <FaKey className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? "text" : "password"}
                  value={protectPassword}
                  onChange={(e) => setProtectPassword(e.target.value)}
                  placeholder="Password লিখুন"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-emerald-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? (
                    <FaEyeSlash className="w-4 h-4" />
                  ) : (
                    <FaEye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password নিশ্চিত করুন
              </label>
              <div className="relative">
                <FaLock className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPass ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="আবার Password লিখুন"
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border bg-white text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none transition ${
                    passwordMismatch
                      ? "border-rose-400 focus:border-rose-500"
                      : "border-slate-200 focus:border-emerald-500"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPass ? (
                    <FaEyeSlash className="w-4 h-4" />
                  ) : (
                    <FaEye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {passwordMismatch && (
                <p className="text-[11px] font-bold text-rose-600 mt-1">
                  Password দুটি মিলছে না
                </p>
              )}
            </div>
          </div>

          {/* Watermark Text */}
          <div className="pt-2">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              ওয়াটারমার্ক টেক্সট (প্রতিটি পাতায় প্রতিষ্ঠানের নাম)
            </label>
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder="যেমন: আদর্শ উচ্চ বিদ্যালয় (না চাইলে ফাঁকা রাখুন)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={processing || passwordMismatch}
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
        >
          {processing ? (
            <FaSpinner className="w-4 h-4 animate-spin" />
          ) : (
            <FaDownload className="w-4 h-4" />
          )}
          <span>
            {processing
              ? "সুরক্ষিত ও ডাউনলোড হচ্ছে..."
              : "সুরক্ষিত PDF ডাউনলোড করুন"}
          </span>
        </button>
      </form>

      {/* How it works? (3-step card matching screenshot) */}
      <div className="w-full bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <FaCircleInfo className="w-4 h-4 text-emerald-600" />
          <h3 className="text-sm sm:text-base font-black text-slate-800">
            কীভাবে কাজ করে?
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 space-y-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-black">
              ১
            </span>
            <h4 className="text-xs sm:text-sm font-black text-slate-800">
              PDF নির্বাচন
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              আপনার ডিভাইস থেকে PDF নির্বাচন করুন।
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 space-y-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-black">
              ২
            </span>
            <h4 className="text-xs sm:text-sm font-black text-slate-800">
              Password সেট
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              PDF খোলার জন্য একটি password দিন।
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 space-y-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-black">
              ৩
            </span>
            <h4 className="text-xs sm:text-sm font-black text-slate-800">
              সুরক্ষিত PDF
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              PDF encrypt হয়ে সরাসরি আপনার ডিভাইসে download হবে।
            </p>
          </div>
        </div>
      </div>

      {/* Privacy Notice Card (matching screenshot) */}
      <div className="w-full rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 sm:p-6 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
          <FaShieldHalved className="w-5 h-5" />
        </div>
        <div className="space-y-3 text-xs leading-relaxed text-slate-700">
          <div>
            <h4 className="text-sm font-black text-slate-800 mb-1">
              আপনার Privacy আমাদের কাছে গুরুত্বপূর্ণ
            </h4>
            <p className="text-slate-600">
              PDF সুরক্ষিত করার জন্য আপনার ফাইল বা আপনার সেট করা password নীলফামারী ক্যাডেট একাডেমির সার্ভারে সংরক্ষণ করা হয় না। এনক্রিপশন শেষে সাথে সাথেই আপনার ডিভাইসে ডাউনলোড হয়।
            </p>
          </div>

          <div className="pt-2.5 border-t border-emerald-200/70 text-slate-600">
            <strong className="text-slate-800">Password ভুলে গেছেন?</strong>{" "}
            নিরাপত্তার কারণে আমরা আপনার পুরোনো password দেখতে বা জানাতে পারি না; প্রয়োজন হলে মূল ফাইল থেকে আবার নতুন password সেট করে নিতে পারবেন।
          </div>
        </div>
      </div>
    </div>
  );
}
