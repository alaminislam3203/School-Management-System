'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  FaLaptopCode,
  FaChalkboardUser,
  FaBookBookmark,
  FaUsersViewfinder,
  FaFileSignature,
  FaCommentSms,
  FaChartPie,
  FaWindowMaximize,
  FaPlus,
  FaSquareCheck,
  FaTv,
  FaDatabase,
  FaFileShield,
  FaBookOpen,
  FaQrcode,
  FaBuildingColumns,
  FaGraduationCap,
} from 'react-icons/fa6';

interface ServiceItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: any;
  href?: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'srv-1',
    title: 'অফলাইন/অনলাইন প্রোগ্রাম',
    subtitle: 'সরাসরি ক্লাসরুম ও ডিজিটাল লাইভ ক্লাস',
    icon: FaLaptopCode,
    href: '/videos',
  },
  {
    id: 'srv-2',
    title: 'মেধাবী ও অভিজ্ঞ শিক্ষক',
    subtitle: 'বিষয়ভিত্তিক অভিজ্ঞ শিক্ষকমণ্ডলী দ্বারা পাঠদান',
    icon: FaChalkboardUser,
    href: '/about',
  },
  {
    id: 'srv-3',
    title: 'মানসম্মত স্টাডি ম্যাটেরিয়ালস',
    subtitle: 'অধ্যায়ভিত্তিক রঙিন হ্যান্ডনোট ও স্পেশাল শিট',
    icon: FaBookBookmark,
    href: '/pdfs',
  },
  {
    id: 'srv-4',
    title: 'কনসেপ্ট বেইজড ক্লাস',
    subtitle: 'মৌলিক বেসিক ক্লিয়ার ও প্রয়োগমূলক শিক্ষাদান',
    icon: FaUsersViewfinder,
    href: '/videos',
  },
  {
    id: 'srv-5',
    title: 'ইউনিক এক্সাম সিস্টেম',
    subtitle: 'সাপ্তাহিক, মাসিক ও বিশেষ মডেল টেস্ট পরীক্ষা',
    icon: FaFileSignature,
    href: '/quiz',
  },
  {
    id: 'srv-6',
    title: 'AUTO SMS রেজাল্ট',
    subtitle: 'পরীক্ষা শেষে অভিভাবকের ফোনে স্বয়ংক্রিয় রেজাল্ট SMS',
    icon: FaCommentSms,
    href: '/results',
  },
  {
    id: 'srv-7',
    title: 'এক্সাম এনালাইসিস রিপোর্ট',
    subtitle: 'মার্কশিট, জিপিএ ও সাবজেক্টভিত্তিক দুর্বলতা বিশ্লেষণ',
    icon: FaChartPie,
    href: '/results',
  },
  {
    id: 'srv-8',
    title: 'বেস্ট স্টুডেন্ট পোর্টাল',
    subtitle: 'রোল হাজিরা, ফলাফল ও ডিজিটাল রিসোর্স ম্যানেজমেন্ট',
    icon: FaWindowMaximize,
    href: '/login',
  },
];

const TEACHER_SERVICES: ServiceItem[] = [
  {
    id: 'tsrv-1',
    title: '১ ক্লিকে প্রশ্ন তৈরি',
    subtitle: '৪র্থ–১২শ শ্রেণির NCTB প্রশ্নব্যাংক থেকে প্রশ্ন তৈরি',
    icon: FaPlus,
    href: '/teacher/new-question',
  },
  {
    id: 'tsrv-2',
    title: 'A4 OMR শীট মেকার',
    subtitle: '২০–১০০ প্রশ্নের বাংলা/ইংরেজি OMR ফর্ম প্রিন্ট',
    icon: FaQrcode,
    href: '/teacher/omr',
  },
  {
    id: 'tsrv-3',
    title: 'ক্যামেরা OMR মূল্যায়ন',
    subtitle: 'মোবাইল ক্যামেরায় দ্রুত ও নির্ভুল খাতা চেকিং',
    icon: FaSquareCheck,
    href: '/teacher/omr/evaluate',
  },
  {
    id: 'tsrv-4',
    title: 'ক্লাসরুম স্মার্টবোর্ড',
    subtitle: 'লাইভ MCQ স্লাইড, টাইমার ও ড্রয়িং টুলস',
    icon: FaTv,
    href: '/teacher/smartboard',
  },
  {
    id: 'tsrv-5',
    title: 'পার্সোনাল ডেটাবেজ',
    subtitle: 'নিজের প্রতিষ্ঠানের প্রশ্ন ও ব্যাচ সংরক্ষণ',
    icon: FaDatabase,
    href: '/teacher/personal-database',
  },
  {
    id: 'tsrv-6',
    title: 'অনলাইন ব্যাচ পরীক্ষা',
    subtitle: 'শিক্ষার্থীদের ইনভাইট করে অনলাইন ও অফলাইন এক্সাম',
    icon: FaFileSignature,
    href: '/teacher/exams',
  },
  {
    id: 'tsrv-7',
    title: 'PDF Protect ও Watermark',
    subtitle: 'প্রতিষ্ঠানের লোগো ওয়াটারমার্ক ও পাসওয়ার্ড সুরক্ষা',
    icon: FaFileShield,
    href: '/teacher/pdf-tools/protect',
  },
  {
    id: 'tsrv-8',
    title: 'PDF to Booklet ও ৯০ দিন ট্রায়াল',
    subtitle: 'প্রতিষ্ঠানের প্রোফাইল ও বুকলেট মেকার সুবিধা',
    icon: FaBuildingColumns,
    href: '/teacher/pdf-tools/booklet',
  },
];

