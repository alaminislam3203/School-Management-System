'use client';

import React, { useState, useEffect } from 'react';
import {
  LandingWhyUsItem,
  DEFAULT_LANDING_CONTENT,
  getStoredLandingContent,
} from '@/lib/defaultLandingContent';
import {
  FaChartPie,
  FaBookBookmark,
  FaUserShield,
  FaAward,
  FaLightbulb,
  FaPlus,
  FaSquareCheck,
  FaTv,
  FaFileShield,
} from 'react-icons/fa6';

const SCHOOL_GUARDIAN_WHY_US_ITEMS: LandingWhyUsItem[] = [
  {
    id: 'why-school-1',
    title: 'অভিজ্ঞ শিক্ষকমণ্ডলী ও যত্নশীল পাঠদান',
    description:
      'প্লে থেকে ১০ম শ্রেণি পর্যন্ত বিষয়ভিত্তিক দক্ষ ও অভিজ্ঞ শিক্ষক-শিক্ষিকার মাধ্যমে আনন্দদায়ক ও মানসম্মত শ্রেণিকক্ষ পাঠদান।',
    icon: 'plus',
  },
  {
    id: 'why-school-2',
    title: 'সাপ্তাহিক ও মাসিক নিয়মিত মূল্যায়ন',
    description:
      'প্রতিটি শ্রেণির নিয়মিত সাপ্তাহিক, মাসিক ও অর্ধ-বার্ষিক পরীক্ষার মাধ্যমে শিক্ষার্থীর মেধা, লেখা ও প্রস্তুতি যাচাই।',
    icon: 'omr',
  },
  {
    id: 'why-school-3',
    title: 'নিরাপদ ক্যাম্পাস ও সুশৃঙ্খল পরিবেশ',
    description:
      'নিরাপদ ও পরিচ্ছন্ন ক্যাম্পাস, শৃঙ্খলাবদ্ধ একাডেমিক পরিবেশ এবং নৈতিক ও মানবিক মূল্যবোধের সমন্বিত শিক্ষা।',
    icon: 'tv',
  },
  {
    id: 'why-school-4',
    title: 'তাৎক্ষণিক নোটিশ ও অভিভাবক সংযোগ',
    description:
      'বিদ্যালয়ের সকল বিজ্ঞপ্তি, পরীক্ষার রুটিন, ছুটির খবর ও শিক্ষার্থীর অগ্রগতি তাৎক্ষণিকভাবে অভিভাবকের কাছে পৌঁছানো।',
    icon: 'shield',
  },
];

export default function WhyChooseUsSection() {
  const [whyUsList, setWhyUsList] = useState<LandingWhyUsItem[]>(DEFAULT_LANDING_CONTENT.whyUs);

  useEffect(() => {
    try {
      const stored = getStoredLandingContent();
      if (stored?.whyUs && Array.isArray(stored.whyUs)) {
        setWhyUsList(stored.whyUs);
      }
    } catch {}

    fetch('/api/landing', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data?.content?.whyUs && Array.isArray(data.content.whyUs)) {
          setWhyUsList(data.content.whyUs);
        }
      })
      .catch(() => {});
  }, []);

  const combinedList = [...whyUsList, ...SCHOOL_GUARDIAN_WHY_US_ITEMS];

  const getIcon = (idx: number) => {
    if (idx === 0) return <FaChartPie className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />;
    if (idx === 1) return <FaBookBookmark className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />;
    if (idx === 2) return <FaUserShield className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />;
    if (idx === 3) return <FaAward className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600" />;
    if (idx === 4) return <FaPlus className="w-4 h-4 sm:w-5 sm:h-5 text-sky-600" />;
    if (idx === 5) return <FaSquareCheck className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600" />;
    if (idx === 6) return <FaTv className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />;
    return <FaFileShield className="w-4 h-4 sm:w-5 sm:h-5 text-[#772B91]" />;
  };

  const getAccentGradient = (idx: number) => {
    if (idx === 0 || idx === 4) return 'from-blue-500/10 to-indigo-500/10 border-blue-200';
    if (idx === 1 || idx === 5) return 'from-emerald-500/10 to-teal-500/10 border-emerald-200';
    if (idx === 2 || idx === 6) return 'from-amber-500/10 to-orange-500/10 border-amber-200';
    return 'from-rose-500/10 to-red-500/10 border-rose-200';
  };

  return (
    <section className="space-y-6" suppressHydrationWarning>
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50/70 text-xs font-black border border-purple-200/70"
          style={{ color: 'var(--sn-primary, #772B91)' }}
        >
          <FaLightbulb className="w-3 h-3" />
          <span>আমাদের স্বাতন্ত্র্য ও বিশেষত্ব</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
          কেন{' '}
          <span style={{ color: 'var(--sn-primary, #772B91)' }}>
            নীলফামারী ক্যাডেট একাডেমি
          </span>{' '}
          শিক্ষার্থী ও অভিভাবকদের প্রথম পছন্দ?
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          প্লে থেকে ১০ম শ্রেণির আধুনিক স্কুল ম্যানেজমেন্ট, নিয়মিত পাঠদান, অনলাইন ভর্তি, ডিজিটাল হাজিরা ও ফলাফল ব্যবস্থাপনার নির্ভরযোগ্য শিক্ষাপ্রতিষ্ঠান।
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
        {combinedList.map((item, idx) => (
          <div
            key={item.id || idx}
            className={`bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 lg:p-6 border ${getAccentGradient(
              idx
            )} shadow-xs hover:shadow-xl transition-all duration-300 space-y-2.5 sm:space-y-3.5 flex flex-col justify-between group hover:-translate-y-1`}
          >
            <div className="space-y-2 sm:space-y-3">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                {getIcon(idx)}
              </div>
              <h3 className="text-xs sm:text-base font-black text-slate-800 group-hover:text-[var(--sn-primary,#772B91)] transition-colors leading-tight sm:leading-snug">
                {item.title}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed font-medium line-clamp-3 sm:line-clamp-none">
                {item.description}
              </p>
            </div>

            <div className="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-slate-400 group-hover:text-slate-600">
              <span>বৈশিষ্ট্য #{idx + 1}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

