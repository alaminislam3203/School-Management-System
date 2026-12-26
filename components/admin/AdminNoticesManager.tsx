"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  FaBell,
  FaPlus,
  FaPenToSquare,
  FaTrashCan,
  FaThumbtack,
  FaCalendarDays,
  FaCheck,
  FaXmark,
  FaArrowsRotate,
  FaFilePdf,
  FaImage,
  FaCloudArrowUp,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  DEFAULT_NOTICES,
  DEFAULT_NOTICE_CATEGORIES,
  CATEGORY_LABELS,
  NoticeItem,
  NoticeCategoryItem,
  formatNoticeDate,
  extractDriveIdFromUrl,
} from "@/lib/defaultNotices";

export default function AdminNoticesManager() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [categories, setCategories] = useState<NoticeCategoryItem[]>(
    DEFAULT_NOTICE_CATEGORIES,
  );
  const [showCatManager, setShowCatManager] = useState<boolean>(false);
  const [newCategoryLabel, setNewCategoryLabel] = useState<string>("");
  const [catBusy, setCatBusy] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState<boolean>(false);
  const [uploadingImg, setUploadingImg] = useState<boolean>(false);
  const formTopRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    title: "",
    date: new Date().toLocaleDateString("bn-BD", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }),
    category: "exam" as NoticeItem["category"],
    targetClass: "প্লে - ১০ম শ্রেণি",
    isPinned: false,
    summary: "",
    details: "",
    attachmentUrl: "",
    pdfUrl: "",
    imageUrl: "",
  });

  useEffect(() => {
    fetchNotices();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`/api/notices/categories?_t=${Date.now()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (Array.isArray(data?.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
    } catch {}
  };

  const handleCreateCategory = async () => {
    const label = newCategoryLabel.trim();
    if (!label) {
      toast.error("নতুন ক্যাটাগরির নাম লিখুন");
      return;
    }
    setCatBusy(true);
    try {
      const res = await fetch("/api/notices/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || "ক্যাটাগরি তৈরি করা যায়নি");
        return;
      }
      if (Array.isArray(data?.categories)) {
        setCategories(data.categories);
      }
      if (data?.created?.id) {
        setFormData((prev) => ({ ...prev, category: data.created.id }));
      }
      setNewCategoryLabel("");
      toast.success("নতুন ক্যাটাগরি তৈরি হয়েছে!");
    } catch {
      toast.error("ক্যাটাগরি তৈরি করতে সমস্যা হয়েছে");
    } finally {
      setCatBusy(false);
    }
  };

  const handleDeleteCategory = async (cat: NoticeCategoryItem) => {
    if (categories.length <= 1) {
      toast.error("অন্তত একটি ক্যাটাগরি থাকতে হবে");
      return;
    }
    setCatBusy(true);
    try {
      const res = await fetch(
        `/api/notices/categories?id=${encodeURIComponent(cat.id)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || "ক্যাটাগরি ডিলিট করা যায়নি");
        return;
      }
      if (Array.isArray(data?.categories)) {
        setCategories(data.categories);
        if (formData.category === cat.id && data.categories[0]) {
          setFormData((prev) => ({ ...prev, category: data.categories[0].id }));
        }
      }
      toast.success(`"${cat.label}" ক্যাটাগরি ডিলিট হয়েছে!`);
    } catch {
      toast.error("ক্যাটাগরি ডিলিট করতে সমস্যা হয়েছে");
    } finally {
      setCatBusy(false);
    }
  };

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/notices?_t=${Date.now()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.notices && Array.isArray(data.notices)) {
        setNotices(data.notices);
      }
    } catch {
      // Empty
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      title: "",
      date: new Date().toLocaleDateString("bn-BD", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }),
      category: "exam",
      targetClass: "প্লে - ১০ম শ্রেণি",
      isPinned: false,
      summary: "",
      details: "",
      attachmentUrl: "",
      pdfUrl: "",
      imageUrl: "",
    });
  };

  const handleUploadAttachment = async (file: File, kind: "pdf" | "image") => {
    if (!file) return;
    if (kind === "pdf") setUploadingPdf(true);
    else setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (kind === "image") fd.append("folder", "nilphamari_cadet_academy/notices");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        toast.error(data?.error || "আপলোড ব্যর্থ হয়েছে");
        return;
      }
      if (kind === "pdf") {
        setFormData((prev) => ({ ...prev, pdfUrl: data.url }));
        toast.success("PDF ফাইল Google Drive-এ আপলোড ও সেট হয়েছে!");
      } else {
        setFormData((prev) => ({ ...prev, imageUrl: data.url }));
        toast.success("নোটিশের ছবি আপলোড হয়েছে!");
      }
    } catch {
      toast.error("আপলোডে সমস্যা হয়েছে");
    } finally {
      if (kind === "pdf") setUploadingPdf(false);
      else setUploadingImg(false);
    }
  };

  const handleEditClick = (notice: NoticeItem) => {
    setEditingId(notice.id);
    setFormData({
      title: notice.title || "",
      date: notice.date || formatNoticeDate(notice.date, notice.createdAt),
      category: notice.category || "exam",
      targetClass: notice.targetClass || "প্লে - ১০ম শ্রেণি",
      isPinned: Boolean(notice.isPinned),
      summary: notice.summary || notice.content || "",
      details: notice.details || notice.content || notice.summary || "",
      attachmentUrl: notice.attachmentUrl || "",
      pdfUrl: notice.pdfUrl || "",
      imageUrl: notice.imageUrl || "",
    });

    // Auto scroll up to the notice form at the top
    setTimeout(() => {
      if (formTopRef.current) {
        formTopRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
      const adminMain = document.querySelector(".admin-main");
      if (adminMain) {
        adminMain.scrollTo({ top: 0, behavior: "smooth" });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.summary.trim()) {
      toast.error("নোটিশের শিরোনাম ও সংক্ষিপ্ত বিবরণ লিখুন");
      return;
    }

    setSubmitting(true);
    try {
      const selectedCat = categories.find((c) => c.id === formData.category);
      const payload = {
        ...formData,
        categoryLabel:
          selectedCat?.label ||
          CATEGORY_LABELS[formData.category] ||
          formData.category,
      };
      const res = await fetch("/api/notices", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingId ? { id: editingId, ...payload } : payload,
        ),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "সংরক্ষণ ব্যর্থ হয়েছে");
      }

      toast.success(
        editingId
          ? "নোটিশ সফলভাবে আপডেট হয়েছে!"
          : "নতুন নোটিশ সফলভাবে প্রকাশিত হয়েছে!",
      );
      if (data.notice) {
        setNotices((prev) => [
          data.notice,
          ...prev.filter((n) => n.id !== data.notice.id),
        ]);
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("noticesUpdated"));
      }
      resetForm();
      await fetchNotices();
    } catch (err: any) {
      toast.error(err.message || "সমস্যা হয়েছে");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePin = async (notice: NoticeItem) => {
    try {
      const res = await fetch("/api/notices", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: notice.id,
          isPinned: !notice.isPinned,
        }),
      });
      if (!res.ok) throw new Error("আপডেট ব্যর্থ হয়েছে");
      toast.success(
        !notice.isPinned ? "নোটিশটি পিন করা হয়েছে!" : "নোটিশ আনপিন করা হয়েছে",
      );
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("noticesUpdated"));
      }
      await fetchNotices();
    } catch {
      toast.error("পিন স্ট্যাটাস পরিবর্তন করা যায়নি");
    }
  };

  const handleDelete = (notice: NoticeItem) => {
    toast.custom(
      (t) => (
        <div className="bg-white rounded-2xl p-6 shadow-2xl border-2 border-[#C8102E] max-w-md w-full space-y-4">
          <div className="space-y-1">
            <span className="text-[11px] font-bold bg-red-50 text-[#C8102E] px-2.5 py-0.5 rounded-sm">
              নোটিশ ডিলিট নিশ্চিতকরণ
            </span>
            <h4 className="text-base font-bold text-[#772B91]">
              আপনি কি নিশ্চিতভাবে এই নোটিশটি মুছে ফেলতে চান?
            </h4>
            <p className="text-xs text-slate-600 line-clamp-2">
              “{notice.title}”
            </p>
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              className="px-4 py-2 rounded-sm text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={async () => {
                toast.dismiss(t.id);
                try {
                  const res = await fetch(
                    `/api/notices?id=${encodeURIComponent(notice.id)}`,
                    {
                      method: "DELETE",
                    },
                  );
                  if (!res.ok) throw new Error("ডিলিট ব্যর্থ হয়েছে");
                  toast.success("নোটিশ সফলভাবে মুছে ফেলা হয়েছে!");
                  setNotices((prev) => prev.filter((n) => n.id !== notice.id));
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new Event("noticesUpdated"));
                  }
                  await fetchNotices();
                } catch {
                  toast.error("নোটিশ ডিলিট করতে সমস্যা হয়েছে");
                }
              }}
              className="px-4 py-2 rounded-sm text-xs font-bold bg-[#772B91] hover:bg-[#A50D26] text-white"
            >
              হ্যাঁ, ডিলিট করুন
            </button>
          </div>
        </div>
      ),
      { duration: 15000 },
    );
  };

  return (
    <div className="space-y-6">
      {/* Add / Edit Notice Form */}
      <div
        ref={formTopRef}
        className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 scroll-mt-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center text-lg">
              <FaBell />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#772B91]">
                {editingId
                  ? "নোটিশ এডিট ও আপডেট করুন"
                  : "নতুন নোটিশ প্রকাশ করুন"}
              </h2>
              <p className="text-xs text-slate-500">
                এখানে যুক্ত বা আপডেট করা নোটিশ সাথে সাথে ওয়েবসাইটের নোটিশ বোর্ডে
                ও হোমপেজে ডাইনামিকভাবে দেখাবে
              </p>
            </div>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold self-start sm:self-auto"
            >
              <FaXmark /> এডিট বাতিল করুন
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label className="block font-bold text-slate-700 mb-1">
                নোটিশের শিরোনাম *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="যেমন: প্লে থেকে দশম শ্রেণির মাসিক পরীক্ষার সময়সূচি প্রকাশ"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-semibold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
              />
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block font-bold text-slate-700">
                  ক্যাটাগরি
                </label>
                <button
                  type="button"
                  onClick={() => setShowCatManager((prev) => !prev)}
                  className="text-[11px] font-bold text-[#772B91] hover:underline cursor-pointer"
                >
                  {showCatManager ? "বন্ধ করুন" : "+ তৈরি / ডিলিট"}
                </button>
              </div>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value,
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-semibold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">
                শ্রেণি
              </label>
              <input
                type="text"
                value={formData.targetClass}
                onChange={(e) =>
                  setFormData({ ...formData, targetClass: e.target.value })
                }
                placeholder="৫ম - ১০ম শ্রেণি"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-semibold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">
                তারিখ
              </label>
              <input
                type="text"
                value={formData.date}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
                placeholder="১০ নভেম্বর, ২০২৬"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-semibold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
              />
            </div>
          </div>

          {showCatManager && (
            <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[#772B91]">
                  নোটিশ ক্যাটাগরি তৈরি ও ডিলিট করুন
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCategoryLabel}
                    onChange={(e) => setNewCategoryLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleCreateCategory();
                      }
                    }}
                    placeholder="নতুন ক্যাটাগরির নাম লিখুন..."
                    className="bg-white border border-purple-300 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#772B91] w-52 sm:w-60"
                  />
                  <button
                    type="button"
                    disabled={catBusy}
                    onClick={handleCreateCategory}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
                  >
                    <FaPlus className="w-3 h-3" />
                    <span>যুক্ত করুন</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <span
                    key={cat.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-purple-200 text-xs font-bold text-slate-700 shadow-2xs"
                  >
                    <span>{cat.label}</span>
                    {categories.length > 1 && (
                      <button
                        type="button"
                        disabled={catBusy}
                        onClick={() => handleDeleteCategory(cat)}
                        className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-full p-0.5 transition-colors cursor-pointer disabled:opacity-50"
                        title={`"${cat.label}" ডিলিট করুন`}
                      >
                        <FaXmark className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              সংক্ষিপ্ত বিবরণ (Summary) *
            </label>
            <input
              type="text"
              required
              value={formData.summary}
              onChange={(e) =>
                setFormData({ ...formData, summary: e.target.value })
              }
              placeholder="নোটিশ কার্ডে দেখানোর জন্য ১-২ লাইনের সংক্ষিপ্ত বিবরণ লিখুন..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              বিস্তারিত নোটিশ (Full Details)
            </label>
            <textarea
              rows={4}
              value={formData.details}
              onChange={(e) =>
                setFormData({ ...formData, details: e.target.value })
              }
              placeholder="বিস্তারিত দেখুন বাটনে ক্লিক করলে যে সম্পূর্ণ বিজ্ঞপ্তিটি দেখাবে তা এখানে লিখুন..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
            />
          </div>

          {/* PDF (Google Drive) & Image Upload / Link */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <FaFilePdf className="text-[#C8102E]" /> PDF / Google Drive লিংক
                </label>
                <label className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#772B91] text-slate-700 cursor-pointer inline-flex items-center gap-1">
                  <FaCloudArrowUp className="text-[#772B91]" />
                  <span>{uploadingPdf ? "আপলোড হচ্ছে..." : "PDF আপলোড"}</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleUploadAttachment(e.target.files[0], "pdf");
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={formData.pdfUrl}
                onChange={(e) => setFormData({ ...formData, pdfUrl: e.target.value })}
                placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 focus:outline-none focus:border-[#772B91]"
              />
              {extractDriveIdFromUrl(formData.pdfUrl) && (
                <p className="text-[10.5px] font-bold text-emerald-700">
                  ✓ Google Drive PDF শনাক্ত হয়েছে (বিস্তারিত দেখুন-এ ওয়েবসাইটের ভেতরেই প্রিভিউ দেখাবে)
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <FaImage className="text-[#772B91]" /> নোটিশের ছবি (ঐচ্ছিক)
                </label>
                <label className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#772B91] text-slate-700 cursor-pointer inline-flex items-center gap-1">
                  <FaCloudArrowUp className="text-[#772B91]" />
                  <span>{uploadingImg ? "আপলোড হচ্ছে..." : "ছবি আপলোড"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleUploadAttachment(e.target.files[0], "image");
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="ছবির URL বা আপলোড করুন..."
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 focus:outline-none focus:border-[#772B91]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={formData.isPinned}
                  onChange={(e) =>
                    setFormData({ ...formData, isPinned: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#C8102E] rounded"
                />
                <span>
                  টপ পিন করা নোটিশ হিসেবে রাখুন (হোমপেজ ও সবার উপরে দেখাবে)
                </span>
              </label>

              <input
                type="text"
                value={formData.attachmentUrl}
                onChange={(e) =>
                  setFormData({ ...formData, attachmentUrl: e.target.value })
                }
                placeholder="লিংক (ঐচ্ছিক, যেমন: /results বা /pdfs)"
                className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 bg-[#772B91] hover:bg-[#A50D26] text-white font-bold px-6 py-3 rounded-sm shadow-sm transition disabled:opacity-60"
            >
              {editingId ? <FaCheck /> : <FaPlus />}
              <span>
                {submitting
                  ? "সংরক্ষণ হচ্ছে..."
                  : editingId
                    ? "নোটিশ আপডেট করুন"
                    : "নোটিশ প্রকাশ করুন"}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Published Notices List */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#772B91]">
              প্রকাশিত সকল নোটিশ ({notices.length}টি)
            </h3>
            <p className="text-xs text-slate-500">
              যেকোনো নোটিশ পিন, এডিট অথবা ডিলিট করুন
            </p>
          </div>

          <button
            type="button"
            onClick={fetchNotices}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#772B91] hover:text-[#C8102E] bg-slate-100 px-3 py-2 rounded-sm transition"
          >
            <FaArrowsRotate className={loading ? "animate-spin" : ""} />
            <span>রিফ্রেশ</span>
          </button>
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="p-8 text-center text-xs font-bold text-slate-500 animate-pulse">
              নোটিশ লোড হচ্ছে...
            </div>
          ) : notices.length === 0 ? (
            <div className="p-10 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 space-y-2">
              <FaBell className="w-8 h-8 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-700">
                বর্তমানে কোনো নোটিশ নেই
              </h4>
              <p className="text-xs text-slate-500">
                ওপরের ফর্মটি পূরণ করে নতুন নোটিশ প্রকাশ করুন।
              </p>
            </div>
          ) : (
            notices.map((notice) => (
              <div
                key={notice.id}
                className={`p-4 sm:p-5 rounded-2xl border transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  notice.isPinned
                    ? "bg-red-50/30 border-l-4 border-l-[#C8102E] border-slate-200"
                    : "bg-slate-50/60 border-slate-200"
                }`}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {notice.isPinned && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#772B91] text-white px-2 py-0.5 rounded-sm">
                        <FaThumbtack className="w-2.5 h-2.5" /> পিন করা
                      </span>
                    )}
                    <span className="text-[11px] font-bold bg-white text-[#772B91] px-2.5 py-0.5 rounded-sm border border-slate-200">
                      {notice.categoryLabel || "সাধারণ নোটিশ"}
                    </span>
                    <span className="text-[11px] font-bold bg-red-50 text-[#C8102E] px-2 py-0.5 rounded-sm">
                      {notice.targetClass || "সকল শ্রেণি"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <FaCalendarDays className="text-slate-400" />{" "}
                      {notice.date ||
                        formatNoticeDate(notice.date, notice.createdAt)}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-bold text-[#772B91]">
                    {notice.title}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {notice.summary || notice.content || notice.details}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(notice)}
                    title={notice.isPinned ? "আনপিন করুন" : "পিন করুন"}
                    className={`px-3 py-2 rounded-sm text-xs font-bold inline-flex items-center gap-1.5 transition ${
                      notice.isPinned
                        ? "bg-[#772B91] text-white"
                        : "bg-white border border-slate-200 text-slate-700 hover:border-[#C8102E] hover:text-[#C8102E]"
                    }`}
                  >
                    <FaThumbtack className="w-3 h-3" />
                    <span>{notice.isPinned ? "পিনড" : "পিন"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEditClick(notice)}
                    className="px-3 py-2 rounded-sm text-xs font-bold bg-[#772B91] hover:bg-slate-800 text-white inline-flex items-center gap-1.5 transition"
                  >
                    <FaPenToSquare className="w-3 h-3" />
                    <span>এডিট</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(notice)}
                    className="px-3 py-2 rounded-sm text-xs font-bold bg-rose-100 hover:bg-rose-600 text-rose-700 hover:text-white inline-flex items-center gap-1.5 transition"
                  >
                    <FaTrashCan className="w-3 h-3" />
                    <span>ডিলিট</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
