"use client";

import React from "react";
import Link from "next/link";
import AdmissionTopNav from "@/components/admission/AdmissionTopNav";

export default function HowToApplyPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <AdmissionTopNav />

        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
          <h1 className="text-2xl font-bold text-slate-900 pb-3 border-b-2 border-[#772B91]">
            কিভাবে আবেদন করবেন এবং টাকা জমা দিবেন ?
          </h1>

          <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h2 className="font-bold text-[#772B91] mb-1">ধাপ ১: অনলাইন আবেদন ফরম পূরণ</h2>
              <p>
                উপরের মেন্যু থেকে <strong>&ldquo;আবেদন করুন&rdquo;</strong>-এ ক্লিক করে শিক্ষার্থীর ব্যক্তিগত, একাডেমিক ও অভিভাবকের তথ্য এবং ছবি আপলোড করে ফরমটি সাবমিট করুন। সাবমিট করার সাথে সাথে আপনি একটি ইউনিক <strong>Application ID</strong> (যেমন: ADM-2026-XXXX) পাবেন এবং মোবাইলে SMS চলে যাবে।
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h2 className="font-bold text-[#772B91] mb-1">ধাপ ২: অনলাইন ভর্তি ফি জমা দেওয়া</h2>
              <p>
                <strong>&ldquo;পেমেন্ট&rdquo;</strong> ট্যাবে গিয়ে আপনার Application ID লিখে SUBMIT করুন। এরপর বিকাশ (bKash) বা নগদ (Nagad)-এর মাধ্যমে নির্ধারিত ভর্তি ফি পরিশোধ করে Transaction ID (TrxID) সাবমিট করুন। সাথে সাথেই আপনার <strong>মানি রিসিট</strong> তৈরি হয়ে যাবে।
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h2 className="font-bold text-[#772B91] mb-1">ধাপ ৩: প্রবেশপত্র ডাউনলোড ও আবেদন নিশ্চিতকরণ</h2>
              <p>
                পেমেন্ট সম্পন্ন হলে <strong>&ldquo;প্রবেশপত্র&rdquo;</strong> মেন্যু থেকে Application ID দিয়ে ভর্তি পরীক্ষার অ্যাডমিট কার্ড প্রিন্ট করুন এবং <strong>&ldquo;আবেদন নিশ্চিত করুন&rdquo;</strong> মেন্যু থেকে যেকোনো সময় আপনার আবেদনের সর্বশেষ অবস্থা ও ফলাফল জানতে পারবেন।
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/admission"
              className="px-6 py-2.5 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm transition"
            >
              এখনই আবেদন করুন
            </Link>
            <Link
              href="/admission/makePayment"
              className="px-6 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm transition"
            >
              ফি পেমেন্ট করুন
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
