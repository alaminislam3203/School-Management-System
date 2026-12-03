"use client";

import React from "react";
import Link from "next/link";
import { FaFileShield, FaBookOpen, FaArrowRight } from "react-icons/fa6";

export default function PdfToolsHubPage() {
  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
          <Link
            href="/teacher"
            className="hover:text-slate-800 transition-colors"
          >
            ড্যাশবোর্ড
          </Link>
          <span>/</span>
          <span className="text-slate-800">পিডিএফ টুলস</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
          শিক্ষকদের পিডিএফ টুলস
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          প্রয়োজন অনুযায়ী নিচের যেকোনো একটি পিডিএফ টুল নির্বাচন করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Card 1: PDF Protect */}
        <Link
          href="/teacher/pdf-tools/protect"
          className="group bg-white rounded-2xl p-6 border border-slate-200 hover:border-amber-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <FaFileShield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 group-hover:text-amber-700 transition-colors">
                PDF Protect & Watermark
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                শিট ও নোটে প্রতিষ্ঠানের ওয়াটারমার্ক এবং পাসওয়ার্ড যুক্ত করে
                পাইরেসি রোধ করুন।
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end text-xs font-bold text-amber-700 gap-1.5">
            <span>টুলটি খুলুন</span>
            <FaArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Card 2: PDF to Booklet */}
        <Link
          href="/teacher/pdf-tools/booklet"
          className="group bg-white rounded-2xl p-6 border border-slate-200 hover:border-indigo-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <FaBookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 group-hover:text-indigo-700 transition-colors">
                PDF to Booklet Maker
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                শিটকে মাঝখান দিয়ে ভাঁজ করে ছোট বই বা হ্যান্ডনোট আকারে প্রিন্ট
                দেওয়ার ফরম্যাট তৈরি করুন।
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end text-xs font-bold text-indigo-700 gap-1.5">
            <span>টুলটি খুলুন</span>
            <FaArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>
    </div>
  );
}
