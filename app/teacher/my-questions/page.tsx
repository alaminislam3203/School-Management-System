"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaCloud,
  FaClock,
  FaRotateRight,
  FaMagnifyingGlass,
  FaFileLines,
  FaEye,
  FaEllipsisVertical,
  FaFolder,
  FaArrowUpRightFromSquare,
  FaTrashCan,
  FaCopy,
  FaPlus,
  FaTv,
  FaArrowPointer,
  FaKey,
  FaXmark,
  FaCheck,
  FaSpinner,
  FaLock,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import QuestionStudio, {
  QuestionItem,
} from "@/components/teacher/QuestionStudio";
import SubjectIconBadge from "@/components/quiz/SubjectIconBadge";
import { NCTB_CLASSES } from "@/lib/nctbSubjects";

interface QuestionRecord {
  id: string;
  title: string;
  subject: string;
  className: string;
  classGrade: number;
  chapter?: string;
  type: string;
  tag?: string;
  institutionName?: string;
  isPrivate: boolean;
  questions: QuestionItem[];
  questionCount: number;
  createdAt: string;
  updatedAt: string;
}

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number | string): string {
  return String(num).replace(/\d/g, (d) => BANGLA_NUMS[parseInt(d, 10)] || d);
}

function formatRelativeBnTime(isoString?: string): string {
  if (!isoString) return "সম্প্রতি";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "এইমাত্র";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${toBnNum(diffMin)} মিনিট আগে`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${toBnNum(diffHr)} ঘণ্টা আগে`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${toBnNum(diffDay)} দিন আগে`;
  const diffMonth = Math.floor(diffDay / 30);
  return `${toBnNum(diffMonth)} মাস আগে`;
}

export default function MyQuestionsPage() {
  const router = useRouter();
  const tableSectionRef = useRef<HTMLDivElement>(null);

  const [papers, setPapers] = useState<QuestionRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [itemLimit, setItemLimit] = useState<number>(10);
  const [selectedClassGradeFilter, setSelectedClassGradeFilter] = useState<
    number | null
  >(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [institutionName, setInstitutionName] = useState<string>("");

  // Studio View State & View Mode
  const [viewingPaper, setViewingPaper] = useState<QuestionRecord | null>(null);
  const [viewMode, setViewMode] = useState<"question" | "sheet">("question");

  // OMR Token Modal State
  const [omrTokenModal, setOmrTokenModal] = useState<{
    token: string;
    questionTitle: string;
    className: string;
    subject: string;
    totalQuestions: number;
  } | null>(null);
  const [copiedToken, setCopiedToken] = useState<boolean>(false);
  const [creatingToken, setCreatingToken] = useState<boolean>(false);

  // Fetch saved papers from Cloud DB API
  const fetchPapers = useCallback(async (showToast = false) => {
    try {
      const res = await fetch("/api/teacher/my-questions", {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.papers)) {
        setPapers(data.papers);
        try {
          localStorage.setItem(
            "teacher_saved_papers_cache_v1",
            JSON.stringify(data.papers),
          );
        } catch {}
        if (showToast) {
          toast.success("প্রশ্নপত্রের তালিকা রিফ্রেশ হয়েছে");
        }
      }
    } catch {
      try {
        const cached = localStorage.getItem("teacher_saved_papers_cache_v1");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) setPapers(parsed);
        }
      } catch {}
      if (showToast) {
        toast.error("তালিকা লোড করতে সমস্যা হয়েছে");
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load + fetch teacher institution
  useEffect(() => {
    fetchPapers(false);
    fetch("/api/teacher/institution", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && d.institution?.institutionName) {
          setInstitutionName(d.institution.institutionName);
        }
      })
      .catch(() => {});
  }, [fetchPapers]);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!viewingPaper) fetchPapers(false);
    }, 60000);
    return () => clearInterval(interval);
  }, [fetchPapers, viewingPaper]);

  // Close 3-dot menu on outside click
  useEffect(() => {
    const handleOutsideClick = () => setActiveMenuId(null);
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchPapers(true);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      !confirm("আপনি কি নিশ্চিত এই প্রশ্নপত্রটি স্থায়ীভাবে মুছে ফেলতে চান?")
    ) {
      return;
    }
    setActiveMenuId(null);
    const prev = papers;
    setPapers((curr) => curr.filter((p) => p.id !== id));

    try {
      const res = await fetch(
        `/api/teacher/my-questions?id=${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("প্রশ্নপত্র মুছে ফেলা হয়েছে");
      } else {
        setPapers(prev);
        toast.error(data.error || "মুছে ফেলতে ব্যর্থ হয়েছে");
      }
    } catch {
      setPapers(prev);
      toast.error("সার্ভার ত্রুটি হয়েছে");
    }
  };

  const handleDuplicate = async (
    paper: QuestionRecord,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    setActiveMenuId(null);
    const newId = `paper-${Date.now()}`;
    const copyPayload = {
      ...paper,
      id: newId,
      title: `${paper.title} (কপি)`,
    };

    try {
      const res = await fetch("/api/teacher/my-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(copyPayload),
      });
      const data = await res.json();
      if (res.ok && data.success && data.paper) {
        setPapers((curr) => [data.paper, ...curr]);
        toast.success("প্রশ্নপত্রটি সফলভাবে প্রতিলিপি করা হয়েছে");
      } else {
        toast.error("প্রতিলিপি করতে সমস্যা হয়েছে");
      }
    } catch {
      toast.error("সার্ভার সংযোগে সমস্যা হয়েছে");
    }
  };

  const handleOpenInSmartboard = (paper: QuestionRecord) => {
    setActiveMenuId(null);
    const qs = Array.isArray(paper.questions) ? paper.questions : [];
    const payload = {
      title: paper.title || paper.subject,
      author: paper.institutionName || institutionName || "নীলফামারী ক্যাডেট একাডেমি",
      subject: paper.subject,
      className: paper.className,
      classGrade: paper.classGrade,
      chapter: paper.chapter || "",
      questions: qs.map((q, idx) => ({
        id: `q-${q.id || idx + 1}`,
        questionNumber: idx + 1,
        questionText: q.q,
        options: (q.opts || []).map((opt, oIdx) => ({
          label: ["ক", "খ", "গ", "ঘ"][oIdx] || String(oIdx + 1),
          text: opt,
        })),
        correctAnswer: typeof q.ans === "number" ? q.ans : 0,
        boardTag: q.boardInfo || q.info || paper.subject || "",
      })),
    };
    try {
      localStorage.setItem(
        "teacher_smartboard_current_paper",
        JSON.stringify(payload),
      );
    } catch {}
    toast.success(`${toBnNum(qs.length)}টি প্রশ্ন স্মার্টবোর্ডে পাঠানো হয়েছে!`);
    router.push("/teacher/smartboard?load=current");
  };

  const handleCreateOmrToken = async (paper: QuestionRecord) => {
    setActiveMenuId(null);
    setCreatingToken(true);

    const tokenCode = "OMR-" + Math.floor(10000 + Math.random() * 90000);
    const qs = Array.isArray(paper.questions) ? paper.questions : [];
    const totalQ = qs.length > 0 ? qs.length : paper.questionCount || 30;

    // Build real answer key for Set 'ক' directly from the paper's MCQs
    const setKAnswers: { [qNum: number]: number } = {};
    qs.forEach((q, idx) => {
      if (typeof q.ans === "number" && q.ans >= 0 && q.ans <= 3) {
        setKAnswers[idx + 1] = q.ans;
      }
    });

    const newToken = {
      id: `tok-${Date.now()}`,
      tokenCode,
      title: `${paper.title} (${paper.subject})`,
      templateType: "signature" as const,
      sheetCode: "0",
      negativeMarks: 0,
      totalQuestions: totalQ,
      createdAt: new Date().toISOString(),
      creatorName: paper.institutionName || institutionName || "শিক্ষক",
      answerKeys: {
        ক: setKAnswers,
      },
    };

    try {
      // Save to Database API (/api/omr/tokens)
      await fetch("/api/omr/tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: newToken }),
      });

      // Also sync localStorage so /teacher/omr/tokens shows it immediately
      try {
        const saved = localStorage.getItem("teacher_omr_tokens_v1");
        const existing = saved ? JSON.parse(saved) : [];
        const updated = [
          newToken,
          ...(Array.isArray(existing) ? existing : []),
        ];
        localStorage.setItem("teacher_omr_tokens_v1", JSON.stringify(updated));
      } catch {}

      setOmrTokenModal({
        token: tokenCode,
        questionTitle: paper.title,
        className: paper.className,
        subject: paper.subject,
        totalQuestions: totalQ,
      });
      toast.success("উত্তরপত্রসহ OMR টোকেন তৈরি ও সংরক্ষণ হয়েছে!");
    } catch {
      toast.error("OMR টোকেন তৈরি করতে সমস্যা হয়েছে");
    } finally {
      setCreatingToken(false);
    }
  };

  // Count papers per NCTB class dynamically
  const classCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    NCTB_CLASSES.forEach((c) => {
      counts[c.grade] = 0;
    });
    papers.forEach((p) => {
      const g = Number(p.classGrade);
      if (g === 9 || g === 10) counts[10] = (counts[10] || 0) + 1;
      else if (g === 11 || g === 12) counts[12] = (counts[12] || 0) + 1;
      else if (counts[g] !== undefined) counts[g] += 1;
    });
    return counts;
  }, [papers]);

  // Filtered Questions
  const filteredPapers = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return papers.filter((p) => {
      const matchesSearch =
        !qLower ||
        p.title.toLowerCase().includes(qLower) ||
        p.subject.toLowerCase().includes(qLower) ||
        p.className.toLowerCase().includes(qLower) ||
        (p.chapter && p.chapter.toLowerCase().includes(qLower)) ||
        (p.tag && p.tag.toLowerCase().includes(qLower));

      const matchesClass =
        selectedClassGradeFilter === null
          ? true
          : selectedClassGradeFilter === 10
            ? p.classGrade === 9 || p.classGrade === 10
            : selectedClassGradeFilter === 12
              ? p.classGrade === 11 || p.classGrade === 12
              : p.classGrade === selectedClassGradeFilter;

      return matchesSearch && matchesClass;
    });
  }, [papers, searchQuery, selectedClassGradeFilter]);

  const activeClassObj = NCTB_CLASSES.find(
    (c) => c.grade === selectedClassGradeFilter,
  );

  // If viewing a saved paper in Studio mode
  if (viewingPaper) {
    return (
      <QuestionStudio
        paperId={viewingPaper.id}
        initialSubject={viewingPaper.subject}
        initialClass={viewingPaper.className}
        initialClassGrade={viewingPaper.classGrade}
        initialChapter={viewingPaper.chapter || ""}
        initialExamName={viewingPaper.title}
        initialInstitution={viewingPaper.institutionName || institutionName}
        initialQuestionCount={
          viewingPaper.questions?.length || viewingPaper.questionCount || 30
        }
        initialShowSheet={viewMode === "sheet"}
        initialQuestions={
          Array.isArray(viewingPaper.questions) &&
          viewingPaper.questions.length > 0
            ? viewingPaper.questions
            : undefined
        }
        onPaperSaved={(updatedPaper) => {
          setPapers((curr) =>
            curr.map((p) => (p.id === updatedPaper.id ? updatedPaper : p)),
          );
          setViewingPaper(updatedPaper);
        }}
        onBack={() => {
          setViewingPaper(null);
          fetchPapers(false);
        }}
      />
    );
  }

  return (
    <div className="space-y-7 pb-16 animate-fadeIn font-sans">
      {/* ─────────────────────────────────────────────────────────────
          HEADER SECTION
      ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#051e36] text-white flex items-center justify-center shadow-sm shrink-0">
            <FaCloud className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              আমার তৈরি প্রশ্ন
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              আপনার তৈরি সকল প্রশ্নপত্র ক্লাউডে নিরাপদে সংরক্ষিত রয়েছে।
            </p>
          </div>
        </div>

        <Link
          href="/teacher/new-question"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#051e36] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors shrink-0"
        >
          <FaPlus className="w-3.5 h-3.5" />
          <span>নতুন প্রশ্ন তৈরি করুন</span>
        </Link>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          CARD 1: সাম্প্রতিক প্রশ্নপত্র
      ───────────────────────────────────────────────────────────── */}
      <div
        ref={tableSectionRef}
        className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-visible"
      >
        {/* Card Header */}
        <div className="p-4 sm:p-5 flex items-center justify-between border-b border-slate-100 rounded-t-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#051e36] text-white flex items-center justify-center shrink-0">
              <FaClock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                  সাম্প্রতিক প্রশ্নপত্র
                </h2>
                {activeClassObj && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold">
                    <span>{activeClassObj.label}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedClassGradeFilter(null)}
                      className="hover:text-rose-600 cursor-pointer"
                      title="ফিল্টার সরান"
                    >
                      <FaXmark className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                আপনার সর্বশেষ তৈরি ও সংরক্ষিত প্রশ্নপত্রগুলো
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            title="রিফ্রেশ করুন"
          >
            <FaRotateRight
              className={`w-4 h-4 ${
                isRefreshing ? "animate-spin text-emerald-600" : ""
              }`}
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
              placeholder="প্রশ্ন, শ্রেণি, বিষয় বা অধ্যায় খুঁজুন..."
              className="w-full pl-9 pr-3 py-2 bg-white rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-blue-500 shadow-2xs"
            />
          </div>

          {/* Right limit dropdown */}
          <div className="flex items-center gap-2 self-end sm:self-auto text-xs text-slate-600">
            {selectedClassGradeFilter !== null && (
              <button
                type="button"
                onClick={() => setSelectedClassGradeFilter(null)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
              >
                সব শ্রেণি দেখুন
              </button>
            )}
            <span>সর্বশেষ</span>
            <select
              value={itemLimit}
              onChange={(e) => setItemLimit(parseInt(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value={10}>১০টি</option>
              <option value={20}>২০টি</option>
              <option value={50}>৫০টি</option>
            </select>
          </div>
        </div>

        {/* Table of Recent Question Papers */}
        <div className="overflow-x-auto overflow-y-visible">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#051e36] text-white text-xs font-bold select-none">
                <th className="py-3 px-4 text-left">প্রশ্নপত্র</th>
                <th className="py-3 px-4 text-center">ধরন</th>
                <th className="py-3 px-4 text-center">প্রশ্ন সংখ্যা</th>
                <th className="py-3 px-4 text-center">সর্বশেষ আপডেট</th>
                <th className="py-3 px-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FaSpinner className="w-5 h-5 animate-spin text-blue-600" />
                      <span className="text-xs font-medium">
                        আপনার সংরক্ষিত প্রশ্নপত্র লোড হচ্ছে...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : filteredPapers.length > 0 ? (
                filteredPapers.slice(0, itemLimit).map((q, rowIdx) => {
                  const isNearBottom =
                    rowIdx >= Math.min(filteredPapers.length, itemLimit) - 2 &&
                    filteredPapers.length > 2;
                  return (
                    <tr
                      key={q.id}
                      className="hover:bg-slate-50/70 transition-colors cursor-pointer group"
                      onClick={() => {
                        setViewMode("question");
                        setViewingPaper(q);
                      }}
                    >
                      {/* প্রশ্নপত্র */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <SubjectIconBadge subjectName={q.subject} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                {q.title}
                              </span>
                              {(q.chapter || q.tag) && (
                                <span className="text-[11px] text-slate-400 font-normal truncate max-w-[200px]">
                                  • {q.chapter || q.tag}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                              <span>{q.className}</span>
                              <span>•</span>
                              <span className="font-semibold text-slate-700">
                                {q.subject}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* ধরন */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#e8f5e9] text-[#2e7d32] border border-[#c8e6c9] whitespace-nowrap">
                          {q.type}
                        </span>
                      </td>

                      {/* প্রশ্ন সংখ্যা */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold whitespace-nowrap">
                          <span>
                            {toBnNum(
                              q.questions?.length || q.questionCount || 0,
                            )}
                            টি প্রশ্ন
                          </span>
                          {q.isPrivate && (
                            <FaLock
                              className="w-2.5 h-2.5 text-slate-400"
                              title="ব্যক্তিগত প্রশ্নপত্র"
                            />
                          )}
                        </div>
                      </td>

                      {/* সর্বশেষ আপডেট */}
                      <td className="py-3.5 px-4 text-center text-slate-500 text-xs whitespace-nowrap">
                        {formatRelativeBnTime(q.updatedAt || q.createdAt)}
                      </td>

                      {/* অ্যাকশন */}
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5 relative">
                          {/* Eye view button */}
                          <button
                            type="button"
                            onClick={() => {
                              setViewMode("question");
                              setViewingPaper(q);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="প্রশ্নপত্রটি দেখুন ও কাস্টমাইজ করুন"
                          >
                            <FaEye className="w-4 h-4" />
                          </button>

                          {/* 3-dots Menu */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(
                                activeMenuId === q.id ? null : q.id,
                              );
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="আরও অপশন"
                          >
                            <FaEllipsisVertical className="w-4 h-4" />
                          </button>

                          {/* Dropdown Menu */}
                          {activeMenuId === q.id && (
                            <div
                              className={`absolute right-0 z-50 w-56 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 text-xs font-sans text-slate-700 animate-in fade-in zoom-in-95 duration-150 ${
                                isNearBottom ? "bottom-9" : "top-9"
                              }`}
                            >
                              <div className="relative z-20 space-y-0.5">
                                {/* 1. View as Question */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setViewMode("question");
                                    setViewingPaper(q);
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 font-medium transition-colors text-slate-700 cursor-pointer"
                                >
                                  <FaEye className="w-3.5 h-3.5 text-slate-500" />
                                  <span>প্রশ্নপত্র হিসেবে দেখুন</span>
                                </button>

                                {/* 2. View as Sheet */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setViewMode("sheet");
                                    setViewingPaper(q);
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 font-medium transition-colors text-slate-700 cursor-pointer"
                                >
                                  <FaFileLines className="w-3.5 h-3.5 text-slate-500" />
                                  <span>লেকচার শিট হিসেবে দেখুন</span>
                                </button>

                                {/* 3. Open in Smartboard */}
                                <button
                                  type="button"
                                  onClick={() => handleOpenInSmartboard(q)}
                                  className="w-full text-left px-3 py-2.5 bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white rounded-lg flex items-center gap-2.5 font-semibold transition-colors shadow-xs my-1 cursor-pointer"
                                >
                                  <FaTv className="w-3.5 h-3.5 text-white" />
                                  <span>স্মার্টবোর্ডে চালু করুন</span>
                                </button>

                                {/* 4. Create Online Exam */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    router.push(
                                      `/teacher/exams?create=true&title=${encodeURIComponent(
                                        q.title,
                                      )}&class=${encodeURIComponent(
                                        q.className,
                                      )}&subject=${encodeURIComponent(q.subject)}`,
                                    );
                                  }}
                                  className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 font-medium transition-colors text-slate-700 cursor-pointer"
                                >
                                  <FaArrowPointer className="w-3.5 h-3.5 text-slate-600" />
                                  <span>অনলাইন পরীক্ষা তৈরি</span>
                                </button>

                                {/* 5. Create OMR Token */}
                                <button
                                  type="button"
                                  disabled={creatingToken}
                                  onClick={() => handleCreateOmrToken(q)}
                                  className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 font-medium transition-colors text-slate-700 cursor-pointer disabled:opacity-50"
                                >
                                  <FaKey className="w-3.5 h-3.5 text-amber-600" />
                                  <span>OMR টোকেন তৈরি করুন</span>
                                </button>

                                {/* 6. Duplicate */}
                                <button
                                  type="button"
                                  onClick={(e) => handleDuplicate(q, e)}
                                  className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 font-medium transition-colors text-slate-700 cursor-pointer"
                                >
                                  <FaCopy className="w-3.5 h-3.5 text-slate-500" />
                                  <span>প্রতিলিপি তৈরি করুন</span>
                                </button>

                                {/* Divider */}
                                <div className="my-1 border-t border-slate-100" />

                                {/* 7. Delete */}
                                <button
                                  type="button"
                                  onClick={(e) => handleDelete(q.id, e)}
                                  className="w-full text-left px-3 py-2 hover:bg-rose-50 text-rose-600 rounded-lg flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                >
                                  <FaTrashCan className="w-3.5 h-3.5 text-rose-500" />
                                  <span>মুছে ফেলুন</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 px-4 text-center">
                    <div className="max-w-sm mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                        <FaFileLines className="w-5 h-5" />
                      </div>
                      <div className="text-sm font-bold text-slate-700">
                        {searchQuery || selectedClassGradeFilter !== null
                          ? "এই ফিল্টারে কোনো প্রশ্নপত্র পাওয়া যায়নি"
                          : "এখনো কোনো প্রশ্নপত্র তৈরি করা হয়নি"}
                      </div>
                      <p className="text-xs text-slate-500">
                        {searchQuery || selectedClassGradeFilter !== null
                          ? "অনুসন্ধান পরিবর্তন করুন অথবা সব শ্রেণি দেখুন।"
                          : "১ ক্লিকে প্রশ্ন তৈরী পেজ থেকে নতুন প্রশ্নপত্র তৈরি করলেই সেটি স্বয়ংক্রিয়ভাবে এখানে সংরক্ষিত হবে।"}
                      </p>
                      <div className="pt-1 flex items-center justify-center gap-2">
                        {(searchQuery || selectedClassGradeFilter !== null) && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery("");
                              setSelectedClassGradeFilter(null);
                            }}
                            className="px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                          >
                            ফিল্টার রিসেট
                          </button>
                        )}
                        <Link
                          href="/teacher/new-question"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#772B91] hover:bg-[#051e36] text-white text-xs font-bold transition shadow-2xs"
                        >
                          <FaPlus className="w-3 h-3" />
                          <span>নতুন প্রশ্নপত্র তৈরি করুন</span>
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-3.5 sm:p-4 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-sans rounded-b-xl">
          <span>
            মোট {toBnNum(filteredPapers.length)}টি প্রশ্নপত্র দেখানো হচ্ছে
          </span>
          <span className="text-slate-400">স্বয়ংক্রিয় ক্লাউড সিঙ্ক সক্রিয়</span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 2: শ্রেণি অনুযায়ী প্রশ্ন (Dynamic Website NCTB Classes)
      ───────────────────────────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              শ্রেণি অনুযায়ী প্রশ্ন
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              শ্রেণি নির্বাচন করে আপনার সংরক্ষিত প্রশ্নপত্রগুলো ফিল্টার করে
              দেখুন।
            </p>
          </div>

          <span className="text-xs font-bold bg-slate-100 border border-slate-200 text-slate-600 px-3 py-1 rounded-full">
            {toBnNum(NCTB_CLASSES.length)}টি শ্রেণি
          </span>
        </div>

        {/* Grid of Dynamic NCTB Class Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {NCTB_CLASSES.map((cls) => {
            const isFilterActive = selectedClassGradeFilter === cls.grade;
            const count = classCounts[cls.grade] || 0;
            return (
              <div
                key={cls.id}
                onClick={() => {
                  if (isFilterActive) {
                    setSelectedClassGradeFilter(null);
                  } else {
                    setSelectedClassGradeFilter(cls.grade);
                    tableSectionRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }
                }}
                className={`bg-white rounded-xl border p-5 shadow-xs hover:shadow-md transition-all cursor-pointer relative group flex flex-col justify-between min-h-[124px] ${
                  isFilterActive
                    ? "border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/20"
                    : "border-slate-200/90 hover:border-slate-300"
                }`}
              >
                {/* Top-Right External Arrow & Count Badge */}
                <div className="absolute top-4 right-4 flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      count > 0
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {toBnNum(count)}টি
                  </span>
                  <FaArrowUpRightFromSquare className="w-3 h-3 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>

                {/* Folder Icon in Navy Blue */}
                <div className="w-10 h-10 rounded-lg bg-transparent flex items-center justify-start text-[#051e36]">
                  <FaFolder
                    className={`w-8 h-8 transition-colors ${
                      isFilterActive ? "text-blue-600" : "text-[#051e36]"
                    }`}
                  />
                </div>

                {/* Title & Sub */}
                <div className="mt-4">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {cls.label}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
                    <span>
                      {isFilterActive ? "ফিল্টার সক্রিয় ✓" : "প্রশ্ন দেখুন"}
                    </span>
                    {!isFilterActive && (
                      <span className="text-[10px]">&gt;</span>
                    )}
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
                  OMR মূল্যায়ন টোকেন তৈরি হয়েছে
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOmrTokenModal(null)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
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
                  {omrTokenModal.className} • {omrTokenModal.subject} (
                  {toBnNum(omrTokenModal.totalQuestions)}টি প্রশ্ন)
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
                  উত্তরপত্রসহ ডেটাবেজে সংরক্ষিত
                </div>
              </div>

              <p className="text-xs text-slate-500 font-bangla leading-relaxed">
                এই প্রশ্নপত্রের সঠিক উত্তরগুলো স্বয়ংক্রিয়ভাবে OMR টোকেনে সেট করা
                হয়েছে। প্রয়োজনে সেট কোড অনুযায়ী উত্তর এডিট ও খাতা মূল্যায়ন করুন।
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(omrTokenModal.token);
                    setCopiedToken(true);
                    toast.success("OMR টোকেন কপি করা হয়েছে!");
                    setTimeout(() => setCopiedToken(false), 2000);
                  }}
                  className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-[#051e36] hover:bg-slate-800 text-white text-xs font-bold font-bangla flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  {copiedToken ? (
                    <>
                      <FaCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <FaCopy className="w-3.5 h-3.5" />
                      <span>টোকেন কপি</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/teacher/omr/tokens?manage=${encodeURIComponent(
                    omrTokenModal.token,
                  )}`}
                  className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white text-xs font-bold font-bangla flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                >
                  <span>টোকেন ম্যানেজ</span>
                  <FaArrowUpRightFromSquare className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
