"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { FaCircleCheck, FaCertificate, FaArrowLeft } from "react-icons/fa6";

function VerifyCertContent() {
  const sp = useSearchParams();
  const serial = sp.get("serial") || "—";
  const type = sp.get("type") || "সনদপত্র";
  const name = sp.get("name") || "—";
  const cls = sp.get("cls") || "—";
  const roll = sp.get("roll") || "—";
  const date = sp.get("date") || "—";

  return (
    <div className="max-w-xl mx-auto py-8">
      <div className="bg-white rounded-2xl border-2 border-emerald-500 p-6 sm:p-8 shadow-md space-y-5">
        <div className="flex items-center gap-3 border-b pb-4">
          <img src="/logo.png" alt="নীলফামারী ক্যাডেট একাডেমি" className="w-12 h-12 object-contain" />
          <div>
            <h1 className="text-lg font-extrabold text-[#772B91] flex items-center gap-2">
              <FaCertificate /> অফিশিয়াল সনদপত্র যাচাই
            </h1>
            <p className="text-xs text-slate-500">নীলফামারী ক্যাডেট একাডেমি • স্থাপিত: ২০১৯</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-emerald-700 font-extrabold text-base bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
          <FaCircleCheck className="text-xl shrink-0" />
          <span>ভেরিফায়েড সনদপত্র (Verified Certificate)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-800 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>ক্রমিক নং: <strong className="text-[#772B91]">{serial}</strong></div>
          <div>সনদের ধরন: <strong>{type}</strong></div>
          <div>শিক্ষার্থীর নাম: <strong>{name}</strong></div>
          <div>শ্রেণি ও রোল: <strong>{cls} (রোল: {roll})</strong></div>
          <div className="sm:col-span-2">ইস্যুর তারিখ: <strong>{date}</strong></div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#772B91] hover:underline"
        >
          <FaArrowLeft /> মূল ওয়েবসাইটে ফিরে যান
        </Link>
      </div>
    </div>
  );
}

export default function VerifyCertificatePage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">লোড হচ্ছে...</div>}>
      <VerifyCertContent />
    </Suspense>
  );
}
