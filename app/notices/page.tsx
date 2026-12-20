"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FaBell,
  FaCalendarDays,
  FaMagnifyingGlass,
  FaEye,
  FaXmark,
  FaThumbtack,
  FaCircleCheck,
  FaArrowRight,
  FaPlus,
} from "react-icons/fa6";
import {
  DEFAULT_NOTICES,
  NoticeItem,
  formatNoticeDate,
} from "@/lib/defaultNotices";

export default function NoticesPage() {
  const { data: session } = useSession();
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeNotice, setActiveNotice] = useState<NoticeItem | null>(null);

  useEffect(() => {
    try {
      sessionStorage.removeItem("sn_notices_cache_v1");
    } catch {}

    fetch(`/api/notices?_t=${Date.now()}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.notices && Array.isArray(data.notices)) {
          setNotices(data.notices);
        }
      })
      .catch(() => {});
  }, []);

  const categories = [
    { id: "all", label: "সকল নোটিশ" },
    { id: "exam", label: "পরীক্ষা ও ফলাফল" },
    { id: "admission", label: "ভর্তি বিজ্ঞপ্তি" },
    { id: "routine", label: "ক্লাস রুটিন" },
    { id: "general", label: "হ্যান্ডনোট ও সাধারণ" },
  ];

  const filteredNotices = notices.filter((item) => {
    const matchCategory =
      selectedCategory === "all" || item.category === selectedCategory;
    const matchSearch =
      searchQuery.trim() === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.targetClass.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* Header Banner (Compact on Mobile) */}
      <div
        style={{
          background:
            "linear-gradient(135deg, #071426 0%, #0A1E3C 55%, #2A0B1E 100%)",
        }}
        className="relative overflow-hidden text-white p-4 sm:p-8 lg:p-12 rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl border-b-4 border-[#C8102E]"
      >
        <div className="absolute -right-16 -top-16 w-52 h-52 sm:w-72 sm:h-72 bg-[#0d6efd]/20 rounded-full blur-2xl sm:blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-6">
          <div className="space-y-2 sm:space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 bg-[#0d6efd] text-white text-[10px] sm:text-xs font-bold px-2.5 py-0.5 sm:px-3.5 sm:py-1 rounded-sm uppercase tracking-wider shadow-xs">
              <FaBell className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
              অফিশিয়াল নোটিশ বোর্ড
            </span>
            <h1 className="text-lg sm:text-3xl md:text-4xl font-black tracking-tight leading-snug sm:leading-tight">
              সকল নোটিশ ও একাডেমিক বিজ্ঞপ্তি
            </h1>
            <p className="text-[11px] sm:text-sm text-slate-200 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
              নীলফামারী ক্যাডেট একাডেমি একাডেমির চতুর্থ থেকে দ্বাদশ শ্রেণির
              ক্লাস রুটিন, পরীক্ষার সময়সূচি, ফলাফল ও জরুরি বিজ্ঞপ্তিসমূহ নিয়মিত
              এখানে আপডেট করা হয়।
            </p>
            {session?.user?.role === "ADMIN" && (
              <div className="pt-0.5 sm:pt-1">
                <Link
                  href="/admin?tab=notices"
                  className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-sm text-[11px] sm:text-xs shadow transition"
                >
                  <FaPlus className="w-3 h-3" />
                  <span>নোটিশ যুক্ত বা এডিট করুন</span>
                </Link>
              </div>
            )}
          </div>

          {/* Helpline box: Compact single-row bar on mobile, neatly stacked on desktop */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 text-xs shrink-0 flex items-center justify-between md:flex-col md:items-start gap-2.5 md:gap-1.5">
            <div>
              <p className="text-[10px] sm:text-xs text-slate-300 font-semibold">
                জরুরি তথ্য ও অনুসন্ধান:
              </p>
              <p className="text-sm sm:text-base font-black font-bn-normal text-white">
                ০১৭২৩৪৬৪১৭৩
              </p>
            </div>
            <p className="text-[10px] sm:text-[11px] text-emerald-300 flex items-center gap-1 font-semibold">
              <FaCircleCheck /> আনন্দবাবুর পুল, নীলফামারী সদর
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-sm text-xs font-bold transition whitespace-nowrap ${
                selectedCategory === cat.id
                  ? "bg-[#0d6efd] text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-[#C8102E]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px] sm:w-72">
          <FaMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="নোটিশ খুঁজুন..."
            className="w-full bg-slate-50 border border-slate-200 rounded-sm pl-9 pr-3.5 py-2 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E] focus:bg-white transition"
          />
        </div>
      </div>

      {/* Notices List */}
      <div className="space-y-4">
        {filteredNotices.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-2">
            <FaBell className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">
              কোনো নোটিশ পাওয়া যায়নি
            </h3>
            <p className="text-xs text-slate-500">
              অন্য কোনো ক্যাটাগরি বা কি-ওয়ার্ড দিয়ে চেষ্টা করুন।
            </p>
          </div>
        ) : (
          filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className={`bg-white rounded-2xl p-5 sm:p-6 border transition hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                notice.isPinned
                  ? "border-l-4 border-l-[#C8102E] border-slate-200"
                  : "border-slate-200"
              }`}
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {notice.isPinned && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#0d6efd] text-white px-2 py-0.5 rounded-sm">
                      <FaThumbtack className="w-2.5 h-2.5" /> পিন করা নোটিশ
                    </span>
                  )}
                  <span className="text-[11px] font-bold bg-slate-100 text-[#0A1E3C] px-2.5 py-0.5 rounded-sm border border-slate-200">
                    {notice.categoryLabel || "সাধারণ নোটিশ"}
                  </span>
                  <span className="text-[11px] font-bold bg-red-50 text-[#C8102E] px-2.5 py-0.5 rounded-sm border border-red-100">
                    {notice.targetClass || "সকল শ্রেণি"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                    <FaCalendarDays className="text-slate-400" />{" "}
                    {notice.date ||
                      formatNoticeDate(notice.date, notice.createdAt)}
                  </span>
                </div>

                <h2
                  onClick={() => setActiveNotice(notice)}
                  className="text-base sm:text-lg font-bold text-[#0A1E3C] hover:text-[#C8102E] cursor-pointer transition"
                >
                  {notice.title}
                </h2>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                  {notice.summary || notice.content || notice.details}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveNotice(notice)}
                  className="inline-flex items-center gap-1.5 bg-[#0A1E3C] hover:bg-[#0d6efd] text-white text-xs font-bold px-4 py-2.5 rounded-sm transition shadow-xs cursor-pointer"
                >
                  <FaEye className="w-3.5 h-3.5" />
                  <span>বিস্তারিত দেখুন</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Notice Details Modal */}
      {activeNotice && (
        <div
          onClick={() => setActiveNotice(null)}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border-t-4 border-[#C8102E] space-y-5 animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold bg-[#0d6efd] text-white px-2.5 py-0.5 rounded-sm">
                    {activeNotice.categoryLabel || "সাধারণ নোটিশ"}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    প্রকাশের তারিখ:{" "}
                    {activeNotice.date ||
                      formatNoticeDate(
                        activeNotice.date,
                        activeNotice.createdAt,
                      )}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#0A1E3C]">
                  {activeNotice.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveNotice(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-[#C8102E] flex items-center justify-center transition shrink-0 cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-3 whitespace-pre-wrap">
              <p>
                {activeNotice.details ||
                  activeNotice.content ||
                  activeNotice.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                আদেশক্রমে:{" "}
                <strong className="text-[#0A1E3C]">
                  পরিচালক, নীলফামারী ক্যাডেট একাডেমি একাডেমি
                </strong>
              </div>

              <div className="flex items-center gap-2">
                {activeNotice.attachmentUrl && (
                  <Link
                    href={activeNotice.attachmentUrl}
                    className="inline-flex items-center gap-1.5 bg-[#0d6efd] hover:bg-[#A50D26] text-white text-xs font-bold px-4 py-2 rounded-sm transition"
                  >
                    <span>সংশ্লিষ্ট পেজে যান</span>
                    <FaArrowRight className="w-3 h-3" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setActiveNotice(null)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold px-4 py-2 rounded-sm transition"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
