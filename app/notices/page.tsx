"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Bell,
  Search,
  FileText,
  Image as ImageIcon,
  Printer,
  Eye,
  Download,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Calendar,
  SlidersHorizontal,
} from "lucide-react";
import {
  NoticeItem,
  NoticeCategoryItem,
  DEFAULT_NOTICE_CATEGORIES,
  CATEGORY_LABELS,
  formatNoticeDate,
  getNoticePdfUrls,
} from "@/lib/defaultNotices";
import { printPrintableArea } from "@/lib/printHelper";
import {
  FaFacebookF,
  FaXTwitter,
  FaWhatsapp,
  FaLinkedinIn,
  FaViber,
  FaLink,
  FaFacebookMessenger,
} from "react-icons/fa6";

function toBengaliNumber(num: number | string): string {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

export default function NoticesPage() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [categories, setCategories] = useState<NoticeCategoryItem[]>(
    DEFAULT_NOTICE_CATEGORIES
  );
  const [loading, setLoading] = useState(true);

  // Search & Filter states
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Pagination states
  const [perPage, setPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [jumpPageInput, setJumpPageInput] = useState<string>("");

  // Modal state
  const [activeNotice, setActiveNotice] = useState<NoticeItem | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadNotices() {
      try {
        const res = await fetch("/api/notices");
        const data = await res.json();
        if (isMounted && data.notices) {
          setNotices(data.notices);
        }
        const catRes = await fetch("/api/notices/categories");
        const catData = await catRes.json();
        if (isMounted && Array.isArray(catData?.categories) && catData.categories.length > 0) {
          setCategories(catData.categories);
        }
      } catch (err) {
        console.error("Failed to fetch notices:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadNotices();
    return () => {
      isMounted = false;
    };
  }, []);

  // Open notice from URL query (?id=...)
  useEffect(() => {
    if (notices.length === 0 || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qId = params.get("id");
    if (qId) {
      const found = notices.find((n) => String(n.id) === qId);
      if (found) setActiveNotice(found);
    }
  }, [notices]);

  const filteredNotices = useMemo(() => {
    const q = appliedSearch.trim().toLowerCase();
    return notices.filter((n) => {
      if (selectedCategory !== "all" && n.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        (n.content || "").toLowerCase().includes(q) ||
        (CATEGORY_LABELS[n.category] || "").toLowerCase().includes(q)
      );
    });
  }, [notices, appliedSearch, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredNotices.length / perPage));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedNotices = useMemo(() => {
    const start = (safePage - 1) * perPage;
    return filteredNotices.slice(start, start + perPage);
  }, [filteredNotices, safePage, perPage]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setCurrentPage(1);
  };

  const handleJumpPage = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpPageInput, 10);
    if (!isNaN(num) && num >= 1 && num <= totalPages) {
      setCurrentPage(num);
      setJumpPageInput("");
    }
  };

  const getShareUrl = (notice: NoticeItem) => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.searchParams.set("id", String(notice.id));
    return url.toString();
  };

  const handleCopyShareLink = async (notice: NoticeItem) => {
    try {
      const shareUrl = getShareUrl(notice);
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const handleMessengerShare = async (notice: NoticeItem) => {
    const shareUrl = getShareUrl(notice);
    const isMobile =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile) {
      window.location.href = `fb-messenger://share/?link=${encodeURIComponent(
        shareUrl
      )}`;
      return;
    }

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: notice.title,
          text: notice.title,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported, fall through to web dialog
      }
    }

    window.open(
      `https://www.facebook.com/dialog/send?link=${encodeURIComponent(
        shareUrl
      )}&app_id=291494419107518&redirect_uri=${encodeURIComponent(shareUrl)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const pageNumbers = useMemo(() => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 6) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push("...");
      const start = Math.max(2, safePage - 1);
      const end = Math.min(totalPages - 1, safePage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }, [totalPages, safePage]);

  const activePdfInfo = activeNotice
    ? getNoticePdfUrls(activeNotice.pdfUrl || activeNotice.attachmentUrl)
    : null;

  return (
    <div className="min-h-screen bg-[var(--sn-bg,#f8fafc)] text-[var(--sn-text,#0f172a)] pb-16">
      {/* Header Banner (Website Theme) */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{
            background:
              "linear-gradient(90deg, var(--sn-primary, #772B91), var(--sn-accent, #EC4899))",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0"
                style={{
                  background:
                    "linear-gradient(135deg, var(--sn-primary, #772B91), var(--sn-accent, #EC4899))",
                }}
              >
                <Bell className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  নোটিশ বোর্ড
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  প্রতিষ্ঠানের সকল সরকারি ও প্রাতিষ্ঠানিক বিজ্ঞপ্তি, রুটিন ও ফলাফলের PDF আর্কাইভ
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold self-start sm:self-auto">
              <span>মোট নোটিশ:</span>
              <span
                className="px-2 py-0.5 rounded-md text-white font-bold"
                style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
              >
                {toBengaliNumber(filteredNotices.length)} টি
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6">
          {/* Advanced Toggle */}
          <div className="mb-3">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showAdvanced}
                onChange={(e) => setShowAdvanced(e.target.checked)}
                className="rounded border-slate-300 text-[var(--sn-primary,#772B91)] focus:ring-[var(--sn-primary,#772B91)]"
              />
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span>এডভান্সড অপশনগুলো দেখান</span>
            </label>
          </div>

          {/* Search, Per-Page, and Print Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-wrap items-center gap-2 flex-1"
            >
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (e.target.value === "") {
                    setAppliedSearch("");
                    setCurrentPage(1);
                  }
                }}
                placeholder="অনুসন্ধান"
                className="w-full sm:w-64 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--sn-primary,#772B91)]/30 focus:border-[var(--sn-primary,#772B91)]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
                style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
                title="অনুসন্ধান করুন"
              >
                <Search className="w-4 h-4" />
                <span className="sm:hidden">খুঁজুন</span>
              </button>

              {showAdvanced && (
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-[var(--sn-primary,#772B91)]"
                >
                  <option value="all">সকল ক্যাটাগরি</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              )}
            </form>

            <div className="flex items-center justify-between md:justify-end gap-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                <span className="font-medium">পৃষ্ঠা আইটেম</span>
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold text-slate-800 focus:outline-none focus:border-[var(--sn-primary,#772B91)]"
                >
                  <option value={10}>১০</option>
                  <option value={20}>২০</option>
                  <option value={50}>৫০</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() =>
                  printPrintableArea("notices-print-table", "নোটিশ বোর্ড তালিকা")
                }
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                title="তালিকা প্রিন্ট করুন"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notice Table */}
          <div id="notices-print-table" className="mt-4 overflow-x-auto">
            {loading ? (
              <div className="py-16 text-center text-sm text-slate-500">
                নোটিশ লোড হচ্ছে...
              </div>
            ) : paginatedNotices.length === 0 ? (
              <div className="py-16 text-center">
                <Bell className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-500">
                  কোনো নোটিশ পাওয়া যায়নি।
                </p>
              </div>
            ) : (
              <table className="w-full border-collapse text-sm border border-slate-300">
                <thead>
                  <tr
                    className="text-white text-left"
                    style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
                  >
                    <th className="px-3 py-2.5 border border-white/20 text-center w-14 font-bold">
                      নং
                    </th>
                    <th className="px-3.5 py-2.5 border border-white/20 font-bold">
                      শিরোনাম
                    </th>
                    <th className="px-3 py-2.5 border border-white/20 text-center w-28 font-bold">
                      ফাইল সমূহ
                    </th>
                    <th className="px-3 py-2.5 border border-white/20 text-center w-24 font-bold">
                      ইমেজ
                    </th>
                    <th className="px-3 py-2.5 border border-white/20 text-center w-36 font-bold whitespace-nowrap">
                      প্রকাশের তারিখ
                    </th>
                    <th className="px-3 py-2.5 border border-white/20 text-center w-28 font-bold">
                      কার্যকলাপ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedNotices.map((notice, idx) => {
                    const serial = (safePage - 1) * perPage + idx + 1;
                    const pdfInfo = getNoticePdfUrls(
                      notice.pdfUrl || notice.attachmentUrl
                    );
                    const hasImage = Boolean(notice.imageUrl);
                    return (
                      <tr
                        key={notice.id}
                        className="odd:bg-white even:bg-slate-50/70 hover:bg-purple-50/40 transition-colors"
                      >
                        <td className="px-3 py-3 border border-slate-300 text-center font-semibold text-slate-700">
                          {toBengaliNumber(serial)}
                        </td>
                        <td className="px-3.5 py-3 border border-slate-300 text-slate-800 leading-relaxed">
                          <button
                            type="button"
                            onClick={() => setActiveNotice(notice)}
                            className="text-left font-medium hover:underline cursor-pointer"
                            style={{ color: "inherit" }}
                          >
                            {notice.title}
                          </button>
                          {notice.isPinned && (
                            <span
                              className="ml-2 inline-block px-1.5 py-0.5 text-[10px] font-bold rounded text-white align-middle"
                              style={{
                                backgroundColor: "var(--sn-accent, #EC4899)",
                              }}
                            >
                              জরুরি
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 border border-slate-300 text-center">
                          {pdfInfo.hasPdf ? (
                            <button
                              type="button"
                              onClick={() => setActiveNotice(notice)}
                              className="inline-flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-md hover:bg-rose-50 text-rose-700 transition-colors cursor-pointer"
                              title="PDF প্রিভিউ দেখুন"
                            >
                              <FileText className="w-5 h-5" />
                              <span className="text-[10px] font-extrabold tracking-wide">
                                PDF
                              </span>
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3 border border-slate-300 text-center">
                          {hasImage ? (
                            <button
                              type="button"
                              onClick={() => setActiveNotice(notice)}
                              className="inline-flex items-center justify-center p-1 rounded border border-slate-200 hover:border-[var(--sn-primary,#772B91)] transition-colors cursor-pointer"
                              title="ইমেজ দেখুন"
                            >
                              <img
                                src={notice.imageUrl}
                                alt={notice.title}
                                className="w-9 h-9 object-cover rounded"
                              />
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3 border border-slate-300 text-center text-slate-700 whitespace-nowrap font-medium">
                          {formatNoticeDate(notice.date, notice.createdAt)}
                        </td>
                        <td className="px-3 py-3 border border-slate-300 text-center">
                          <button
                            type="button"
                            onClick={() => setActiveNotice(notice)}
                            className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer"
                            style={{ color: "var(--sn-primary, #772B91)" }}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>দেখুন</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination Bar */}
          {!loading && filteredNotices.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {safePage > 1 && (
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>পূর্ববর্তী</span>
                  </button>
                )}

                {pageNumbers.map((item, idx) =>
                  item === "..." ? (
                    <span
                      key={`dots-${idx}`}
                      className="px-2.5 py-1.5 text-xs sm:text-sm border border-slate-200 rounded-md bg-slate-50 text-slate-500"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCurrentPage(item)}
                      className={`px-3 py-1.5 text-xs sm:text-sm font-bold rounded-md border transition-colors cursor-pointer ${
                        safePage === item
                          ? "text-white border-transparent shadow-sm"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                      }`}
                      style={
                        safePage === item
                          ? { backgroundColor: "var(--sn-primary, #772B91)" }
                          : undefined
                      }
                    >
                      {toBengaliNumber(item)}
                    </button>
                  )
                )}

                {safePage < totalPages && (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
                  >
                    <span>পরবর্তী</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <form
                  onSubmit={handleJumpPage}
                  className="inline-flex items-center gap-1.5 ml-1 px-2.5 py-1 rounded-md border border-slate-300 bg-slate-50 text-xs sm:text-sm text-slate-700"
                >
                  <span>পৃষ্ঠায় যান</span>
                  <input
                    type="number"
                    min={1}
                    max={totalPages}
                    value={jumpPageInput}
                    onChange={(e) => setJumpPageInput(e.target.value)}
                    className="w-12 px-1.5 py-0.5 text-center border border-slate-300 rounded bg-white focus:outline-none focus:border-[var(--sn-primary,#772B91)]"
                  />
                </form>
              </div>

              <div className="text-xs text-slate-500 font-medium">
                পৃষ্ঠা {toBengaliNumber(safePage)} / {toBengaliNumber(totalPages)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notice Detail & PDF Preview Modal */}
      {activeNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
          onClick={() => setActiveNotice(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="px-5 py-4 text-white flex items-start justify-between gap-4 shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, var(--sn-primary, #772B91), var(--sn-accent, #EC4899))",
              }}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-white/85 mb-1">
                  <span className="px-2 py-0.5 rounded-full bg-white/20 font-semibold">
                    {activeNotice.categoryLabel ||
                      categories.find((c) => c.id === activeNotice.category)?.label ||
                      CATEGORY_LABELS[activeNotice.category] ||
                      activeNotice.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatNoticeDate(
                      activeNotice.date,
                      activeNotice.createdAt
                    )}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold leading-snug">
                  {activeNotice.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveNotice(null)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0 cursor-pointer"
                title="বন্ধ করুন"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
              {/* Action / Download Bar */}
              {activePdfInfo?.hasPdf && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={activePdfInfo.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-bold shadow-sm hover:opacity-95 transition-opacity"
                      style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
                    >
                      <span>ফাইল ১</span>
                      <Download className="w-4 h-4" />
                    </a>
                    <a
                      href={activePdfInfo.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>নতুন ট্যাবে খুলুন</span>
                    </a>
                  </div>
                </div>
              )}

              {/* Notice Text Content */}
              {activeNotice.content && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {activeNotice.content}
                </div>
              )}

              {/* Notice Image (if attached) */}
              {activeNotice.imageUrl && (
                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 p-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2 px-1">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>সংযুক্ত ইমেজ</span>
                  </div>
                  <img
                    src={activeNotice.imageUrl}
                    alt={activeNotice.title}
                    className="max-h-[420px] w-auto mx-auto rounded-lg object-contain"
                  />
                </div>
              )}

              {/* Embedded PDF / Google Drive Preview */}
              {activePdfInfo?.hasPdf && (
                <div className="rounded-xl border-2 border-slate-300 overflow-hidden bg-slate-900">
                  <iframe
                    src={activePdfInfo.previewUrl}
                    title={activeNotice.title}
                    className="w-full h-[520px] sm:h-[620px] bg-white"
                    allow="autoplay"
                  />
                </div>
              )}

              {/* Social Share Section */}
              <div className="pt-4 border-t border-slate-200">
                <p
                  className="text-sm font-bold mb-3"
                  style={{ color: "var(--sn-primary, #772B91)" }}
                >
                  এই কনটেন্টটি শেয়ার করতে ক্লিক করুন
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {/* 1. Facebook */}
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                      getShareUrl(activeNotice)
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-[#3b5998] text-white flex items-center justify-center hover:scale-110 hover:ring-2 hover:ring-[var(--sn-primary,#772B91)] hover:ring-offset-2 transition-all shadow-sm"
                    title="Facebook-এ শেয়ার করুন"
                    aria-label="Facebook-এ শেয়ার করুন"
                  >
                    <FaFacebookF className="w-4 h-4" />
                  </a>

                  {/* 2. X (Twitter) */}
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                      activeNotice.title
                    )}&url=${encodeURIComponent(getShareUrl(activeNotice))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 hover:ring-2 hover:ring-[var(--sn-primary,#772B91)] hover:ring-offset-2 transition-all shadow-sm"
                    title="X-এ শেয়ার করুন"
                    aria-label="X-এ শেয়ার করুন"
                  >
                    <FaXTwitter className="w-4 h-4" />
                  </a>

                  {/* 3. WhatsApp */}
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `${activeNotice.title}\n${getShareUrl(activeNotice)}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:scale-110 hover:ring-2 hover:ring-[var(--sn-primary,#772B91)] hover:ring-offset-2 transition-all shadow-sm"
                    title="WhatsApp-এ শেয়ার করুন"
                    aria-label="WhatsApp-এ শেয়ার করুন"
                  >
                    <FaWhatsapp className="w-5 h-5" />
                  </a>

                  {/* 4. LinkedIn */}
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                      getShareUrl(activeNotice)
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-[#0077b5] text-white flex items-center justify-center hover:scale-110 hover:ring-2 hover:ring-[var(--sn-primary,#772B91)] hover:ring-offset-2 transition-all shadow-sm"
                    title="LinkedIn-এ শেয়ার করুন"
                    aria-label="LinkedIn-এ শেয়ার করুন"
                  >
                    <FaLinkedinIn className="w-4 h-4" />
                  </a>

                  {/* 5. Viber */}
                  <a
                    href={`viber://forward?text=${encodeURIComponent(
                      `${activeNotice.title}\n${getShareUrl(activeNotice)}`
                    )}`}
                    className="w-10 h-10 rounded-2xl bg-[#7360f2] text-white flex items-center justify-center hover:scale-110 hover:ring-2 hover:ring-[var(--sn-primary,#772B91)] hover:ring-offset-2 transition-all shadow-sm"
                    title="Viber-এ শেয়ার করুন"
                    aria-label="Viber-এ শেয়ার করুন"
                  >
                    <FaViber className="w-5 h-5" />
                  </a>

                  {/* 6. Copy Link */}
                  <button
                    type="button"
                    onClick={() => handleCopyShareLink(activeNotice)}
                    className="w-10 h-10 rounded-full bg-[#4fb3e8] text-white flex items-center justify-center hover:scale-110 hover:ring-2 hover:ring-[var(--sn-primary,#772B91)] hover:ring-offset-2 transition-all shadow-sm cursor-pointer"
                    title="লিংক কপি করুন"
                    aria-label="লিংক কপি করুন"
                  >
                    {copiedLink ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <FaLink className="w-4 h-4" />
                    )}
                  </button>

                  {/* 7. Messenger */}
                  <button
                    type="button"
                    onClick={() => handleMessengerShare(activeNotice)}
                    className="w-10 h-10 rounded-full bg-[#3b71ca] text-white flex items-center justify-center hover:scale-110 hover:ring-2 hover:ring-[var(--sn-primary,#772B91)] hover:ring-offset-2 transition-all shadow-sm cursor-pointer"
                    title="Messenger-এ শেয়ার করুন"
                    aria-label="Messenger-এ শেয়ার করুন"
                  >
                    <FaFacebookMessenger className="w-5 h-5" />
                  </button>

                  {copiedLink && (
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-full text-white animate-pulse"
                      style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
                    >
                      লিংক কপি হয়েছে!
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
