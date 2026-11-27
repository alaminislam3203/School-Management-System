"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FaImages,
  FaExpand,
  FaXmark,
  FaArrowRight,
  FaCalendarDays,
  FaAward,
} from "react-icons/fa6";

export interface GalleryPhoto {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  date: string;
  imageUrl: string;
}

const CURATED_GALLERY_PHOTOS: GalleryPhoto[] = [
  // ─── Row 1 Photos ───
  {
    id: "hg-1",
    title: "কৃতি শিক্ষার্থীদের মাঝে বিশেষ সংবর্ধনা ও সনদপত্র প্রদান",
    subtitle: "বার্ষিক পরীক্ষায় ১ম স্থান ও জিপিএ ৫.০০ প্রাপ্ত মেধাবীদের সম্মাননা",
    categoryLabel: "সংবর্ধনা ও অ্যাওয়ার্ড",
    date: "নভেম্বর ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-2",
    title: "শ্রেণিকক্ষে আধুনিক মাল্টিমিডিয়া ও ডিজিটাল পাঠদান",
    subtitle: "৯ম ও ১০ম শ্রেণির বিজ্ঞান ও গণিত স্পেশাল ব্যাচ",
    categoryLabel: "ডিজিটাল ক্লাসরুম",
    date: "নভেম্বর ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-3",
    title: "মাসিক মেধা মূল্যায়ন ও নৈর্ব্যক্তিক মডেল টেস্ট পরীক্ষা",
    subtitle: "সুশৃঙ্খল পরিবেশে ৪র্থ থেকে দ্বাদশ শ্রেণির পূর্ণাঙ্গ পরীক্ষা গ্রহণ",
    categoryLabel: "মডেল টেস্ট ও মূল্যায়ন",
    date: "অক্টোবর ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-4",
    title: "শিক্ষার্থীদের নিয়ে মেধা বিকাশ ও কুইজ উৎসব",
    subtitle: "সাধারণ জ্ঞান ও বিষয়ভিত্তিক কুইজ প্রতিযোগিতায় বিজয়ীদের পুরস্কার",
    categoryLabel: "সহশিক্ষা ও প্রতিযোগিতা",
    date: "অক্টোবর ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-5",
    title: "এইচএসসি ও এসএসসি পরীক্ষার্থীদের দিকনির্দেশনামূলক সেশন",
    subtitle: "পরীক্ষার প্রস্তুতি, টাইম ম্যানেজমেন্ট ও বোর্ড পরীক্ষার স্পেশাল গাইডলাইন",
    categoryLabel: "স্পেশাল সেমিনার",
    date: "সেপ্টেম্বর ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-6",
    title: "আইসিটি ও কম্পিউটার প্রোগ্রামিং প্র্যাকটিক্যাল ল্যাব",
    subtitle: "একাদশ ও দ্বাদশ শ্রেণির শিক্ষার্থীদের বাস্তবমুখী আইসিটি ক্লাস",
    categoryLabel: "কম্পিউটার ল্যাব",
    date: "সেপ্টেম্বর ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80",
  },

  // ─── Row 2 Photos ───
  {
    id: "hg-7",
    title: "গ্রুপ স্টাডি ও বিশেষ প্রবলেম সলভিং সেশন",
    subtitle: "৭ম ও ৮ম শ্রেণির গণিত ও ইংরেজি বিষয়ের নিবিড় ওয়ান-টু-ওয়ান কেয়ার",
    categoryLabel: "গ্রুপ স্টাডি",
    date: "আগস্ট ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-8",
    title: "অভিভাবক সমাবেশ ও মতবিনিময় সম্মেলন",
    subtitle: "শিক্ষার্থীদের অগ্রগতি পর্যালোচনা ও ভবিষ্যৎ পরিকল্পনা বিষয়ক আলোচনা",
    categoryLabel: "অভিভাবক সমাবেশ",
    date: "আগস্ট ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-9",
    title: "বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতার বর্ণাঢ্য আয়োজন",
    subtitle: "শিক্ষার্থীদের শারীরিক ও মানসিক বিকাশে আনন্দমুখর উৎসব",
    categoryLabel: "সাংস্কৃতিক উৎসব",
    date: "জুলাই ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1526976668912-1a811878dd37?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-10",
    title: "শিক্ষক মণ্ডলীর আধুনিক প্রশিক্ষণ ও মূল্যায়ন কর্মশালা",
    subtitle: "গুণগত ও প্রযুক্তিনির্ভর পাঠদান কৌশল নিশ্চিতকরণে নিয়মিত ওয়ার্কশপ",
    categoryLabel: "শিক্ষক প্রশিক্ষণ",
    date: "জুলাই ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-11",
    title: "বিজ্ঞান মেলা ও শিক্ষার্থীদের উদ্ভাবনী প্রজেক্ট প্রদর্শনী",
    subtitle: "তরুণ ক্ষুদে বিজ্ঞানীদের নতুন নতুন রোবোটিক্স ও বিজ্ঞান উদ্ভাবন",
    categoryLabel: "বিজ্ঞান মেলা",
    date: "জুন ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "hg-12",
    title: "সফলভাবে উত্তীর্ণ শিক্ষার্থীদের সংবর্ধনা ও গ্র্যান্ড রিইউনিয়ন",
    subtitle: "শিক্ষা নোভা একাডেমির কৃতী সন্তানদের উৎসবমুখর পুনর্মিলনী",
    categoryLabel: "গ্র্যান্ড রিইউনিয়ন",
    date: "মে ২০২৬",
    imageUrl:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80",
  },
];

