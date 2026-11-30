"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaCloud,
  FaClock,
  FaRotateRight,
  FaMagnifyingGlass,
  FaFileLines,
  FaBan,
  FaEye,
  FaEllipsisVertical,
  FaFolder,
  FaArrowUpRightFromSquare,
  FaTrashCan,
  FaPrint,
  FaCopy,
  FaPenToSquare,
  FaPlus,
  FaTv,
  FaArrowPointer,
  FaKey,
  FaXmark,
  FaCheck,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import QuestionStudio from "@/components/teacher/QuestionStudio";

interface QuestionRecord {
  id: string;
  title: string;
  subject: string;
  className: string;
  type: string;
  tag: string;
  isPrivate: boolean;
  updatedAt: string;
}

const INITIAL_RECORDS: QuestionRecord[] = [
  {
    id: "q-1",
    title: "মডেল টেস্ট",
    subject: "বাংলা ১ম পত্র",
    className: "নবম/দশম",
    type: "বহুনির্বাচনী",
    tag: "এসএসসি ২০২৬ প্রশ্ন",
    isPrivate: true,
    updatedAt: "15 hours ago",
  },
  {
    id: "q-2",
    title: "অর্ধ-বার্ষিক চূড়ান্ত মূল্যায়ন",
    subject: "পদার্থবিজ্ঞান ১ম পত্র",
    className: "এইচএসসি",
    type: "বহুনির্বাচনী",
    tag: "এইচএসসি ২০২৫",
    isPrivate: true,
    updatedAt: "1 day ago",
  },
  {
    id: "q-3",
    title: "গণিত ত্রৈমাসিক পরীক্ষা",
    subject: "সাধারণ গণিত",
    className: "অষ্টম শ্রেণি",
    type: "সৃজনশীল",
    tag: "বার্ষিক প্রস্তুতি",
    isPrivate: true,
    updatedAt: "3 days ago",
  },
];

const CLASS_LIST = [
  { name: "এইচএসসি", count: 12 },
  { name: "নবম/দশম", count: 18 },
  { name: "অষ্টম শ্রেণি", count: 9 },
  { name: "সপ্তম শ্রেণি", count: 7 },
  { name: "ষষ্ঠ শ্রেণি", count: 6 },
  { name: "পঞ্চম শ্রেণি", count: 5 },
  { name: "চতুর্থ শ্রেণি", count: 4 },
  { name: "তৃতীয় শ্রেণি", count: 4 },
];

