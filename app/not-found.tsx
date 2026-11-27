import React from "react";
import Link from "next/link";
import { FaHouse, FaMagnifyingGlass, FaArrowLeft } from "react-icons/fa6";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 text-center shadow-premium border border-slate-200/90 space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-red-50 text-[#C8102E] flex items-center justify-center mx-auto text-3xl font-black shadow-inner">
          ৪০৪
        </div>

        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-black text-slate-800">
            পেজটি পাওয়া যায়নি
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            আপনি যে পেজটি খুঁজছেন তা হয়তো সরানো হয়েছে অথবা লিংকটিতে কোনো ভুল
            রয়েছে।
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-[#A50D26] text-white font-bold text-xs sm:text-sm transition shadow-sm active:scale-95"
          >
            <FaHouse className="w-4 h-4" />
            <span>হোমে ফিরে যান</span>
          </Link>
          <Link
            href="/quiz"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition active:scale-95"
          >
            <FaMagnifyingGlass className="w-4 h-4" />
            <span>কুইজ দেখুন</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
