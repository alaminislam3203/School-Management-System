"use client";

import React from "react";

interface SchoolPrintHeaderProps {
  documentTitle: string;
  subtitle?: string;
  compact?: boolean;
}

export default function SchoolPrintHeader({
  documentTitle,
  subtitle,
  compact = false,
}: SchoolPrintHeaderProps) {
  return (
    <div className={`border-b-2 border-[#772B91] ${compact ? "pb-2 mb-3" : "pb-4 mb-4"}`}>
      <div className="flex items-center justify-center gap-3 sm:gap-4 text-center">
        <img
          src="/logo.png"
          alt="নীলফামারী ক্যাডেট একাডেমি"
          className={`${compact ? "w-10 h-10" : "w-14 h-14"} object-contain shrink-0`}
        />
        <div>
          <h2 className={`${compact ? "text-base" : "text-lg sm:text-xl"} font-extrabold text-[#772B91] leading-tight`}>
            নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)
          </h2>
          <p className={`${compact ? "text-[10px]" : "text-xs"} text-slate-600`}>
            আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী সদর, নীলফামারী • স্থাপিত: ২০১৯
          </p>
          {!compact && (
            <p className="text-[11px] text-slate-500">
              মোবাইল: ০১৭২৩৪৬৪১৭৩ | ইমেইল: ncasn2019@gmail.com | ওয়েবসাইট: www.ncasn.com
            </p>
          )}
        </div>
      </div>
      <div className="mt-2 text-center">
        <span className={`inline-block px-4 py-1 rounded-full bg-[#772B91]/10 text-[#772B91] font-extrabold ${compact ? "text-xs" : "text-sm"}`}>
          {documentTitle}
        </span>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}

export function SchoolPrintSignature({ leftLabel = "শ্রেণি শিক্ষক / হিসাবরক্ষক" }: { leftLabel?: string }) {
  return (
    <div className="pt-8 mt-6 border-t border-slate-200 flex justify-between items-end text-xs font-bold text-slate-700">
      <div className="text-center">
        <div className="w-36 border-t border-slate-400 pt-1">{leftLabel}</div>
      </div>
      <div className="text-center">
        <div className="w-40 border-t border-slate-400 pt-1">
          প্রধান শিক্ষক / অধ্যক্ষ
          <div className="text-[10px] font-normal text-slate-500">নীলফামারী ক্যাডেট একাডেমি</div>
        </div>
      </div>
    </div>
  );
}
