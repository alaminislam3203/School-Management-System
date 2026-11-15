import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  FaScaleBalanced,
  FaFileContract,
  FaBookOpen,
  FaMoneyCheckDollar,
  FaArrowRotateLeft,
  FaCircleCheck,
  FaPhone,
  FaEnvelope,
  FaLocationDot,
  FaChevronRight,
  FaArrowLeft,
  FaTriangleExclamation,
} from "react-icons/fa6";

export const metadata: Metadata = {
  title: "শর্তাবলী ও নিয়মাবলী (Terms and Conditions) — শিক্ষানোভা একাডেমি",
  description:
    "শিক্ষানোভা একাডেমির অফিশিয়াল ব্যবহারের শর্তাবলী ও নিয়মাবলী। প্ল্যাটফর্ম, কুইজ ও শিট পারচেজের যাবতীয় আইনি দিক ও নির্দেশিকা।",
};

export default function TermsAndConditionsPage() {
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
          <span className="text-[#C8102E] font-bold">শর্তাবলী ও নিয়মাবলী</span>
        </div>

        {/* Header Hero Card */}
        <div className="bg-gradient-to-r from-[#0A1E3C] via-[#0F284E] to-[#C8102E] rounded-2xl sm:rounded-3xl p-4 sm:p-7 md:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-4 sm:translate-x-8 -translate-y-4 sm:-translate-y-8 opacity-10 pointer-events-none">
            <FaScaleBalanced className="w-32 sm:w-48 md:w-64 h-32 sm:h-48 md:h-64 text-white" />
          </div>

          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/15 text-white text-[10px] sm:text-xs font-bold backdrop-blur-xs border border-white/20 w-fit">
              <FaFileContract className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-cyan-300" />
              <span>আইনি ও একাডেমিক নির্দেশিকা</span>
            </div>
            <h1 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
              শর্তাবলী ও নিয়মাবলী (Terms & Conditions)
            </h1>
            <p className="text-[11px] sm:text-xs md:text-sm text-slate-200 max-w-2xl leading-relaxed sm:leading-relaxed">
              শিক্ষানোভা একাডেমি প্ল্যাটফর্ম এবং এর সকল ডিজিটাল সেবা (কুইজ,
              রেজাল্ট, শিট ও হ্যান্ডনোট) ব্যবহারের পূর্বে অনুগ্রহ করে এই
              শর্তাবলী মনোযোগ সহকারে পড়ুন। ওয়েবসাইটটি ব্যবহারের মাধ্যমে আপনি এই
              শর্তাবলীতে সম্মতি প্রদান করছেন।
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
                <FaFileContract className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ১. সাধারণ শর্তাবলী ও সম্মতি
              </h2>
            </div>
            <p>
              এই ওয়েবসাইটটি শিক্ষানোভা একাডেমি কর্তৃক পরিচালিত। এখানে "আমরা",
              "আমাদের" বা "কর্তৃপক্ষ" বলতে শিক্ষানোভা একাডেমিকে বোঝানো হয়েছে এবং
              "আপনি" বা "ব্যবহারকারী" বলতে প্ল্যাটফর্মে প্রবেশকারী শিক্ষার্থী বা
              অভিভাবককে বোঝানো হয়েছে। এই ওয়েবসাইটের যেকোনো অংশ ব্যবহারের মাধ্যমে
              আপনি সকল শর্ত মেনে নিচ্ছেন বলে গণ্য হবে।
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <FaCircleCheck className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ২. ব্যবহারকারী অ্যাকাউন্ট ও নিরাপত্তা
              </h2>
            </div>
            <p>
              কুইজে অংশগ্রহণ বা শিট কিনতে ব্যবহারকারীকে সঠিক নাম, মোবাইল নম্বর ও
              প্রয়োজনীয় তথ্য দিয়ে অ্যাকাউন্ট খুলতে হবে।
            </p>
            <div className="space-y-1.5 text-slate-600 pl-2">
              <p>
                • আপনার অ্যাকাউন্টের ইউজারনেম ও পাসওয়ার্ডের গোপনীয়তা রক্ষার
                পূর্ণ দায়িত্ব আপনার নিজের।
              </p>
              <p>
                • কোনো অননুমোদিত ব্যক্তি আপনার অ্যাকাউন্ট ব্যবহার করলে
                তাৎক্ষণিকভাবে কর্তৃপক্ষকে অবহিত করতে হবে।
              </p>
              <p>
                • ভুয়া তথ্য প্রদান বা অন্যের পরিচয় ব্যবহার করে অ্যাকাউন্ট তৈরি
                করা সম্পূর্ণ নিষিদ্ধ।
              </p>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <FaBookOpen className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ৩. মেধা সম্পত্তি ও কনটেন্ট কপিরাইট
              </h2>
            </div>
            <p>
              শিক্ষানোভা প্ল্যাটফর্মের অন্তর্ভুক্ত সকল ডিজিটাল কনটেন্ট—যেমন
              অধ্যায়ভিত্তিক শিট, হ্যান্ডনোট, কুইজ প্রশ্নাবলি, অডিও/ভিডিও ক্লাস,
              ছবি এবং লোগো শিক্ষানোভা একাডেমির নিজস্ব বৌদ্ধিক সম্পদ
              (Intellectual Property)।
            </p>
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-xs">
                <FaTriangleExclamation className="w-4 h-4 text-[#C8102E] shrink-0" />
                <span>কপিরাইট লঙ্ঘন সতর্কতা:</span>
              </div>
              <p className="text-xs leading-relaxed">
                অনুমোদিত শিট বা কনটেন্ট ডাউনলোড করে বাণিজ্যিক উদ্দেশ্যে বিক্রি
                করা, জনসমক্ষে অবৈধভাবে প্রচার বা পাইরেসি করা কপিরাইট আইনের
                পরিপন্থী এবং আইনত দণ্ডনীয় অপরাধ।
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#C8102E] flex items-center justify-center shrink-0">
                <FaMoneyCheckDollar className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ৪. পেমেন্ট ও সার্ভিস অ্যাক্টিভেশন নিয়মাবলী
              </h2>
            </div>
            <p>
              পেইড মডেল টেস্ট, অধ্যায়ভিত্তিক কুইজ বা শিট কিনতে শিক্ষার্থীদের
              নির্ধারিত পেমেন্ট গেটওয়ে (বিকাশ, নগদ, রকেট বা উপায়)-এর মাধ্যমে ফি
              পরিশোধ করতে হবে:
            </p>
            <div className="space-y-2 text-slate-600 pl-2">
              <p>
                • টাকা পাঠানোর পর পাওয়া সঠিক Transaction ID (TrxID) এবং প্রেরকের
                মোবাইল নম্বর সাবমিট করতে হবে।
              </p>
              <p>
                • সাবমিট করার পর রিকোয়েস্টটি <b>"অপেক্ষমাণ (PENDING)"</b>{" "}
                অবস্থায় থাকবে।
              </p>
              <p>
                • অ্যাডমিন প্যানেল থেকে ব্যাংক বা মোবাইল স্টেটমেন্ট যাচাই করে
                অনুমোদন (APPROVED) প্রদান করার সাথে সাথে টেস্ট বা শিট
                স্বয়ংক্রিয়ভাবে আনলক হবে।
              </p>
              <p>
                • কোনো অবস্থাতেই ভুয়া বা অন্যের TrxID সাবমিট করা যাবে না। বারবার
                ভুয়া TrxID দিলে অ্যাকাউন্ট স্থায়ীভাবে ব্যান করা হতে পারে।
              </p>
            </div>
          </section>

          {/* Section 5 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <FaArrowRotateLeft className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ৫. রিফান্ড ও রিটার্ন নীতি (Refund Policy)
              </h2>
            </div>
            <p>
              যেহেতু আমাদের সেবাগুলো ডিজিটাল কনটেন্ট (পিডিএফ হ্যান্ডনোট ও অনলাইন
              কুইজ), একবার সফলভাবে সার্ভিস আনলক ও অ্যাক্সেস পেয়ে যাওয়ার পর তা
              কোনো অবস্থাতেই ফেরতযোগ্য বা রূপান্তরযোগ্য নয়।
            </p>
            <p className="text-slate-600">
              তবে কারিগরি কোনো জটিলতার কারণে যদি আপনার পেমেন্ট গৃহীত হয়েও সেবা
              আনলক না হয়, তবে আমাদের হেল্পলাইনে লেনদেনের প্রমাণপত্রসহ জানালে ২৪
              ঘণ্টার মধ্যে যাচাইপূর্বক সেবা সচল অথবা পেমেন্ট রিফান্ড করে দেওয়া
              হবে।
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2.5 text-[#0A1E3C]">
              <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                <FaScaleBalanced className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black">
                ৬. কুইজ ও পরীক্ষার সততা রক্ষা
              </h2>
            </div>
            <p>
              অনলাইন মডেল টেস্ট ও কুইজে অংশ নেওয়ার সময় সততা ও নিয়ম মেনে পরীক্ষা
              দেওয়া প্রত্যাশিত। মেধা তালিকা ও লিডারবোর্ডের স্বচ্ছতা বজায় রাখতে
              সিস্টেম কারসাজি বা স্ক্রিপ্ট ব্যবহারের প্রমাণ পেলে ফলাফল বাতিল বলে
              গণ্য হবে।
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <h2 className="text-base sm:text-lg font-black text-[#0A1E3C]">
              ৭. সেবার প্রাপ্যতা ও সিস্টেম রক্ষণাবেক্ষণ
            </h2>
            <p>
              আমরা ২৪/৭ নিরবচ্ছিন্ন সেবা প্রদানে প্রতিশ্রুতিবদ্ধ। তবে সার্ভার
              রক্ষণাবেক্ষণ, সফটওয়্যার আপডেট বা ইন্টারনেট নেটওয়ার্ক বিঘ্নিত হওয়ার
              কারণে সাময়িকভাবে প্ল্যাটফর্ম অ্যাক্সেসে সাময়িক বিলম্ব বা ব্যাঘাত
              ঘটতে পারে।
            </p>
          </section>

          {/* Section 8 */}
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <h2 className="text-base sm:text-lg font-black text-[#0A1E3C]">
              ৮. আইনগত এখতিয়ার (Governing Law)
            </h2>
            <p>
              এই ব্যবহারের শর্তাবলী গণপ্রজাতন্ত্রী বাংলাদেশের প্রচলিত আইন
              অনুসারে পরিচালিত হবে এবং যেকোনো বিরোধ নিষ্পত্তিতে নীলফামারী
              আদালতের এখতিয়ার প্রযোজ্য হবে।
            </p>
          </section>

          {/* Help Desk Footer Contact */}
          <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 mt-8">
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              শর্তাবলী সংক্রান্ত যেকোনো অনুসন্ধান বা সহায়তায়:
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
