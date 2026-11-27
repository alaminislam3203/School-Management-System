"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { CourseItem, DEFAULT_COURSES } from "@/lib/defaultCourses";
import CourseCard from "@/components/courses/CourseCard";
import CourseEnrollModal from "@/components/courses/CourseEnrollModal";
import {
  FaGraduationCap,
  FaArrowRight,
  FaChevronLeft,
  FaChevronRight,
  FaAward,
} from "react-icons/fa6";

export default function HomeCoursesSection() {
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [activeCategory, setActiveCategory] = useState<string>("সকল কোর্স");
  const [enrollingCourse, setEnrollingCourse] = useState<CourseItem | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/courses?featured=true", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.courses && Array.isArray(data.courses) && data.courses.length > 0) {
          setCourses(data.courses);
        }
      })
      .catch(() => {});
  }, []);

  const categories = [
    "সকল কোর্স",
    "স্কিলস ও আইটি",
    "এইচএসসি প্রোগ্রাম",
    "এসএসসি প্রোগ্রাম",
    "এডমিশন প্রস্তুতি",
  ];

  const filteredCourses =
    activeCategory === "সকল কোর্স"
      ? courses
      : courses.filter((c) => c.category === activeCategory);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = 340;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  return (
    <section className="space-y-6 sm:space-y-8 py-4 sm:py-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200/90 pb-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0d6efd] text-xs font-bold border border-blue-200">
            <FaGraduationCap className="w-3.5 h-3.5 text-[#0d6efd]" />
            <span>স্কিলস ও একাডেমিক প্রস্তুতি</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0A1E3C] tracking-tight">
            আমাদের জনপ্রিয় <span className="text-[#C8102E]">কোর্সসমূহ</span>
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-slate-600 font-medium max-w-2xl leading-relaxed">
            দেশসেরা মেন্টরদের নিবিড় তত্ত্বাবধানে বিষয়ভিত্তিক লাইভ ক্লাস, মডেল টেস্ট এবং ক্যারিয়ার উপযোগী আইটি স্কিলস শিখুন।
          </p>
        </div>

        {/* View All & Slider Controls */}
        <div className="flex items-center gap-2 self-start md:self-end shrink-0">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Previous"
              className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition cursor-pointer"
            >
              <FaChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Next"
              className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition cursor-pointer"
            >
              <FaChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 bg-[#0A1E3C] hover:bg-[#0d6efd] text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition cursor-pointer shadow-xs"
          >
            <span>সকল কোর্স দেখুন</span>
            <FaArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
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

      {/* Courses Grid / Slider */}
      <div
        ref={scrollRef}
        className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto sm:overflow-x-visible pb-3 sm:pb-0 scrollbar-none snap-x snap-mandatory"
      >
        {filteredCourses.slice(0, 8).map((course) => (
          <div
            key={course.id}
            className="w-[280px] sm:w-auto shrink-0 snap-start"
          >
            <CourseCard
              course={course}
              onEnroll={(c) => setEnrollingCourse(c)}
            />
          </div>
        ))}
      </div>

      {/* Enrollment Modal */}
      {enrollingCourse && (
        <CourseEnrollModal
          course={enrollingCourse}
          onClose={() => setEnrollingCourse(null)}
        />
      )}
    </section>
  );
}
