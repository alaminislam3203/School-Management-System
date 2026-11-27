"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  CourseItem,
  COURSE_CATEGORIES,
  DEFAULT_COURSES,
} from "@/lib/defaultCourses";
import CourseCard from "@/components/courses/CourseCard";
import CourseEnrollModal from "@/components/courses/CourseEnrollModal";
import {
  FaMagnifyingGlass,
  FaGraduationCap,
  FaLaptopCode,
  FaBookOpen,
  FaAward,
  FaChevronLeft,
  FaChevronRight,
  FaXmark,
  FaPhoneVolume,
  FaWhatsapp,
} from "react-icons/fa6";

export default function CoursesPage() {
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("সকল কোর্স");
  const [enrollingCourse, setEnrollingCourse] = useState<CourseItem | null>(
    null,
  );

  useEffect(() => {
    fetch("/api/courses", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (
          data?.courses &&
          Array.isArray(data.courses) &&
          data.courses.length > 0
        ) {
          setCourses(data.courses);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Filtered courses based on search & category
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchesCategory =
        selectedCategory === "সকল কোর্স" || c.category === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.subtitle && c.subtitle.toLowerCase().includes(q)) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [courses, selectedCategory, searchQuery]);

  // Group by category when viewing "সকল কোর্স" and no search query
  const isDefaultView = selectedCategory === "সকল কোর্স" && !searchQuery.trim();

  // Distinct categories with courses
  const categoryGroups = useMemo(() => {
    const categories = [
      "স্কিলস ও আইটি",
      "এইচএসসি প্রোগ্রাম",
      "এসএসসি প্রোগ্রাম",
      "এডমিশন প্রস্তুতি",
      "একাডেমিক স্কুল",
    ];
    return categories
      .map((cat) => ({
        category: cat,
        items: courses.filter((c) => c.category === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [courses]);

  return (
    <div className="space-y-8 sm:space-y-12 pb-16">
      {/* ─────────────────────────────────────────────────────────────
          1. BRANDED HERO HEADER (Matches Image 3)
      ───────────────────────────────────────────────────────────── */}
      <div className="text-center max-w-3xl mx-auto space-y-3 pt-4 sm:pt-8 px-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0d6efd] text-xs font-bold border border-blue-200">
          <FaGraduationCap className="w-3.5 h-3.5 text-[#0d6efd]" />
          <span>শিক্ষা নোভা একাডেমি • অফিশিয়াল কোর্স প্ল্যাটফর্ম</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#C8102E] tracking-tight">
          শিক্ষা নোভা <span className="text-[#0A1E3C]">কোর্স</span>
        </h1>

        <p className="text-xs sm:text-sm md:text-base text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
          শিক্ষা নোভার সব কোর্সে সর্বোচ্চ ডিসকাউন্ট পেতে নিচের ক্যাটাগরিগুলো
          থেকে আপনার পছন্দের কোর্সটি বেছে নিন। এটি মূলত ডিসকাউন্টের জন্য শিক্ষা
          নোভা অনুমোদিত অফিশিয়াল কোর্স প্ল্যাটফর্ম। ধন্যবাদ! ❤️
        </p>

        {/* Search Bar (Matches Image 3) */}
        <div className="pt-2 max-w-xl mx-auto">
          <div className="relative flex items-center bg-white rounded-full border-2 border-slate-200/90 hover:border-[#0d6efd] focus-within:border-[#0d6efd] shadow-xs focus-within:shadow-md transition-all overflow-hidden p-1 sm:p-1.5">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="স্কিলস কোর্স, কিংবা স্কুল প্রোগ্রাম সার্চ করুন.."
              className="flex-1 px-4 py-2 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden bg-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="p-2 text-slate-400 hover:text-slate-600 transition"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              className="bg-[#0d6efd] hover:bg-[#0d6efd] text-white w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition shadow-xs cursor-pointer shrink-0"
              aria-label="Search"
            >
              <FaMagnifyingGlass className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center justify-center gap-2 flex-wrap pt-3">
          {COURSE_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setSearchQuery("");
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#0d6efd] text-white shadow-xs"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. COURSE SHOWCASE
      ───────────────────────────────────────────────────────────── */}
      <div className="space-y-10 sm:space-y-14">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-80 bg-white rounded-2xl border border-slate-200"
              />
            ))}
          </div>
        ) : isDefaultView ? (
          // Category-wise horizontal rows (Matching Image 1)
          categoryGroups.map((group) => (
            <CategorySliderSection
              key={group.category}
              title={group.category}
              courses={group.items}
              onSelectCategory={(cat) => setSelectedCategory(cat)}
              onEnroll={(course) => setEnrollingCourse(course)}
            />
          ))
        ) : (
          // Grid view for filtered/searched courses
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg sm:text-xl font-black text-[#0A1E3C]">
                {selectedCategory !== "সকল কোর্স"
                  ? selectedCategory
                  : "অনুসন্ধানের ফলাফল"}{" "}
                <span className="text-xs font-semibold text-slate-500">
                  ({filteredCourses.length}টি কোর্স)
                </span>
              </h2>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-xs font-bold text-[#0d6efd] hover:underline"
                >
                  সার্চ মুছুন
                </button>
              )}
            </div>

            {filteredCourses.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 space-y-3">
                <FaBookOpen className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="text-base sm:text-lg font-bold text-slate-700">
                  কোনো কোর্স খুঁজে পাওয়া যায়নি
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  অনুগ্রহ করে অন্য শব্দ দিয়ে সার্চ করুন অথবা অন্য ক্যাটাগরি বেছে
                  নিন।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("সকল কোর্স");
                  }}
                  className="bg-[#0d6efd] text-white font-bold text-xs px-4 py-2 rounded-xl transition hover:bg-[#0b5ed7]"
                >
                  সকল কোর্স দেখুন
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {filteredCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    onEnroll={(c) => setEnrollingCourse(c)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. HELPLINE & ADMISSION CONTACT CTA
      ───────────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#0A1E3C] via-[#0b2447] to-[#0d6efd] rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div className="space-y-1.5 text-center md:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-300 bg-white/10 px-2.5 py-0.5 rounded">
            ভর্তি হেল্পলাইন
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            যেকোনো কোর্সে ভর্তি হতে সরাসরি কথা বলুন
          </h3>
          <p className="text-xs sm:text-sm text-blue-100 max-w-xl">
            অনলাইন ও অফলাইন ব্যাচের সময়সূচি, ফি ও স্পেশাল ডিসকাউন্ট জানতে আমাদের
            এক্সপার্ট কাউন্সেলরদের সাথে যোগাযোগ করুন।
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
          <a
            href="https://wa.me/8801712592519?text=Hello%20Shikkha%20Nova,%20I%20want%20to%20know%20about%20courses"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl transition shadow-xs"
          >
            <FaWhatsapp className="w-4 h-4" />
            <span>হোয়াটসঅ্যাপে যোগাযোগ</span>
          </a>
          <a
            href="tel:01712592519"
            className="inline-flex items-center justify-center gap-2 bg-white text-[#0A1E3C] hover:bg-slate-100 font-bold text-xs sm:text-sm px-5 py-3 rounded-xl transition shadow-xs"
          >
            <FaPhoneVolume className="w-4 h-4 text-[#0d6efd]" />
            <span>০১৭১২-৫৯২৫১৯</span>
          </a>
        </div>
      </div>

      {/* Enrollment Modal */}
      {enrollingCourse && (
        <CourseEnrollModal
          course={enrollingCourse}
          onClose={() => setEnrollingCourse(null)}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CATEGORY SLIDER SECTION (Matches Image 1 layout)
// ─────────────────────────────────────────────────────────────────────────────
interface CategorySliderSectionProps {
  title: string;
  courses: CourseItem[];
  onSelectCategory: (cat: string) => void;
  onEnroll: (course: CourseItem) => void;
}

function CategorySliderSection({
  title,
  courses,
  onSelectCategory,
  onEnroll,
}: CategorySliderSectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = 360;
    scrollContainerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <div className="space-y-4">
      {/* Category Section Header (Matches Image 1) */}
      <div className="flex items-center justify-between border-b border-slate-200/90 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 bg-[#0d6efd] rounded-full" />
          <h2 className="text-xl sm:text-2xl font-black text-[#0A1E3C] tracking-tight">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Scroll Arrows */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Previous"
              className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center transition cursor-pointer"
            >
              <FaChevronLeft className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Next"
              className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center transition cursor-pointer"
            >
              <FaChevronRight className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectCategory(title)}
            className="inline-flex items-center gap-1 border border-slate-300 hover:border-[#0d6efd] bg-white hover:bg-blue-50 text-slate-700 hover:text-[#0d6efd] text-xs font-bold px-3 py-1.5 rounded-full transition cursor-pointer"
          >
            <span>View All</span>
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Slider on Mobile / Tablet and Grid on Desktop */}
      <div
        ref={scrollContainerRef}
        className="flex sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto sm:overflow-x-visible pb-3 sm:pb-0 scrollbar-none snap-x snap-mandatory"
      >
        {courses.map((course) => (
          <div
            key={course.id}
            className="w-[280px] sm:w-auto shrink-0 snap-start"
          >
            <CourseCard course={course} onEnroll={onEnroll} />
          </div>
        ))}
      </div>
    </div>
  );
}
