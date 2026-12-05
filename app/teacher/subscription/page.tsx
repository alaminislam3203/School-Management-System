"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FaAward,
  FaCheck,
  FaClock,
  FaShieldHalved,
  FaBolt,
  FaBuildingColumns,
  FaPhone,
  FaArrowRight,
  FaLock,
  FaLockOpen,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import { TeacherInstitution, getRemainingTrialDays } from "@/lib/teacherTypes";

export default function TeacherSubscriptionPage() {
  const [institution, setInstitution] = useState<TeacherInstitution | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/teacher/institution");
        const data = await res.json();
        if (data.success && data.institution) {
          setInstitution(data.institution);
        }
      } catch {}
      setLoading(false);
    }
    loadData();
  }, []);

  const remainingDays = getRemainingTrialDays(institution?.trialEndDate);

  return (
    <div className="space-y-7 pb-16 animate-fadeIn">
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
          <span className="text-slate-800">সাবস্ক্রিপশন প্ল্যান</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
          শিক্ষক সাবস্ক্রিপশন প্যাকেজসমূহ
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          আপনার শিক্ষাদান ও প্রশ্ন তৈরির কাজকে গতিশীল করতে সহজ ও সাশ্রয়ী
          প্ল্যান বেছে নিন।
        </p>
      </div>

      {/* Current Active Trial Status Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl p-5 sm:p-6 text-white shadow-md border border-emerald-700/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
              বর্তমান প্যাকেজ: ৩ মাস সম্পূর্ণ ফ্রি ট্রায়াল
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-white">
            আপনার ফ্রি ট্রায়াল সক্রিয় রয়েছে
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            প্রতিষ্ঠান অনবোর্ডিংয়ের মাধ্যমে আপনার একাউন্টে বিনামূল্যে প্রিমিয়াম
            ফিচার আনলক করা হয়েছে।
          </p>
        </div>

        <div className="shrink-0 bg-white/10 backdrop-blur-xs border border-white/20 rounded-xl px-4 py-2.5 text-center">
          <span className="text-[10px] font-bold text-emerald-300 block uppercase">
            বাকি সময়
          </span>
          <span className="text-2xl font-black text-white">
            {remainingDays} দিন
          </span>
        </div>
      </div>

      {/* 3 Pricing Plans matching SRS Page 3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {/* Plan 1: Free Trial (৩ মাস) */}
        <div className="bg-white rounded-2xl p-6 border-2 border-emerald-500 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider">
            সক্রিয়
          </div>

          <div>
            <h3 className="text-base font-black text-slate-800">
              FREE TRIAL (৩ মাস)
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              নতুন শিক্ষকদের জন্য সম্পূর্ণ ফ্রি
            </p>

            <div className="my-5 pb-5 border-b border-slate-100">
              <span className="text-3xl font-black text-slate-800">৳০</span>
              <span className="text-xs font-bold text-slate-400 ml-1.5">
                / প্রথম ৩ মাস
              </span>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>সকল শ্রেণির প্রশ্নপত্র তৈরি</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>কাস্টম OMR শিট মেকার ও প্রিন্ট</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>স্মার্টবোর্ড প্রেজেন্টেশন অ্যাক্সেস</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>প্রতিষ্ঠানের নিজস্ব ব্র্যান্ডিং</span>
              </li>
            </ul>
          </div>

          <div className="pt-6">
            <button
              disabled
              className="w-full py-2.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs cursor-default flex items-center justify-center gap-1.5"
            >
              <FaCheck className="w-3.5 h-3.5" />
              <span>বর্তমানে সক্রিয় রয়েছে</span>
            </button>
          </div>
        </div>

        {/* Plan 2: Monthly Plan (৳৪৯) */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:border-[#C8102E]/60 transition-all flex flex-col justify-between">
          <div>
            <h3 className="text-base font-black text-slate-800">
              MONTHLY PLAN
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              মাসিক সাবস্ক্রিপশন প্যাকেজ
            </p>

            <div className="my-5 pb-5 border-b border-slate-100">
              <span className="text-3xl font-black text-slate-800">৳৪৯</span>
              <span className="text-xs font-bold text-slate-400 ml-1.5">
                / প্রতি মাসে
              </span>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>আনলিমিটেড প্রশ্নপত্র তৈরি ও ডাউনলোড</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>আনলিমিটেড OMR শিট তৈরি</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>পার্সোনাল ক্লাউড প্রশ্নব্যাংক</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>PDF Protect ও ওয়াটারমার্কিং</span>
              </li>
            </ul>
          </div>

          <div className="pt-6">
            <Link
              href={`/payment?scope=teacher_subscription&plan=MONTHLY&packageName=${encodeURIComponent(
                "টিচার পোর্টাল — মাসিক সাবস্ক্রিপশন প্ল্যান (MONTHLY)",
              )}&amount=49&returnUrl=${encodeURIComponent("/teacher/subscription")}`}
              className="w-full py-2.5 rounded-xl bg-[#0a192f] hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5"
            >
              <span>মাসিক প্ল্যান বেছে নিন</span>
              <FaArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Plan 3: Yearly Plan (৳) ২৯৯- Best Value */}
        <div className="bg-white rounded-2xl p-6 border-2 border-[#C8102E] shadow-md flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-[#C8102E] text-white text-[10px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider">
            সেরা অফার • ৫৮% সাশ্রয়
          </div>

          <div>
            <h3 className="text-base font-black text-slate-800">YEARLY PLAN</h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              ১ বছরের জন্য ফুল অ্যাক্সেস
            </p>

            <div className="my-5 pb-5 border-b border-slate-100">
              <span className="text-3xl font-black text-slate-800">৳২৯৯</span>
              <span className="text-xs font-bold text-slate-400 ml-1.5">
                / পুরো বছর
              </span>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span className="font-bold text-slate-800">
                  সকল প্রিমিয়াম টুলের ফুল অ্যাক্সেস
                </span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>আনলিমিটেড OMR ও প্রশ্নপত্র জেনারেট</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>অনলাইন পরীক্ষা ও অটো মার্কশিট</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheck className="text-emerald-600 w-3.5 h-3.5 shrink-0" />
                <span>২৪/৭ প্রিমিয়াম ভিআইপি হেল্পলাইন সাপোর্ট</span>
              </li>
            </ul>
          </div>

          <div className="pt-6">
            <Link
              href={`/payment?scope=teacher_subscription&plan=YEARLY&packageName=${encodeURIComponent(
                "টিচার পোর্টাল — বাৎসরিক প্রো প্ল্যান (YEARLY)",
              )}&amount=299&returnUrl=${encodeURIComponent("/teacher/subscription")}`}
              className="w-full py-2.5 rounded-xl bg-[#0d6efd] hover:bg-slate-800 text-white font-black text-xs transition-colors shadow-md flex items-center justify-center gap-1.5"
            >
              <span>বার্ষিক প্ল্যান নিন (৳২৯৯)</span>
              <FaArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Subscription Policy matching SRS Page 3 */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
        <h3 className="text-sm sm:text-base font-black text-slate-800 mb-3 flex items-center gap-2">
          <FaShieldHalved className="text-emerald-600 w-4 h-4" />
          <span>সাবস্ক্রিপশন নীতিমালা ও নিশ্চয়তা (Subscription Policy)</span>
        </h3>
        <ul className="space-y-2 text-xs text-slate-600 font-medium leading-relaxed list-disc list-inside">
          <li>
            প্রত্যেক অনুমোদিত শিক্ষক প্রথম <strong>৩ মাস সম্পূর্ণ ফ্রি</strong>{" "}
            ব্যবহার করতে পারবেন।
          </li>
          <li>ট্রায়াল শুরু হবে Institution Onboarding সম্পন্ন হওয়ার পর।</li>
          <li>
            ৩ মাস পর পেইড সাবস্ক্রিপশন নিতে হবে। ট্রায়াল শেষ হলে Premium Tools
            লক হবে, তবে শিক্ষক লগইন করতে পারবেন এবং পূর্বের তৈরি প্রশ্ন বা ওএমআর
            দেখতে পারবেন।
          </li>
          <li>
            <strong>
              কোনো পুরোনো প্রশ্নপত্র, ফলাফল বা OMR ডেটা কখনোই মুছে ফেলা হবে না।
            </strong>
          </li>
          <li>
            ব্যবহারকারীর সম্মতি ছাড়া স্বয়ংক্রিয়ভাবে কোনো টাকা কাটা যাবে না।
          </li>
        </ul>
      </div>
    </div>
  );
}
