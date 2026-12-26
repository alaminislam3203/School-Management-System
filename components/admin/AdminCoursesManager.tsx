"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  CourseItem,
  COURSE_CATEGORIES,
  DEFAULT_COURSES,
} from "@/lib/defaultCourses";
import {
  FaPlus,
  FaPenToSquare,
  FaTrashCan,
  FaGraduationCap,
  FaCheck,
  FaXmark,
  FaMagnifyingGlass,
  FaCloudArrowUp,
  FaEye,
  FaHouse,
  FaTag,
  FaBangladeshiTakaSign,
  FaArrowsRotate,
} from "react-icons/fa6";
import toast from "react-hot-toast";

export default function AdminCoursesManager() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);

  // Form Fields
  const [title, setTitle] = useState<string>("");
  const [subtitle, setSubtitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [category, setCategory] = useState<string>("স্কিলস ও আইটি");
  const [badge, setBadge] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [price, setPrice] = useState<number>(1500);
  const [originalPrice, setOriginalPrice] = useState<number>(2000);
  const [status, setStatus] = useState<"active" | "closed">("active");
  const [enrollLink, setEnrollLink] = useState<string>("");
  const [instructors, setInstructors] = useState<string>("মোঃ সুজন হোসেন ");
  const [totalEnrolled, setTotalEnrolled] = useState<string>("৫০০+ শিক্ষার্থী");
  const [duration, setDuration] = useState<string>("৩ মাস • ৪০+ ক্লাস");
  const [featuresText, setFeaturesText] = useState<string>("");
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [featuredOnHome, setFeaturedOnHome] = useState<boolean>(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/courses", { cache: "no-store" });
      const data = await res.json();
      if (data?.courses && Array.isArray(data.courses)) {
        setCourses(data.courses);
      }
    } catch {
      toast.error("কোর্স লোড করতে সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const openAddModal = () => {
    setEditingCourse(null);
    setTitle("");
    setSubtitle("");
    setDescription("");
    setCategory("স্কিলস ও আইটি");
    setBadge("");
    setImageUrl(
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
    );
    setPrice(1500);
    setOriginalPrice(2000);
    setStatus("active");
    setEnrollLink("");
    setInstructors("মোঃ সুজন হোসেন ");
    setTotalEnrolled("৫০০+ শিক্ষার্থী");
    setDuration("৩ মাস • ৪০+ ক্লাস");
    setFeaturesText("");
    setDisplayOrder(courses.length + 1);
    setFeaturedOnHome(true);
    setIsModalOpen(true);
  };

  const openEditModal = (c: CourseItem) => {
    setEditingCourse(c);
    setTitle(c.title);
    setSubtitle(c.subtitle || "");
    setDescription(c.description || "");
    setCategory(c.category || "স্কিলস ও আইটি");
    setBadge(c.badge || "");
    setImageUrl(c.imageUrl || "");
    setPrice(c.price || 0);
    setOriginalPrice(c.originalPrice || c.price || 0);
    setStatus(c.status || "active");
    setEnrollLink(c.enrollLink || "");
    setInstructors(c.instructors || "");
    setTotalEnrolled(c.totalEnrolled || "");
    setDuration(c.duration || "");
    setFeaturesText((c.features || []).join("\n"));
    setDisplayOrder(c.displayOrder || 1);
    setFeaturedOnHome(c.featuredOnHome !== false);
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const toastId = toast.loading("ছবি ক্লাউডিনারিতে আপলোড হচ্ছে...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "nilphamari_cadet_academy/courses");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "আপলোড ব্যর্থ হয়েছে");
      }

      setImageUrl(data.url);
      toast.success("ছবি সফলভাবে আপলোড হয়েছে!", { id: toastId });
    } catch (err: any) {
      toast.error(err.message || "ছবি আপলোডে সমস্যা হয়েছে", { id: toastId });
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("কোর্সের নাম লিখুন!");
      return;
    }

    setSaving(true);
    const toastId = toast.loading("কোর্স সংরক্ষণ করা হচ্ছে...");

    const features = featuresText
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);

    const discountAmount = originalPrice > price ? originalPrice - price : 0;
    const discountPercent =
      originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0;

    const payload = {
      ...(editingCourse ? { id: editingCourse.id } : {}),
      title: title.trim(),
      subtitle: subtitle.trim(),
      description: description.trim(),
      category: category.trim(),
      badge: badge.trim(),
      imageUrl: imageUrl.trim(),
      price: Number(price),
      originalPrice: Number(originalPrice),
      discountPercent,
      discountAmount,
      status,
      enrollLink: enrollLink.trim(),
      instructors: instructors.trim(),
      totalEnrolled: totalEnrolled.trim(),
      duration: duration.trim(),
      features,
      displayOrder: Number(displayOrder),
      featuredOnHome,
    };

    try {
      const method = editingCourse ? "PATCH" : "POST";
      const res = await fetch("/api/courses", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "সংরক্ষণ করতে সমস্যা হয়েছে");
      }

      toast.success(
        editingCourse
          ? "কোর্স সফলভাবে আপডেট করা হয়েছে!"
          : "নতুন কোর্স সফলভাবে যোগ করা হয়েছে!",
        { id: toastId },
      );
      setIsModalOpen(false);
      fetchCourses();
    } catch (err: any) {
      toast.error(err.message || "সংরক্ষণ ব্যর্থ হয়েছে", { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (c: CourseItem) => {
    const newStatus = c.status === "active" ? "closed" : "active";
    try {
      const res = await fetch("/api/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: c.id, status: newStatus }),
      });
      if (res.ok) {
        setCourses((prev) =>
          prev.map((item) =>
            item.id === c.id ? { ...item, status: newStatus } : item,
          ),
        );
        toast.success(
          newStatus === "active"
            ? "ভর্তি সফলভাবে চালু করা হয়েছে!"
            : "কোর্সে ভর্তি বন্ধ করা হয়েছে!",
        );
      }
    } catch {
      toast.error("স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে");
    }
  };

  const handleToggleHome = async (c: CourseItem) => {
    const newFeatured = !c.featuredOnHome;
    try {
      const res = await fetch("/api/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: c.id, featuredOnHome: newFeatured }),
      });
      if (res.ok) {
        setCourses((prev) =>
          prev.map((item) =>
            item.id === c.id ? { ...item, featuredOnHome: newFeatured } : item,
          ),
        );
        toast.success(
          newFeatured
            ? "হোমপেজে দেখানো শুরু হয়েছে!"
            : "হোমপেজ থেকে লুকানো হয়েছে!",
        );
      }
    } catch {
      toast.error("পরিবর্তন ব্যর্থ হয়েছে");
    }
  };

  const handleDeleteCourse = async (id: string, name: string) => {
    if (!confirm(`আপনি কি নিশ্চিত যে "${name}" কোর্সটি মুছে ফেলতে চান?`)) {
      return;
    }

    const toastId = toast.loading("মুছে ফেলা হচ্ছে...");
    try {
      const res = await fetch(`/api/courses?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "মুছতে সমস্যা হয়েছে");
      }
      toast.success("কোর্স সফলভাবে মুছে ফেলা হয়েছে!", { id: toastId });
      setCourses((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      toast.error(err.message || "মুছে ফেলা ব্যর্থ হয়েছে", { id: toastId });
    }
  };

  // Filtered courses
  const filtered = courses.filter((c) => {
    const q = search.toLowerCase().trim();
    const matchSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      (c.instructors && c.instructors.toLowerCase().includes(q));

    const matchCat = filterCategory === "all" || c.category === filterCategory;
    const matchStatus = filterStatus === "all" || c.status === filterStatus;

    return matchSearch && matchCat && matchStatus;
  });

  const activeCount = courses.filter((c) => c.status === "active").length;
  const closedCount = courses.filter((c) => c.status === "closed").length;
  const homeCount = courses.filter((c) => c.featuredOnHome).length;

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-[#772B91]">
              <FaGraduationCap className="w-5 h-5" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#772B91]">
              কোর্স ও অনলাইন ব্যাচ ব্যবস্থাপনা
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            মোট {courses.length}টি কোর্স সংরক্ষিত রয়েছে। নতুন কোর্স যোগ, ফি
            পরিবর্তন ও ভর্তি নিয়ন্ত্রণ করুন।
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchCourses}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition cursor-pointer"
            title="রিফ্রেশ"
          >
            <FaArrowsRotate
              className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            />
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
          >
            <FaPlus className="w-3.5 h-3.5" />
            <span>নতুন কোর্স যোগ করুন</span>
          </button>
        </div>
      </div>

      {/* Stats Quick Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl sm:rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">মোট কোর্স</div>
          <div className="text-2xl font-black text-[#772B91] mt-1">
            {courses.length}টি
          </div>
        </div>
        <div className="bg-emerald-50/60 rounded-xl sm:rounded-2xl p-4 border border-emerald-200 shadow-xs">
          <div className="text-xs font-semibold text-emerald-800">
            ভর্তি চলছে (Active)
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-1">
            {activeCount}টি
          </div>
        </div>
        <div className="bg-slate-100/70 rounded-xl sm:rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-slate-600">
            ভর্তি বন্ধ (Closed)
          </div>
          <div className="text-2xl font-black text-slate-700 mt-1">
            {closedCount}টি
          </div>
        </div>
        <div className="bg-blue-50/60 rounded-xl sm:rounded-2xl p-4 border border-blue-200 shadow-xs">
          <div className="text-xs font-semibold text-blue-800">
            হোমপেজে প্রদর্শিত
          </div>
          <div className="text-2xl font-black text-[#772B91] mt-1">
            {homeCount}টি
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <FaMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="কোর্সের নাম বা শিক্ষক দিয়ে খুঁজুন..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91] bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-hidden focus:border-[#772B91]"
          >
            <option value="all">সকল ক্যাটাগরি</option>
            {COURSE_CATEGORIES.filter((c) => c !== "সকল কোর্স").map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-hidden focus:border-[#772B91]"
          >
            <option value="all">সকল স্ট্যাটাস</option>
            <option value="active">ভর্তি চলছে (Active)</option>
            <option value="closed">ভর্তি বন্ধ (Closed)</option>
          </select>
        </div>
      </div>

      {/* Courses List / Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            কোর্স তালিকা লোড হচ্ছে...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FaGraduationCap className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="font-bold text-slate-700 text-base">
              কোনো কোর্স পাওয়া যায়নি
            </h4>
            <p className="text-xs text-slate-500">
              অনুগ্রহ করে ফিল্টার পরিবর্তন করুন বা নতুন কোর্স যোগ করুন।
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <th className="py-3 px-4">ছবি ও কোর্স</th>
                  <th className="py-3 px-3">ক্যাটাগরি</th>
                  <th className="py-3 px-3">ফি ও ছাড়</th>
                  <th className="py-3 px-3 text-center">ভর্তি স্ট্যাটাস</th>
                  <th className="py-3 px-3 text-center">হোমপেজ</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((course) => {
                  const hasDiscount =
                    course.originalPrice > course.price ||
                    (course.discountAmount && course.discountAmount > 0);
                  const isClosed = course.status === "closed";

                  return (
                    <tr
                      key={course.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={course.imageUrl}
                            alt={course.title}
                            className="w-14 h-10 object-cover rounded-lg border border-slate-200 bg-slate-100 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-[#772B91] line-clamp-1">
                              {course.title}
                            </div>
                            <div className="text-[11px] text-slate-500 line-clamp-1">
                              {course.subtitle || course.description}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span className="inline-block bg-slate-100 text-slate-700 text-[11px] font-bold px-2 py-0.5 rounded">
                          {course.category}
                        </span>
                        {course.badge && (
                          <span className="ml-1 inline-block bg-amber-100 text-amber-800 text-[10px] font-black px-1.5 py-0.2 rounded">
                            {course.badge}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-black text-emerald-600">
                          ৳{course.price}
                        </div>
                        {hasDiscount && (
                          <div className="text-[11px] text-slate-400 line-through">
                            ৳{course.originalPrice}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(course)}
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full cursor-pointer transition ${
                            isClosed
                              ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                          }`}
                        >
                          {isClosed ? (
                            <>
                              <FaXmark className="w-2.5 h-2.5" />
                              <span>ভর্তি বন্ধ</span>
                            </>
                          ) : (
                            <>
                              <FaCheck className="w-2.5 h-2.5 text-emerald-600" />
                              <span>ভর্তি চলছে</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleHome(course)}
                          className={`text-xs font-bold px-2 py-1 rounded cursor-pointer transition ${
                            course.featuredOnHome
                              ? "bg-blue-50 text-[#772B91] hover:bg-blue-100"
                              : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                          }`}
                        >
                          {course.featuredOnHome ? "প্রদর্শিত" : "লুকানো"}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(course)}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                            title="সম্পাদনা করুন"
                          >
                            <FaPenToSquare className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteCourse(course.id, course.title)
                            }
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <FaTrashCan className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          ADD / EDIT MODAL
      ───────────────────────────────────────────────────────────── */}
      {isModalOpen && (
        <div
          onClick={() => !saving && setIsModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full overflow-hidden border border-slate-200 shadow-2xl animate-in zoom-in-95 duration-200 my-8"
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#772B91] to-[#772B91] text-white p-4 sm:p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaGraduationCap className="w-5 h-5 text-amber-300" />
                <h3 className="text-base sm:text-lg font-black">
                  {editingCourse
                    ? "কোর্স সম্পাদনা করুন"
                    : "নতুন কোর্স যোগ করুন"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-red-600 text-white flex items-center justify-center transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSaveCourse}
              className="p-4 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    কোর্সের পূর্ণ নাম <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="উদা: Graphic Design করে Freelancing"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ক্যাটাগরি <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91] bg-white"
                  >
                    {COURSE_CATEGORIES.filter((c) => c !== "সকল কোর্স").map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ),
                    )}
                    <option value="অন্যান্য">অন্যান্য</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ব্যাজ (ঐচ্ছিক)
                  </label>
                  <select
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91] bg-white"
                  >
                    <option value="">কোনো ব্যাজ নেই</option>
                    <option value="POPULAR">POPULAR (হলুদ ব্যাজ)</option>
                    <option value="NEW">NEW (লাল ব্যাজ)</option>
                    <option value="HOT">HOT (স্পেশাল ব্যাজ)</option>
                    <option value="SPECIAL">SPECIAL</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    সংক্ষিপ্ত বিবরণী (Subtitle)
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="কার্ডের শিরোনামের নিচে ১-২ লাইনের সংক্ষেপ"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                  />
                </div>

                {/* Image Upload / URL */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    কোর্সের কভার ব্যানার ছবি (16:9 অনুপাত)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                    />
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer shrink-0"
                    >
                      <FaCloudArrowUp className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? "আপলোড..." : "ছবি আপলোড"}</span>
                    </button>
                  </div>
                  {imageUrl && (
                    <div className="relative aspect-[16/9] w-36 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Price & Original Price */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    বর্তমান ফি (Price ৳) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91] font-bold text-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    পূর্বের মূল ফি (Original Price ৳)
                  </label>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(Number(e.target.value))}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                  />
                </div>

                {/* Auto Calculated Discount Preview */}
                {originalPrice > price && (
                  <div className="sm:col-span-2 bg-emerald-50 text-emerald-800 text-xs font-bold p-2.5 rounded-xl border border-emerald-200 flex items-center justify-between">
                    <span>
                      ডিসকাউন্ট: ৳{originalPrice - price} ছাড় (
                      {Math.round(
                        ((originalPrice - price) / originalPrice) * 100,
                      )}
                      %)
                    </span>
                    <span className="text-[11px] text-emerald-600">
                      কার্ডে স্বয়ংক্রিয়ভাবে দেখাবে
                    </span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ভর্তি স্ট্যাটাস <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91] bg-white font-bold"
                  >
                    <option value="active">
                      ভর্তি চলছে (Active - ভর্তি বাটন শো করবে)
                    </option>
                    <option value="closed">
                      ভর্তি বন্ধ (Closed - ধূসর বাটন শো করবে)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    কোর্স সময়কাল / ক্লাসের সংখ্যা
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="উদা: ৩ মাস • ৪০+ লাইভ ক্লাস"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    শিক্ষক / মেন্টর
                  </label>
                  <input
                    type="text"
                    value={instructors}
                    onChange={(e) => setInstructors(e.target.value)}
                    placeholder="উদা: মোঃ সুজন হোসেন "
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    মোট শিক্ষার্থী সংখ্যা (Social Proof)
                  </label>
                  <input
                    type="text"
                    value={totalEnrolled}
                    onChange={(e) => setTotalEnrolled(e.target.value)}
                    placeholder="উদা: ৮৫০+ শিক্ষার্থী"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    কাস্টম ভর্তি লিংক (ঐচ্ছিক - দিলে সরাসরি লিংকে যাবে)
                  </label>
                  <input
                    type="url"
                    value={enrollLink}
                    onChange={(e) => setEnrollLink(e.target.value)}
                    placeholder="https://... (ফাঁকা রাখলে ডিফল্ট ভর্তি পপআপ ওপেন হবে)"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    কোর্সের বৈশিষ্ট্যসমূহ (প্রতি লাইনে একটি করে)
                  </label>
                  <textarea
                    rows={3}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    placeholder="লাইভ ক্লাস রেকর্ডিং&#10;সাপ্তাহিক মডেল টেস্ট&#10;নীলফামারী ক্যাডেট একাডেমি প্রিমিয়াম শিট"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    প্রদর্শনের ক্রম (Display Order)
                  </label>
                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="featuredOnHome"
                    checked={featuredOnHome}
                    onChange={(e) => setFeaturedOnHome(e.target.checked)}
                    className="w-4 h-4 rounded text-[#772B91] focus:ring-[#772B91]"
                  />
                  <label
                    htmlFor="featuredOnHome"
                    className="text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    হোমপেজের কোর্স সেকশনে দেখান
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#772B91] hover:bg-[#5e2173] text-white transition shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {saving
                    ? "সংরক্ষণ হচ্ছে..."
                    : editingCourse
                      ? "আপডেট করুন"
                      : "কোর্স যোগ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
