"use client";

import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  FaUserPlus,
  FaPlus,
  FaSchool,
  FaUsers,
  FaGraduationCap,
  FaPenToSquare,
  FaTrashCan,
  FaMagnifyingGlass,
  FaPhone,
  FaEnvelope,
  FaCheck,
  FaXmark,
  FaClock,
  FaUserCheck,
  FaIdBadge,
  FaPrint,
  FaFileArrowDown,
  FaAddressCard,
  FaCalendarDays,
  FaBuildingColumns,
  FaBarcode,
  FaEye,
} from "react-icons/fa6";
import AdminAttendanceManager from "@/components/admin/AdminAttendanceManager";

export interface StudentItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  classGrade: number;
  rollNumber: number;
  studentType?: "coaching" | "school" | string;
  fatherName?: string;
  motherName?: string;
  schoolName?: string;
  dateOfBirth?: string;
}

const CLASS_LABELS: Record<number, string> = {
  5: "৫ম শ্রেণি",
  6: "৬ষ্ঠ শ্রেণি",
  7: "৭ম শ্রেণি",
  8: "৮ম শ্রেণি",
  9: "৯ম শ্রেণি",
  10: "১০ম শ্রেণি",
};

export default function AdminStudentsManager() {
  const [subView, setSubView] = useState<"students" | "attendance">("students");
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  const [selectedClassFilter, setSelectedClassFilter] = useState<string>("all");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<
    "all" | "coaching" | "school"
  >("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [selectedDrawerStudent, setSelectedDrawerStudent] = useState<StudentItem | null>(null);
  const [idCardStudent, setIdCardStudent] = useState<StudentItem | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    classGrade: 7,
    rollNumber: "1",
    studentType: "coaching" as "coaching" | "school",
    phone: "",
    email: "",
    password: "",
    fatherName: "",
    motherName: "",
    schoolName: "",
    dateOfBirth: "",
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/students", { cache: "no-store" });
      const data = await res.json();
      if (data.students && Array.isArray(data.students)) {
        setStudents(data.students);
      }
    } catch (err) {
      toast.error("শিক্ষার্থীদের তালিকা লোড করতে সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  // Auto-calculate next roll number when class changes (only when adding new student)
  useEffect(() => {
    if (!editingId) {
      const classStudents = students.filter(
        (s) => Number(s.classGrade) === Number(formData.classGrade),
      );
      const maxRoll = classStudents.reduce(
        (max, s) => (Number(s.rollNumber) > max ? Number(s.rollNumber) : max),
        0,
      );
      setFormData((prev) => ({
        ...prev,
        rollNumber: String(maxRoll + 1),
      }));
    }
  }, [formData.classGrade, students.length, editingId]);

  const resetForm = () => {
    setEditingId(null);
    const classStudents = students.filter((s) => Number(s.classGrade) === 7);
    const maxRoll = classStudents.reduce(
      (max, s) => (Number(s.rollNumber) > max ? Number(s.rollNumber) : max),
      0,
    );
    setFormData({
      name: "",
      classGrade: 7,
      rollNumber: String(maxRoll + 1),
      studentType: "coaching",
      phone: "",
      email: "",
      password: "",
      fatherName: "",
      motherName: "",
      schoolName: "",
      dateOfBirth: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("শিক্ষার্থীর নাম লিখুন");
      return;
    }

    setSaving(true);
    try {
      const isEditing = Boolean(editingId);
      const res = await fetch("/api/admin/students", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId || undefined,
          name: formData.name.trim(),
          classGrade: Number(formData.classGrade),
          rollNumber: Number(formData.rollNumber) || 1,
          studentType: formData.studentType || "coaching",
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          password: formData.password.trim(),
          fatherName: formData.fatherName.trim(),
          motherName: formData.motherName.trim(),
          schoolName: formData.schoolName.trim(),
          dateOfBirth: formData.dateOfBirth.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "সংরক্ষণ ব্যর্থ হয়েছে");
      }

      toast.success(
        isEditing
          ? `"${formData.name}" এর তথ্য সফলভাবে আপডেট করা হয়েছে!`
          : `নতুন শিক্ষার্থী "${formData.name}" (${formData.studentType === "school" ? "স্কুল" : "কোচিং"}, শ্রেণি ${formData.classGrade}, রোল ${formData.rollNumber}) সফলভাবে যোগ হয়েছে!`,
      );

      await fetchStudents();
      resetForm();
      setShowAddForm(false);
    } catch (err: any) {
      toast.error(err.message || "সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  };

  const handleCloseForm = () => {
    resetForm();
    setShowAddForm(false);
  };

  const handleStartEdit = (student: StudentItem) => {
    setEditingId(student.id);
    setShowAddForm(true);
    setFormData({
      name: student.name,
      classGrade: Number(student.classGrade),
      rollNumber: String(student.rollNumber),
      studentType: (student.studentType as "coaching" | "school") || "coaching",
      phone: student.phone || "",
      email: student.email || "",
      password: "",
      fatherName: student.fatherName || "",
      motherName: student.motherName || "",
      schoolName: student.schoolName || "",
      dateOfBirth: student.dateOfBirth || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (student: StudentItem) => {
    toast.custom(
      (t) => (
        <div className="bg-white rounded-2xl shadow-2xl border-2 border-rose-500 p-5 max-w-sm w-full space-y-3 text-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <FaTrashCan className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900">
                শিক্ষার্থী মুছে ফেলবেন?
              </h4>
              <p className="text-xs text-slate-500">
                {student.name} (শ্রেণি {student.classGrade}, রোল{" "}
                {student.rollNumber})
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
                    `/api/admin/students?id=${encodeURIComponent(student.id)}`,
                    { method: "DELETE" },
                  );
                  if (!res.ok) throw new Error("ডিলিট ব্যর্থ হয়েছে");
                  setStudents((prev) =>
                    prev.filter((s) => s.id !== student.id),
                  );
                  if (editingId === student.id) resetForm();
                  toast.success(
                    `"${student.name}" কে তালিকা থেকে মুছে ফেলা হয়েছে`,
                  );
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

  const filteredStudents = students.filter((s) => {
    const matchClass =
      selectedClassFilter === "all" ||
      Number(s.classGrade) === Number(selectedClassFilter);
    const matchType =
      selectedTypeFilter === "all" ||
      (s.studentType || "coaching") === selectedTypeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      String(s.rollNumber).includes(q) ||
      (s.phone && s.phone.toLowerCase().includes(q)) ||
      (s.email && s.email.toLowerCase().includes(q));
    return matchClass && matchType && matchSearch;
  });

  const exportToCSV = () => {
    if (filteredStudents.length === 0) {
      toast.error("এক্সপোর্ট করার মতো কোনো শিক্ষার্থী নেই");
      return;
    }
    const headers = [
      "রোল",
      "নাম",
      "শ্রেণি",
      "ক্যাটাগরি",
      "মোবাইল",
      "ইমেইল",
      "পিতার নাম",
      "মাতার নাম",
      "বিদ্যালয়ের নাম",
      "জন্ম তারিখ",
    ];
    const rows = filteredStudents.map((s) => [
      s.rollNumber,
      `"${(s.name || "").replace(/"/g, '""')}"`,
      s.classGrade,
      s.studentType === "school" ? "স্কুল" : "কোচিং",
      `"${s.phone || ""}"`,
      `"${s.email || ""}"`,
      `"${(s.fatherName || "").replace(/"/g, '""')}"`,
      `"${(s.motherName || "").replace(/"/g, '""')}"`,
      `"${(s.schoolName || "").replace(/"/g, '""')}"`,
      `"${s.dateOfBirth || ""}"`,
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `students_list_class_${selectedClassFilter}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV তালিকা ডাউনলোড সম্পন্ন হয়েছে");
  };

  return (
    <div className="space-y-6">
      {/* Top Mode Switcher: Student Management vs Roll Attendance */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#0A1E3C] text-white flex items-center justify-center shrink-0 shadow-sm">
            <FaUsers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#0A1E3C]">
              শিক্ষার্থী ভর্তি, তালিকা ও রোল উপস্থিতি ম্যানেজমেন্ট
            </h2>
            <p className="text-xs text-slate-500">
              ৫ম থেকে ১০ম শ্রেণি — নতুন শিক্ষার্থী যোগ, সম্পাদনা এবং প্রতিদিনের
              রোল হাজিরা
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setSubView("students")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition ${
              subView === "students"
                ? "bg-[#C8102E] text-white shadow-sm"
                : "text-slate-600 hover:text-[#0A1E3C]"
            }`}
          >
            <FaUserPlus className="w-3.5 h-3.5" />
            <span>শিক্ষার্থী যোগ ও তালিকা ({students.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubView("attendance")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition ${
              subView === "attendance"
                ? "bg-[#C8102E] text-white shadow-sm"
                : "text-slate-600 hover:text-[#0A1E3C]"
            }`}
          >
            <FaUserCheck className="w-3.5 h-3.5" />
            <span>রোল উপস্থিতি শিট</span>
          </button>
        </div>
      </div>

      {subView === "attendance" ? (
        <AdminAttendanceManager />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 4 Cols: Add / Edit Student Form (Opens only on click) */}
          {showAddForm && (
            <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5 lg:sticky lg:top-24 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#C8102E] bg-red-50 px-2.5 py-0.5 rounded-full mb-1">
                    <FaUserPlus />{" "}
                    {editingId
                      ? "শিক্ষার্থী এডিট মোড"
                      : "নতুন শিক্ষার্থী ভর্তি"}
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-[#0A1E3C]">
                    {editingId
                      ? "শিক্ষার্থীর তথ্য আপডেট করুন"
                      : "নতুন শিক্ষার্থী যোগ করুন"}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-xl flex items-center gap-1 transition cursor-pointer"
                  title="ফর্ম বন্ধ করুন"
                >
                  <FaXmark /> বন্ধ করুন
                </button>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-4 text-xs sm:text-sm"
              >
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    শিক্ষার্থীর পূর্ণ নাম{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="যেমন: মো: তানভীর হাসান"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    শিক্ষার্থীর ধরন (ক্যাটাগরি){" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.studentType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        studentType: e.target.value as "coaching" | "school",
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                  >
                    <option value="coaching">কোচিং শিক্ষার্থী</option>
                    <option value="school">স্কুল শিক্ষার্থী</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      শ্রেণি (Class 5–10){" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.classGrade}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          classGrade: Number(e.target.value),
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                    >
                      {[5, 6, 7, 8, 9, 10].map((cls) => (
                        <option key={cls} value={cls}>
                          {CLASS_LABELS[cls]} (Class {cls})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      রোল নম্বর <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={formData.rollNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, rollNumber: e.target.value })
                      }
                      placeholder="যেমন: 1"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-black text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Parents Name */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      পিতার নাম (Father's Name)
                    </label>
                    <input
                      type="text"
                      value={formData.fatherName}
                      onChange={(e) =>
                        setFormData({ ...formData, fatherName: e.target.value })
                      }
                      placeholder="যেমন: মো: রফিকুল ইসলাম"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      মাতার নাম (Mother's Name)
                    </label>
                    <input
                      type="text"
                      value={formData.motherName}
                      onChange={(e) =>
                        setFormData({ ...formData, motherName: e.target.value })
                      }
                      placeholder="যেমন: মোসা: রোকেয়া বেগম"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white text-xs"
                    />
                  </div>
                </div>

                {/* School Name & Date of Birth */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      বিদ্যালয়ের নাম (School)
                    </label>
                    <input
                      type="text"
                      value={formData.schoolName}
                      onChange={(e) =>
                        setFormData({ ...formData, schoolName: e.target.value })
                      }
                      placeholder="যেমন: নীলফামারী সরকারি উচ্চ বিদ্যালয়"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      জন্ম তারিখ (DOB)
                    </label>
                    <input
                      type="text"
                      value={formData.dateOfBirth}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dateOfBirth: e.target.value,
                        })
                      }
                      placeholder="DD/MM/YYYY"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    মোবাইল নম্বর (শিক্ষার্থী / অভিভাবক)
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="যেমন: 01712XXXXXX"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono font-bold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ইমেইল আইডি{" "}
                    <span className="text-[11px] font-normal text-slate-400">
                      (ঐচ্ছিক)
                    </span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="ফাঁকা রাখলে অটো জেনারেট হবে"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 font-mono text-xs text-slate-700 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    লগইন পাসওয়ার্ড{" "}
                    <span className="text-[11px] font-normal text-slate-400">
                      (
                      {editingId
                        ? "পরিবর্তন করতে চাইলে লিখুন"
                        : "ডিফল্ট: 123456"}
                      )
                    </span>
                  </label>
                  <input
                    type="text"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder={
                      editingId ? "অপরিবর্তিত রাখতে ফাঁকা রাখুন" : "123456"
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 font-mono text-xs text-slate-700 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-3 rounded-xl transition text-center cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-[#C8102E] hover:bg-[#A50D26] text-white font-black py-3 px-4 rounded-xl shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <FaClock className="w-4 h-4 animate-spin" />
                        <span>সংরক্ষণ হচ্ছে...</span>
                      </>
                    ) : editingId ? (
                      <>
                        <FaCheck className="w-4 h-4" />
                        <span>আপডেট করুন</span>
                      </>
                    ) : (
                      <>
                        <FaUserPlus className="w-4 h-4" />
                        <span>শিক্ষার্থী যোগ করুন</span>
                      </>
                    )}

      

      {/* 360° Student Profile Slide-Over Drawer */}
      {selectedDrawerStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaIdBadge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0A1E3C]">শিক্ষার্থী প্রোফাইল ৩৬০°</h3>
                    <p className="text-[11px] text-slate-400 font-mono">আইডি: {selectedDrawerStudent.id.slice(-6)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>

              {/* Student Overview Card */}
              <div className="bg-gradient-to-br from-[#0A1E3C] to-[#1E3A8A] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-2xl font-black text-white shrink-0">
                    {selectedDrawerStudent.name.charAt(0) || "S"}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black">{selectedDrawerStudent.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                        {CLASS_LABELS[selectedDrawerStudent.classGrade] || `Class ${selectedDrawerStudent.classGrade}`}
                      </span>
                      <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black">
                        রোল: {selectedDrawerStudent.rollNumber}
                      </span>
                      {selectedDrawerStudent.studentType === "school" ? (
                        <span className="text-xs bg-blue-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaSchool className="w-2.5 h-2.5" /> স্কুল
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaGraduationCap className="w-2.5 h-2.5" /> কোচিং
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Academic Details */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-400">একাডেমিক ও ব্যক্তিগত বিবরণ</h5>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaBuildingColumns className="text-slate-400" /> বিদ্যালয়ের নাম
                    </span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.schoolName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">পিতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.fatherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">মাতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.motherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaCalendarDays className="text-slate-400" /> জন্ম তারিখ
                    </span>
                    <span className="font-mono font-bold text-slate-800">{selectedDrawerStudent.dateOfBirth || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaPhone className="text-slate-400" /> মোবাইল নম্বর
                    </span>
                    {selectedDrawerStudent.phone ? (
                      <a
                        href={`tel:${selectedDrawerStudent.phone}`}
                        className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        {selectedDrawerStudent.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">নেই</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaEnvelope className="text-slate-400" /> ইমেইল আইডি
                    </span>
                    <span className="font-mono font-bold text-slate-700 text-right truncate max-w-[200px]">
                      {selectedDrawerStudent.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIdCardStudent(selectedDrawerStudent);
                }}
                className="w-full py-3 rounded-2xl bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <FaAddressCard className="w-4 h-4 text-amber-400" />
                <span>ডিজিটাল আইডি কার্ড প্রিন্ট</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStartEdit(selectedDrawerStudent);
                    setSelectedDrawerStudent(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaPenToSquare className="w-3.5 h-3.5" />
                  <span>তথ্য এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student ID Card Printable Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                  <FaAddressCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">শিক্ষার্থী ডিজিটাল আইডি কার্ড</h4>
                  <p className="text-[10px] text-slate-400">প্রিন্ট ও ল্যামিনেশন উপযোগী</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Printable ID Card Body (CR80 standard aspect ratio) */}
            <div
              id="student-id-card-print"
              className="w-full bg-white rounded-2xl border-2 border-slate-800 shadow-md overflow-hidden text-center relative flex flex-col justify-between"
            >
              {/* Card Top Brand Banner */}
              <div className="bg-[#0A1E3C] text-white p-3.5 space-y-0.5">
                <h2 className="text-sm font-black tracking-wide uppercase">শিক্ষানোভা একাডেমি</h2>
                <p className="text-[9px] text-amber-300 font-bold uppercase tracking-wider">
                  STUDENT IDENTITY CARD
                </p>
              </div>

              {/* Card Main Info */}
              <div className="p-4 space-y-3">
                {/* Photo / Avatar Box */}
                <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-slate-300 bg-slate-100 flex items-center justify-center text-3xl font-black text-[#0A1E3C] shadow-inner">
                  {idCardStudent.name.charAt(0) || "S"}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900">{idCardStudent.name}</h3>
                  <p className="text-xs font-bold text-[#C8102E]">
                    {CLASS_LABELS[idCardStudent.classGrade] || `শ্রেণি: ${idCardStudent.classGrade}`}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-left text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">রোল নম্বর:</span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {idCardStudent.rollNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">ক্যাটাগরি:</span>
                    <span className="font-bold text-slate-800">
                      {idCardStudent.studentType === "school" ? "স্কুল শিক্ষার্থী" : "কোচিং শিক্ষার্থী"}
                    </span>
                  </div>
                  {idCardStudent.fatherName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">পিতা:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px] text-right">
                        {idCardStudent.fatherName}
                      </span>
                    </div>
                  )}
                  {idCardStudent.phone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">জরুরি ফোন:</span>
                      <span className="font-mono font-bold text-slate-900">{idCardStudent.phone}</span>
                    </div>
                  )}
                </div>

                {/* Barcode & Signature */}
                <div className="pt-2 flex items-end justify-between border-t border-dashed border-slate-200 text-[10px]">
                  <div className="text-left font-mono">
                    <FaBarcode className="w-14 h-5 text-slate-700" />
                    <span className="text-[8px] text-slate-400">SN-{idCardStudent.classGrade}-{idCardStudent.rollNumber}</span>
                  </div>
                  <div className="text-right">
                    <div className="w-16 border-b border-slate-800 mb-0.5 ml-auto"></div>
                    <span className="text-[9px] font-bold text-slate-600">পরিচালকের স্বাক্ষর</span>
                  </div>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="bg-[#C8102E] py-1 text-[9px] font-bold text-white tracking-wider">
                SHIKKHA NOVA ACADEMY • নীলফামারী
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/2 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                <FaPrint className="w-3.5 h-3.5 text-amber-400" />
                <span>কার্ড প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
                  </button>
                </div>
              </form>
            </div>
          )}

      

      {/* 360° Student Profile Slide-Over Drawer */}
      {selectedDrawerStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaIdBadge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0A1E3C]">শিক্ষার্থী প্রোফাইল ৩৬০°</h3>
                    <p className="text-[11px] text-slate-400 font-mono">আইডি: {selectedDrawerStudent.id.slice(-6)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>

              {/* Student Overview Card */}
              <div className="bg-gradient-to-br from-[#0A1E3C] to-[#1E3A8A] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-2xl font-black text-white shrink-0">
                    {selectedDrawerStudent.name.charAt(0) || "S"}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black">{selectedDrawerStudent.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                        {CLASS_LABELS[selectedDrawerStudent.classGrade] || `Class ${selectedDrawerStudent.classGrade}`}
                      </span>
                      <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black">
                        রোল: {selectedDrawerStudent.rollNumber}
                      </span>
                      {selectedDrawerStudent.studentType === "school" ? (
                        <span className="text-xs bg-blue-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaSchool className="w-2.5 h-2.5" /> স্কুল
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaGraduationCap className="w-2.5 h-2.5" /> কোচিং
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Academic Details */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-400">একাডেমিক ও ব্যক্তিগত বিবরণ</h5>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaBuildingColumns className="text-slate-400" /> বিদ্যালয়ের নাম
                    </span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.schoolName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">পিতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.fatherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">মাতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.motherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaCalendarDays className="text-slate-400" /> জন্ম তারিখ
                    </span>
                    <span className="font-mono font-bold text-slate-800">{selectedDrawerStudent.dateOfBirth || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaPhone className="text-slate-400" /> মোবাইল নম্বর
                    </span>
                    {selectedDrawerStudent.phone ? (
                      <a
                        href={`tel:${selectedDrawerStudent.phone}`}
                        className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        {selectedDrawerStudent.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">নেই</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaEnvelope className="text-slate-400" /> ইমেইল আইডি
                    </span>
                    <span className="font-mono font-bold text-slate-700 text-right truncate max-w-[200px]">
                      {selectedDrawerStudent.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIdCardStudent(selectedDrawerStudent);
                }}
                className="w-full py-3 rounded-2xl bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <FaAddressCard className="w-4 h-4 text-amber-400" />
                <span>ডিজিটাল আইডি কার্ড প্রিন্ট</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStartEdit(selectedDrawerStudent);
                    setSelectedDrawerStudent(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaPenToSquare className="w-3.5 h-3.5" />
                  <span>তথ্য এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student ID Card Printable Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                  <FaAddressCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">শিক্ষার্থী ডিজিটাল আইডি কার্ড</h4>
                  <p className="text-[10px] text-slate-400">প্রিন্ট ও ল্যামিনেশন উপযোগী</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Printable ID Card Body (CR80 standard aspect ratio) */}
            <div
              id="student-id-card-print"
              className="w-full bg-white rounded-2xl border-2 border-slate-800 shadow-md overflow-hidden text-center relative flex flex-col justify-between"
            >
              {/* Card Top Brand Banner */}
              <div className="bg-[#0A1E3C] text-white p-3.5 space-y-0.5">
                <h2 className="text-sm font-black tracking-wide uppercase">শিক্ষানোভা একাডেমি</h2>
                <p className="text-[9px] text-amber-300 font-bold uppercase tracking-wider">
                  STUDENT IDENTITY CARD
                </p>
              </div>

              {/* Card Main Info */}
              <div className="p-4 space-y-3">
                {/* Photo / Avatar Box */}
                <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-slate-300 bg-slate-100 flex items-center justify-center text-3xl font-black text-[#0A1E3C] shadow-inner">
                  {idCardStudent.name.charAt(0) || "S"}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900">{idCardStudent.name}</h3>
                  <p className="text-xs font-bold text-[#C8102E]">
                    {CLASS_LABELS[idCardStudent.classGrade] || `শ্রেণি: ${idCardStudent.classGrade}`}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-left text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">রোল নম্বর:</span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {idCardStudent.rollNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">ক্যাটাগরি:</span>
                    <span className="font-bold text-slate-800">
                      {idCardStudent.studentType === "school" ? "স্কুল শিক্ষার্থী" : "কোচিং শিক্ষার্থী"}
                    </span>
                  </div>
                  {idCardStudent.fatherName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">পিতা:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px] text-right">
                        {idCardStudent.fatherName}
                      </span>
                    </div>
                  )}
                  {idCardStudent.phone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">জরুরি ফোন:</span>
                      <span className="font-mono font-bold text-slate-900">{idCardStudent.phone}</span>
                    </div>
                  )}
                </div>

                {/* Barcode & Signature */}
                <div className="pt-2 flex items-end justify-between border-t border-dashed border-slate-200 text-[10px]">
                  <div className="text-left font-mono">
                    <FaBarcode className="w-14 h-5 text-slate-700" />
                    <span className="text-[8px] text-slate-400">SN-{idCardStudent.classGrade}-{idCardStudent.rollNumber}</span>
                  </div>
                  <div className="text-right">
                    <div className="w-16 border-b border-slate-800 mb-0.5 ml-auto"></div>
                    <span className="text-[9px] font-bold text-slate-600">পরিচালকের স্বাক্ষর</span>
                  </div>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="bg-[#C8102E] py-1 text-[9px] font-bold text-white tracking-wider">
                SHIKKHA NOVA ACADEMY • নীলফামারী
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/2 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                <FaPrint className="w-3.5 h-3.5 text-amber-400" />
                <span>কার্ড প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

          {/* Student List & Class Filters */}
          <div
            className={`${showAddForm ? "lg:col-span-8" : "lg:col-span-12"} bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5 transition-all duration-300`}
          >
            {/* Header: Title, Add Student Button & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#0A1E3C]">
                  শ্রেণিভিত্তিক শিক্ষার্থীদের তালিকা ({filteredStudents.length}{" "}
                  জন)
                </h3>
                <p className="text-xs text-slate-500">
                  যেকোনো শিক্ষার্থীর নাম, রোল বা মোবাইল নম্বর এডিট কিংবা ডিলিট
                  করতে পারবেন
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    if (showAddForm && !editingId) {
                      handleCloseForm();
                    } else {
                      resetForm();
                      setShowAddForm(true);
                    }
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 cursor-pointer shadow-xs shrink-0 ${
                    showAddForm
                      ? "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      : "bg-[#C8102E] hover:bg-[#A50D26] text-white shadow-md active:scale-95"
                  }`}
                >
                  {showAddForm ? (
                    <>
                      <FaXmark className="w-3.5 h-3.5" />
                      <span>ফর্ম লুকান</span>
                    </>
                  ) : (
                    <>
                      <FaPlus className="w-3.5 h-3.5" />
                      <span>নতুন শিক্ষার্থী যোগ করুন</span>
                    </>
                  )}

      

      {/* 360° Student Profile Slide-Over Drawer */}
      {selectedDrawerStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaIdBadge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0A1E3C]">শিক্ষার্থী প্রোফাইল ৩৬০°</h3>
                    <p className="text-[11px] text-slate-400 font-mono">আইডি: {selectedDrawerStudent.id.slice(-6)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={exportToCSV}
                    title="বর্তমান ফিল্টার করা তালিকা CSV ফাইলে ডাউনলোড করুন"
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FaFileArrowDown className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="hidden sm:inline">CSV এক্সপোর্ট</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    title="তালিকা প্রিন্ট করুন"
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FaPrint className="w-3.5 h-3.5 text-slate-600" />
                    <span className="hidden sm:inline">প্রিন্ট</span>
                  </button>
                </div>

              {/* Student Overview Card */}
              <div className="bg-gradient-to-br from-[#0A1E3C] to-[#1E3A8A] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-2xl font-black text-white shrink-0">
                    {selectedDrawerStudent.name.charAt(0) || "S"}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black">{selectedDrawerStudent.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                        {CLASS_LABELS[selectedDrawerStudent.classGrade] || `Class ${selectedDrawerStudent.classGrade}`}
                      </span>
                      <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black">
                        রোল: {selectedDrawerStudent.rollNumber}
                      </span>
                      {selectedDrawerStudent.studentType === "school" ? (
                        <span className="text-xs bg-blue-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaSchool className="w-2.5 h-2.5" /> স্কুল
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaGraduationCap className="w-2.5 h-2.5" /> কোচিং
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Academic Details */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-400">একাডেমিক ও ব্যক্তিগত বিবরণ</h5>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaBuildingColumns className="text-slate-400" /> বিদ্যালয়ের নাম
                    </span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.schoolName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">পিতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.fatherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">মাতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.motherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaCalendarDays className="text-slate-400" /> জন্ম তারিখ
                    </span>
                    <span className="font-mono font-bold text-slate-800">{selectedDrawerStudent.dateOfBirth || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaPhone className="text-slate-400" /> মোবাইল নম্বর
                    </span>
                    {selectedDrawerStudent.phone ? (
                      <a
                        href={`tel:${selectedDrawerStudent.phone}`}
                        className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        {selectedDrawerStudent.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">নেই</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaEnvelope className="text-slate-400" /> ইমেইল আইডি
                    </span>
                    <span className="font-mono font-bold text-slate-700 text-right truncate max-w-[200px]">
                      {selectedDrawerStudent.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIdCardStudent(selectedDrawerStudent);
                }}
                className="w-full py-3 rounded-2xl bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <FaAddressCard className="w-4 h-4 text-amber-400" />
                <span>ডিজিটাল আইডি কার্ড প্রিন্ট</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStartEdit(selectedDrawerStudent);
                    setSelectedDrawerStudent(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaPenToSquare className="w-3.5 h-3.5" />
                  <span>তথ্য এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student ID Card Printable Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                  <FaAddressCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">শিক্ষার্থী ডিজিটাল আইডি কার্ড</h4>
                  <p className="text-[10px] text-slate-400">প্রিন্ট ও ল্যামিনেশন উপযোগী</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Printable ID Card Body (CR80 standard aspect ratio) */}
            <div
              id="student-id-card-print"
              className="w-full bg-white rounded-2xl border-2 border-slate-800 shadow-md overflow-hidden text-center relative flex flex-col justify-between"
            >
              {/* Card Top Brand Banner */}
              <div className="bg-[#0A1E3C] text-white p-3.5 space-y-0.5">
                <h2 className="text-sm font-black tracking-wide uppercase">শিক্ষানোভা একাডেমি</h2>
                <p className="text-[9px] text-amber-300 font-bold uppercase tracking-wider">
                  STUDENT IDENTITY CARD
                </p>
              </div>

              {/* Card Main Info */}
              <div className="p-4 space-y-3">
                {/* Photo / Avatar Box */}
                <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-slate-300 bg-slate-100 flex items-center justify-center text-3xl font-black text-[#0A1E3C] shadow-inner">
                  {idCardStudent.name.charAt(0) || "S"}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900">{idCardStudent.name}</h3>
                  <p className="text-xs font-bold text-[#C8102E]">
                    {CLASS_LABELS[idCardStudent.classGrade] || `শ্রেণি: ${idCardStudent.classGrade}`}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-left text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">রোল নম্বর:</span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {idCardStudent.rollNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">ক্যাটাগরি:</span>
                    <span className="font-bold text-slate-800">
                      {idCardStudent.studentType === "school" ? "স্কুল শিক্ষার্থী" : "কোচিং শিক্ষার্থী"}
                    </span>
                  </div>
                  {idCardStudent.fatherName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">পিতা:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px] text-right">
                        {idCardStudent.fatherName}
                      </span>
                    </div>
                  )}
                  {idCardStudent.phone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">জরুরি ফোন:</span>
                      <span className="font-mono font-bold text-slate-900">{idCardStudent.phone}</span>
                    </div>
                  )}
                </div>

                {/* Barcode & Signature */}
                <div className="pt-2 flex items-end justify-between border-t border-dashed border-slate-200 text-[10px]">
                  <div className="text-left font-mono">
                    <FaBarcode className="w-14 h-5 text-slate-700" />
                    <span className="text-[8px] text-slate-400">SN-{idCardStudent.classGrade}-{idCardStudent.rollNumber}</span>
                  </div>
                  <div className="text-right">
                    <div className="w-16 border-b border-slate-800 mb-0.5 ml-auto"></div>
                    <span className="text-[9px] font-bold text-slate-600">পরিচালকের স্বাক্ষর</span>
                  </div>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="bg-[#C8102E] py-1 text-[9px] font-bold text-white tracking-wider">
                SHIKKHA NOVA ACADEMY • নীলফামারী
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/2 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                <FaPrint className="w-3.5 h-3.5 text-amber-400" />
                <span>কার্ড প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={exportToCSV}
                    title="বর্তমান ফিল্টার করা তালিকা CSV ফাইলে ডাউনলোড করুন"
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FaFileArrowDown className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="hidden sm:inline">CSV এক্সপোর্ট</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    title="তালিকা প্রিন্ট করুন"
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FaPrint className="w-3.5 h-3.5 text-slate-600" />
                    <span className="hidden sm:inline">প্রিন্ট</span>
                  </button>
                </div>

                <div className="relative flex-1 sm:w-64">
                  <FaMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="নাম, রোল বা ফোন দিয়ে খুঁজুন..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#C8102E] focus:bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-1 pb-1">
              <span className="text-xs font-bold text-slate-500 mr-1">
                ক্যাটাগরি:
              </span>
              <button
                type="button"
                onClick={() => setSelectedTypeFilter("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  selectedTypeFilter === "all"
                    ? "bg-[#0A1E3C] text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                সকল শিক্ষার্থী ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedTypeFilter("coaching")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  selectedTypeFilter === "coaching"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                <FaGraduationCap className="w-3.5 h-3.5" />
                <span>কোচিং শিক্ষার্থী</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${selectedTypeFilter === "coaching" ? "bg-white/25 text-white" : "bg-emerald-200/70 text-emerald-800"}`}
                >
                  {
                    students.filter(
                      (s) => (s.studentType || "coaching") === "coaching",
                    ).length
                  }
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedTypeFilter("school")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  selectedTypeFilter === "school"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                }`}
              >
                <FaSchool className="w-3.5 h-3.5" />
                <span>স্কুল শিক্ষার্থী</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${selectedTypeFilter === "school" ? "bg-white/25 text-white" : "bg-blue-200/70 text-blue-800"}`}
                >
                  {students.filter((s) => s.studentType === "school").length}
                </span>
              </button>
            </div>

            {/* Class Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedClassFilter("all")}
                className={`px-3.5 py-2 rounded-sm text-xs font-bold transition whitespace-nowrap ${
                  selectedClassFilter === "all"
                    ? "bg-[#C8102E] text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-[#C8102E]"
                }`}
              >
                সকল শ্রেণি ({students.length})
              </button>
              {[5, 6, 7, 8, 9, 10].map((cls) => {
                const count = students.filter(
                  (s) => Number(s.classGrade) === cls,
                ).length;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setSelectedClassFilter(String(cls))}
                    className={`px-3.5 py-2 rounded-sm text-xs font-bold transition whitespace-nowrap ${
                      selectedClassFilter === String(cls)
                        ? "bg-[#C8102E] text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-[#C8102E]"
                    }`}
                  >
                    {CLASS_LABELS[cls]} ({count})
                  </button>
                );
              })}
            </div>

            {/* Students Table */}
            {loading ? (
              <div className="py-14 text-center space-y-2">
                <FaClock className="w-6 h-6 text-[#C8102E] animate-spin mx-auto" />
                <p className="text-xs font-bold text-slate-500">
                  শিক্ষার্থীদের তালিকা লোড হচ্ছে...
                </p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-3">
                <FaGraduationCap className="w-8 h-8 text-slate-300 mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-700">
                    এই শ্রেণিতে কোনো শিক্ষার্থী পাওয়া যায়নি
                  </p>
                  <p className="text-xs text-slate-500">
                    নতুন শিক্ষার্থী ভর্তি করাতে নিচের বাটনে ক্লিক করুন।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowAddForm(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#C8102E] hover:bg-[#A50D26] text-white text-xs font-black rounded-xl shadow-xs transition cursor-pointer"
                >
                  <FaUserPlus className="w-3.5 h-3.5" />
                  <span>নতুন শিক্ষার্থী যোগ করুন</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0A1E3C] text-white text-xs uppercase">
                      <th className="py-3.5 px-4 font-bold">রোল</th>
                      <th className="py-3.5 px-4 font-bold">শিক্ষার্থীর নাম</th>
                      <th className="py-3.5 px-4 font-bold">শ্রেণি</th>
                      <th className="py-3.5 px-4 font-bold">মোবাইল ও ইমেইল</th>
                      <th className="py-3.5 px-4 font-bold text-right">
                        অ্যাকশন
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                    {filteredStudents.map((student) => (
                      <tr
                        key={student.id}
                        className={`transition ${
                          editingId === student.id
                            ? "bg-red-50/60"
                            : "hover:bg-slate-50/90"
                        }`}
                      >
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 font-black text-[#0A1E3C]">
                            {student.rollNumber}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setSelectedDrawerStudent(student)}
                              className="font-black text-slate-800 hover:text-[#C8102E] transition text-left cursor-pointer"
                            >
                              {student.name}
                            </button>
                            {student.studentType === "school" ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                                <FaSchool className="w-2.5 h-2.5 text-blue-600" />
                                <span>স্কুল</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <FaGraduationCap className="w-2.5 h-2.5 text-emerald-600" />
                                <span>কোচিং</span>
                              </span>
                            )}

      

      {/* 360° Student Profile Slide-Over Drawer */}
      {selectedDrawerStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaIdBadge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0A1E3C]">শিক্ষার্থী প্রোফাইল ৩৬০°</h3>
                    <p className="text-[11px] text-slate-400 font-mono">আইডি: {selectedDrawerStudent.id.slice(-6)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>

              {/* Student Overview Card */}
              <div className="bg-gradient-to-br from-[#0A1E3C] to-[#1E3A8A] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-2xl font-black text-white shrink-0">
                    {selectedDrawerStudent.name.charAt(0) || "S"}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black">{selectedDrawerStudent.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                        {CLASS_LABELS[selectedDrawerStudent.classGrade] || `Class ${selectedDrawerStudent.classGrade}`}
                      </span>
                      <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black">
                        রোল: {selectedDrawerStudent.rollNumber}
                      </span>
                      {selectedDrawerStudent.studentType === "school" ? (
                        <span className="text-xs bg-blue-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaSchool className="w-2.5 h-2.5" /> স্কুল
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaGraduationCap className="w-2.5 h-2.5" /> কোচিং
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Academic Details */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-400">একাডেমিক ও ব্যক্তিগত বিবরণ</h5>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaBuildingColumns className="text-slate-400" /> বিদ্যালয়ের নাম
                    </span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.schoolName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">পিতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.fatherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">মাতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.motherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaCalendarDays className="text-slate-400" /> জন্ম তারিখ
                    </span>
                    <span className="font-mono font-bold text-slate-800">{selectedDrawerStudent.dateOfBirth || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaPhone className="text-slate-400" /> মোবাইল নম্বর
                    </span>
                    {selectedDrawerStudent.phone ? (
                      <a
                        href={`tel:${selectedDrawerStudent.phone}`}
                        className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        {selectedDrawerStudent.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">নেই</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaEnvelope className="text-slate-400" /> ইমেইল আইডি
                    </span>
                    <span className="font-mono font-bold text-slate-700 text-right truncate max-w-[200px]">
                      {selectedDrawerStudent.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIdCardStudent(selectedDrawerStudent);
                }}
                className="w-full py-3 rounded-2xl bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <FaAddressCard className="w-4 h-4 text-amber-400" />
                <span>ডিজিটাল আইডি কার্ড প্রিন্ট</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStartEdit(selectedDrawerStudent);
                    setSelectedDrawerStudent(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaPenToSquare className="w-3.5 h-3.5" />
                  <span>তথ্য এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student ID Card Printable Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                  <FaAddressCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">শিক্ষার্থী ডিজিটাল আইডি কার্ড</h4>
                  <p className="text-[10px] text-slate-400">প্রিন্ট ও ল্যামিনেশন উপযোগী</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Printable ID Card Body (CR80 standard aspect ratio) */}
            <div
              id="student-id-card-print"
              className="w-full bg-white rounded-2xl border-2 border-slate-800 shadow-md overflow-hidden text-center relative flex flex-col justify-between"
            >
              {/* Card Top Brand Banner */}
              <div className="bg-[#0A1E3C] text-white p-3.5 space-y-0.5">
                <h2 className="text-sm font-black tracking-wide uppercase">শিক্ষানোভা একাডেমি</h2>
                <p className="text-[9px] text-amber-300 font-bold uppercase tracking-wider">
                  STUDENT IDENTITY CARD
                </p>
              </div>

              {/* Card Main Info */}
              <div className="p-4 space-y-3">
                {/* Photo / Avatar Box */}
                <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-slate-300 bg-slate-100 flex items-center justify-center text-3xl font-black text-[#0A1E3C] shadow-inner">
                  {idCardStudent.name.charAt(0) || "S"}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900">{idCardStudent.name}</h3>
                  <p className="text-xs font-bold text-[#C8102E]">
                    {CLASS_LABELS[idCardStudent.classGrade] || `শ্রেণি: ${idCardStudent.classGrade}`}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-left text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">রোল নম্বর:</span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {idCardStudent.rollNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">ক্যাটাগরি:</span>
                    <span className="font-bold text-slate-800">
                      {idCardStudent.studentType === "school" ? "স্কুল শিক্ষার্থী" : "কোচিং শিক্ষার্থী"}
                    </span>
                  </div>
                  {idCardStudent.fatherName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">পিতা:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px] text-right">
                        {idCardStudent.fatherName}
                      </span>
                    </div>
                  )}
                  {idCardStudent.phone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">জরুরি ফোন:</span>
                      <span className="font-mono font-bold text-slate-900">{idCardStudent.phone}</span>
                    </div>
                  )}
                </div>

                {/* Barcode & Signature */}
                <div className="pt-2 flex items-end justify-between border-t border-dashed border-slate-200 text-[10px]">
                  <div className="text-left font-mono">
                    <FaBarcode className="w-14 h-5 text-slate-700" />
                    <span className="text-[8px] text-slate-400">SN-{idCardStudent.classGrade}-{idCardStudent.rollNumber}</span>
                  </div>
                  <div className="text-right">
                    <div className="w-16 border-b border-slate-800 mb-0.5 ml-auto"></div>
                    <span className="text-[9px] font-bold text-slate-600">পরিচালকের স্বাক্ষর</span>
                  </div>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="bg-[#C8102E] py-1 text-[9px] font-bold text-white tracking-wider">
                SHIKKHA NOVA ACADEMY • নীলফামারী
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/2 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                <FaPrint className="w-3.5 h-3.5 text-amber-400" />
                <span>কার্ড প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
                          </div>
                          {(student.schoolName || student.fatherName) && (
                            <p className="text-[11px] text-slate-500 font-semibold truncate max-w-xs mt-0.5">
                              {student.schoolName || ""}
                              {student.schoolName && student.fatherName
                                ? " • "
                                : ""}
                              {student.fatherName
                                ? `পিতা: ${student.fatherName}`
                                : ""}
                            </p>
                          )}

      

      {/* 360° Student Profile Slide-Over Drawer */}
      {selectedDrawerStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaIdBadge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0A1E3C]">শিক্ষার্থী প্রোফাইল ৩৬০°</h3>
                    <p className="text-[11px] text-slate-400 font-mono">আইডি: {selectedDrawerStudent.id.slice(-6)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>

              {/* Student Overview Card */}
              <div className="bg-gradient-to-br from-[#0A1E3C] to-[#1E3A8A] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-2xl font-black text-white shrink-0">
                    {selectedDrawerStudent.name.charAt(0) || "S"}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black">{selectedDrawerStudent.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                        {CLASS_LABELS[selectedDrawerStudent.classGrade] || `Class ${selectedDrawerStudent.classGrade}`}
                      </span>
                      <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black">
                        রোল: {selectedDrawerStudent.rollNumber}
                      </span>
                      {selectedDrawerStudent.studentType === "school" ? (
                        <span className="text-xs bg-blue-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaSchool className="w-2.5 h-2.5" /> স্কুল
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaGraduationCap className="w-2.5 h-2.5" /> কোচিং
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Academic Details */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-400">একাডেমিক ও ব্যক্তিগত বিবরণ</h5>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaBuildingColumns className="text-slate-400" /> বিদ্যালয়ের নাম
                    </span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.schoolName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">পিতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.fatherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">মাতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.motherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaCalendarDays className="text-slate-400" /> জন্ম তারিখ
                    </span>
                    <span className="font-mono font-bold text-slate-800">{selectedDrawerStudent.dateOfBirth || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaPhone className="text-slate-400" /> মোবাইল নম্বর
                    </span>
                    {selectedDrawerStudent.phone ? (
                      <a
                        href={`tel:${selectedDrawerStudent.phone}`}
                        className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        {selectedDrawerStudent.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">নেই</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaEnvelope className="text-slate-400" /> ইমেইল আইডি
                    </span>
                    <span className="font-mono font-bold text-slate-700 text-right truncate max-w-[200px]">
                      {selectedDrawerStudent.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIdCardStudent(selectedDrawerStudent);
                }}
                className="w-full py-3 rounded-2xl bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <FaAddressCard className="w-4 h-4 text-amber-400" />
                <span>ডিজিটাল আইডি কার্ড প্রিন্ট</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStartEdit(selectedDrawerStudent);
                    setSelectedDrawerStudent(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaPenToSquare className="w-3.5 h-3.5" />
                  <span>তথ্য এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student ID Card Printable Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                  <FaAddressCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">শিক্ষার্থী ডিজিটাল আইডি কার্ড</h4>
                  <p className="text-[10px] text-slate-400">প্রিন্ট ও ল্যামিনেশন উপযোগী</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Printable ID Card Body (CR80 standard aspect ratio) */}
            <div
              id="student-id-card-print"
              className="w-full bg-white rounded-2xl border-2 border-slate-800 shadow-md overflow-hidden text-center relative flex flex-col justify-between"
            >
              {/* Card Top Brand Banner */}
              <div className="bg-[#0A1E3C] text-white p-3.5 space-y-0.5">
                <h2 className="text-sm font-black tracking-wide uppercase">শিক্ষানোভা একাডেমি</h2>
                <p className="text-[9px] text-amber-300 font-bold uppercase tracking-wider">
                  STUDENT IDENTITY CARD
                </p>
              </div>

              {/* Card Main Info */}
              <div className="p-4 space-y-3">
                {/* Photo / Avatar Box */}
                <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-slate-300 bg-slate-100 flex items-center justify-center text-3xl font-black text-[#0A1E3C] shadow-inner">
                  {idCardStudent.name.charAt(0) || "S"}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900">{idCardStudent.name}</h3>
                  <p className="text-xs font-bold text-[#C8102E]">
                    {CLASS_LABELS[idCardStudent.classGrade] || `শ্রেণি: ${idCardStudent.classGrade}`}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-left text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">রোল নম্বর:</span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {idCardStudent.rollNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">ক্যাটাগরি:</span>
                    <span className="font-bold text-slate-800">
                      {idCardStudent.studentType === "school" ? "স্কুল শিক্ষার্থী" : "কোচিং শিক্ষার্থী"}
                    </span>
                  </div>
                  {idCardStudent.fatherName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">পিতা:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px] text-right">
                        {idCardStudent.fatherName}
                      </span>
                    </div>
                  )}
                  {idCardStudent.phone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">জরুরি ফোন:</span>
                      <span className="font-mono font-bold text-slate-900">{idCardStudent.phone}</span>
                    </div>
                  )}
                </div>

                {/* Barcode & Signature */}
                <div className="pt-2 flex items-end justify-between border-t border-dashed border-slate-200 text-[10px]">
                  <div className="text-left font-mono">
                    <FaBarcode className="w-14 h-5 text-slate-700" />
                    <span className="text-[8px] text-slate-400">SN-{idCardStudent.classGrade}-{idCardStudent.rollNumber}</span>
                  </div>
                  <div className="text-right">
                    <div className="w-16 border-b border-slate-800 mb-0.5 ml-auto"></div>
                    <span className="text-[9px] font-bold text-slate-600">পরিচালকের স্বাক্ষর</span>
                  </div>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="bg-[#C8102E] py-1 text-[9px] font-bold text-white tracking-wider">
                SHIKKHA NOVA ACADEMY • নীলফামারী
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/2 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                <FaPrint className="w-3.5 h-3.5 text-amber-400" />
                <span>কার্ড প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 bg-blue-50 text-[#0A1E3C] border border-blue-200/80 text-xs font-bold px-2.5 py-0.5 rounded-full">
                            <FaIdBadge className="w-3 h-3 text-[#C8102E]" />
                            {CLASS_LABELS[student.classGrade] ||
                              `Class ${student.classGrade}`}
                          </span>
                        </td>
                        <td className="py-3 px-4 space-y-0.5">
                          {student.phone ? (
                            <p className="font-mono text-xs font-bold text-slate-700 flex items-center gap-1.5">
                              <FaPhone className="w-3 h-3 text-emerald-600" />
                              {student.phone}
                            </p>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              নম্বর নেই
                            </span>
                          )}

      

      {/* 360° Student Profile Slide-Over Drawer */}
      {selectedDrawerStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaIdBadge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0A1E3C]">শিক্ষার্থী প্রোফাইল ৩৬০°</h3>
                    <p className="text-[11px] text-slate-400 font-mono">আইডি: {selectedDrawerStudent.id.slice(-6)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>

              {/* Student Overview Card */}
              <div className="bg-gradient-to-br from-[#0A1E3C] to-[#1E3A8A] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-2xl font-black text-white shrink-0">
                    {selectedDrawerStudent.name.charAt(0) || "S"}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black">{selectedDrawerStudent.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                        {CLASS_LABELS[selectedDrawerStudent.classGrade] || `Class ${selectedDrawerStudent.classGrade}`}
                      </span>
                      <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black">
                        রোল: {selectedDrawerStudent.rollNumber}
                      </span>
                      {selectedDrawerStudent.studentType === "school" ? (
                        <span className="text-xs bg-blue-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaSchool className="w-2.5 h-2.5" /> স্কুল
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaGraduationCap className="w-2.5 h-2.5" /> কোচিং
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Academic Details */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-400">একাডেমিক ও ব্যক্তিগত বিবরণ</h5>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaBuildingColumns className="text-slate-400" /> বিদ্যালয়ের নাম
                    </span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.schoolName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">পিতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.fatherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">মাতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.motherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaCalendarDays className="text-slate-400" /> জন্ম তারিখ
                    </span>
                    <span className="font-mono font-bold text-slate-800">{selectedDrawerStudent.dateOfBirth || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaPhone className="text-slate-400" /> মোবাইল নম্বর
                    </span>
                    {selectedDrawerStudent.phone ? (
                      <a
                        href={`tel:${selectedDrawerStudent.phone}`}
                        className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        {selectedDrawerStudent.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">নেই</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaEnvelope className="text-slate-400" /> ইমেইল আইডি
                    </span>
                    <span className="font-mono font-bold text-slate-700 text-right truncate max-w-[200px]">
                      {selectedDrawerStudent.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIdCardStudent(selectedDrawerStudent);
                }}
                className="w-full py-3 rounded-2xl bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <FaAddressCard className="w-4 h-4 text-amber-400" />
                <span>ডিজিটাল আইডি কার্ড প্রিন্ট</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStartEdit(selectedDrawerStudent);
                    setSelectedDrawerStudent(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaPenToSquare className="w-3.5 h-3.5" />
                  <span>তথ্য এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student ID Card Printable Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                  <FaAddressCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">শিক্ষার্থী ডিজিটাল আইডি কার্ড</h4>
                  <p className="text-[10px] text-slate-400">প্রিন্ট ও ল্যামিনেশন উপযোগী</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Printable ID Card Body (CR80 standard aspect ratio) */}
            <div
              id="student-id-card-print"
              className="w-full bg-white rounded-2xl border-2 border-slate-800 shadow-md overflow-hidden text-center relative flex flex-col justify-between"
            >
              {/* Card Top Brand Banner */}
              <div className="bg-[#0A1E3C] text-white p-3.5 space-y-0.5">
                <h2 className="text-sm font-black tracking-wide uppercase">শিক্ষানোভা একাডেমি</h2>
                <p className="text-[9px] text-amber-300 font-bold uppercase tracking-wider">
                  STUDENT IDENTITY CARD
                </p>
              </div>

              {/* Card Main Info */}
              <div className="p-4 space-y-3">
                {/* Photo / Avatar Box */}
                <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-slate-300 bg-slate-100 flex items-center justify-center text-3xl font-black text-[#0A1E3C] shadow-inner">
                  {idCardStudent.name.charAt(0) || "S"}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900">{idCardStudent.name}</h3>
                  <p className="text-xs font-bold text-[#C8102E]">
                    {CLASS_LABELS[idCardStudent.classGrade] || `শ্রেণি: ${idCardStudent.classGrade}`}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-left text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">রোল নম্বর:</span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {idCardStudent.rollNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">ক্যাটাগরি:</span>
                    <span className="font-bold text-slate-800">
                      {idCardStudent.studentType === "school" ? "স্কুল শিক্ষার্থী" : "কোচিং শিক্ষার্থী"}
                    </span>
                  </div>
                  {idCardStudent.fatherName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">পিতা:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px] text-right">
                        {idCardStudent.fatherName}
                      </span>
                    </div>
                  )}
                  {idCardStudent.phone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">জরুরি ফোন:</span>
                      <span className="font-mono font-bold text-slate-900">{idCardStudent.phone}</span>
                    </div>
                  )}
                </div>

                {/* Barcode & Signature */}
                <div className="pt-2 flex items-end justify-between border-t border-dashed border-slate-200 text-[10px]">
                  <div className="text-left font-mono">
                    <FaBarcode className="w-14 h-5 text-slate-700" />
                    <span className="text-[8px] text-slate-400">SN-{idCardStudent.classGrade}-{idCardStudent.rollNumber}</span>
                  </div>
                  <div className="text-right">
                    <div className="w-16 border-b border-slate-800 mb-0.5 ml-auto"></div>
                    <span className="text-[9px] font-bold text-slate-600">পরিচালকের স্বাক্ষর</span>
                  </div>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="bg-[#C8102E] py-1 text-[9px] font-bold text-white tracking-wider">
                SHIKKHA NOVA ACADEMY • নীলফামারী
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/2 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                <FaPrint className="w-3.5 h-3.5 text-amber-400" />
                <span>কার্ড প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
                          <p className="font-mono text-[11px] text-slate-400 flex items-center gap-1">
                            <FaEnvelope className="w-2.5 h-2.5" />
                            {student.email}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedDrawerStudent(student)}
                              title="সম্পূর্ণ প্রোফাইল ও আইডি কার্ড দেখুন"
                              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1 transition cursor-pointer"
                            >
                              <FaEye className="w-3 h-3 text-slate-600" />
                              <span className="hidden sm:inline">প্রোফাইল</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStartEdit(student)}
                              className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs flex items-center gap-1 transition"
                            >
                              <FaPenToSquare className="w-3 h-3" />
                              <span>এডিট</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(student)}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs flex items-center gap-1 transition"
                            >
                              <FaTrashCan className="w-3 h-3" />
                              <span>ডিলিট</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

      

      {/* 360° Student Profile Slide-Over Drawer */}
      {selectedDrawerStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaIdBadge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0A1E3C]">শিক্ষার্থী প্রোফাইল ৩৬০°</h3>
                    <p className="text-[11px] text-slate-400 font-mono">আইডি: {selectedDrawerStudent.id.slice(-6)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>

              {/* Student Overview Card */}
              <div className="bg-gradient-to-br from-[#0A1E3C] to-[#1E3A8A] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-2xl font-black text-white shrink-0">
                    {selectedDrawerStudent.name.charAt(0) || "S"}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black">{selectedDrawerStudent.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                        {CLASS_LABELS[selectedDrawerStudent.classGrade] || `Class ${selectedDrawerStudent.classGrade}`}
                      </span>
                      <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black">
                        রোল: {selectedDrawerStudent.rollNumber}
                      </span>
                      {selectedDrawerStudent.studentType === "school" ? (
                        <span className="text-xs bg-blue-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaSchool className="w-2.5 h-2.5" /> স্কুল
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaGraduationCap className="w-2.5 h-2.5" /> কোচিং
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Academic Details */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-400">একাডেমিক ও ব্যক্তিগত বিবরণ</h5>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaBuildingColumns className="text-slate-400" /> বিদ্যালয়ের নাম
                    </span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.schoolName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">পিতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.fatherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">মাতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.motherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaCalendarDays className="text-slate-400" /> জন্ম তারিখ
                    </span>
                    <span className="font-mono font-bold text-slate-800">{selectedDrawerStudent.dateOfBirth || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaPhone className="text-slate-400" /> মোবাইল নম্বর
                    </span>
                    {selectedDrawerStudent.phone ? (
                      <a
                        href={`tel:${selectedDrawerStudent.phone}`}
                        className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        {selectedDrawerStudent.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">নেই</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaEnvelope className="text-slate-400" /> ইমেইল আইডি
                    </span>
                    <span className="font-mono font-bold text-slate-700 text-right truncate max-w-[200px]">
                      {selectedDrawerStudent.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIdCardStudent(selectedDrawerStudent);
                }}
                className="w-full py-3 rounded-2xl bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <FaAddressCard className="w-4 h-4 text-amber-400" />
                <span>ডিজিটাল আইডি কার্ড প্রিন্ট</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStartEdit(selectedDrawerStudent);
                    setSelectedDrawerStudent(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaPenToSquare className="w-3.5 h-3.5" />
                  <span>তথ্য এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 360° Student Profile Slide-Over Drawer */}
      {selectedDrawerStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaIdBadge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0A1E3C]">শিক্ষার্থী প্রোফাইল ৩৬০°</h3>
                    <p className="text-[11px] text-slate-400 font-mono">আইডি: {selectedDrawerStudent.id.slice(-6)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>

              {/* Student Overview Card */}
              <div className="bg-gradient-to-br from-[#0A1E3C] to-[#1E3A8A] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-2xl font-black text-white shrink-0">
                    {selectedDrawerStudent.name.charAt(0) || "S"}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black">{selectedDrawerStudent.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                        {CLASS_LABELS[selectedDrawerStudent.classGrade] || `Class ${selectedDrawerStudent.classGrade}`}
                      </span>
                      <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black">
                        রোল: {selectedDrawerStudent.rollNumber}
                      </span>
                      {selectedDrawerStudent.studentType === "school" ? (
                        <span className="text-xs bg-blue-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaSchool className="w-2.5 h-2.5" /> স্কুল
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaGraduationCap className="w-2.5 h-2.5" /> কোচিং
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Academic Details */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-400">একাডেমিক ও ব্যক্তিগত বিবরণ</h5>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaBuildingColumns className="text-slate-400" /> বিদ্যালয়ের নাম
                    </span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.schoolName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">পিতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.fatherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">মাতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.motherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaCalendarDays className="text-slate-400" /> জন্ম তারিখ
                    </span>
                    <span className="font-mono font-bold text-slate-800">{selectedDrawerStudent.dateOfBirth || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaPhone className="text-slate-400" /> মোবাইল নম্বর
                    </span>
                    {selectedDrawerStudent.phone ? (
                      <a
                        href={`tel:${selectedDrawerStudent.phone}`}
                        className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        {selectedDrawerStudent.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">নেই</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaEnvelope className="text-slate-400" /> ইমেইল আইডি
                    </span>
                    <span className="font-mono font-bold text-slate-700 text-right truncate max-w-[200px]">
                      {selectedDrawerStudent.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIdCardStudent(selectedDrawerStudent);
                }}
                className="w-full py-3 rounded-2xl bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <FaAddressCard className="w-4 h-4 text-amber-400" />
                <span>ডিজিটাল আইডি কার্ড প্রিন্ট</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStartEdit(selectedDrawerStudent);
                    setSelectedDrawerStudent(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaPenToSquare className="w-3.5 h-3.5" />
                  <span>তথ্য এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student ID Card Printable Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                  <FaAddressCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">শিক্ষার্থী ডিজিটাল আইডি কার্ড</h4>
                  <p className="text-[10px] text-slate-400">প্রিন্ট ও ল্যামিনেশন উপযোগী</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Printable ID Card Body (CR80 standard aspect ratio) */}
            <div
              id="student-id-card-print"
              className="w-full bg-white rounded-2xl border-2 border-slate-800 shadow-md overflow-hidden text-center relative flex flex-col justify-between"
            >
              {/* Card Top Brand Banner */}
              <div className="bg-[#0A1E3C] text-white p-3.5 space-y-0.5">
                <h2 className="text-sm font-black tracking-wide uppercase">শিক্ষানোভা একাডেমি</h2>
                <p className="text-[9px] text-amber-300 font-bold uppercase tracking-wider">
                  STUDENT IDENTITY CARD
                </p>
              </div>

              {/* Card Main Info */}
              <div className="p-4 space-y-3">
                {/* Photo / Avatar Box */}
                <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-slate-300 bg-slate-100 flex items-center justify-center text-3xl font-black text-[#0A1E3C] shadow-inner">
                  {idCardStudent.name.charAt(0) || "S"}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900">{idCardStudent.name}</h3>
                  <p className="text-xs font-bold text-[#C8102E]">
                    {CLASS_LABELS[idCardStudent.classGrade] || `শ্রেণি: ${idCardStudent.classGrade}`}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-left text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">রোল নম্বর:</span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {idCardStudent.rollNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">ক্যাটাগরি:</span>
                    <span className="font-bold text-slate-800">
                      {idCardStudent.studentType === "school" ? "স্কুল শিক্ষার্থী" : "কোচিং শিক্ষার্থী"}
                    </span>
                  </div>
                  {idCardStudent.fatherName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">পিতা:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px] text-right">
                        {idCardStudent.fatherName}
                      </span>
                    </div>
                  )}
                  {idCardStudent.phone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">জরুরি ফোন:</span>
                      <span className="font-mono font-bold text-slate-900">{idCardStudent.phone}</span>
                    </div>
                  )}
                </div>

                {/* Barcode & Signature */}
                <div className="pt-2 flex items-end justify-between border-t border-dashed border-slate-200 text-[10px]">
                  <div className="text-left font-mono">
                    <FaBarcode className="w-14 h-5 text-slate-700" />
                    <span className="text-[8px] text-slate-400">SN-{idCardStudent.classGrade}-{idCardStudent.rollNumber}</span>
                  </div>
                  <div className="text-right">
                    <div className="w-16 border-b border-slate-800 mb-0.5 ml-auto"></div>
                    <span className="text-[9px] font-bold text-slate-600">পরিচালকের স্বাক্ষর</span>
                  </div>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="bg-[#C8102E] py-1 text-[9px] font-bold text-white tracking-wider">
                SHIKKHA NOVA ACADEMY • নীলফামারী
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/2 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                <FaPrint className="w-3.5 h-3.5 text-amber-400" />
                <span>কার্ড প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student ID Card Printable Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                  <FaAddressCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">শিক্ষার্থী ডিজিটাল আইডি কার্ড</h4>
                  <p className="text-[10px] text-slate-400">প্রিন্ট ও ল্যামিনেশন উপযোগী</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Printable ID Card Body (CR80 standard aspect ratio) */}
            <div
              id="student-id-card-print"
              className="w-full bg-white rounded-2xl border-2 border-slate-800 shadow-md overflow-hidden text-center relative flex flex-col justify-between"
            >
              {/* Card Top Brand Banner */}
              <div className="bg-[#0A1E3C] text-white p-3.5 space-y-0.5">
                <h2 className="text-sm font-black tracking-wide uppercase">শিক্ষানোভা একাডেমি</h2>
                <p className="text-[9px] text-amber-300 font-bold uppercase tracking-wider">
                  STUDENT IDENTITY CARD
                </p>
              </div>

              {/* Card Main Info */}
              <div className="p-4 space-y-3">
                {/* Photo / Avatar Box */}
                <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-slate-300 bg-slate-100 flex items-center justify-center text-3xl font-black text-[#0A1E3C] shadow-inner">
                  {idCardStudent.name.charAt(0) || "S"}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900">{idCardStudent.name}</h3>
                  <p className="text-xs font-bold text-[#C8102E]">
                    {CLASS_LABELS[idCardStudent.classGrade] || `শ্রেণি: ${idCardStudent.classGrade}`}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-left text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">রোল নম্বর:</span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {idCardStudent.rollNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">ক্যাটাগরি:</span>
                    <span className="font-bold text-slate-800">
                      {idCardStudent.studentType === "school" ? "স্কুল শিক্ষার্থী" : "কোচিং শিক্ষার্থী"}
                    </span>
                  </div>
                  {idCardStudent.fatherName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">পিতা:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px] text-right">
                        {idCardStudent.fatherName}
                      </span>
                    </div>
                  )}
                  {idCardStudent.phone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">জরুরি ফোন:</span>
                      <span className="font-mono font-bold text-slate-900">{idCardStudent.phone}</span>
                    </div>
                  )}
                </div>

                {/* Barcode & Signature */}
                <div className="pt-2 flex items-end justify-between border-t border-dashed border-slate-200 text-[10px]">
                  <div className="text-left font-mono">
                    <FaBarcode className="w-14 h-5 text-slate-700" />
                    <span className="text-[8px] text-slate-400">SN-{idCardStudent.classGrade}-{idCardStudent.rollNumber}</span>
                  </div>
                  <div className="text-right">
                    <div className="w-16 border-b border-slate-800 mb-0.5 ml-auto"></div>
                    <span className="text-[9px] font-bold text-slate-600">পরিচালকের স্বাক্ষর</span>
                  </div>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="bg-[#C8102E] py-1 text-[9px] font-bold text-white tracking-wider">
                SHIKKHA NOVA ACADEMY • নীলফামারী
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/2 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                <FaPrint className="w-3.5 h-3.5 text-amber-400" />
                <span>কার্ড প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
          </div>
        </div>
      )}

      {/* 360° Student Profile Slide-Over Drawer */}
      {selectedDrawerStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaIdBadge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#0A1E3C]">শিক্ষার্থী প্রোফাইল ৩৬০°</h3>
                    <p className="text-[11px] text-slate-400 font-mono">আইডি: {selectedDrawerStudent.id.slice(-6)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <FaXmark className="w-4 h-4" />
                </button>
              </div>

              {/* Student Overview Card */}
              <div className="bg-gradient-to-br from-[#0A1E3C] to-[#1E3A8A] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-2xl font-black text-white shrink-0">
                    {selectedDrawerStudent.name.charAt(0) || "S"}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black">{selectedDrawerStudent.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                        {CLASS_LABELS[selectedDrawerStudent.classGrade] || `Class ${selectedDrawerStudent.classGrade}`}
                      </span>
                      <span className="text-xs bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full font-black">
                        রোল: {selectedDrawerStudent.rollNumber}
                      </span>
                      {selectedDrawerStudent.studentType === "school" ? (
                        <span className="text-xs bg-blue-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaSchool className="w-2.5 h-2.5" /> স্কুল
                        </span>
                      ) : (
                        <span className="text-xs bg-emerald-500/80 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <FaGraduationCap className="w-2.5 h-2.5" /> কোচিং
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Academic Details */}
              <div className="space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-400">একাডেমিক ও ব্যক্তিগত বিবরণ</h5>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaBuildingColumns className="text-slate-400" /> বিদ্যালয়ের নাম
                    </span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.schoolName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">পিতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.fatherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold">মাতার নাম</span>
                    <span className="font-bold text-slate-800 text-right">{selectedDrawerStudent.motherName || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaCalendarDays className="text-slate-400" /> জন্ম তারিখ
                    </span>
                    <span className="font-mono font-bold text-slate-800">{selectedDrawerStudent.dateOfBirth || "উল্লেখ নেই"}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaPhone className="text-slate-400" /> মোবাইল নম্বর
                    </span>
                    {selectedDrawerStudent.phone ? (
                      <a
                        href={`tel:${selectedDrawerStudent.phone}`}
                        className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        {selectedDrawerStudent.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">নেই</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FaEnvelope className="text-slate-400" /> ইমেইল আইডি
                    </span>
                    <span className="font-mono font-bold text-slate-700 text-right truncate max-w-[200px]">
                      {selectedDrawerStudent.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIdCardStudent(selectedDrawerStudent);
                }}
                className="w-full py-3 rounded-2xl bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <FaAddressCard className="w-4 h-4 text-amber-400" />
                <span>ডিজিটাল আইডি কার্ড প্রিন্ট</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStartEdit(selectedDrawerStudent);
                    setSelectedDrawerStudent(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A1E3C] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaPenToSquare className="w-3.5 h-3.5" />
                  <span>তথ্য এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerStudent(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student ID Card Printable Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                  <FaAddressCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">শিক্ষার্থী ডিজিটাল আইডি কার্ড</h4>
                  <p className="text-[10px] text-slate-400">প্রিন্ট ও ল্যামিনেশন উপযোগী</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Printable ID Card Body (CR80 standard aspect ratio) */}
            <div
              id="student-id-card-print"
              className="w-full bg-white rounded-2xl border-2 border-slate-800 shadow-md overflow-hidden text-center relative flex flex-col justify-between"
            >
              {/* Card Top Brand Banner */}
              <div className="bg-[#0A1E3C] text-white p-3.5 space-y-0.5">
                <h2 className="text-sm font-black tracking-wide uppercase">শিক্ষানোভা একাডেমি</h2>
                <p className="text-[9px] text-amber-300 font-bold uppercase tracking-wider">
                  STUDENT IDENTITY CARD
                </p>
              </div>

              {/* Card Main Info */}
              <div className="p-4 space-y-3">
                {/* Photo / Avatar Box */}
                <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-slate-300 bg-slate-100 flex items-center justify-center text-3xl font-black text-[#0A1E3C] shadow-inner">
                  {idCardStudent.name.charAt(0) || "S"}
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900">{idCardStudent.name}</h3>
                  <p className="text-xs font-bold text-[#C8102E]">
                    {CLASS_LABELS[idCardStudent.classGrade] || `শ্রেণি: ${idCardStudent.classGrade}`}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-left text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">রোল নম্বর:</span>
                    <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {idCardStudent.rollNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">ক্যাটাগরি:</span>
                    <span className="font-bold text-slate-800">
                      {idCardStudent.studentType === "school" ? "স্কুল শিক্ষার্থী" : "কোচিং শিক্ষার্থী"}
                    </span>
                  </div>
                  {idCardStudent.fatherName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">পিতা:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px] text-right">
                        {idCardStudent.fatherName}
                      </span>
                    </div>
                  )}
                  {idCardStudent.phone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">জরুরি ফোন:</span>
                      <span className="font-mono font-bold text-slate-900">{idCardStudent.phone}</span>
                    </div>
                  )}
                </div>

                {/* Barcode & Signature */}
                <div className="pt-2 flex items-end justify-between border-t border-dashed border-slate-200 text-[10px]">
                  <div className="text-left font-mono">
                    <FaBarcode className="w-14 h-5 text-slate-700" />
                    <span className="text-[8px] text-slate-400">SN-{idCardStudent.classGrade}-{idCardStudent.rollNumber}</span>
                  </div>
                  <div className="text-right">
                    <div className="w-16 border-b border-slate-800 mb-0.5 ml-auto"></div>
                    <span className="text-[9px] font-bold text-slate-600">পরিচালকের স্বাক্ষর</span>
                  </div>
                </div>
              </div>

              {/* Bottom Strip */}
              <div className="bg-[#C8102E] py-1 text-[9px] font-bold text-white tracking-wider">
                SHIKKHA NOVA ACADEMY • নীলফামারী
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-1/2 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                <FaPrint className="w-3.5 h-3.5 text-amber-400" />
                <span>কার্ড প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setIdCardStudent(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
