"use client";

import React from "react";
import { PdfItem } from "@/types";
import { toBengaliClass } from "@/lib/defaultQuizData";
import {
  FaXmark,
  FaFilePdf,
  FaFileWord,
  FaLock,
  FaCircleCheck,
  FaArrowRight,
  FaDownload,
  FaEye,
  FaShieldHalved,
} from "react-icons/fa6";

interface PdfPreviewModalProps {
  pdf: PdfItem | null;
  isOpen: boolean;
  onClose: () => void;
  onProceedToBuy: (pdf: PdfItem) => void;
}

export default function PdfPreviewModal({
  pdf,
  isOpen,
  onClose,
  onProceedToBuy,
}: PdfPreviewModalProps) {
  if (!isOpen || !pdf) return null;

  const isFreeOrUnlocked =
    Boolean(pdf.isFree) ||
    Number(pdf.price) <= 0 ||
    pdf.purchaseStatus === "APPROVED";

  const isWordDoc = Boolean(
    pdf.fileUrl?.toLowerCase().includes(".docx") ||
    pdf.fileUrl?.toLowerCase().includes(".doc") ||
    pdf.title?.toLowerCase().includes(".doc"),
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-[#772B91] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              {isWordDoc ? (
                <FaFileWord className="w-5 h-5 text-sky-300" />
              ) : (
                <FaFilePdf className="w-5 h-5 text-rose-400" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {toBengaliClass(pdf.classGrade)} শ্রেণি
                </span>
                <span className="text-[10px] font-bold text-slate-300">
                  {pdf.subject}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white truncate mt-0.5">
                {pdf.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer shrink-0"
            title="বন্ধ করুন"
          >
            <FaXmark className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50">
          {isFreeOrUnlocked ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-xs">
                <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <FaCircleCheck className="w-4 h-4 text-emerald-600" />
                  <span>এই শিটটি আপনার জন্য সম্পূর্ণ উন্মুক্ত</span>
                </span>
                <a
                  href={`/api/pdfs/download?pdfId=${encodeURIComponent(pdf.id)}`}
                  download
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white font-bold text-xs transition"
                >
                  <FaDownload className="w-3 h-3" />
                  <span>ডাউনলোড করুন</span>
                </a>
              </div>

              {!isWordDoc && pdf.fileUrl ? (
                <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-xs h-[55vh]">
                  <iframe
                    src={pdf.fileUrl}
                    title={pdf.title}
                    className="w-full h-full border-0"
                  />
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-3">
                  <p className="text-sm font-bold text-slate-700">
                    {pdf.description ||
                      "অধ্যায়ভিত্তিক পূর্ণাঙ্গ রঙিন শিট ও সাজেশন।"}
                  </p>
                  <a
                    href={pdf.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#772B91] text-white text-xs font-bold"
                  >
                    <FaEye className="w-3.5 h-3.5" />
                    <span>নতুন ট্যাবে ফাইল দেখুন</span>
                  </a>
                </div>
              )}
            </div>
          ) : (
            /* Protected Paid PDF Sample Sheet Preview (Zero URL Leakage) */
            <div className="space-y-4">
              {/* Sheet Details Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#C8102E] bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                    <FaEye className="w-3.5 h-3.5" />
                    <span>স্যাম্পল নমুনা প্রিভিউ (পেইড শিট)</span>
                  </span>
                  <span className="text-sm font-black text-[#772B91]">
                    মূল্য: <span className="text-[#C8102E]">৳{pdf.price}</span>
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                  {pdf.description ||
                    `${toBengaliClass(pdf.classGrade)} শ্রেণির ${pdf.subject} বিষয়ের জন্য নীলফামারী ক্যাডেট একাডেমির বিশেষ অধ্যায়ভিত্তিক সাজেশন ও লেকচার শিট।`}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-semibold text-slate-700">
                    <FaCircleCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>প্রিন্ট-রেডি A4 রঙিন ডিজাইন</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-semibold text-slate-700">
                    <FaCircleCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>সৃজনশীল ও বহুনির্বাচনি উত্তর</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-semibold text-slate-700">
                    <FaCircleCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>অ্যাপ্রুভালের পর আনলিমিটেড ডাউনলোড</span>
                  </div>
                </div>
              </div>

              {/* Blurred Sample Page Layout Preview */}
              <div className="relative rounded-2xl bg-white border border-slate-300 shadow-sm p-5 sm:p-7 overflow-hidden select-none">
                {/* Diagonal Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.06] -rotate-12">
                  <span className="text-4xl sm:text-5xl font-black tracking-widest text-[#772B91] uppercase">
                    SHIKKHA NOVA PREVIEW
                  </span>
                </div>

                {/* Visible Header Sample (Top ~30% readable) */}
                <div className="border-b-2 border-[#772B91] pb-3 mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wider text-[#C8102E]">
                      নীলফামারী ক্যাডেট একাডেমি • স্পেশাল হ্যান্ডনোট
                    </p>
                    <h4 className="text-sm sm:text-base font-black text-[#772B91]">
                      {pdf.title}
                    </h4>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 shrink-0">
                    পৃষ্ঠা ০১ (নমুনা)
                  </span>
                </div>

                {/* Sample Questions/Notes Snippet */}
                <div className="space-y-3 text-xs text-slate-700">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <p className="font-bold text-[#772B91]">
                      নমুনা টপিক ও আলোচ্য বিষয়বস্তু ({pdf.subject}):
                    </p>
                    <p className="text-slate-600 mt-1 leading-relaxed">
                      • অধ্যায়ের মূল ধারণা, সূত্রাবলি এবং পরীক্ষায় বারবার আসা
                      বোর্ড প্রশ্নের সহজ বিশ্লেষণ।
                    </p>
                  </div>

                  {/* Blurred Locked Section */}
                  <div className="relative">
                    <div className="space-y-2.5 blur-[4px] opacity-60 pointer-events-none py-2">
                      <p className="font-bold">
                        ১. গুরুত্বপূর্ণ বহুনির্বাচনি প্রশ্ন ও ব্যাখ্যাসহ সমাধান
                        সেট (ক, খ, গ, ঘ)...
                      </p>
                      <p>
                        ২. সৃজনশীল (CQ) ক-জ্ঞানমূলক, খ-অনুধাবন, গ-প্রয়োগ এবং
                        ঘ-উচ্চতর দক্ষতা অংশের আদর্শ উত্তর...
                      </p>
                      <p>
                        ৩. সংক্ষিপ্ত শর্টকাট টিপস, বোর্ড বিশ্লেষণ ও পূর্ণাঙ্গ
                        মডেল প্র্যাকটিস শিট...
                      </p>
                    </div>

                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-white via-white/85 to-transparent p-4 text-center">
                      <div className="w-10 h-10 rounded-full bg-[#772B91] text-white flex items-center justify-center shadow-md mb-2">
                        <FaLock className="w-4 h-4 text-amber-300" />
                      </div>
                      <p className="text-xs sm:text-sm font-black text-[#772B91]">
                        সম্পূর্ণ রঙিন পিডিএফ শিট আনলক করতে সংগ্রহ করুন
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <FaShieldHalved className="w-3 h-3 text-emerald-600" />
                        <span>
                          বিকাশ / নগদ / রকেট পেমেন্ট যাচাই হওয়া মাত্রই ফুল PDF
                          খুলবে
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
          >
            বন্ধ করুন
          </button>

          {!isFreeOrUnlocked && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToBuy(pdf);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#C8102E] text-white font-black text-xs sm:text-sm shadow-sm transition cursor-pointer"
            >
              <span>এখনই সংগ্রহ করুন (৳{pdf.price})</span>
              <FaArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
