import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  FaShieldHalved,
  FaLock,
  FaUserShield,
  FaFileInvoiceDollar,
  FaDatabase,
  FaCircleCheck,
  FaPhone,
  FaEnvelope,
  FaLocationDot,
  FaChevronRight,
  FaArrowLeft,
} from "react-icons/fa6";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতিমালা (Privacy Policy) — শিক্ষানোভা একাডেমি",
  description:
    "শিক্ষানোভা একাডেমির অফিশিয়াল গোপনীয়তা ও সুরক্ষা নীতিমালা। শিক্ষার্থী ও অভিভাবকদের তথ্যের সর্বোচ্চ গোপনীয়তা এবং নিরাপত্তা নিশ্চিতকরণ।",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pt-3 sm:pt-6 pb-12 sm:pb-16">
      <div className="max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
          <Link
            href="/"
            className="hover:text-[#C8102E] transition-colors flex items-center gap-1"
          >
            <FaArrowLeft className="w-2.5 h-2.5" />
            <span>হোম</span>
          </Link>
          <FaChevronRight className="w-2 h-2 text-slate-300" />
          <span className="text-[#C8102E] font-bold">গোপনীয়তা নীতিমালা</span>
        </div>

        {/* Header Hero Card */}
        <div className="bg-gradient-to-r from-[#0A1E3C] via-[#0F284E] to-[#C8102E] rounded-2xl sm:rounded-3xl p-4 sm:p-7 md:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-4 sm:translate-x-8 -translate-y-4 sm:-translate-y-8 opacity-10 pointer-events-none">
            <FaShieldHalved className="w-32 sm:w-48 md:w-64 h-32 sm:h-48 md:h-64 text-white" />
          </div>

          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/15 text-white text-[10px] sm:text-xs font-bold backdrop-blur-xs border border-white/20 w-fit">
              <FaLock className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-cyan-300" />
              <span>নিরাপদ ও নির্ভরযোগ্য প্ল্যাটফর্ম</span>
            </div>
            <h1 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
              গোপনীয়তা নীতিমালা (Privacy Policy)
            </h1>
            <p className="text-[11px] sm:text-xs md:text-sm text-slate-200 max-w-2xl leading-relaxed sm:leading-relaxed">
              শিক্ষানোভা একাডেমিতে শিক্ষার্থী ও অভিভাবকদের তথ্যের গোপনীয়তা ও
              নিরাপত্তা বজায় রাখা আমাদের সর্বোচ্চ অগ্রাধিকার। আমাদের ওয়েবসাইট ও
              ডিজিটাল সেবা ব্যবহারের ক্ষেত্রে আপনার তথ্যের সুরক্ষা নিশ্চিত করতে
              এই নীতিমালা কার্যকর।
            </p>
            <div className="pt-0.5 sm:pt-2 text-[10px] sm:text-[11px] text-slate-300 font-mono">
              সর্বশেষ হালনাগাদ: ১৫ নভেম্বর, ২০২৬
            </div>
          </div>
        </div>

        {/* Content Body Container */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 md:p-10 border border-slate-200/80 shadow-xs space-y-6 sm:space-y-8 text-xs sm:text-sm leading-relaxed text-slate-700">
          {/* Section 1 */}
          <section className="space-y-3">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <FaDatabase className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ১. আমরা যে সকল তথ্য সংগ্রহ করি
              </h2>
            </div>
            <p>
              শিক্ষানোভা প্ল্যাটফর্মে রেজিস্ট্রেশন, কুইজ পরীক্ষায় অংশগ্রহণ,
              রেজাল্ট অনুসন্ধান অথবা ডিজিটাল শিট কেনার সময় আমরা নিচের তথ্যগুলো
              সংগ্রহ করতে পারি:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <li className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <FaCircleCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>শিক্ষার্থীর পূর্ণ নাম ও মোবাইল নম্বর</span>
              </li>
              <li className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <FaCircleCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>শ্রেণি, রোল নম্বর ও একাডেমিক গ্রুপ</span>
              </li>
              <li className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <FaCircleCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>ইমেইল অ্যাড্রেস ও পাসওয়ার্ড (এনক্রিপ্টেড)</span>
              </li>
              <li className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <FaCircleCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>পেমেন্ট সংক্রান্ত TrxID ও প্রেরকের নম্বর</span>
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <FaUserShield className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ২. সংগৃহীত তথ্যের ব্যবহার
              </h2>
            </div>
            <p>
              আপনার সংগৃহীত তথ্য শুধুমাত্র আমাদের একাডেমিক ও ডিজিটাল সেবা
              পরিচালনার উদ্দেশ্যে ব্যবহৃত হয়:
            </p>
            <div className="space-y-2 text-slate-600 pl-2">
              <p>
                • শিক্ষার্থী প্রোফাইল তৈরি ও অ্যাকাউন্ট সিকিউরিটি বজায় রাখতে।
              </p>
              <p>
                • অনলাইন মডেল টেস্ট ও কুইজের ফলাফল মূল্যায়ন এবং মেধা তালিকা
                প্রকাশ করতে।
              </p>
              <p>
                • হ্যান্ডনোট ও পেইড মডেল টেস্টের পেমেন্ট ভেরিফিকেশন ও সেবা আনলক
                করতে।
              </p>
              <p>
                • গুরুত্বপূর্ণ একাডেমিক নোটিশ, পরীক্ষার রুটিন ও রেজাল্ট আপডেট
                এসএমএস বা বিজ্ঞপ্তির মাধ্যমে জানাতে।
              </p>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#C8102E] flex items-center justify-center shrink-0">
                <FaFileInvoiceDollar className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ৩. পেমেন্ট ও লেনদেনের তথ্যের নিরাপত্তা
              </h2>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-amber-950 space-y-2">
              <p className="font-bold">গুরুত্বপূর্ণ আর্থিক নিরাপত্তা ঘোষণা:</p>
              <p className="text-xs sm:text-sm leading-relaxed">
                শিক্ষানোভা কখনোই আপনার বিকাশ, নগদ, রকেট বা উপায় অ্যাকাউন্টের পিন
                (PIN), ওটিপি (OTP) বা কোনো পাসওয়ার্ড জানতে চায় না বা সংরক্ষণ করে
                না। আপনি শুধুমাত্র নির্ধারিত হেল্পলাইন নম্বরে সেন্ড মানি বা
                পেমেন্ট করে প্রাপ্ত Transaction ID (TrxID) দিয়ে প্যাকেজ আনলক
                রিকোয়েস্ট পাঠাবেন।
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <FaLock className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ৪. তথ্যের তৃতীয় পক্ষের সাথে শেয়ার না করা (Non-Disclosure)
              </h2>
            </div>
            <p>
              আমরা কোনো অবস্থাতেই শিক্ষার্থী বা অভিভাবকের ব্যক্তিগত ও যোগাযোগের
              তথ্য কোনো তৃতীয় পক্ষের কাছে বিক্রয়, ভাড়া বা বাণিজ্যিক উদ্দেশ্যে
              হস্তান্তর করি না। দেশের প্রচলিত আইন অনুযায়ী সরকারি নিরাপত্তা
              সংস্থা কর্তৃক আইনি বাধ্যবাধকতা ছাড়া সমস্ত তথ্য কঠোরভাবে সুরক্ষিত
              থাকে।
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
                <FaShieldHalved className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ৫. ব্রাউজার স্টোরেজ ও কুকিজ (Cookies)
              </h2>
            </div>
            <p>
              শিক্ষার্থীর ব্রাউজিং সেশন সচল রাখতে, লগইন তথ্য মনে রাখতে এবং কুইজ
              চলাকালীন টাইমার ও উত্তরের নিরবচ্ছিন্ন অবস্থা বজায় রাখতে ব্রাউজারের
              লোকাল স্টোরেজ (LocalStorage) ও নিরাপদ সেশন কুকিজ ব্যবহার করা হয়।
              আপনি চাইলে যেকোনো সময় আপনার ব্রাউজার ক্যাশ ও কুকিজ ক্লিয়ার করতে
              পারেন।
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <FaCircleCheck className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ৬. শিক্ষার্থীর অধিকার ও তথ্য সংশোধন
              </h2>
            </div>
            <p>
              আপনার সংরক্ষিত তথ্যে কোনো ভুল থাকলে অথবা প্রোফাইল সংক্রান্ত তথ্য
              হালনাগাদ করার প্রয়োজন হলে আপনি সরাসরি আমাদের অ্যাডমিন বা সাপোর্ট
              সেন্টারে যোগাযোগ করে তথ্য সংশোধন করতে পারবেন।
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <h2 className="text-base sm:text-lg font-black text-[#0A1E3C]">
              ৭. নীতিমালার পরিবর্তন ও পরিমার্জন
            </h2>
            <p>
              শিক্ষা নোভা কর্তৃপক্ষ প্রয়োজনে যেকোনো সময় এই গোপনীয়তা নীতিমালায়
              পরিবর্তন বা পরিমার্জন করার অধিকার সংরক্ষণ করে। নীতিমালায় কোনো
              পরিবর্তন আনা হলে তা এই পেইজে নোটিশ আকারে জানানো হবে।
            </p>
          </section>

          {/* Contact Box */}
          <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 mt-8">
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              গোপনীয়তা সংক্রান্ত যেকোনো প্রশ্ন বা সহযোগিতায়:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-semibold text-slate-700">
              <a
                href="tel:01712592519"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#C8102E] transition"
              >
                <FaPhone className="w-3.5 h-3.5 text-[#C8102E]" />
                <span>০১৭১২৫৯২৫১৯</span>
              </a>
              <a
                href="mailto:shikkhanova@gmail.com"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#C8102E] transition truncate"
              >
                <FaEnvelope className="w-3.5 h-3.5 text-blue-600" />
                <span className="truncate">shikkhanova@gmail.com</span>
              </a>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200">
                <FaLocationDot className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">জুম্মাপাড়া, নীলফামারী সদর</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
