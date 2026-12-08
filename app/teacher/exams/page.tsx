"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FaChartLine,
  FaLayerGroup,
  FaBolt,
  FaUserGroup,
  FaGraduationCap,
  FaPlus,
  FaRotateRight,
  FaMagnifyingGlass,
  FaXmark,
  FaCopy,
  FaTrashCan,
  FaClock,
  FaShareNodes,
  FaCheck,
  FaCircleDot,
  FaPenToSquare,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import { NCTB_CLASSES } from "@/lib/nctbSubjects";
import { getSubjectsForClassAndGroup } from "@/lib/defaultQuizData";

// Helper for Bangla digits
function toBnNum(num: number | string): string {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => bn[parseInt(d, 10)]);
}

export interface ExamItem {
  id: string;
  type: "batch" | "quick";
  title: string;
  className: string;
  subject: string;
  code: string;
  totalQuestions?: number;
  durationMinutes: number;
  totalMarks: number;
  passMarks?: number;
  studentsCount: number;
  status: "active" | "upcoming" | "completed";
  createdAt: string;
  description?: string;
}

const STORAGE_KEY = "teacher_exams_list_v1";

export default function TeacherExamsPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [filterType, setFilterType] = useState<"all" | "batch" | "quick">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modals state
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [showQuickModal, setShowQuickModal] = useState<boolean>(false);

  // Form states for Create Batch Modal
  const defaultBatchClass = NCTB_CLASSES[5]?.label || "৯ম-১০ম শ্রেণি (SSC)";
  const [batchForm, setBatchForm] = useState({
    title: "",
    className: defaultBatchClass,
    subject: "বাংলা ১ম পত্র",
    customSubject: "",
    capacity: 50,
    durationMinutes: 45,
    totalMarks: 50,
    description: "",
  });

  // Form states for Create Quick Exam Modal
  const defaultQuickClass = NCTB_CLASSES[6]?.label || "একাদশ-দ্বাদশ শ্রেণি (HSC)";
  const [quickForm, setQuickForm] = useState({
    title: "",
    className: defaultQuickClass,
    subject: "পদার্থবিজ্ঞান",
    customSubject: "",
    totalQuestions: 20,
    durationMinutes: 20,
    totalMarks: 20,
    passPercentage: 40,
  });

  const getDynamicSubjects = (classLabel: string) => {
    const matched = NCTB_CLASSES.find((c) => c.label === classLabel);
    const grade = matched?.grade || 10;
    return getSubjectsForClassAndGroup(grade, "all");
  };

  const batchSubjects = getDynamicSubjects(batchForm.className);
  const quickSubjects = getDynamicSubjects(quickForm.className);

  // Load saved exams from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setExams(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save exams to localStorage
  const saveExamsToStorage = (updated: ExamItem[]) => {
    setExams(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Counts
  const totalCount = exams.length;
  const batchCount = exams.filter((e) => e.type === "batch").length;
  const quickCount = exams.filter((e) => e.type === "quick").length;
  const totalStudents = exams.reduce((acc, e) => acc + (e.studentsCount || 0), 0);

  // Filtered exams
  const filteredExams = exams.filter((exam) => {
    const matchesType =
      filterType === "all" ? true : exam.type === filterType;
    const matchesSearch =
      exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.className.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  // Refresh handler
  const handleRefresh = () => {
    setIsRefreshing(true);
    setSearchQuery("");
    setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) setExams(JSON.parse(saved));
      } catch {}
      setIsRefreshing(false);
      toast.success("পরীক্ষার তালিকা রিফ্রেশ করা হয়েছে");
    }, 400);
  };

  // Copy Exam Link / PIN
  const handleCopyLink = (code: string) => {
    const link = `${window.location.origin}/quiz?code=${code}`;
    navigator.clipboard.writeText(link);
    setCopiedCode(code);
    toast.success(`পরীক্ষার লিংক কপি হয়েছে: ${code}`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  // Delete Exam
  const handleDeleteExam = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("আপনি কি নিশ্চিত এই পরীক্ষাটি মুছে ফেলতে চান?")) {
      const updated = exams.filter((item) => item.id !== id);
      saveExamsToStorage(updated);
      toast.success("পরীক্ষা মুছে ফেলা হয়েছে");
    }
  };

  // Create Batch Submit
  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchForm.title.trim()) {
      toast.error("অনুগ্রহ করে ব্যাচের নাম লিখুন");
      return;
    }

    const finalSubject =
      batchForm.subject === "__custom__"
        ? batchForm.customSubject.trim() || "সাধারণ বিষয়"
        : batchForm.subject;

    const randomPin = "BTC-" + Math.floor(1000 + Math.random() * 9000);
    const newExam: ExamItem = {
      id: "exam-" + Date.now(),
      type: "batch",
      title: batchForm.title.trim(),
      className: batchForm.className,
      subject: finalSubject,
      code: randomPin,
      durationMinutes: Number(batchForm.durationMinutes) || 45,
      totalMarks: Number(batchForm.totalMarks) || 50,
      studentsCount: 0,
      status: "active",
      createdAt: new Date().toLocaleDateString("bn-BD"),
      description: batchForm.description,
    };

    saveExamsToStorage([newExam, ...exams]);
    setShowBatchModal(false);
    setBatchForm({
      title: "",
      className: defaultBatchClass,
      subject: "বাংলা ১ম পত্র",
      customSubject: "",
      capacity: 50,
      durationMinutes: 45,
      totalMarks: 50,
      description: "",
    });
    toast.success("সাফল্যের সাথে নতুন এক্সাম ব্যাচ তৈরি হয়েছে!");
  };

  // Create Quick Exam Submit
  const handleCreateQuick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickForm.title.trim()) {
      toast.error("অনুগ্রহ করে পরীক্ষার শিরোনাম লিখুন");
      return;
    }

    const finalSubject =
      quickForm.subject === "__custom__"
        ? quickForm.customSubject.trim() || "সাধারণ বিষয়"
        : quickForm.subject;

    const randomPin = "QEX-" + Math.floor(1000 + Math.random() * 9000);
    const newExam: ExamItem = {
      id: "exam-" + Date.now(),
      type: "quick",
      title: quickForm.title.trim(),
      className: quickForm.className,
      subject: finalSubject,
      code: randomPin,
      totalQuestions: Number(quickForm.totalQuestions) || 20,
      durationMinutes: Number(quickForm.durationMinutes) || 20,
      totalMarks: Number(quickForm.totalMarks) || 20,
      passMarks: Math.round(
        ((Number(quickForm.totalMarks) || 20) *
          (Number(quickForm.passPercentage) || 40)) /
          100
      ),
      studentsCount: 0,
      status: "active",
      createdAt: new Date().toLocaleDateString("bn-BD"),
    };

    saveExamsToStorage([newExam, ...exams]);
    setShowQuickModal(false);
    setQuickForm({
      title: "",
      className: defaultQuickClass,
      subject: "পদার্থবিজ্ঞান",
      customSubject: "",
      totalQuestions: 20,
      durationMinutes: 20,
      totalMarks: 20,
      passPercentage: 40,
    });
    toast.success("দ্রুত কুইক এক্সাম তৈরি সম্পন্ন হয়েছে!");
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ─── 1. TOP HEADER BANNER ─── */}
      <div className="relative overflow-hidden rounded-2xl bg-[#07192F] text-white p-6 sm:p-8 shadow-sm">
        {/* Subtle decorative circles on the right */}
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute right-12 -bottom-16 w-56 h-56 rounded-full bg-blue-500/10 blur-xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs font-medium border border-white/15 backdrop-blur-sm">
            <FaGraduationCap className="w-3.5 h-3.5 text-blue-300" />
            <span>অনলাইন পরীক্ষা ব্যবস্থাপনা</span>
          </div>

          {/* Main Title */}
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-3.5 mb-2 tracking-tight font-bangla">
            এক্সাম ড্যাশবোর্ড
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-bangla">
            ব্যাচভিত্তিক পরীক্ষা এবং দ্রুত কুইক এক্সাম তৈরি, পরিচালনা ও পর্যবেক্ষণ করুন।
          </p>
        </div>
      </div>

      {/* ─── 2. FOUR METRIC STAT CARDS ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: সর্বমোট */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs hover:border-slate-300 transition-colors">
          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
            <FaChartLine className="w-4 h-4" />
          </div>
          <div className="text-xs font-medium text-slate-500 mt-3 font-bangla">
            সর্বমোট
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 my-0.5 font-bangla">
            {toBnNum(totalCount)}
          </div>
          <div className="text-[11px] text-slate-400 font-bangla">
            ব্যাচ ও কুইক এক্সাম
          </div>
        </div>

        {/* Card 2: এক্সাম ব্যাচ */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs hover:border-slate-300 transition-colors">
          <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
            <FaLayerGroup className="w-4 h-4" />
          </div>
          <div className="text-xs font-medium text-slate-500 mt-3 font-bangla">
            এক্সাম ব্যাচ
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 my-0.5 font-bangla">
            {toBnNum(batchCount)}
          </div>
          <div className="text-[11px] text-slate-400 font-bangla">
            পরিচালিত ব্যাচ
          </div>
        </div>

        {/* Card 3: কুইক এক্সাম */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs hover:border-slate-300 transition-colors">
          <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-500">
            <FaBolt className="w-4 h-4" />
          </div>
          <div className="text-xs font-medium text-slate-500 mt-3 font-bangla">
            কুইক এক্সাম
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 my-0.5 font-bangla">
            {toBnNum(quickCount)}
          </div>
          <div className="text-[11px] text-slate-400 font-bangla">
            দ্রুত তৈরি পরীক্ষা
          </div>
        </div>

        {/* Card 4: শিক্ষার্থী */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs hover:border-slate-300 transition-colors">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
            <FaUserGroup className="w-4 h-4" />
          </div>
          <div className="text-xs font-medium text-slate-500 mt-3 font-bangla">
            শিক্ষার্থী
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 my-0.5 font-bangla">
            {toBnNum(totalStudents)}
          </div>
          <div className="text-[11px] text-slate-400 font-bangla">
            সকল ব্যাচে
          </div>
        </div>
      </div>

      {/* ─── 3. FILTER TABS & SEARCH BAR ─── */}
      <div className="bg-slate-50/70 p-2.5 sm:p-3 rounded-xl border border-slate-200/90 flex flex-col md:flex-row items-center justify-between gap-3 shadow-2xs">
        {/* Left: 3 Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-200/60 rounded-lg w-full md:w-auto">
          {/* Tab 1: সব */}
          <button
            onClick={() => setFilterType("all")}
            className={`flex-1 md:flex-initial px-3.5 py-1.5 rounded-md text-xs transition-all font-bangla flex items-center justify-center gap-1.5 ${
              filterType === "all"
                ? "bg-white text-slate-900 font-bold shadow-2xs"
                : "text-slate-600 hover:text-slate-900 font-medium hover:bg-white/40"
            }`}
          >
            <span>সব</span>
            <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 font-sans">
              {totalCount}
            </span>
          </button>

          {/* Tab 2: এক্সাম ব্যাচ */}
          <button
            onClick={() => setFilterType("batch")}
            className={`flex-1 md:flex-initial px-3.5 py-1.5 rounded-md text-xs transition-all font-bangla flex items-center justify-center gap-1.5 ${
              filterType === "batch"
                ? "bg-white text-slate-900 font-bold shadow-2xs"
                : "text-slate-600 hover:text-slate-900 font-medium hover:bg-white/40"
            }`}
          >
            <span>এক্সাম ব্যাচ</span>
            <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 font-sans">
              {batchCount}
            </span>
          </button>

          {/* Tab 3: কুইক এক্সাম */}
          <button
            onClick={() => setFilterType("quick")}
            className={`flex-1 md:flex-initial px-3.5 py-1.5 rounded-md text-xs transition-all font-bangla flex items-center justify-center gap-1.5 ${
              filterType === "quick"
                ? "bg-white text-slate-900 font-bold shadow-2xs"
                : "text-slate-600 hover:text-slate-900 font-medium hover:bg-white/40"
            }`}
          >
            <span>কুইক এক্সাম</span>
            <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 font-sans">
              {quickCount}
            </span>
          </button>
        </div>

        {/* Right: Search Box & Refresh Button */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <FaMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="এক্সামের নাম দিয়ে খুঁজুন..."
              className="w-full bg-white border border-slate-200/90 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-bangla"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            title="রিফ্রেশ করুন"
            className="w-8 h-8 rounded-lg bg-white border border-slate-200/90 hover:bg-slate-50 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors shrink-0 shadow-2xs"
          >
            <FaRotateRight
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* ─── 4. SECTION HEADING ─── */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 font-bangla">
            আপনার পরীক্ষাসমূহ
          </h2>
          <p className="text-xs text-slate-500 font-bangla mt-0.5">
            {toBnNum(filteredExams.length)}টি ফলাফল পাওয়া গেছে
          </p>
        </div>

        {/* Top Quick Actions when exams exist */}
        {exams.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowBatchModal(true)}
              className="px-3 py-1.5 rounded-lg bg-[#07192F] hover:bg-slate-800 text-white text-xs font-bold font-bangla flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <FaPlus className="w-3 h-3" />
              <span>এক্সাম ব্যাচ</span>
            </button>
            <button
              onClick={() => setShowQuickModal(true)}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold font-bangla flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <FaBolt className="w-3 h-3 text-amber-500" />
              <span>কুইক এক্সাম</span>
            </button>
          </div>
        )}
      </div>

      {/* ─── 5. MAIN CONTENT AREA (EMPTY STATE OR ACTIVE EXAMS) ─── */}
      {filteredExams.length === 0 ? (
        /* Empty State Card matching screenshot */
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 sm:p-16 text-center shadow-2xs">
          {/* Graduation Cap in soft square */}
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-4">
            <FaGraduationCap className="w-7 h-7 text-slate-400" />
          </div>

          {/* Heading */}
          <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-1 font-bangla">
            {searchQuery
              ? "কোনো মিল পাওয়া যায়নি"
              : "এখনো কোনো পরীক্ষা তৈরি হয়নি"}
          </h3>

          {/* Description */}
          <p className="text-xs sm:text-sm text-slate-500 mb-6 max-w-md mx-auto font-bangla">
            {searchQuery
              ? "অন্য কোনো শব্দ বা কোড দিয়ে অনুসন্ধান করে দেখুন।"
              : "আপনার প্রয়োজন অনুযায়ী একটি এক্সাম ব্যাচ অথবা কুইক এক্সাম তৈরি করুন।"}
          </p>

          {/* 2 Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setShowBatchModal(true)}
              className="px-5 py-2.5 rounded-lg bg-[#07192F] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold font-bangla flex items-center gap-2 shadow-xs transition-colors"
            >
              <FaPlus className="w-3.5 h-3.5" />
              <span>এক্সাম ব্যাচ তৈরি করুন</span>
            </button>

            <button
              onClick={() => setShowQuickModal(true)}
              className="px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs sm:text-sm font-bold font-bangla flex items-center gap-2 shadow-2xs transition-colors"
            >
              <FaBolt className="w-3.5 h-3.5 text-amber-500" />
              <span>কুইক এক্সাম তৈরি করুন</span>
            </button>
          </div>
        </div>
      ) : (
        /* Grid of Exam Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredExams.map((exam) => (
            <div
              key={exam.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header line: Type Badge + Status + Delete */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md font-bangla ${
                        exam.type === "batch"
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {exam.type === "batch" ? "এক্সাম ব্যাচ" : "কুইক এক্সাম"}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                      <FaCircleDot className="w-2 h-2 text-emerald-500 animate-pulse" />
                      চলমান
                    </span>
                  </div>

                  <button
                    onClick={(e) => handleDeleteExam(exam.id, e)}
                    title="মুছে ফেলুন"
                    className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                  >
                    <FaTrashCan className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Exam Title */}
                <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug line-clamp-2 font-bangla mb-1">
                  {exam.title}
                </h4>

                {/* Class & Subject */}
                <div className="text-xs text-slate-500 font-bangla mb-3">
                  {exam.className} • {exam.subject}
                </div>

                {/* Info Pills */}
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mb-4 font-bangla">
                  <div className="flex items-center gap-1.5">
                    <FaClock className="w-3 h-3 text-slate-400" />
                    <span>সময়: {toBnNum(exam.durationMinutes)} মি.</span>
                  </div>
                  <div>
                    <span>পূর্ণমান: {toBnNum(exam.totalMarks)}</span>
                  </div>
                  <div>
                    <span>কোড: <strong className="font-sans text-slate-900">{exam.code}</strong></span>
                  </div>
                  <div>
                    <span>শিক্ষার্থী: {toBnNum(exam.studentsCount)} জন</span>
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleCopyLink(exam.code)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium font-bangla flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copiedCode === exam.code ? (
                    <>
                      <FaCheck className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700">কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <FaShareNodes className="w-3 h-3 text-slate-500" />
                      <span>লিংক শেয়ার</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/quiz?code=${exam.code}`}
                  target="_blank"
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#07192F] hover:bg-slate-800 text-white text-xs font-bold font-bangla text-center transition-colors"
                >
                  পরীক্ষা দেখুন
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── MODAL 1: CREATE EXAM BATCH ─── */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-[#07192F] text-white p-4 sm:p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaLayerGroup className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-sm sm:text-base font-bangla">
                  নতুন এক্সাম ব্যাচ তৈরি করুন
                </h3>
              </div>
              <button
                onClick={() => setShowBatchModal(false)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateBatch} className="p-5 space-y-4 font-bangla">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ব্যাচের নাম <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: এসএসসি ২০২৬ স্পেশাল মডেল টেস্ট ব্যাচ"
                  value={batchForm.title}
                  onChange={(e) =>
                    setBatchForm({ ...batchForm, title: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    শ্রেণি
                  </label>
                  <select
                    value={batchForm.className}
                    onChange={(e) => {
                      const nextClass = e.target.value;
                      const nextSubs = getDynamicSubjects(nextClass);
                      setBatchForm({
                        ...batchForm,
                        className: nextClass,
                        subject: nextSubs[0]?.name || "__custom__",
                        customSubject: "",
                      });
                    }}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    {NCTB_CLASSES.map((cls) => (
                      <option key={cls.id} value={cls.label}>
                        {cls.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    বিষয়
                  </label>
                  <select
                    value={batchForm.subject}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, subject: e.target.value })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    {batchSubjects.map((sub) => (
                      <option key={sub.name} value={sub.name}>
                        {sub.name}
                      </option>
                    ))}
                    <option value="__custom__">অন্যান্য (নিজে লিখুন)</option>
                  </select>
                </div>
              </div>

              {batchForm.subject === "__custom__" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    বিষয়ের নাম লিখুন
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: ইংরেজি ২য় পত্র"
                    value={batchForm.customSubject}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, customSubject: e.target.value })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    পরীক্ষার সময় (মিনিট)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="180"
                    value={batchForm.durationMinutes}
                    onChange={(e) =>
                      setBatchForm({
                        ...batchForm,
                        durationMinutes: Number(e.target.value),
                      })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    পূর্ণমান
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="200"
                    value={batchForm.totalMarks}
                    onChange={(e) =>
                      setBatchForm({
                        ...batchForm,
                        totalMarks: Number(e.target.value),
                      })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)
                </label>
                <textarea
                  rows={2}
                  placeholder="ব্যাচ সম্পর্কিত কোনো নির্দেশনা..."
                  value={batchForm.description}
                  onChange={(e) =>
                    setBatchForm({ ...batchForm, description: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBatchModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#07192F] hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-2xs"
                >
                  ব্যাচ তৈরি সম্পন্ন করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: CREATE QUICK EXAM ─── */}
      {showQuickModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-[#07192F] text-white p-4 sm:p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaBolt className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm sm:text-base font-bangla">
                  দ্রুত কুইক এক্সাম তৈরি করুন
                </h3>
              </div>
              <button
                onClick={() => setShowQuickModal(false)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateQuick} className="p-5 space-y-4 font-bangla">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  পরীক্ষার শিরোনাম <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: বাংলা ১ম পত্র ৩য় অধ্যায় কুইক টেস্ট"
                  value={quickForm.title}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, title: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    শ্রেণি
                  </label>
                  <select
                    value={quickForm.className}
                    onChange={(e) => {
                      const nextClass = e.target.value;
                      const nextSubs = getDynamicSubjects(nextClass);
                      setQuickForm({
                        ...quickForm,
                        className: nextClass,
                        subject: nextSubs[0]?.name || "__custom__",
                        customSubject: "",
                      });
                    }}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    {NCTB_CLASSES.map((cls) => (
                      <option key={cls.id} value={cls.label}>
                        {cls.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    বিষয়
                  </label>
                  <select
                    value={quickForm.subject}
                    onChange={(e) =>
                      setQuickForm({ ...quickForm, subject: e.target.value })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    {quickSubjects.map((sub) => (
                      <option key={sub.name} value={sub.name}>
                        {sub.name}
                      </option>
                    ))}
                    <option value="__custom__">অন্যান্য (নিজে লিখুন)</option>
                  </select>
                </div>
              </div>

              {quickForm.subject === "__custom__" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    বিষয়ের নাম লিখুন
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: ইংরেজি ২য় পত্র"
                    value={quickForm.customSubject}
                    onChange={(e) =>
                      setQuickForm({ ...quickForm, customSubject: e.target.value })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    প্রশ্ন সংখ্যা
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={quickForm.totalQuestions}
                    onChange={(e) =>
                      setQuickForm({
                        ...quickForm,
                        totalQuestions: Number(e.target.value),
                      })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    সময় (মি.)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="120"
                    value={quickForm.durationMinutes}
                    onChange={(e) =>
                      setQuickForm({
                        ...quickForm,
                        durationMinutes: Number(e.target.value),
                      })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    পূর্ণমান
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={quickForm.totalMarks}
                    onChange={(e) =>
                      setQuickForm({
                        ...quickForm,
                        totalMarks: Number(e.target.value),
                      })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowQuickModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#07192F] hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-2xs"
                >
                  কুইক এক্সাম চালু করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
