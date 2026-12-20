"use client";

import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import {
  FaBookOpen,
  FaPlus,
  FaPenToSquare,
  FaTrashCan,
  FaMagnifyingGlass,
  FaGraduationCap,
  FaCheck,
  FaXmark,
  FaClock,
  FaArrowUpRightFromSquare,
  FaLayerGroup,
  FaBook,
  FaImage,
  FaCloudArrowUp,
  FaTrash,
  FaPaste,
} from "react-icons/fa6";
import { NctbSubjectItem } from "@/lib/nctbSubjects";

const CLASS_LABELS: Record<string | number, string> = {
  4: "৪র্থ শ্রেণি",
  5: "৫ম শ্রেণি",
  6: "৬ষ্ঠ শ্রেণি",
  7: "৭ম শ্রেণি",
  8: "৮ম শ্রেণি",
  9: "৯ম শ্রেণি",
  10: "১০ম শ্রেণি",
  11: "একাদশ শ্রেণি",
  12: "দ্বাদশ শ্রেণি",
  "9-10": "৯ম-১০ম শ্রেণি (SSC)",
  "11-12": "একাদশ-দ্বাদশ শ্রেণি (HSC)",
};

const CLASS_TABS = [
  { key: "all", label: "সকল শ্রেণি" },
  { key: "4", label: "৪র্থ শ্রেণি", grades: [4] },
  { key: "5", label: "৫ম শ্রেণি", grades: [5] },
  { key: "6", label: "৬ষ্ঠ শ্রেণি", grades: [6] },
  { key: "7", label: "৭ম শ্রেণি", grades: [7] },
  { key: "8", label: "৮ম শ্রেণি", grades: [8] },
  { key: "9-10", label: "৯ম-১০ম শ্রেণি (SSC)", grades: [9, 10] },
  { key: "11-12", label: "একাদশ-দ্বাদশ শ্রেণি (HSC)", grades: [11, 12] },
];

const FORM_CLASS_OPTIONS = [
  { value: "4", label: "৪র্থ শ্রেণি (Class 4)" },
  { value: "5", label: "৫ম শ্রেণি (Class 5)" },
  { value: "6", label: "৬ষ্ঠ শ্রেণি (Class 6)" },
  { value: "7", label: "৭ম শ্রেণি (Class 7)" },
  { value: "8", label: "৮ম শ্রেণি (Class 8)" },
  { value: "9-10", label: "৯ম-১০ম শ্রেণি (SSC - Class 9 & 10)" },
  { value: "11-12", label: "একাদশ-দ্বাদশ শ্রেণি (HSC - Class 11 & 12)" },
];

const GROUP_OPTIONS = [
  "সকল বিভাগ (Common)",
  "বিজ্ঞান বিভাগ (Science)",
  "ব্যবসায় শিক্ষা (Business Studies)",
  "মানবিক বিভাগ (Humanities)",
];