export default function HomeGallerySection() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>(CURATED_GALLERY_PHOTOS);
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);

  useEffect(() => {
    fetch("/api/gallery", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (
          data.photos &&
          Array.isArray(data.photos) &&
          data.photos.length >= 6
        ) {
          setPhotos(data.photos);
        }
      })
      .catch(() => {});
  }, []);

  // Split photos into 2 balanced rows for the bi-directional infinite marquee
  const half = Math.ceil(photos.length / 2);
  const row1Photos = photos.slice(0, half);
  const row2Photos = photos.slice(half);

  // Duplicate each row 3 times to ensure infinite smooth marquee loop without gaps
  const row1Loop = [...row1Photos, ...row1Photos, ...row1Photos];
  const row2Loop = [...row2Photos, ...row2Photos, ...row2Photos];

  return (
    <section className="relative py-10 sm:py-14 space-y-8 overflow-hidden">
      {/* Section Header */}
      <div className="text-center space-y-2 max-w-3xl mx-auto px-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-[#C8102E] text-xs font-bold border border-red-200">
          <FaAward className="w-3.5 h-3.5 text-[#C8102E]" />
          <span>শিক্ষা নোভা পরিবার • সাফল্যের স্মারক</span>
        </div>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0A1E3C] tracking-tight">
          আমাদের <span className="text-[#C8102E]">ফটো গ্যালারি</span>
        </h2>

        {/* Accent Line (━━━ ■ ━━━) */}
        <div className="flex items-center justify-center gap-1.5 pt-1">
          <div className="w-10 h-[3px] bg-[#0d6efd] rounded-full" />
          <div className="w-3.5 h-[6px] bg-[#0d6efd] rounded-xs" />
          <div className="w-10 h-[3px] bg-[#0d6efd] rounded-full" />
        </div>

        <p className="text-xs sm:text-sm md:text-base text-slate-600 font-medium leading-relaxed">
          শিক্ষা নোভা একাডেমির ক্লাসরুম পাঠদান, মডেল টেস্ট পরীক্ষা ও কৃতি
          শিক্ষার্থী সংবর্ধনা অনুষ্ঠানের স্মরণীয় মুহূর্তসমূহ
        </p>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2-ROW BI-DIRECTIONAL INFINITE MARQUEE SHOWCASE
          Row 1: Slides Left
          Row 2: Slides Right
      ───────────────────────────────────────────────────────────── */}
      <div className="relative w-screen left-1/2 -translate-x-1/2 overflow-hidden py-4 select-none group/marquee">
        {/* Left & Right Edge Gradient Fade Masks */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-28 md:w-44 bg-gradient-to-r from-slate-50 via-slate-50/80 to-transparent z-20" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-28 md:w-44 bg-gradient-to-l from-slate-50 via-slate-50/80 to-transparent z-20" />

        <div className="space-y-4 sm:space-y-6">
          {/* ROW 1: Slides LEFT (Continuous loop) */}
          <div className="animate-marquee-left flex gap-3.5 sm:gap-5">
            {row1Loop.map((photo, idx) => (
              <div
                key={`row1-${photo.id}-${idx}`}
                onClick={() => setActivePhoto(photo)}
                className="group relative w-[270px] sm:w-[350px] md:w-[420px] h-[170px] sm:h-[220px] md:h-[250px] shrink-0 rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 shadow-md hover:shadow-2xl border border-slate-200/90 hover:border-[#0d6efd] transition-all duration-300 cursor-pointer"
              >
                {/* Photo Image */}
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />

                {/* Always-Visible Subtle Bottom Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent pointer-events-none" />

                {/* Top Category Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className="text-[10px] sm:text-xs font-bold bg-[#0A1E3C]/90 text-white backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 shadow-xs">
                    {photo.categoryLabel}
                  </span>
                </div>

                {/* Bottom Content & Hover Action */}
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 z-10 flex flex-col justify-end">
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-red-300 font-semibold mb-1">
                    <FaCalendarDays className="w-2.5 sm:w-3 h-2.5 sm:h-3" />
                    <span>{photo.date}</span>
                  </div>
                  <h3 className="text-xs sm:text-sm md:text-base font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug drop-shadow-sm">
                    {photo.title}
                  </h3>
                </div>

                {/* Hover Quick Expand Pill */}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <span className="w-8 h-8 rounded-full bg-white/90 text-[#0A1E3C] flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 transition-transform">
                    <FaExpand className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* ROW 2: Slides RIGHT (Continuous loop in opposite direction) */}
          <div className="animate-marquee-right flex gap-3.5 sm:gap-5">
            {row2Loop.map((photo, idx) => (
              <div
                key={`row2-${photo.id}-${idx}`}
                onClick={() => setActivePhoto(photo)}
                className="group relative w-[270px] sm:w-[350px] md:w-[420px] h-[170px] sm:h-[220px] md:h-[250px] shrink-0 rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 shadow-md hover:shadow-2xl border border-slate-200/90 hover:border-[#C8102E] transition-all duration-300 cursor-pointer"
              >
                {/* Photo Image */}
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />

                {/* Always-Visible Subtle Bottom Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent pointer-events-none" />

                {/* Top Category Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className="text-[10px] sm:text-xs font-bold bg-[#C8102E]/90 text-white backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 shadow-xs">
                    {photo.categoryLabel}
                  </span>
                </div>

                {/* Bottom Content & Hover Action */}
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 z-10 flex flex-col justify-end">
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-amber-300 font-semibold mb-1">
                    <FaCalendarDays className="w-2.5 sm:w-3 h-2.5 sm:h-3" />
                    <span>{photo.date}</span>
                  </div>
                  <h3 className="text-xs sm:text-sm md:text-base font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug drop-shadow-sm">
                    {photo.title}
                  </h3>
                </div>

                {/* Hover Quick Expand Pill */}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <span className="w-8 h-8 rounded-full bg-white/90 text-[#0A1E3C] flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 transition-transform">
                    <FaExpand className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Call-to-Action Link */}
      <div className="text-center pt-2">
        <Link
          href="/gallery"
          className="inline-flex items-center gap-2 bg-[#0A1E3C] hover:bg-[#0d6efd] text-white font-bold text-xs sm:text-sm px-7 py-3.5 rounded-xl transition shadow-md hover:shadow-xl hover:scale-105"
        >
          <FaImages className="text-amber-400 w-4 h-4" />
          <span>সকল ছবি দেখুন (ফটো গ্যালারি)</span>
          <FaArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          LIGHTBOX MODAL FOR FULL SCREEN VIEW
      ───────────────────────────────────────────────────────────── */}
      {activePhoto && (
        <div
          onClick={() => setActivePhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200"
          >
            <div className="relative h-72 sm:h-96 md:h-[450px] bg-slate-950">
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Close"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 hover:bg-[#C8102E] text-white flex items-center justify-center transition shadow-lg cursor-pointer"
              >
                <FaXmark className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold bg-[#0d6efd] text-white px-3 py-1 rounded-md shadow-2xs">
                  {activePhoto.categoryLabel}
                </span>
                <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                  <FaCalendarDays className="w-3 h-3 text-[#C8102E]" />
                  {activePhoto.date}
                </span>
              </div>
              <h3 className="text-lg sm:text-2xl font-black text-[#0A1E3C] leading-snug">
                {activePhoto.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {activePhoto.subtitle}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