export default function MyQuestionsPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<QuestionRecord[]>(INITIAL_RECORDS);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [itemLimit, setItemLimit] = useState<number>(10);
  const [selectedClassFilter, setSelectedClassFilter] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Studio View State & View Mode
  const [viewingQuestion, setViewingQuestion] = useState<QuestionRecord | null>(null);
  const [viewMode, setViewMode] = useState<"question" | "sheet">("question");

  // OMR Token Modal State
  const [omrTokenModal, setOmrTokenModal] = useState<{
    token: string;
    questionTitle: string;
    className: string;
    subject: string;
  } | null>(null);
  const [copiedToken, setCopiedToken] = useState<boolean>(false);

  // Close 3-dot menu on outside click
  useEffect(() => {
    const handleOutsideClick = () => setActiveMenuId(null);
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("প্রশ্নপত্রের তালিকা রিফ্রেশ হয়েছে");
    }, 500);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("আপনি কি নিশ্চিত এই প্রশ্নপত্রটি মুছে ফেলতে চান?")) {
      setQuestions(questions.filter((q) => q.id !== id));
      toast.success("প্রশ্নপত্র মুছে ফেলা হয়েছে");
      setActiveMenuId(null);
    }
  };

  const handleDuplicate = (q: QuestionRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    const duplicated: QuestionRecord = {
      ...q,
      id: `q-${Date.now()}`,
      title: `${q.title} (কপি)`,
      updatedAt: "Just now",
    };
    setQuestions([duplicated, ...questions]);
    toast.success("প্রশ্নপত্রটি সফলভাবে প্রতিলিপি করা হয়েছে");
    setActiveMenuId(null);
  };

  // Filtered Questions
  const filteredQuestions = questions.filter((q) => {
    const matchesSearch =
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.className.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = selectedClassFilter
      ? q.className === selectedClassFilter
      : true;
    return matchesSearch && matchesClass;
  });

  // If viewing a question in Studio mode
  if (viewingQuestion) {
    return (
      <QuestionStudio
        initialSubject={viewingQuestion.subject}
        initialClass={viewingQuestion.className}
        initialExamName={viewingQuestion.title}
        initialHideQuestions={viewMode === "sheet"}
        initialShowOmr={viewMode === "sheet"}
        onBack={() => setViewingQuestion(null)}
      />
    );
  }

  return (
    <div className="space-y-7 pb-16 animate-fadeIn font-sans">
      {/* ─────────────────────────────────────────────────────────────
          HEADER SECTION (MATCHING SCREENSHOT 1)
      ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-xl bg-[#051e36] text-white flex items-center justify-center shadow-sm shrink-0">
          <FaCloud className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            আমার তৈরি প্রশ্ন
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            আপনার তৈরি সকল প্রশ্ন ক্লাউডে নিরাপদে সংরক্ষিত রয়েছে।
          </p>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          CARD 1: সাম্প্রতিক প্রশ্নপত্র (MATCHING SCREENSHOT 1)
      ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Card Header */}
        <div className="p-4 sm:p-5 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#051e36] text-white flex items-center justify-center shrink-0">
              <FaClock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                সাম্প্রতিক প্রশ্নপত্র
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                আপনার সর্বশেষ তৈরি প্রশ্নপত্রগুলো
              </p>
            </div>
          </div>

          <button
            onClick={handleRefresh}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="রিফ্রেশ করুন"
          >
            <FaRotateRight
              className={`w-4 h-4 ${isRefreshing ? "animate-spin text-emerald-600" : ""}`}
            />
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 border-b border-slate-100">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="প্রশ্ন, শ্রেণি, বিষয় বা অধ্যায় খুঁজুন"
              className="w-full pl-9 pr-3 py-2 bg-white rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-blue-500 shadow-2xs"
            />
          </div>

          {/* Right limit dropdown */}
          <div className="flex items-center gap-2 self-end sm:self-auto text-xs text-slate-600">
            <span>সর্বশেষ</span>
            <select
              value={itemLimit}
              onChange={(e) => setItemLimit(parseInt(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-800 focus:outline-none"
            >
              <option value={10}>১০টি</option>
              <option value={20}>২০টি</option>
              <option value={50}>৫০টি</option>
            </select>
          </div>
        </div>

        {/* Table of Recent Question Papers (Screenshot 1) */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#051e36] text-white text-xs font-bold select-none">
                <th className="py-3 px-4 text-left">প্রশ্নপত্র</th>
                <th className="py-3 px-4 text-center">ধরন</th>
                <th className="py-3 px-4 text-center">পণেতা</th>
                <th className="py-3 px-4 text-center">সর্বশেষ আপডেট</th>
                <th className="py-3 px-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredQuestions.length > 0 ? (
                filteredQuestions.slice(0, itemLimit).map((q) => (
                  <tr
                    key={q.id}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer group"
                    onClick={() => setViewingQuestion(q)}
                  >
                    {/* প্রশ্নপত্র */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 group-hover:text-blue-600 transition-colors">
                          <FaFileLines className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {q.title}
                            </span>
                            <span className="text-[11px] text-slate-400 font-normal">
                              • {q.tag}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {q.className} {q.subject}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* ধরন */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#e8f5e9] text-[#2e7d32] border border-[#c8e6c9]">
                        {q.type}
                      </span>
                    </td>

                    {/* পণেতা */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center justify-center text-red-500" title="ব্যক্তিগত প্রশ্নপত্র">
                        <FaBan className="w-4 h-4" />
                      </div>
                    </td>

                    {/* সর্বশেষ আপডেট */}
                    <td className="py-3.5 px-4 text-center text-slate-500 text-xs">
                      {q.updatedAt}
                    </td>

                    {/* অ্যাকশন */}
                    <td
                      className="py-3.5 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1.5 relative">
                        {/* Eye view button */}
                        <button
                          onClick={() => setViewingQuestion(q)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                          title="প্রশ্নপত্রটি দেখুন ও কাস্টমাইজ করুন"
                        >
                          <FaEye className="w-4 h-4" />
                        </button>

                        {/* 3-dots Menu */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === q.id ? null : q.id);
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                          title="আরও অপশন"
                        >
                          <FaEllipsisVertical className="w-4 h-4" />
                        </button>

                        {/* Dropdown Menu (Exact Replica of Screenshot) */}
                        {activeMenuId === q.id && (
                          <div className="absolute right-0 top-9 z-40 w-56 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 text-xs font-sans text-slate-700 animate-in fade-in zoom-in-95 duration-150">
                            {/* Top triangle pointer */}
                            <div className="absolute -top-1.5 right-3 w-3 h-3 bg-white border-t border-l border-slate-200 rotate-45 z-10" />

                            <div className="relative z-20 space-y-0.5">
                              {/* 1. View as Question */}
                              <button
                                onClick={() => {
                                  setViewMode("question");
                                  setViewingQuestion(q);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 font-medium transition-colors text-slate-700"
                              >
                                <FaEye className="w-3.5 h-3.5 text-slate-500" />
                                <span>View as Question</span>
                              </button>

                              {/* 2. View as Sheet */}
                              <button
                                onClick={() => {
                                  setViewMode("sheet");
                                  setViewingQuestion(q);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 font-medium transition-colors text-slate-700"
                              >
                                <FaEye className="w-3.5 h-3.5 text-slate-500" />
                                <span>View as Sheet</span>
                              </button>

                              {/* 3. Open in Smartboard (Solid Green Pill matching Screenshot) */}
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  router.push(
                                    `/teacher/smartboard?paper=${encodeURIComponent(
                                      q.title
                                    )}`
                                  );
                                }}
                                className="w-full text-left px-3 py-2.5 bg-[#16a34a] hover:bg-[#15803d] text-white rounded-lg flex items-center gap-2.5 font-semibold transition-colors shadow-xs my-1"
                              >
                                <FaTv className="w-3.5 h-3.5 text-white" />
                                <span>Open in Smartboard</span>
                              </button>

                              {/* 4. Create Online Exam */}
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  router.push(
                                    `/teacher/exams?create=true&title=${encodeURIComponent(
                                      q.title
                                    )}&class=${encodeURIComponent(
                                      q.className
                                    )}&subject=${encodeURIComponent(q.subject)}`
                                  );
                                }}
                                className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 font-medium transition-colors text-slate-700"
                              >
                                <FaArrowPointer className="w-3.5 h-3.5 text-slate-600" />
                                <span>Create Online Exam</span>
                              </button>

                              {/* 5. Create OMR Token */}
                              <button
                                onClick={() => {
                                  const token =
                                    "OMR-" +
                                    Math.floor(10000 + Math.random() * 90000);
                                  setOmrTokenModal({
                                    token,
                                    questionTitle: q.title,
                                    className: q.className,
                                    subject: q.subject,
                                  });
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 font-medium transition-colors text-slate-700"
                              >
                                <FaKey className="w-3.5 h-3.5 text-slate-600" />
                                <span>Create OMR Token</span>
                              </button>

                              {/* Divider */}
                              <div className="my-1 border-t border-slate-100" />

                              {/* 6. Delete */}
                              <button
                                onClick={(e) => handleDelete(q.id, e)}
                                className="w-full text-left px-3 py-2 hover:bg-rose-50 text-rose-600 rounded-lg flex items-center gap-2.5 font-medium transition-colors"
                              >
                                <FaTrashCan className="w-3.5 h-3.5 text-rose-500" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                    কোনো প্রশ্নপত্র পাওয়া যায়নি
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-3.5 sm:p-4 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-sans">
          <span>{filteredQuestions.length}টি প্রশ্নপত্র দেখানো হচ্ছে</span>
          <span className="text-slate-400">প্রতি ৬০ সেকেন্ডে রিফ্রেশ</span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 2: শ্রেণি অনুযায়ী প্রশ্ন (MATCHING SCREENSHOT 1)
      ───────────────────────────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              শ্রেণি অনুযায়ী প্রশ্ন
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              শ্রেণি নির্বাচন করে বিষয় ও অধ্যায় অনুযায়ী প্রশ্ন দেখুন।
            </p>
          </div>

          <span className="text-xs font-bold bg-slate-100 border border-slate-200 text-slate-600 px-3 py-1 rounded-full">
            ৮টি শ্রেণি
          </span>
        </div>

        {/* Grid of 8 Class Cards (Screenshot 1) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CLASS_LIST.map((cls, idx) => {
            const isFilterActive = selectedClassFilter === cls.name;
            return (
              <div
                key={idx}
                onClick={() => {
                  if (selectedClassFilter === cls.name) {
                    setSelectedClassFilter(null);
                  } else {
                    setSelectedClassFilter(cls.name);
                    // Also allow opening studio with this class
                    setViewingQuestion({
                      id: `temp-${cls.name}`,
                      title: `${cls.name} প্রস্তুতিমূলক পরীক্ষা`,
                      subject: cls.name === "এইচএসসি" ? "পদার্থবিজ্ঞান" : "বাংলা ১ম পত্র",
                      className: cls.name,
                      type: "বহুনির্বাচনী",
                      tag: "বার্ষিক প্রশ্নপত্র",
                      isPrivate: true,
                      updatedAt: "এখনই তৈরি",
                    });
                  }
                }}
                className={`bg-white rounded-xl border p-5 shadow-xs hover:shadow-md transition-all cursor-pointer relative group flex flex-col justify-between min-h-[120px] ${
                  isFilterActive
                    ? "border-blue-500 ring-2 ring-blue-500/20"
                    : "border-slate-200/90 hover:border-slate-300"
                }`}
              >
                {/* Top-Right External Arrow */}
                <div className="absolute top-4 right-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all">
                  <FaArrowUpRightFromSquare className="w-3.5 h-3.5" />
                </div>

                {/* Folder Icon in Navy Blue */}
                <div className="w-10 h-10 rounded-lg bg-transparent flex items-center justify-start text-[#051e36]">
                  <FaFolder className="w-8 h-8" />
                </div>

                {/* Title & Sub */}
                <div className="mt-4">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {cls.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
                    <span>প্রশ্ন দেখুন</span>
                    <span className="text-[10px]">&gt;</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── OMR EVALUATION TOKEN MODAL ─── */}
      {omrTokenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-[#051e36] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaKey className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm sm:text-base font-bangla">
                  OMR মূল্যায়ন টোকেন
                </h3>
              </div>
              <button
                onClick={() => setOmrTokenModal(null)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto text-xl shadow-2xs">
                <FaKey />
              </div>

              <div>
                <h4 className="text-base font-bold text-slate-900 font-bangla">
                  {omrTokenModal.questionTitle}
                </h4>
                <p className="text-xs text-slate-500 font-bangla mt-0.5">
                  {omrTokenModal.className} • {omrTokenModal.subject}
                </p>
              </div>

              {/* Token Code Display Box */}
              <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-4 space-y-1">
                <div className="text-[11px] font-medium text-slate-500 font-bangla">
                  স্বয়ংক্রিয় OMR স্ক্যান কোড
                </div>
                <div className="text-2xl font-black text-slate-900 font-mono tracking-wider">
                  {omrTokenModal.token}
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-bold font-bangla pt-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  সক্রিয় ও স্ক্যানযোগ্য
                </div>
              </div>

              <p className="text-xs text-slate-500 font-bangla leading-relaxed">
                মোবাইল অ্যাপ বা স্ক্যানার দিয়ে উত্তরপত্র স্ক্যান করার সময় এই টোকেন কোডটি ব্যবহার করে স্বয়ংক্রিয়ভাবে খাতা মূল্যায়ন ও রেজাল্ট প্রসেস করুন।
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-2.5">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(omrTokenModal.token);
                    setCopiedToken(true);
                    toast.success("OMR টোকেন কপি করা হয়েছে!");
                    setTimeout(() => setCopiedToken(false), 2000);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#051e36] hover:bg-slate-800 text-white text-xs font-bold font-bangla flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  {copiedToken ? (
                    <>
                      <FaCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>কপি সম্পন্ন হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <FaCopy className="w-3.5 h-3.5" />
                      <span>টোকেন কোড কপি করুন</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setOmrTokenModal(null)}
                  className="py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium font-bangla transition-colors"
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