export default function AdminSubjectsManager() {
  const [subjects, setSubjects] = useState<NctbSubjectItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [uploadingCover, setUploadingCover] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [dragOverCardId, setDragOverCardId] = useState<string | null>(null);
  const [uploadingCardId, setUploadingCardId] = useState<string | null>(null);

  const [selectedClassFilter, setSelectedClassFilter] = useState<string>("all");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<{
    classGrade: string | number;
    subjectName: string;
    bookTitle: string;
    subjectCode: string;
    group: string;
    fullMarks: string;
    isCompulsory: boolean;
    nctbBookUrl: string;
    coverImage: string;
  }>({
    classGrade: "9-10",
    subjectName: "",
    bookTitle: "",
    subjectCode: "",
    group: "সকল বিভাগ (Common)",
    fullMarks: "100",
    isCompulsory: true,
    nctbBookUrl: "https://nctb.portal.gov.bd",
    coverImage: "",
  });

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/subjects", { cache: "no-store" });
      const data = await res.json();
      if (data.subjects && Array.isArray(data.subjects)) {
        setSubjects(data.subjects);
      }
    } catch {
      toast.error("বিষয় ও NCTB বইয়ের তালিকা লোড করতে সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      classGrade: selectedClassFilter !== "all" ? selectedClassFilter : "9-10",
      subjectName: "",
      bookTitle: "",
      subjectCode: "",
      group: "সকল বিভাগ (Common)",
      fullMarks: "100",
      isCompulsory: true,
      nctbBookUrl: "https://nctb.portal.gov.bd",
      coverImage: "",
    });
  };

  // Helper to compress and upload image file to Cloudinary nctb_books
  const uploadAndOptimizeFile = async (file: File): Promise<string> => {
    let fileToUpload = file;
    if (file.size > 200 * 1024 && file.type !== "image/svg+xml") {
      try {
        fileToUpload = await new Promise<File>((resolve) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = (e) => {
            const img = new Image();
            img.src = e.target?.result as string;
            img.onload = () => {
              const maxDim = 800;
              let w = img.width;
              let h = img.height;
              if (w > maxDim) {
                h = Math.round((h * maxDim) / w);
                w = maxDim;
              }
              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext("2d");
              if (!ctx) return resolve(file);
              ctx.drawImage(img, 0, 0, w, h);
              canvas.toBlob(
                (blob) => {
                  if (!blob || blob.size >= file.size) return resolve(file);
                  const cleanName =
                    file.name.replace(/\.[^/.]+$/, "") + ".webp";
                  resolve(new File([blob], cleanName, { type: "image/webp" }));
                },
                "image/webp",
                0.82,
              );
            };
            img.onerror = () => resolve(file);
          };
          reader.onerror = () => resolve(file);
        });
      } catch {}
    }

    const data = new FormData();
    data.append("file", fileToUpload);
    data.append("folder", "nctb_books");
    const res = await fetch("/api/upload", {
      method: "POST",
      body: data,
    });
    const resData = await res.json();
    if (res.ok && resData.url) {
      let finalUrl = resData.url;
      if (
        finalUrl.includes("cloudinary.com") &&
        finalUrl.includes("/upload/") &&
        !finalUrl.includes("/f_auto")
      ) {
        finalUrl = finalUrl.replace(
          "/upload/",
          "/upload/f_auto,q_auto,w_600,c_limit/",
        );
      }
      return finalUrl;
    }
    throw new Error(resData.error || "ছবি আপলোড ব্যর্থ হয়েছে");
  };

  const handleUploadCover = async (file: File) => {
    if (!file) return;
    setUploadingCover(true);
    const toastId = toast.loading("বইয়ের ছবি সাইজ অপ্টিমাইজ ও আপলোড হচ্ছে...");
    try {
      const finalUrl = await uploadAndOptimizeFile(file);
      setFormData((prev) => ({ ...prev, coverImage: finalUrl }));
      toast.success("কভার ছবি সফলভাবে অপ্টিমাইজ ও আপলোড হয়েছে!", {
        id: toastId,
      });
    } catch (err: any) {
      toast.error(err.message || "ছবি আপলোডে সমস্যা হয়েছে", { id: toastId });
    } finally {
      setUploadingCover(false);
    }
  };

  // Drag and Drop directly onto any Subject Card -> Automatically uploads and saves cover to DB
  const handleCardDrop = async (item: NctbSubjectItem, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverCardId(null);

    let droppedFile: File | null = null;
    let droppedUrl: string | null = null;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        droppedFile = file;
      }
    }

    if (!droppedFile) {
      const uriList = e.dataTransfer.getData("text/uri-list");
      const plainText = e.dataTransfer.getData("text/plain");
      const text = (uriList || plainText || "").trim();
      if (
        text &&
        (text.startsWith("http://") ||
          text.startsWith("https://") ||
          text.startsWith("/"))
      ) {
        droppedUrl = text;
      }
    }

    if (!droppedFile && !droppedUrl) {
      toast.error(
        "ড্রপ করা ফাইলে কোনো ছবি পাওয়া যায়নি (ছবির ফাইল ড্র্যাগ করুন)",
      );
      return;
    }

    setUploadingCardId(item.id);
    const toastId = toast.loading(
      `"${item.subjectName}"-এর কভার ছবি আপলোড ও সেভ হচ্ছে...`,
    );

    try {
      let finalUrl = droppedUrl;
      if (droppedFile) {
        finalUrl = await uploadAndOptimizeFile(droppedFile);
      } else if (finalUrl) {
        if (
          finalUrl.includes("cloudinary.com") &&
          finalUrl.includes("/upload/") &&
          !finalUrl.includes("/f_auto")
        ) {
          finalUrl = finalUrl.replace(
            "/upload/",
            "/upload/f_auto,q_auto,w_600,c_limit/",
          );
        }
      }

      if (!finalUrl) {
        throw new Error("কভার ইমেজ তৈরি করা যায়নি");
      }

      // Auto-save via PATCH to /api/subjects
      const res = await fetch("/api/subjects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          classGrade: item.classGrade,
          subjectName: item.subjectName,
          bookTitle: item.bookTitle,
          subjectCode: item.subjectCode,
          group: item.group,
          fullMarks: item.fullMarks,
          isCompulsory: item.isCompulsory,
          nctbBookUrl: item.nctbBookUrl,
          coverImage: finalUrl,
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "কভার ছবি সেভ করা যায়নি");
      }

      // Update state locally immediately
      setSubjects((prev) =>
        prev.map((s) => {
          if (s.id === item.id) {
            return { ...s, coverImage: finalUrl };
          }
          const itemGrade = Number(item.classGrade);
          const sGrade = Number(s.classGrade);
          const isPaired =
            (itemGrade === 9 && sGrade === 10) ||
            (itemGrade === 10 && sGrade === 9) ||
            (itemGrade === 11 && sGrade === 12) ||
            (itemGrade === 12 && sGrade === 11);
          if (
            isPaired &&
            (s.subjectCode === item.subjectCode ||
              s.subjectName.trim() === item.subjectName.trim())
          ) {
            return { ...s, coverImage: finalUrl };
          }
          return s;
        }),
      );

      if (editingId === item.id) {
        setFormData((prev) => ({ ...prev, coverImage: finalUrl }));
      }

      if (resData.pairedSync) {
        toast.success(
          `"${item.subjectName}" কভার সেভ হয়েছে! (${resData.pairedSync})`,
          { id: toastId },
        );
      } else {
        toast.success(`"${item.subjectName}"-এর কভার ছবি সফলভাবে সেভ হয়েছে!`, {
          id: toastId,
        });
      }
    } catch (err: any) {
      toast.error(err.message || "কভার ছবি আপলোড ও সেভ করতে সমস্যা হয়েছে", {
        id: toastId,
      });
    } finally {
      setUploadingCardId(null);
    }
  };

  // Handle clipboard paste (Ctrl + V) with an image
  const handlePasteCover = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            await handleUploadCover(file);
            return;
          }
        }
      }
    }
    // If copied text is a valid image URL
    const pastedText = e.clipboardData?.getData("text");
    if (
      pastedText &&
      (pastedText.startsWith("http://") ||
        pastedText.startsWith("https://") ||
        pastedText.startsWith("/"))
    ) {
      let finalUrl = pastedText.trim();
      if (
        finalUrl.includes("cloudinary.com") &&
        finalUrl.includes("/upload/") &&
        !finalUrl.includes("/f_auto")
      ) {
        finalUrl = finalUrl.replace(
          "/upload/",
          "/upload/f_auto,q_auto,w_600,c_limit/",
        );
      }
      setFormData((prev) => ({ ...prev, coverImage: finalUrl }));
      toast.success("কভার ইমেজ লিংক সেট করা হয়েছে!");
    }
  };

  // Button to read directly from system clipboard
  const handlePasteFromClipboardButton = async () => {
    try {
      if (!navigator.clipboard?.read) {
        toast("ছবি কপি করা থাকলে এখানে ক্লিক করে কীবোর্ডের Ctrl + V চাপুন", {
          icon: "📋",
        });
        return;
      }
      const clipboardItems = await navigator.clipboard.read();
      for (const item of clipboardItems) {
        const imageType = item.types.find((type) => type.startsWith("image/"));
        if (imageType) {
          const blob = await item.getType(imageType);
          const ext = imageType.split("/")[1]?.replace("jpeg", "jpg") || "png";
          const file = new File([blob], `pasted-book-${Date.now()}.${ext}`, {
            type: imageType,
          });
          await handleUploadCover(file);
          return;
        }
      }
      // Check if text in clipboard is a URL
      const text = await navigator.clipboard.readText();
      if (
        text &&
        (text.startsWith("http://") ||
          text.startsWith("https://") ||
          text.startsWith("/"))
      ) {
        let finalUrl = text.trim();
        if (
          finalUrl.includes("cloudinary.com") &&
          finalUrl.includes("/upload/") &&
          !finalUrl.includes("/f_auto")
        ) {
          finalUrl = finalUrl.replace(
            "/upload/",
            "/upload/f_auto,q_auto,w_600,c_limit/",
          );
        }
        setFormData((prev) => ({ ...prev, coverImage: finalUrl }));
        toast.success("ক্লিপবোর্ড থেকে লিংক সেট করা হয়েছে!");
        return;
      }
      toast.error("ক্লিপবোর্ডে কোনো ছবি পাওয়া যায়নি (আগে ছবি Copy করুন)");
    } catch {
      toast("ছবি কপি করা থাকলে এখানে ক্লিক করে কীবোর্ডের Ctrl + V চাপুন", {
        icon: "📋",
      });
    }
  };

  // Drag and Drop Handler
  const handleDropCover = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) {
      handleUploadCover(e.dataTransfer.files[0]);
    }
  };

  // Global window paste listener for convenience
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      // Check if an image is in the clipboard
      let hasImage = false;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            handleUploadCover(file);
            hasImage = true;
            break;
          }
        }
      }
    };

    window.addEventListener("paste", handleGlobalPaste);
    return () => window.removeEventListener("paste", handleGlobalPaste);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subjectName.trim()) {
      toast.error("বিষয়ের নাম লিখুন");
      return;
    }

    setSaving(true);
    try {
      const isEditing = Boolean(editingId);
      const res = await fetch("/api/subjects", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId || undefined,
          classGrade: formData.classGrade,
          subjectName: formData.subjectName.trim(),
          bookTitle:
            formData.bookTitle.trim() ||
            `${formData.subjectName.trim()} (NCTB)`,
          subjectCode: formData.subjectCode.trim() || "100",
          group: formData.group,
          fullMarks: Number(formData.fullMarks) || 100,
          isCompulsory: formData.isCompulsory,
          nctbBookUrl:
            formData.nctbBookUrl.trim() || "https://nctb.portal.gov.bd",
          coverImage: formData.coverImage.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "সংরক্ষণ ব্যর্থ হয়েছে");
      }

      if (data.pairedSync) {
        toast.success(data.pairedSync, { duration: 5500 });
      } else {
        toast.success(
          isEditing
            ? `"${formData.subjectName}" বিষয় ও NCTB বই আপডেট হয়েছে!`
            : `${CLASS_LABELS[formData.classGrade] || "শ্রেণি"}-এ "${formData.subjectName}" সফলভাবে যোগ হয়েছে!`,
        );
      }

      await fetchSubjects();
      resetForm();
    } catch (err: any) {
      toast.error(err.message || "সংরক্ষণ করতে সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (item: NctbSubjectItem) => {
    setEditingId(item.id);
    const g = Number(item.classGrade);
    const classVal: string | number =
      g === 9 || g === 10 ? "9-10" : g === 11 || g === 12 ? "11-12" : g;
    setFormData({
      classGrade: classVal,
      subjectName: item.subjectName,
      bookTitle: item.bookTitle,
      subjectCode: item.subjectCode,
      group: item.group || "সকল বিভাগ (Common)",
      fullMarks: String(item.fullMarks || 100),
      isCompulsory: Boolean(item.isCompulsory),
      nctbBookUrl: item.nctbBookUrl || "https://nctb.portal.gov.bd",
      coverImage: item.coverImage || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (item: NctbSubjectItem) => {
    toast.custom(
      (t) => (
        <div className="bg-white rounded-2xl shadow-2xl border-2 border-rose-500 p-5 max-w-sm w-full space-y-3 text-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <FaTrashCan className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900">
                বিষয় ও NCTB বই মুছে ফেলবেন?
              </h4>
              <p className="text-xs text-slate-500">
                {CLASS_LABELS[item.classGrade]} — {item.subjectName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={async () => {
                toast.dismiss(t.id);
                try {
                  const res = await fetch(
                    `/api/subjects?id=${encodeURIComponent(item.id)}`,
                    { method: "DELETE" },
                  );
                  if (!res.ok) throw new Error("ডিলিট ব্যর্থ হয়েছে");
                  setSubjects((prev) => prev.filter((s) => s.id !== item.id));
                  if (editingId === item.id) resetForm();
                  toast.success(`"${item.subjectName}" মুছে ফেলা হয়েছে`);
                } catch {
                  toast.error("ডিলিট করতে সমস্যা হয়েছে");
                }
              }}
              className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition"
            >
              হ্যাঁ, ডিলিট করুন
            </button>
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-3 rounded-xl text-xs transition"
            >
              বাতিল
            </button>
          </div>
        </div>
      ),
      { duration: 6000 },
    );
  };

  const filteredSubjects = useMemo(() => {
    let list = subjects;

    if (selectedClassFilter === "9-10") {
      list = list.filter(
        (s) => Number(s.classGrade) === 9 || Number(s.classGrade) === 10,
      );
      // Deduplicate so each unique book appears only once
      const seen = new Map<string, NctbSubjectItem>();
      list.forEach((s) => {
        const key = s.subjectCode?.trim() || s.subjectName.trim().toLowerCase();
        const existing = seen.get(key);
        if (!existing) {
          seen.set(key, s);
        } else if (!existing.coverImage && s.coverImage) {
          seen.set(key, s);
        }
      });
      list = Array.from(seen.values());
    } else if (selectedClassFilter === "11-12") {
      list = list.filter(
        (s) => Number(s.classGrade) === 11 || Number(s.classGrade) === 12,
      );
      const seen = new Map<string, NctbSubjectItem>();
      list.forEach((s) => {
        const key = s.subjectCode?.trim() || s.subjectName.trim().toLowerCase();
        const existing = seen.get(key);
        if (!existing) {
          seen.set(key, s);
        } else if (!existing.coverImage && s.coverImage) {
          seen.set(key, s);
        }
      });
      list = Array.from(seen.values());
    } else if (selectedClassFilter !== "all") {
      list = list.filter(
        (s) => Number(s.classGrade) === Number(selectedClassFilter),
      );
    }

    if (selectedGroupFilter !== "all") {
      list = list.filter(
        (s) =>
          s.group === selectedGroupFilter ||
          s.group === selectedGroupFilter.split(" (")[0] ||
          (s.group && selectedGroupFilter.includes(s.group)),
      );
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.subjectName.toLowerCase().includes(q) ||
          s.bookTitle.toLowerCase().includes(q) ||
          s.subjectCode.toLowerCase().includes(q),
      );
    }

    return list;
  }, [subjects, selectedClassFilter, selectedGroupFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#772B91] text-white flex items-center justify-center shrink-0 shadow-sm">
            <FaBookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#0A1E3C]">
              শ্রেণিভিত্তিক বিষয় ও NCTB পাঠ্যবই ম্যানেজমেন্ট (Class 4–12)
            </h2>
            <p className="text-xs text-slate-500">
              ৪র্থ থেকে দ্বাদশ শ্রেণি পর্যন্ত সকল NCTB পাঠ্যবই এখানে যুক্ত আছে —
              নতুন বিষয় বা বই যোগ, এডিট ও ডিলিট করুন
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-[#C8102E] text-xs font-black">
            মোট NCTB বই ও বিষয়: {subjects.length}টি
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 4 Cols: Add / Edit Subject & NCTB Book Form */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#C8102E] bg-red-50 px-2.5 py-0.5 rounded-full mb-1">
                <FaBook />{" "}
                {editingId ? "বিষয় এডিট মোড" : "নতুন বিষয় ও NCTB বই যোগ"}
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#0A1E3C]">
                {editingId
                  ? "বিষয় ও NCTB বই সম্পাদনা"
                  : "শ্রেণিভিত্তিক বিষয় যোগ করুন"}
              </h3>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-xl flex items-center gap-1"
              >
                <FaXmark /> বাতিল
              </button>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-3.5 text-xs sm:text-sm"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  শ্রেণি (Class 4–12) <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.classGrade}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      classGrade: e.target.value,
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                >
                  {FORM_CLASS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  বিষয় কোড (Code)
                </label>
                <input
                  type="text"
                  value={formData.subjectCode}
                  onChange={(e) =>
                    setFormData({ ...formData, subjectCode: e.target.value })
                  }
                  placeholder="যেমন: 109"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                />
              </div>

              {["9-10", "11-12", 9, 10, 11, 12, "9", "10", "11", "12"].includes(
                formData.classGrade,
              ) && (
                <div className="col-span-2 p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-semibold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse shrink-0" />
                  <span>
                    {formData.classGrade === "9-10" ||
                    formData.classGrade === 9 ||
                    formData.classGrade === 10 ||
                    formData.classGrade === "9" ||
                    formData.classGrade === "10"
                      ? "🔗 অটো-সিঙ্ক সক্রিয়: ৯ম ও ১০ম শ্রেণির বোর্ড বই এক — উভয় শ্রেণিতে একসাথে যুক্ত ও সিঙ্ক হবে।"
                      : "🔗 অটো-সিঙ্ক সক্রিয়: একাদশ ও দ্বাদশ শ্রেণির বোর্ড বই এক — উভয় শ্রেণিতে একসাথে যুক্ত ও সিঙ্ক হবে।"}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                বিষয়ের নাম (Subject Name){" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.subjectName}
                onChange={(e) =>
                  setFormData({ ...formData, subjectName: e.target.value })
                }
                placeholder="যেমন: উচ্চতর গণিত (Higher Mathematics)"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                NCTB পাঠ্যবইয়ের নাম (NCTB Textbook Title)
              </label>
              <input
                type="text"
                value={formData.bookTitle}
                onChange={(e) =>
                  setFormData({ ...formData, bookTitle: e.target.value })
                }
                placeholder="যেমন: উচ্চতর গণিত — ৯ম-১০ম শ্রেণি (NCTB)"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-semibold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  বিভাগ / গ্রুপ
                </label>
                <select
                  value={formData.group}
                  onChange={(e) =>
                    setFormData({ ...formData, group: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                >
                  {GROUP_OPTIONS.map((grp) => (
                    <option key={grp} value={grp}>
                      {grp}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  পূর্ণমান (Full Marks)
                </label>
                <input
                  type="number"
                  min="25"
                  max="200"
                  value={formData.fullMarks}
                  onChange={(e) =>
                    setFormData({ ...formData, fullMarks: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-black text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                NCTB বই / পিডিএফ লিংক (URL)
              </label>
              <input
                type="text"
                value={formData.nctbBookUrl}
                onChange={(e) =>
                  setFormData({ ...formData, nctbBookUrl: e.target.value })
                }
                placeholder="https://nctb.portal.gov.bd"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 font-mono text-xs text-slate-700 focus:outline-none focus:border-[#C8102E] focus:bg-white"
              />
            </div>

            {/* NCTB Book Cover Image Section */}
            <div
              onPaste={handlePasteCover}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                setIsDragOver(false);
                handleDropCover(e);
              }}
              className={`rounded-2xl p-3.5 space-y-2.5 transition border-2 ${
                isDragOver
                  ? "bg-rose-50/70 border-dashed border-[#C8102E]"
                  : "bg-slate-50 border-slate-200 focus-within:border-[#C8102E]/60"
              }`}
            >
              <div className="flex items-center justify-between">
                <label className="block font-black text-slate-800 text-xs flex items-center gap-1.5 flex-wrap">
                  <FaImage className="text-[#C8102E]" />
                  <span>বইয়ের কভার ফটো (NCTB Book Cover)</span>
                  {([9, 10, 11, 12].includes(Number(formData.classGrade)) ||
                    formData.classGrade === "9-10" ||
                    formData.classGrade === "11-12") && (
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/80 px-2 py-0.5 rounded-full">
                      {formData.classGrade === 9 ||
                      formData.classGrade === 10 ||
                      formData.classGrade === "9-10"
                        ? "৯ম ও ১০ম অটো-সিঙ্ক"
                        : "একাদশ ও দ্বাদশ অটো-সিঙ্ক"}
                    </span>
                  )}
                </label>
                {formData.coverImage && (
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, coverImage: "" }))
                    }
                    className="text-[10px] font-bold text-rose-600 hover:underline flex items-center gap-1"
                  >
                    <FaTrash className="w-2.5 h-2.5" />
                    <span>রিমুভ</span>
                  </button>
                )}
              </div>

              <div className="flex items-start gap-3">
                {/* 3:4 portrait book preview */}
                <div
                  onPaste={handlePasteCover}
                  tabIndex={0}
                  title="এখানে ক্লিক করে কীবোর্ডের Ctrl + V চাপলেও কপি করা ছবি পেস্ট হয়ে যাবে"
                  className="w-20 aspect-[3/4] rounded-xl overflow-hidden bg-white border border-slate-300 shadow-xs relative shrink-0 flex items-center justify-center cursor-pointer hover:border-[#C8102E] transition focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
                >
                  <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/25 to-transparent z-10 pointer-events-none" />
                  {formData.coverImage ? (
                    <img
                      src={formData.coverImage}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-2 text-slate-400 space-y-1">
                      <FaImage className="w-5 h-5 mx-auto text-slate-300" />
                      <span className="text-[9px] block font-bold text-slate-400 leading-tight">
                        কভার প্রিভিউ
                        <br />
                        <span className="text-[8px] text-[#C8102E] font-medium">
                          Ctrl+V পেস্ট
                        </span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Upload & Paste & URL Input */}
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="flex gap-2">
                    <label className="flex-1 py-2 px-2.5 bg-white border border-slate-300 hover:border-[#C8102E] rounded-xl text-center text-xs font-bold text-slate-700 cursor-pointer transition shadow-2xs hover:bg-red-50/40">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleUploadCover(e.target.files[0]);
                          }
                        }}
                      />
                      <span className="flex items-center justify-center gap-1.5 truncate">
                        <FaCloudArrowUp className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />
                        <span className="truncate">
                          {uploadingCover ? "আপলোড হচ্ছে..." : "ছবি ফাইল"}
                        </span>
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={handlePasteFromClipboardButton}
                      disabled={uploadingCover}
                      title="ক্লিপবোর্ডে কপি করা ছবি সরাসরি পেস্ট করুন"
                      className="px-3 py-2 bg-white border border-slate-300 hover:border-[#C8102E] hover:text-[#C8102E] rounded-xl text-xs font-bold text-slate-700 transition flex items-center justify-center gap-1.5 shadow-2xs hover:bg-red-50/40 active:scale-95"
                    >
                      <FaPaste className="w-3.5 h-3.5 text-[#C8102E]" />
                      <span>পেস্ট করুন</span>
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      value={formData.coverImage}
                      onPaste={handlePasteCover}
                      onChange={(e) => {
                        let val = e.target.value;
                        if (
                          val.includes("cloudinary.com") &&
                          val.includes("/upload/") &&
                          !val.includes("/f_auto")
                        ) {
                          val = val.replace(
                            "/upload/",
                            "/upload/f_auto,q_auto,w_600,c_limit/",
                          );
                        }
                        setFormData({ ...formData, coverImage: val });
                      }}
                      placeholder="কপি করা ছবি পেস্ট (Ctrl+V) বা URL দিন..."
                      className="w-full bg-white border border-slate-300 rounded-xl pl-2.5 pr-14 py-1.5 font-mono text-[11px] text-slate-800 focus:outline-none focus:border-[#C8102E]"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-slate-400 bg-slate-100 px-1 py-0.5 rounded border border-slate-200 pointer-events-none">
                      Ctrl+V
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="pt-1">
                <span className="text-[10px] font-bold text-slate-500 block mb-1">
                  কুইক ডিফল্ট কভার সিলেক্ট করুন:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { name: "বাংলা", url: "/books/bangla.svg" },
                    { name: "ইংরেজি", url: "/books/english.svg" },
                    { name: "গণিত", url: "/books/math.svg" },
                    { name: "বিজ্ঞান", url: "/books/science.svg" },
                    { name: "পদার্থবিজ্ঞান", url: "/books/physics.svg" },
                    { name: "রসায়ন", url: "/books/chemistry.svg" },
                    { name: "জীববিজ্ঞান", url: "/books/biology.svg" },
                    { name: "ICT", url: "/books/ict.svg" },
                    { name: "BGS", url: "/books/bgs.svg" },
                    { name: "ইসলাম শিক্ষা", url: "/books/islam.svg" },
                    { name: "হিসাববিজ্ঞান", url: "/books/accounting.svg" },
                  ].map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          coverImage: preset.url,
                        }))
                      }
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition ${
                        formData.coverImage === preset.url
                          ? "bg-[#772B91] text-white shadow-xs"
                          : "bg-white border border-slate-200 text-slate-600 hover:border-[#C8102E] hover:text-[#C8102E]"
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                id="compulsory-check"
                type="checkbox"
                checked={formData.isCompulsory}
                onChange={(e) =>
                  setFormData({ ...formData, isCompulsory: e.target.checked })
                }
                className="w-4 h-4 accent-[#C8102E] rounded"
              />
              <label
                htmlFor="compulsory-check"
                className="text-xs font-bold text-slate-700 cursor-pointer"
              >
                আবশ্যিক বিষয় (Compulsory Subject)
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-[#772B91] hover:bg-[#A50D26] text-white font-black py-3 px-5 rounded-xl shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <FaClock className="w-4 h-4 animate-spin" />
                  <span>সংরক্ষণ হচ্ছে...</span>
                </>
              ) : editingId ? (
                <>
                  <FaCheck className="w-4 h-4" />
                  <span>পরিবর্তন সেভ করুন</span>
                </>
              ) : (
                <>
                  <FaPlus className="w-4 h-4" />
                  <span>নতুন বিষয় ও NCTB বই যোগ করুন</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right 8 Cols: Class-wise NCTB Books & Subjects List */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#0A1E3C]">
                {CLASS_LABELS[selectedClassFilter] || "সকল শ্রেণি"} NCTB পাঠ্যবই
                ও বিষয় তালিকা ({filteredSubjects.length}টি)
              </h3>
              <p className="text-xs text-slate-500">
                শ্রেণি সিলেক্ট করে ওই শ্রেণির সকল বোর্ড বই ও বিষয় দেখুন কিংবা
                নতুন যোগ করুন
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <FaMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="বিষয়, বই বা কোড দিয়ে খুঁজুন..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
              />
            </div>
          </div>

          {/* Class Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CLASS_TABS.map((tab) => {
              let count = 0;
              if (tab.key === "all") {
                count = subjects.length;
              } else if (tab.key === "9-10") {
                const uniqueCodes = new Set(
                  subjects
                    .filter(
                      (s) =>
                        Number(s.classGrade) === 9 ||
                        Number(s.classGrade) === 10,
                    )
                    .map(
                      (s) =>
                        s.subjectCode?.trim() ||
                        s.subjectName.trim().toLowerCase(),
                    ),
                );
                count = uniqueCodes.size;
              } else if (tab.key === "11-12") {
                const uniqueCodes = new Set(
                  subjects
                    .filter(
                      (s) =>
                        Number(s.classGrade) === 11 ||
                        Number(s.classGrade) === 12,
                    )
                    .map(
                      (s) =>
                        s.subjectCode?.trim() ||
                        s.subjectName.trim().toLowerCase(),
                    ),
                );
                count = uniqueCodes.size;
              } else {
                count = subjects.filter(
                  (s) => Number(s.classGrade) === Number(tab.key),
                ).length;
              }

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setSelectedClassFilter(tab.key);
                    setSelectedGroupFilter("all");
                    if (!editingId) {
                      setFormData((prev) => ({
                        ...prev,
                        classGrade: tab.key !== "all" ? tab.key : "9-10",
                      }));
                    }
                  }}
                  className={`px-3.5 py-2 rounded-sm text-xs font-bold transition whitespace-nowrap ${
                    selectedClassFilter === tab.key
                      ? "bg-[#772B91] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-[#C8102E]"
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Group Filter (Especially useful for Class 9, 10, 11 & 12) */}
          {(selectedClassFilter === "9" ||
            selectedClassFilter === "10" ||
            selectedClassFilter === "11" ||
            selectedClassFilter === "12" ||
            selectedClassFilter === "all") && (
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="text-[11px] font-bold text-slate-400 mr-1">
                বিভাগ ফিল্টার:
              </span>
              <button
                type="button"
                onClick={() => setSelectedGroupFilter("all")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  selectedGroupFilter === "all"
                    ? "bg-[#0A1E3C] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                সব বিভাগ
              </button>
              {GROUP_OPTIONS.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setSelectedGroupFilter(grp)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    selectedGroupFilter === grp
                      ? "bg-[#0A1E3C] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {grp.split(" (")[0]}
                </button>
              ))}
            </div>
          )}

          {/* Subjects & NCTB Books Grid */}
          {loading ? (
            <div className="py-14 text-center space-y-2">
              <FaClock className="w-6 h-6 text-[#C8102E] animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                NCTB পাঠ্যবই ও বিষয় তালিকা লোড হচ্ছে...
              </p>
            </div>
          ) : filteredSubjects.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
              <FaGraduationCap className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">
                কোনো বিষয় বা NCTB বই পাওয়া যায়নি
              </p>
              <p className="text-xs text-slate-500">
                বাম পাশের ফর্ম থেকে নতুন বিষয় ও বই যোগ করুন।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSubjects.map((item) => (
                <div
                  key={item.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (dragOverCardId !== item.id) {
                      setDragOverCardId(item.id);
                    }
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (e.currentTarget.contains(e.relatedTarget as Node))
                      return;
                    if (dragOverCardId === item.id) {
                      setDragOverCardId(null);
                    }
                  }}
                  onDrop={(e) => handleCardDrop(item, e)}
                  className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 transition ${
                    dragOverCardId === item.id
                      ? "border-[#C8102E] bg-red-50/40 ring-2 ring-[#C8102E]/30 scale-[1.01]"
                      : editingId === item.id
                        ? "border-[#C8102E] bg-red-50/30 ring-2 ring-[#C8102E]/20"
                        : "border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-md"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* NCTB Book Cover (3:4 portrait ratio) */}
                    <div className="w-16 sm:w-18 aspect-[3/4] rounded-lg overflow-hidden bg-white border border-slate-200 shadow-xs relative shrink-0">
                      <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/25 to-transparent z-10 pointer-events-none" />
                      {uploadingCardId === item.id ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-[#C8102E] p-1 text-center">
                          <FaClock className="w-4 h-4 mb-0.5 animate-spin" />
                          <span className="text-[8px] font-bold leading-tight">
                            সেভ হচ্ছে...
                          </span>
                        </div>
                      ) : item.coverImage ? (
                        <img
                          src={item.coverImage}
                          alt={item.subjectName}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-1 text-center">
                          <FaImage className="w-4 h-4 mb-0.5 text-slate-300" />
                          <span className="text-[8px] font-bold text-slate-400 leading-tight">
                            কভার নেই
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-1 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 bg-[#0A1E3C] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-sm">
                            <FaLayerGroup className="w-2.5 h-2.5 text-red-300" />
                            {[9, 10].includes(Number(item.classGrade))
                              ? "৯ম-১০ম শ্রেণি"
                              : [11, 12].includes(Number(item.classGrade))
                                ? "একাদশ-দ্বাদশ শ্রেণি"
                                : CLASS_LABELS[item.classGrade] ||
                                  `Class ${item.classGrade}`}
                          </span>
                          <span className="font-mono text-[10px] font-bold bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded-sm">
                            {item.subjectCode}
                          </span>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.group.includes("বিজ্ঞান")
                              ? "bg-emerald-100 text-emerald-800"
                              : item.group.includes("ব্যবসায়")
                                ? "bg-amber-100 text-amber-800"
                                : item.group.includes("মানবিক")
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {item.group.split(" (")[0]}
                        </span>
                      </div>

                      <h4 className="text-sm font-black text-[#0A1E3C] leading-snug line-clamp-1">
                        {item.subjectName}
                      </h4>
                      <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 line-clamp-1">
                        <FaBookOpen className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />
                        <span className="truncate">{item.bookTitle}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-500">
                        পূর্ণমান:{" "}
                        <strong className="text-slate-800">
                          {item.fullMarks}
                        </strong>
                      </span>
                      {item.nctbBookUrl && (
                        <a
                          href={item.nctbBookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C8102E] hover:underline"
                        >
                          <span>NCTB বই</span>
                          <FaArrowUpRightFromSquare className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs flex items-center gap-1 transition"
                      >
                        <FaPenToSquare className="w-3 h-3" />
                        <span>এডিট</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs flex items-center gap-1 transition"
                      >
                        <FaTrashCan className="w-3 h-3" />
                        <span>ডিলিট</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