export default function FeaturesGrid() {
  const [audienceTab, setAudienceTab] = useState<'student' | 'teacher'>('student');
  const activeItems = audienceTab === 'student' ? SERVICES : TEACHER_SERVICES;

  return (
    <section
      suppressHydrationWarning
      className="w-screen relative left-1/2 -translate-x-1/2 py-12 sm:py-16 lg:py-20 overflow-hidden bg-gradient-to-b from-rose-50/50 via-white to-slate-50/60 border-y border-rose-100/70 select-none"
    >
      {/* Background Decorative Faint Shapes */}
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-red-100/30 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-100/20 blur-3xl pointer-events-none" />

      <div className="max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0A1E3C] tracking-tight">
            অন্যান্য সব <span className="text-[#C8102E]">সেবা পরিক্রমা</span>
          </h2>

          {/* Center Accent Line */}
          <div className="flex items-center justify-center gap-1.5 pt-1">
            <div className="w-9 h-[3px] bg-[#0d6efd] rounded-full" />
            <div className="w-3 h-[6px] bg-[#0d6efd] rounded-xs" />
            <div className="w-9 h-[3px] bg-[#0d6efd] rounded-full" />
          </div>

          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto pt-1 font-medium">
            {audienceTab === 'student'
              ? 'শিক্ষার্থী ও অভিভাবকদের জন্য শিক্ষা নোভা একাডেমির আধুনিক ও প্রযুক্তিনির্ভর একাডেমিক সেবাসমূহ'
              : 'স্কুল, কলেজ ও কোচিং পরিচালকদের জন্য প্রশ্ন তৈরি, OMR মূল্যায়ন ও PDF ম্যানেজমেন্টের স্মার্ট টুলস'}
          </p>

          {/* Audience Switcher Tabs */}
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/90 mt-2">
            <button
              type="button"
              onClick={() => setAudienceTab('student')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                audienceTab === 'student'
                  ? 'bg-[#C8102E] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FaGraduationCap className="w-3.5 h-3.5" />
              <span>শিক্ষার্থী ও অভিভাবক সুবিধা</span>
            </button>
            <button
              type="button"
              onClick={() => setAudienceTab('teacher')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                audienceTab === 'teacher'
                  ? 'bg-[#051e36] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FaBookOpen className="w-3.5 h-3.5 text-emerald-400" />
              <span>শিক্ষক ও প্রতিষ্ঠান সুবিধা</span>
            </button>
          </div>
        </div>

        {/* 8-Card Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
          {activeItems.map((item) => {
            const Icon = item.icon;
            const isTeacherMode = audienceTab === 'teacher';
            const content = (
              <div
                className={`group h-full bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-[0_4px_20px_rgba(15,23,42,0.04)] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center text-center space-y-3 cursor-pointer border ${
                  isTeacherMode
                    ? 'border-slate-200/90 hover:border-[#051e36]/40 hover:shadow-[0_10px_30px_rgba(5,30,54,0.12)]'
                    : 'border-red-100/70 hover:border-[#C8102E]/40 hover:shadow-[0_10px_30px_rgba(200,16,46,0.12)]'
                }`}
              >
                <div
                  className={`w-13 h-13 sm:w-16 sm:h-16 rounded-2xl text-white flex items-center justify-center text-xl sm:text-2xl shadow-md group-hover:scale-110 group-hover:rotate-2 transition-transform duration-300 ${
                    isTeacherMode
                      ? 'bg-gradient-to-br from-[#051e36] via-[#0F2C59] to-[#059669]'
                      : 'bg-gradient-to-br from-[#FF334B] via-[#E11333] to-[#C8102E]'
                  }`}
                >
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>

                <div className="space-y-1">
                  <h3
                    className={`text-xs sm:text-sm md:text-base font-bold transition-colors leading-snug ${
                      isTeacherMode
                        ? 'text-[#051e36] group-hover:text-emerald-700'
                        : 'text-[#0A1E3C] group-hover:text-[#C8102E]'
                    }`}
                  >
                    {item.title}
                  </h3>
                  {item.subtitle && (
                    <p className="hidden sm:block text-[11px] text-slate-500 leading-snug">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </div>
            );

            if (item.href) {
              return (
                <Link key={item.id} href={item.href} className="block h-full">
                  {content}
                </Link>
              );
            }

            return (
              <div key={item.id} className="h-full">
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
