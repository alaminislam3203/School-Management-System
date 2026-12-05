"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CourseItem } from "@/lib/defaultCourses";
import { FaXmark, FaCheck } from "react-icons/fa6";
import CourseEnrollModal from "./CourseEnrollModal";

interface CourseCardProps {
  course: CourseItem;
  onEnroll?: (course: CourseItem) => void;
}

export default function CourseCard({ course, onEnroll }: CourseCardProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);

  const handleEnrollClick = () => {
    if (course.status === "closed") return;

    if (course.enrollLink && course.enrollLink.startsWith("http")) {
      window.open(course.enrollLink, "_blank");
      return;
    }

    if (onEnroll) {
      onEnroll(course);
    } else {
      const currentReturn =
        typeof window !== "undefined" ? window.location.pathname : "/courses";
      const payUrl = `/payment?scope=course&courseId=${encodeURIComponent(
        course.id
      )}&packageName=${encodeURIComponent(course.title)}&amount=${
        course.price || 0
      }&returnUrl=${encodeURIComponent(currentReturn)}`;
      router.push(payUrl);
    }
  };

  const isClosed = course.status === "closed";
  const hasDiscount =
    course.originalPrice > course.price || (course.discountAmount && course.discountAmount > 0);

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between hover:border-slate-300 hover:shadow-lg transition-all duration-300 group h-full">
        {/* Course Thumbnail & Floating Badges */}
        <div className="relative aspect-[16/9] w-full bg-slate-100 overflow-hidden">
          <img
            src={course.imageUrl}
            alt={course.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
          />

          {/* Top-Left Ribbon Badge (POPULAR / NEW / HOT) */}
          {course.badge && course.badge.trim().length > 0 && (
            <div className="absolute top-2 left-2 z-10">
              <span
                className={`text-[10px] sm:text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-xs ${
                  course.badge === "POPULAR"
                    ? "bg-amber-400 text-slate-950 font-black"
                    : course.badge === "NEW"
                    ? "bg-[#C8102E] text-white"
                    : "bg-[#0A1E3C] text-white"
                }`}
              >
                {course.badge}
              </span>
            </div>
          )}

          {/* Top-Right Discount Badge (e.g. 22% ছাড়) */}
          {course.discountPercent && course.discountPercent > 0 ? (
            <div className="absolute top-2 right-2 z-10">
              <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-300/90 px-2 py-0.5 rounded-md shadow-xs">
                {course.discountPercent}% ছাড়
              </span>
            </div>
          ) : null}
        </div>

        {/* Card Body */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-1.5">
            <h3 className="text-base sm:text-lg font-black text-[#0A1E3C] line-clamp-2 leading-snug group-hover:text-[#0d6efd] transition-colors">
              {course.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed">
              {course.subtitle || course.description}
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {/* Pricing Row */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-black text-emerald-600 font-sans tracking-tight">
                  ৳{course.price}
                </span>
                {course.originalPrice > course.price && (
                  <span className="text-xs sm:text-sm text-slate-400 line-through font-medium font-sans">
                    ৳{course.originalPrice}
                  </span>
                )}
              </div>

              {hasDiscount && (
                <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-300/80 px-2 py-0.5 rounded-md">
                  ৳{course.discountAmount || course.originalPrice - course.price} ছাড়
                </span>
              )}
            </div>

            {/* Action Button */}
            {isClosed ? (
              <button
                type="button"
                disabled
                className="w-full bg-slate-200 text-slate-500 font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-not-allowed select-none"
              >
                <span>কোর্সটিতে ভর্তি বন্ধ রয়েছে</span>
                <FaXmark className="w-3.5 h-3.5 text-slate-400" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleEnrollClick}
                className="w-full bg-[#0d6efd] hover:bg-[#0b5ed7] text-white font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition-all duration-200 shadow-xs hover:shadow-md active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>কোর্সটিতে ভর্তি হোন</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Enrollment Modal */}
      {modalOpen && (
        <CourseEnrollModal
          course={course}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
