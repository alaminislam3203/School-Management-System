"use client";

import React from "react";
import Link from "next/link";
import {
  FaListUl,
  FaKey,
  FaSquareCheck,
  FaArrowRight,
  FaCheck,
  FaXmark,
  FaEye,
  FaTrash,
  FaMobileScreen,
  FaCamera,
} from "react-icons/fa6";

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number | string): string {
  return String(num).replace(/\d/g, (d) => BANGLA_NUMS[parseInt(d, 10)] || d);
}

export default function OmrTutorialPage() {
  return (
    <div className="space-y-6 pb-20 max-w-3xl mx-auto animate-fadeIn select-none font-sans">
      {/* Breadcrumb Header */}
      <div className="flex items-center justify-between no-print px-1">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          <Link
            href="/teacher"
            className="hover:text-slate-800 transition-colors"
          >
            ড্যাশবোর্ড
          </Link>
          <span>/</span>
          <Link
            href="/teacher/omr"
            className="hover:text-slate-800 transition-colors"
          >
            OMR সংক্রান্ত
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-extrabold">OMR টিউটোরিয়াল</span>
        </div>

        <Link
          href="/teacher/omr/evaluate"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#051e36] hover:bg-[#072a4d] text-white text-xs font-bold shadow-2xs transition-all"
        >
          <span>সরাসরি মূল্যায়ন করুন</span>
          <FaArrowRight className="w-3 h-3 text-yellow-400" />
        </Link>
      </div>

      {/* Main Container Card matching Screenshots 1 & 2 */}
      <div className="bg-white border border-slate-300 rounded-sm shadow-xs overflow-hidden">
        {/* ─────────────────────────────────────────────────────────────
            1. OMR EVALUATOR STEPS (Screenshot 1)
        ───────────────────────────────────────────────────────────── */}
        <div className="border-b border-slate-200">
          <div className="divide-y divide-slate-200">
            {/* Step 1: Generate OMR */}
            <div className="p-4 sm:p-6 flex items-start gap-4 sm:gap-5">
              <div className="w-18 h-18 sm:w-20 sm:h-20 shrink-0 border border-slate-300 rounded-sm flex flex-col items-center justify-center text-slate-900 bg-white shadow-2xs">
                <FaListUl className="w-6 h-6 text-slate-800 mb-1" />
                <span className="text-[11px] font-bold text-slate-700">
                  Step 1
                </span>
              </div>
              <div className="space-y-1.5 text-xs sm:text-sm">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Generate OMR
                </h3>
                <p className="text-slate-600 leading-relaxed font-normal">
                  OMR Evaluate করার জন্য প্রথমেই আপনাকে একটি OMR তৈরি করতে হবে।
                  আমাদের Website থেকে তৈরি ব্যতীত OMR Evaluate করতে পারবেন না।
                </p>
                <p className="text-xs text-slate-500">
                  <span className="font-bold text-slate-700">Note:</span> একটি
                  ইউনিক সেট কোড পাবেন যা পরবর্তী সময়ে Token তৈরিতে লাগবে।
                </p>
                <Link
                  href="/teacher/omr"
                  className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-700 font-bold hover:underline pt-1 text-xs sm:text-sm"
                >
                  <span>OMR Generator Link</span>
                  <FaArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Step 2: Get OMR Token */}
            <div className="p-4 sm:p-6 flex items-start gap-4 sm:gap-5">
              <div className="w-18 h-18 sm:w-20 sm:h-20 shrink-0 border border-slate-300 rounded-sm flex flex-col items-center justify-center text-slate-900 bg-white shadow-2xs">
                <FaKey className="w-6 h-6 text-slate-800 mb-1" />
                <span className="text-[11px] font-bold text-slate-700">
                  Step 2
                </span>
              </div>
              <div className="space-y-1.5 text-xs sm:text-sm">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Get OMR Token
                </h3>
                <p className="text-slate-600 leading-relaxed font-normal">
                  একটি OMR Token তৈরি করতে হবে সেখানে আপনার প্রশ্নের উত্তরপত্র,
                  সিলেক্টেড OMR, কতগুলো প্রশ্ন Evaluate করবেন তা সেটআপ করে
                  সংরক্ষণ করবেন।
                </p>
                <Link
                  href="/teacher/omr/tokens"
                  className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-700 font-bold hover:underline pt-1 text-xs sm:text-sm"
                >
                  <span>Token Create Link</span>
                  <FaArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Step 3: Evaluate OMR */}
            <div className="p-4 sm:p-6 flex items-start gap-4 sm:gap-5">
              <div className="w-18 h-18 sm:w-20 sm:h-20 shrink-0 border border-slate-300 rounded-sm flex flex-col items-center justify-center text-slate-900 bg-white shadow-2xs">
                <FaSquareCheck className="w-6 h-6 text-slate-800 mb-1" />
                <span className="text-[11px] font-bold text-slate-700">
                  Step 3
                </span>
              </div>
              <div className="space-y-1.5 text-xs sm:text-sm">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Evaluate OMR
                </h3>
                <p className="text-slate-600 leading-relaxed font-normal">
                  Token তৈরি সফল হলে একটি Token ID পাবেন। OMR Evaluate করার সময়
                  Token input দিয়ে Evaluate করুন।
                </p>
                <Link
                  href="/teacher/omr/evaluate"
                  className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-700 font-bold hover:underline pt-1 text-xs sm:text-sm"
                >
                  <span>Evaluator Link</span>
                  <FaArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            2. TROUBLESHOOTING TABLE (Screenshot 1)
        ───────────────────────────────────────────────────────────── */}
        <div className="border-b border-slate-200">
          <div className="bg-[#e9edf3] py-2 px-4 text-center border-b border-slate-300">
            <h3 className="font-bold text-xs sm:text-sm text-slate-800">
              Evaluate করার সময় বেসিক কিছু সমস্যা ও তার সমাধান
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 font-bold">
                  <th className="py-2.5 px-4 w-44 border-r border-slate-200">
                    Type
                  </th>
                  <th className="py-2.5 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="py-3 px-4 font-bold text-[#e11d48] border-r border-slate-200 align-top">
                    Update answer script
                  </td>
                  <td className="py-3 px-4 leading-relaxed font-medium">
                    OMR Evaluate করার জন্য উত্তরপত্র আপডেট করতে হবে, Token থেকে
                    উত্তরপত্র আপডেট করুন
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-[#e11d48] border-r border-slate-200 align-top">
                    Reader not found
                  </td>
                  <td className="py-3 px-4 leading-relaxed font-medium">
                    OMR Area খুজে পাওয়া যায়নি বুঝাবে, মূল OMR যেন ছবিতে স্পষ্ট
                    থাকে এমন ভাবে ছবি তুলুন। আপনারা ক্যামেরার ফোকাস ঠিক রেখে ছবি
                    তুলবেন।
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-[#e11d48] border-r border-slate-200 align-top">
                    Mismatch OMR Token and OMR Sheet
                  </td>
                  <td className="py-3 px-4 leading-relaxed font-medium">
                    টোকেন এ দেয়া OMR Code এর সাথে আপলোডকৃত OMR এর মিল নেই। অথবা
                    ছবি অনেক অপরিচ্ছন্ন দাগ, জমা, অপর্যাপ্ত আলো, ছায়া রয়েছে।
                    এক্ষেত্রে সমাধান হতে পারে আপনার OMR টি CamScanner App দিয়ে
                    স্ক্যানিং কোয়ালিটি Enhance করে নিতে পারেন।
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            3. ALERT BANNER (Screenshot 1)
        ───────────────────────────────────────────────────────────── */}
        <div className="bg-[#fef2f2] text-[#b91c1c] text-xs font-bold text-center py-2 px-4 border-b border-rose-200">
          যাদের OMR Sheet and OMR Token dose not match সমস্যা হচ্ছে তারা এই
          সমাধান দেখতে পারেন
        </div>

        {/* ─────────────────────────────────────────────────────────────
            4. VISUAL WALKTHROUGH 1: নিচের এই OMR টি দেখুন !
        ───────────────────────────────────────────────────────────── */}
        <div className="p-5 sm:p-7 border-b border-slate-200 text-center space-y-3">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-wide">
            নিচের এই OMR টি দেখুন !
          </h3>

          {/* OMR Strip (Simulated Real Mobile Camera Photo with uneven lighting) */}
          <div className="max-w-xl mx-auto rounded-xs border-2 border-slate-400 p-3 bg-[#e8e6df] shadow-inner relative overflow-hidden">
            {/* Corner & timing marks */}
            <div className="flex items-center justify-between mb-2 px-2">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-3 h-3 bg-black" />
              </div>
            </div>

            {/* Simulated 4 columns of bubbles with camera shadow on right side */}
            <div className="grid grid-cols-4 gap-2 text-slate-800 text-[10px] font-bold">
              {[
                { start: 1, filled: [1, 3, 6, 8] },
                { start: 11, filled: [11, 14, 18, 20] },
                { start: 21, filled: [21, 23, 26, 29] },
                { start: 31, filled: [31, 34, 38, 40] },
              ].map((col, cIdx) => (
                <div key={cIdx} className="space-y-1">
                  {Array.from({ length: 8 }).map((_, rIdx) => {
                    const qNum = col.start + rIdx;
                    return (
                      <div
                        key={qNum}
                        className="flex items-center gap-1 justify-center"
                      >
                        <span className="w-3 text-right text-[9px] font-bold text-slate-700">
                          {toBnNum(qNum)}
                        </span>
                        {["ক", "খ", "গ", "ঘ"].map((b, bIdx) => {
                          const isFilled =
                            col.filled.includes(qNum) && bIdx === qNum % 4;
                          return (
                            <div
                              key={b}
                              className={`w-3.5 h-3.5 rounded-full border text-[7.5px] font-bold flex items-center justify-center leading-none ${
                                isFilled
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "border-slate-600 text-slate-700"
                              }`}
                            >
                              {b}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Subtle natural mobile shadow overlay on right half */}
            <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-slate-900/30 via-slate-800/10 to-transparent pointer-events-none" />
          </div>

          <p className="text-xs text-slate-600 font-medium pt-1">
            ছবিটি দেখে মনে হচ্ছে সব ঠিক আছে।
          </p>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            5. VISUAL WALKTHROUGH 2: উপরের OMR এর Black and White ভার্সন
        ───────────────────────────────────────────────────────────── */}
        <div className="p-5 sm:p-7 border-b border-slate-200 text-center space-y-3 bg-[#fdfdfd]">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-wide">
            উপরের OMR এর Black and White ভার্সন
          </h3>

          {/* OMR Strip (Binary High-Contrast threshold with heavy black shadow noise on right) */}
          <div className="max-w-xl mx-auto rounded-xs border-2 border-black p-3 bg-white shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-2 px-2">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-3 h-3 bg-black" />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-black text-[10px] font-black">
              {[
                { start: 1, filled: [1, 3, 6, 8] },
                { start: 11, filled: [11, 14, 18, 20] },
                { start: 21, filled: [21, 23, 26, 29] },
                { start: 31, filled: [31, 34, 38, 40] },
              ].map((col, cIdx) => (
                <div key={cIdx} className="space-y-1">
                  {Array.from({ length: 8 }).map((_, rIdx) => {
                    const qNum = col.start + rIdx;
                    return (
                      <div
                        key={qNum}
                        className="flex items-center gap-1 justify-center"
                      >
                        <span className="w-3 text-right text-[9px] font-black">
                          {toBnNum(qNum)}
                        </span>
                        {["ক", "খ", "গ", "ঘ"].map((b, bIdx) => {
                          const isFilled =
                            col.filled.includes(qNum) && bIdx === qNum % 4;
                          return (
                            <div
                              key={b}
                              className={`w-3.5 h-3.5 rounded-full border-2 text-[7.5px] font-black flex items-center justify-center leading-none ${
                                isFilled
                                  ? "bg-black text-white border-black"
                                  : "border-black text-black"
                              }`}
                            >
                              {b}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Heavy Binary Noise / Shadow artifacts covering right column matching Screenshot 1 */}
            <div className="absolute inset-y-0 right-0 w-1/4 bg-black/85 flex items-center justify-center p-2">
              <span className="text-[9px] font-black text-white leading-tight">
                ছায়ার কারণে অপটিক্যাল বাবল অস্পষ্ট
              </span>
            </div>
          </div>

          <div className="space-y-0.5 pt-1 text-xs font-bold">
            <p className="text-slate-700">ছবির ডানপাশে ছায়া পড়েছে।</p>
            <p className="text-red-600 font-extrabold">
              তাই এই OMR Evaluate সম্ভব নয়।
            </p>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            6. তাহলে সমাধান কি?
        ───────────────────────────────────────────────────────────── */}
        <div className="p-5 sm:p-7 border-b border-slate-200 text-center space-y-2.5">
          <h2 className="text-xl sm:text-2xl font-black text-[#dc2626] tracking-tight">
            তাহলে সমাধান কি?
          </h2>
          <div className="text-xs sm:text-sm font-bold text-slate-700 space-y-1">
            <p>একাধিক সমাধান রয়েছে:</p>
            <p>১। পর্যাপ্ত আলোতে ছবি তুলুন</p>
            <p>২। ভালো ক্যামেরা ফোন ব্যবহার করুন</p>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            7. আমার ভালো ক্যামেরা ফোন নেই, আমি কি Evaluate করতে পারবো না?
        ───────────────────────────────────────────────────────────── */}
        <div className="p-5 sm:p-7 border-b border-slate-200 text-center space-y-3 bg-[#f8fafc]">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
            আমার ভালো ক্যামেরা ফোন নেই, আমি কি Evaluate করতে পারবো না?
          </h3>
          <div className="max-w-xl mx-auto space-y-2 text-xs text-slate-700 leading-relaxed font-medium">
            <p className="font-bold text-yellow-700 text-sm">অবশ্যই পারবেন।</p>
            <p>
              Play Store / App Store থেকে{" "}
              <strong className="text-slate-900 font-bold">CamScanner</strong>{" "}
              অ্যাপটি ডাউনলোড করুন, App টি দিয়ে আপনার ছবিটি{" "}
              <strong className="text-slate-900 font-bold">
                Black and White
              </strong>{" "}
              করুন, এবং অতিরিক্ত দাগ ও ছায়া বিমুক্ত করুন। এরপর আপলোড করুন।
            </p>
            <p className="text-[11px] text-slate-500 italic pt-1">
              পরবর্তীতে আপনাদের সুবিধার্থে সরাসরি আমাদের অ্যাপে OMR Evaluator
              2.0 ফ্রেমলেস রেজাল্ট দেখার ফিচার প্রোভাইড করা হবে।
            </p>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            8. CamScanner দিয়ে ১ ক্লিকে ফ্রেশ করা OMR (Screenshot 2)
        ───────────────────────────────────────────────────────────── */}
        <div className="p-5 sm:p-7 border-b border-slate-200 text-center space-y-3">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-wide">
            CamScanner দিয়ে ১ ক্লিকে ফ্রেশ করা OMR
          </h3>

          {/* Clean High-Contrast Enhanced OMR Strip matching Screenshot 2 */}
          <div className="max-w-xl mx-auto rounded-xs border-2 border-black p-3 bg-white shadow-xs">
            <div className="flex items-center justify-between mb-2 px-2">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-3 h-3 bg-black" />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-black text-[10px] font-black">
              {[
                { start: 1, filled: [1, 3, 6, 8] },
                { start: 11, filled: [11, 14, 18, 20] },
                { start: 21, filled: [21, 23, 26, 29] },
                { start: 31, filled: [31, 34, 38, 40] },
              ].map((col, cIdx) => (
                <div key={cIdx} className="space-y-1">
                  {Array.from({ length: 8 }).map((_, rIdx) => {
                    const qNum = col.start + rIdx;
                    return (
                      <div
                        key={qNum}
                        className="flex items-center gap-1 justify-center"
                      >
                        <span className="w-3 text-right text-[9px] font-black">
                          {toBnNum(qNum)}
                        </span>
                        {["ক", "খ", "গ", "ঘ"].map((b, bIdx) => {
                          const isFilled =
                            col.filled.includes(qNum) && bIdx === qNum % 4;
                          return (
                            <div
                              key={b}
                              className={`w-3.5 h-3.5 rounded-full border-2 text-[7.5px] font-black flex items-center justify-center leading-none ${
                                isFilled
                                  ? "bg-black text-white border-black"
                                  : "border-black text-black"
                              }`}
                            >
                              {b}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            9. এখন আপনি সহজেই Evaluate করতে পারবেন (Screenshot 2)
        ───────────────────────────────────────────────────────────── */}
        <div className="p-5 sm:p-7 border-b border-slate-200 text-center space-y-3 bg-[#fdfdfd]">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-wide">
            এখন আপনি সহজেই Evaluate করতে পারবেন
          </h3>

          {/* Evaluated OMR with Green and Red markings matching Screenshot 2 */}
          <div className="max-w-xl mx-auto rounded-xs border-2 border-slate-700 p-3 bg-white shadow-xs">
            <div className="flex items-center justify-between mb-2 px-2">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-black" />
                <div className="w-2 h-2 bg-black" />
                <div className="w-3 h-3 bg-black" />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-slate-800 text-[10px] font-bold">
              {[
                {
                  start: 1,
                  answers: [true, false, true, false, true, false, true, false],
                },
                {
                  start: 11,
                  answers: [false, true, false, true, true, false, true, false],
                },
                {
                  start: 21,
                  answers: [true, false, true, true, false, true, false, true],
                },
                {
                  start: 31,
                  answers: [false, true, true, false, true, false, false, true],
                },
              ].map((col, cIdx) => (
                <div key={cIdx} className="space-y-1">
                  {col.answers.map((isCorrect, rIdx) => {
                    const qNum = col.start + rIdx;
                    return (
                      <div
                        key={qNum}
                        className="flex items-center gap-1 justify-center"
                      >
                        <span className="w-3 text-right text-[9px] font-bold text-slate-600">
                          {toBnNum(qNum)}
                        </span>
                        {["ক", "খ", "গ", "ঘ"].map((b, bIdx) => {
                          const isPicked = bIdx === qNum % 4;
                          return (
                            <div
                              key={b}
                              className={`w-3.5 h-3.5 rounded-full border text-[7.5px] font-bold flex items-center justify-center leading-none ${
                                isPicked
                                  ? isCorrect
                                    ? "bg-emerald-500 text-white border-yellow-600"
                                    : "bg-red-500 text-white border-red-600"
                                  : "border-slate-300 text-slate-600"
                              }`}
                            >
                              {b}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            10. ফাইনালি রেজাল্ট ! (Screenshot 2)
        ───────────────────────────────────────────────────────────── */}
        <div className="p-6 sm:p-8 text-center space-y-4 bg-white">
          <h3 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-wide">
            ফাইনালি রেজাল্ট !
          </h3>

          {/* Result Summary Card matching Screenshot 2 */}
          <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-md text-left space-y-3.5">
            {/* Header: Title + View + Delete */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-xs sm:text-sm text-slate-800">
                  4 col 30
                </h4>
                <p className="text-[10px] text-slate-400 font-medium">
                  OMR: M100, Quiz: 20
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded border border-slate-200 text-slate-600 bg-slate-50 cursor-pointer hover:bg-slate-100">
                  View
                </span>
                <FaTrash className="w-3 h-3 text-slate-400 hover:text-red-500 cursor-pointer" />
              </div>
            </div>

            {/* Progress Bar: Completed 100% */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-500">
                <span>Completed</span>
                <span className="text-yellow-600 font-black">100%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500 rounded-full w-full" />
              </div>
            </div>

            {/* Stats Badges Grid matching Screenshot 2 */}
            <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-bold">
              <div className="p-1.5 rounded-md bg-slate-100 text-slate-700">
                প্রাপ্ত নম্বর: ৮০
              </div>
              <div className="p-1.5 rounded-md bg-slate-100 text-slate-700">
                মোট প্রশ্ন: ৩০
              </div>
              <div className="p-1.5 rounded-md bg-yellow-50 text-yellow-700 border border-emerald-200 flex items-center justify-center gap-1">
                <FaCheck className="w-2.5 h-2.5" />
                <span>সঠিক: ২৪</span>
              </div>
              <div className="p-1.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-center gap-1">
                <FaXmark className="w-2.5 h-2.5" />
                <span>ভুল: ৬</span>
              </div>
            </div>

            {/* Bottom Meta */}
            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="font-bold text-yellow-600">
                প্রাপ্ত নম্বর: ৮০
              </span>
              <span className="text-sky-600 font-bold hover:underline cursor-pointer">
                উত্তরপত্র দেখুন
              </span>
            </div>

            <div className="text-[9.5px] text-slate-400 text-center font-medium">
              ID: Evaluated in 0.435 s
            </div>

            {/* Dark Blue Evaluate Now Button */}
            <Link
              href="/teacher/omr/evaluate"
              className="block w-full py-2.5 bg-yellow-400 hover:bg-slate-800 text-slate-950 hover:text-white font-bold text-xs rounded-lg text-center transition-colors shadow-xs"
            >
              Evaluate Now!
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
