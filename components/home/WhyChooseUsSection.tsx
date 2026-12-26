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

const TEACHER_WHY_US_ITEMS: LandingWhyUsItem[] = [
  {
    id: 'why-teacher-1',
    title: '১ ক্লিকে প্রশ্ন তৈরি ও QR শেয়ার',
    description:
      'প্লে–১০ম শ্রেণির NCTB প্রশ্নব্যাংক বা নিজস্ব ডেটাবেজ থেকে মুহূর্তেই প্রিন্ট-রেডি প্রশ্নপত্র ও QR কোড তৈরি করুন।',
    icon: 'plus',
  },
  {
    id: 'why-teacher-2',
    title: 'স্মার্ট OMR ও ক্যামেরা মূল্যায়ন',
    description:
      '২০–১০০ প্রশ্নের A4 OMR ফর্ম প্রিন্ট করুন এবং মোবাইল ক্যামেরা বা ছবি দিয়ে নির্ভুলভাবে খাতা চেক করুন।',
    icon: 'omr',
  },
  {
    id: 'why-teacher-3',
    title: 'ক্লাসরুম স্মার্টবোর্ড ও প্রশ্নব্যাংক',
    description:
      'বড় স্ক্রিনে লাইভ MCQ স্লাইড, টাইমার, ড্রয়িং টুলস ব্যবহার করুন এবং নিজস্ব প্রতিষ্ঠানের প্রশ্নব্যাংক সংরক্ষণ করুন।',
    icon: 'tv',
  },
  {
    id: 'why-teacher-4',
    title: 'অফিশিয়াল PDF ও ডকুমেন্টস টুলস',
    description:
      'প্রতিষ্ঠানের লোগো ওয়াটারমার্ক, পাসওয়ার্ড প্রোটেকশন, A4 বুকলেট মেকার এবং প্রশংসাপত্র ও টিসি প্রিন্ট সুবিধা।',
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

  const combinedList = [...whyUsList, ...TEACHER_WHY_US_ITEMS];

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
          শিক্ষার্থী, অভিভাবক ও শিক্ষকদের প্রথম পছন্দ?
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          প্লে থেকে ১০ম শ্রেণির আধুনিক স্কুল ম্যানেজমেন্ট, অনলাইন ভর্তি, QR আইডি/সনদপত্র, ফলাফল ও শিক্ষকদের স্মার্ট ডিজিটাল টুলসের পূর্ণাঙ্গ প্ল্যাটফর্ম।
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

