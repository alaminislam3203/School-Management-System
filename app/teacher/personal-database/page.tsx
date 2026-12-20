"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FaDatabase,
  FaPlus,
  FaListUl,
  FaKey,
  FaSquareCheck,
  FaArrowRight,
  FaMagnifyingGlass,
  FaPenToSquare,
  FaTrashCan,
  FaLock,
  FaBuildingColumns,
  FaGlobe,
  FaPlug,
  FaSpinner,
  FaCircleCheck,
  FaRotateRight,
  FaPlugCircleXmark,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import { NCTB_CLASSES, NCTB_SUBJECT_DATABASE } from "@/lib/nctbSubjects";
import { getSubjectsForClassAndGroup } from "@/lib/defaultQuizData";
import type {
  PersonalQuestion,
  QuestionVisibility,
  QuestionPubStatus,
  QuestionType,
} from "@/lib/personalDbStore";

const LET = ["ক", "খ", "গ", "ঘ"];

const VISIBILITY_META: Record<
  QuestionVisibility,
  { label: string; desc: string; badge: string }
> = {
  PRIVATE: {
    label: "PRIVATE (নিজের জন্য)",
    desc: "শুধু আপনিই দেখতে ও ব্যবহার করতে পারবেন",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
  },
  INSTITUTE: {
    label: "INSTITUTE (প্রতিষ্ঠানের জন্য)",
    desc: "আপনার প্রতিষ্ঠানের অনুমোদিত শিক্ষকরা ব্যবহার করতে পারবেন",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  PUBLIC: {
    label: "PUBLIC (সবার জন্য)",
    desc: "রিভিউ ও অনুমোদনের পর সকল শিক্ষক ব্যবহার করতে পারবেন",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

const PUB_STATUS_META: Record<QuestionPubStatus, { label: string; cls: string }> = {
  DRAFT: { label: "DRAFT (খসড়া)", cls: "bg-slate-100 text-slate-600" },
  PENDING: { label: "PENDING (রিভিউ অপেক্ষায়)", cls: "bg-amber-50 text-amber-700" },
  APPROVED: { label: "APPROVED (অনুমোদিত)", cls: "bg-emerald-50 text-emerald-700" },
  CHANGES_REQUESTED: { label: "সংশোধন প্রয়োজন", cls: "bg-orange-50 text-orange-700" },
  REJECTED: { label: "বাতিল", cls: "bg-rose-50 text-rose-700" },
};

export default function PersonalDatabasePage() {
  const { status: sessionStatus } = useSession();
  const [activeTab, setActiveTab] = useState<"bank" | "create" | "neon">("bank");
  const [sourceTab, setSourceTab] = useState<"my" | "institute" | "community">("my");

  const switchTab = useCallback((tab: "bank" | "create" | "neon") => {
    setActiveTab(tab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState({}, "", url.toString());
    } catch {}
  }, []);

  // Connection state
  const [neonConnected, setNeonConnected] = useState(false);
  const [maskedUrl, setMaskedUrl] = useState<string | null>(null);
  const [connectedAt, setConnectedAt] = useState<string | null>(null);
  const [connInput, setConnInput] = useState("");
  const [connecting, setConnecting] = useState(false);

  // Questions state
  const [questions, setQuestions] = useState<PersonalQuestion[]>([]);
  const [loadingQs, setLoadingQs] = useState(true);

  // Filters
  const [filterClass, setFilterClass] = useState<string>("ALL");
  const [filterSubject, setFilterSubject] = useState<string>("ALL");
  const [filterType, setFilterType] = useState<string>("ALL");
  const [filterVis, setFilterVis] = useState<string>("ALL");
  const [searchQ, setSearchQ] = useState("");

  // Create / Edit Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [classGrade, setClassGrade] = useState<number>(7);
  const [subject, setSubject] = useState<string>("বিজ্ঞান");
  const [chapter, setChapter] = useState<string>("");
  const [topic, setTopic] = useState<string>("");
  const [qType, setQType] = useState<QuestionType>("MCQ");
  const [questionText, setQuestionText] = useState<string>("");
  const [options, setOptions] = useState<[string, string, string, string]>([
    "",
    "",
    "",
    "",
  ]);
  const [correctAnswer, setCorrectAnswer] = useState<number>(0);
  const [explanation, setExplanation] = useState<string>("");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [tagsInput, setTagsInput] = useState<string>("");
  const [visibility, setVisibility] = useState<QuestionVisibility>("PRIVATE");
  const [pubStatus, setPubStatus] = useState<QuestionPubStatus>("DRAFT");
  const [savingQ, setSavingQ] = useState(false);

  const dynamicSubjects = useMemo(
    () => getSubjectsForClassAndGroup(classGrade, "all"),
    [classGrade]
  );

  const dynamicChapters = useMemo(() => {
    const found = NCTB_SUBJECT_DATABASE.find(
      (s) => s.name === subject && s.classGrades.includes(classGrade)
    );
    return found?.chapters || [];
  }, [classGrade, subject]);

  useEffect(() => {
    if (dynamicSubjects.length > 0 && !dynamicSubjects.some((s) => s.name === subject)) {
      setSubject(dynamicSubjects[0].name);
    }
  }, [dynamicSubjects, subject]);

  useEffect(() => {
    if (dynamicChapters.length > 0 && !chapter) {
      setChapter(dynamicChapters[0]);
    }
  }, [dynamicChapters, chapter]);

  const loadNeonStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/teacher/personal-db/connect", {
        cache: "no-store",
      });
      const data = await res.json();
      if (data?.success) {
        const isConn = Boolean(data.connected);
        setNeonConnected(isConn);
        setMaskedUrl(data.maskedUrl || null);
        setConnectedAt(data.connectedAt || null);
        try {
          if (isConn) {
            localStorage.setItem(
              "sn_neon_status_v1",
              JSON.stringify({
                connected: true,
                maskedUrl: data.maskedUrl || null,
                connectedAt: data.connectedAt || null,
              })
            );
          } else {
            localStorage.removeItem("sn_neon_status_v1");
          }
        } catch {}
      }
    } catch {}
  }, []);

  const loadQuestions = useCallback(
    async (src = sourceTab) => {
      setLoadingQs(true);
      try {
        const res = await fetch(
          `/api/teacher/personal-db/questions?source=${src}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (data?.success && Array.isArray(data.questions)) {
          setQuestions(data.questions);
          if (typeof data.usingCustomNeon === "boolean") {
            setNeonConnected(data.usingCustomNeon);
          }
        } else {
          setQuestions([]);
        }
      } catch {
        toast.error("প্রশ্ন লোড করতে সমস্যা হয়েছে");
      } finally {
        setLoadingQs(false);
      }
    },
    [sourceTab]
  );

  // Restore activeTab from URL ?tab=... and optimistic Neon status on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const t = params.get("tab");
      if (t === "bank" || t === "create" || t === "neon") {
        setActiveTab(t);
      }
      const cached = localStorage.getItem("sn_neon_status_v1");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.connected) {
          setNeonConnected(true);
          setMaskedUrl(parsed.maskedUrl || null);
          setConnectedAt(parsed.connectedAt || null);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (sessionStatus === "loading") return;
    loadNeonStatus();
  }, [sessionStatus, loadNeonStatus]);

  useEffect(() => {
    if (sessionStatus === "loading") return;
    loadQuestions(sourceTab);
  }, [sessionStatus, sourceTab, loadQuestions]);

  const handleConnectNeon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connInput.trim()) {
      toast.error("অনুগ্রহ করে Neon DB Connection String দিন");
      return;
    }
    setConnecting(true);
    const tId = toast.loading("Neon DB কানেকশন যাচাই ও অটো-মাইগ্রেশন হচ্ছে...");
    try {
      const res = await fetch("/api/teacher/personal-db/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionString: connInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "সংযোগ সফল হয়নি", { id: tId });
        return;
      }
      setNeonConnected(true);
      setMaskedUrl(data.maskedUrl);
      setConnectedAt(data.connectedAt);
      setConnInput("");
      try {
        localStorage.setItem(
          "sn_neon_status_v1",
          JSON.stringify({
            connected: true,
            maskedUrl: data.maskedUrl || null,
            connectedAt: data.connectedAt || null,
          })
        );
      } catch {}
      toast.success(data.message || "Neon DB সফলভাবে যুক্ত হয়েছে!", { id: tId });
      loadQuestions(sourceTab);
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে", { id: tId });
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnectNeon = async () => {
    if (!confirm("Custom Neon DB ডিসকানেক্ট করে সেন্ট্রাল ডেটাবেজে ফিরবেন?")) {
      return;
    }
    setConnecting(true);
    try {
      const res = await fetch("/api/teacher/personal-db/connect", {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "ডিসকানেক্ট করা যায়নি");
        return;
      }
      setNeonConnected(false);
      setMaskedUrl(null);
      setConnectedAt(null);
      try {
        localStorage.removeItem("sn_neon_status_v1");
      } catch {}
      toast.success(data.message || "ডিসকানেক্ট করা হয়েছে");
      loadQuestions(sourceTab);
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setConnecting(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setQuestionText("");
    setOptions(["", "", "", ""]);
    setCorrectAnswer(0);
    setExplanation("");
    setTopic("");
    setTagsInput("");
    setVisibility("PRIVATE");
    setPubStatus("DRAFT");
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) {
      toast.error("অনুগ্রহ করে মূল প্রশ্নটি লিখুন");
      return;
    }
    if (qType === "MCQ" && options.some((o) => !o.trim())) {
      toast.error("MCQ প্রশ্নের ৪টি অপশনই পূরণ করুন");
      return;
    }

    setSavingQ(true);
    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        classGrade,
        subject,
        chapter: chapter.trim() || "সাধারণ অধ্যায়",
        topic: topic.trim(),
        qType,
        question: questionText.trim(),
        options: qType === "MCQ" ? options.map((o) => o.trim()) : [],
        correctAnswer: qType === "MCQ" ? correctAnswer : 0,
        explanation: explanation.trim(),
        difficulty,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        visibility,
        pubStatus: visibility === "PUBLIC" ? pubStatus : "DRAFT",
      };

      const res = await fetch("/api/teacher/personal-db/questions", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "সংরক্ষণ করা যায়নি");
        return;
      }

      toast.success(data.message || "প্রশ্ন সংরক্ষিত হয়েছে!");
      resetForm();
      setActiveTab("bank");
      setSourceTab("my");
      loadQuestions("my");
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setSavingQ(false);
    }
  };

  const handleEditQuestion = (q: PersonalQuestion) => {
    setEditingId(q.id);
    setClassGrade(q.classGrade);
    setSubject(q.subject);
    setChapter(q.chapter);
    setTopic(q.topic || "");
    setQType(q.qType);
    setQuestionText(q.question);
    setOptions([
      q.options[0] || "",
      q.options[1] || "",
      q.options[2] || "",
      q.options[3] || "",
    ]);
    setCorrectAnswer(q.correctAnswer || 0);
    setExplanation(q.explanation || "");
    setDifficulty(q.difficulty || "Medium");
    setTagsInput((q.tags || []).join(", "));
    setVisibility(q.visibility);
    setPubStatus(q.pubStatus);
    setActiveTab("create");
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!confirm("আপনি কি নিশ্চিত এই প্রশ্নটি মুছে ফেলবেন?")) return;
    try {
      const res = await fetch(
        `/api/teacher/personal-db/questions?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "মুছে ফেলা যায়নি");
        return;
      }
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      toast.success("প্রশ্ন মুছে ফেলা হয়েছে");
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    }
  };

  const filteredQuestions = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return questions.filter((item) => {
      if (filterClass !== "ALL" && String(item.classGrade) !== filterClass)
        return false;
      if (filterSubject !== "ALL" && item.subject !== filterSubject)
        return false;
      if (filterType !== "ALL" && item.qType !== filterType) return false;
      if (filterVis !== "ALL" && item.visibility !== filterVis) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.chapter.toLowerCase().includes(q) ||
        (item.topic || "").toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      );
    });
  }, [questions, filterClass, filterSubject, filterType, filterVis, searchQ]);

  const availableSubjectsInList = useMemo(
    () => Array.from(new Set(questions.map((q) => q.subject))),
    [questions]
  );

  return (
    <div className="w-full space-y-6 pb-16 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/teacher" className="hover:text-slate-800">
              ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <span className="text-slate-800">পার্সোনাল ডেটাবেজ</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2">
            <FaDatabase className="w-5 h-5 text-emerald-600" />
            <span>পার্সোনাল ডেটাবেজ: নিজের প্রশ্ন, নিজের নিয়ন্ত্রণ</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            নিজের প্রশ্ন সংরক্ষণ, প্রতিষ্ঠানের প্রশ্ন শেয়ার এবং চাইলে নিজস্ব Custom Neon DB সংযুক্ত করুন।
          </p>
        </div>

        {/* Active Storage Pill */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => switchTab("neon")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
              neonConnected
                ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <FaPlug className="w-3.5 h-3.5" />
            <span>
              {neonConnected
                ? "Custom Neon DB সক্রিয়"
                : "সেন্ট্রাল ডেটাবেজ (Default)"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetForm();
              switchTab("create");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs transition cursor-pointer"
          >
            <FaPlus className="w-3.5 h-3.5" />
            <span>নতুন প্রশ্ন তৈরি</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap items-center gap-2 shadow-2xs">
        <button
          type="button"
          onClick={() => switchTab("bank")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            activeTab === "bank"
              ? "bg-[#0A1E3C] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <FaListUl className="w-3.5 h-3.5" />
          <span>প্রশ্নভাণ্ডার ({questions.length})</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab("create")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            activeTab === "create"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <FaPlus className="w-3.5 h-3.5" />
          <span>{editingId ? "প্রশ্ন সম্পাদনা" : "নতুন প্রশ্ন তৈরি করুন"}</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab("neon")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            activeTab === "neon"
              ? "bg-[#772B91] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <FaDatabase className="w-3.5 h-3.5" />
          <span>Custom Neon DB ও গাইড</span>
        </button>
      </div>

      {/* ==================== TAB 1: QUESTION BANK ==================== */}
      {activeTab === "bank" && (
        <div className="space-y-4">
          {/* Source Selector (আমার প্রশ্ন | আমাদের প্রশ্ন | কমিউনিটির প্রশ্ন) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: "my" as const,
                title: "আমার প্রশ্ন",
                sub: neonConnected
                  ? "আপনার Custom Neon DB থেকে লোড হচ্ছে"
                  : "আপনার ব্যক্তিগত প্রশ্নভাণ্ডার",
                icon: FaLock,
              },
              {
                id: "institute" as const,
                title: "আমাদের প্রশ্ন",
                sub: "আপনার প্রতিষ্ঠানের শিক্ষকদের প্রশ্নভাণ্ডার",
                icon: FaBuildingColumns,
              },
              {
                id: "community" as const,
                title: "কমিউনিটির প্রশ্ন",
                sub: "অনুমোদিত সকল শিক্ষকের প্রশ্নভাণ্ডার",
                icon: FaGlobe,
              },
            ].map((src) => {
              const Icon = src.icon;
              const active = sourceTab === src.id;
              return (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setSourceTab(src.id)}
                  className={`text-left rounded-2xl p-4 border transition cursor-pointer flex items-start gap-3 ${
                    active
                      ? "bg-emerald-50/70 border-emerald-400 shadow-xs"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      active
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-black text-slate-800">
                      {src.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {src.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shadow-2xs">
            <div className="lg:col-span-2 relative">
              <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="প্রশ্ন, অধ্যায় বা টপিক খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
            >
              <option value="ALL">সব শ্রেণি</option>
              {NCTB_CLASSES.map((c) => (
                <option key={c.id} value={String(c.grade)}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
            >
              <option value="ALL">সব বিষয়</option>
              {availableSubjectsInList.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
            >
              <option value="ALL">সব ধরন</option>
              <option value="MCQ">MCQ</option>
              <option value="SHORT">সংক্ষিপ্ত</option>
              <option value="CQ">সৃজনশীল</option>
            </select>

            <div className="flex items-center gap-2">
              <select
                value={filterVis}
                onChange={(e) => setFilterVis(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
              >
                <option value="ALL">সব Visibility</option>
                <option value="PRIVATE">PRIVATE</option>
                <option value="INSTITUTE">INSTITUTE</option>
                <option value="PUBLIC">PUBLIC</option>
              </select>
              <button
                type="button"
                onClick={() => loadQuestions(sourceTab)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                title="রিফ্রেশ"
              >
                <FaRotateRight
                  className={`w-3.5 h-3.5 ${loadingQs ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>

          {/* Question List */}
          {loadingQs ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
              <FaSpinner className="w-7 h-7 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                প্রশ্নভাণ্ডার লোড হচ্ছে...
              </p>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
              <FaDatabase className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-700">
                এই তালিকায় এখনো কোনো প্রশ্ন নেই
              </p>
              <p className="text-xs text-slate-500">
                “নতুন প্রশ্ন তৈরি” বাটনে ক্লিক করে নিজের প্রশ্নভান্ডার তৈরি শুরু করুন।
              </p>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActiveTab("create");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <FaPlus className="w-3 h-3" />
                <span>প্রথম প্রশ্ন তৈরি করুন</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredQuestions.map((item, idx) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-white text-[10px] font-black">
                        #{idx + 1}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-extrabold">
                        শ্রেণি {item.classGrade} • {item.subject}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                        {item.chapter}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold ${
                          VISIBILITY_META[item.visibility].badge
                        }`}
                      >
                        {item.visibility}
                      </span>
                      {item.visibility === "PUBLIC" && (
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            PUB_STATUS_META[item.pubStatus].cls
                          }`}
                        >
                          {PUB_STATUS_META[item.pubStatus].label}
                        </span>
                      )}
                      {item.storageSource === "custom_neon" && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          Custom Neon DB
                        </span>
                      )}
                    </div>

                    {sourceTab === "my" && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditQuestion(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          <FaPenToSquare className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(item.id)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                        >
                          <FaTrashCan className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-sm font-bold text-slate-900 whitespace-pre-line">
                    {item.question}
                  </p>

                  {item.qType === "MCQ" && item.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {item.options.map((opt, oi) => (
                        <div
                          key={oi}
                          className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                            item.correctAnswer === oi
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                              : "bg-slate-50 border-slate-200 text-slate-700"
                          }`}
                        >
                          <span className="font-black">{LET[oi]})</span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {item.explanation && (
                    <div className="text-xs text-slate-600 bg-blue-50/50 border border-blue-100 rounded-xl p-2.5">
                      <strong>ব্যাখ্যা:</strong> {item.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: CREATE / EDIT QUESTION ==================== */}
      {activeTab === "create" && (
        <form
          onSubmit={handleSaveQuestion}
          className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-black text-slate-800">
                {editingId ? "প্রশ্ন সম্পাদনা করুন" : "নতুন প্রশ্ন তৈরি ও সংরক্ষণ করুন"}
              </h2>
              <p className="text-xs text-slate-500">
                সংরক্ষণের পর এটি{" "}
                <strong>
                  {neonConnected ? "আপনার Custom Neon DB-তে" : "সেন্ট্রাল ডেটাবেজে"}
                </strong>{" "}
                সেভ হবে।
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
              >
                নতুন প্রশ্ন হিসেবে লিখুন
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                শ্রেণি *
              </label>
              <select
                value={classGrade}
                onChange={(e) => {
                  setClassGrade(Number(e.target.value));
                  setChapter("");
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                {NCTB_CLASSES.map((c) => (
                  <option key={c.id} value={c.grade}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                বিষয় *
              </label>
              <select
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setChapter("");
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                {dynamicSubjects.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                অধ্যায় *
              </label>
              {dynamicChapters.length > 0 ? (
                <select
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                >
                  {dynamicChapters.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="যেমন: অধ্যায় ১"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রশ্নের ধরন
              </label>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value as QuestionType)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                <option value="MCQ">বহুনির্বাচনি (MCQ)</option>
                <option value="SHORT">সংক্ষিপ্ত প্রশ্ন</option>
                <option value="CQ">সৃজনশীল প্রশ্ন</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              মূল প্রশ্ন *
            </label>
            <textarea
              rows={3}
              required
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="যেমন: আলোর প্রতিফলনের ক্ষেত্রে আপতন কোণ ও প্রতিফলন কোণের সম্পর্ক কী?"
              className="w-full p-3 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-emerald-500"
            />
          </div>

          {qType === "MCQ" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {options.map((opt, idx) => (
                  <div key={idx}>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      অপশন {LET[idx]} *
                    </label>
                    <input
                      type="text"
                      required
                      value={opt}
                      onChange={(e) => {
                        const next = [...options] as [
                          string,
                          string,
                          string,
                          string,
                        ];
                        next[idx] = e.target.value;
                        setOptions(next);
                      }}
                      placeholder={`অপশন ${LET[idx]} লিখুন`}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  সঠিক উত্তর নির্বাচন করুন *
                </label>
                <div className="flex flex-wrap gap-2">
                  {LET.map((lbl, idx) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setCorrectAnswer(idx)}
                      className={`px-4 py-2 rounded-xl text-xs font-black border transition cursor-pointer ${
                        correctAnswer === idx
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      অপশন {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                টপিক (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="যেমন: আলোর প্রতিফলন"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                লেভেল (Difficulty)
              </label>
              <select
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as "Easy" | "Medium" | "Hard")
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                <option value="Easy">সহজ (Easy)</option>
                <option value="Medium">মাঝারি (Medium)</option>
                <option value="Hard">কঠিন (Hard)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tags (কমা দিয়ে লিখুন)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="যেমন: বোর্ড স্ট্যান্ডার্ড, অনুশীলনী"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ব্যাখ্যা (ঐচ্ছিক)
            </label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="উত্তরের সংক্ষিপ্ত ব্যাখ্যা..."
              className="w-full p-3 rounded-xl border border-slate-300 text-xs font-medium"
            />
          </div>

          {/* Visibility Selection */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-black text-slate-800">
              Visibility (গোপনীয়তা নিয়ন্ত্রণ)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(["PRIVATE", "INSTITUTE", "PUBLIC"] as QuestionVisibility[]).map(
                (v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVisibility(v)}
                    className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                      visibility === v
                        ? "bg-emerald-50 border-emerald-500 shadow-2xs"
                        : "bg-slate-50/60 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <div className="text-xs font-black text-slate-800">
                      {VISIBILITY_META[v].label}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {VISIBILITY_META[v].desc}
                    </div>
                  </button>
                )
              )}
            </div>

            {visibility === "PUBLIC" && (
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Publication Status (PUBLIC প্রশ্নের জন্য)
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPubStatus("DRAFT")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      pubStatus === "DRAFT"
                        ? "bg-slate-800 text-white border-slate-800"
                        : "bg-white text-slate-700 border-slate-300"
                    }`}
                  >
                    DRAFT (খসড়া হিসেবে রাখুন)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPubStatus("PENDING")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      pubStatus === "PENDING"
                        ? "bg-amber-600 text-white border-amber-600"
                        : "bg-white text-slate-700 border-slate-300"
                    }`}
                  >
                    REVIEW REQUEST (রিভিউয়ের জন্য পাঠান)
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("bank")}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={savingQ}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-sm cursor-pointer disabled:opacity-60"
            >
              {savingQ ? (
                <FaSpinner className="w-4 h-4 animate-spin" />
              ) : (
                <FaCircleCheck className="w-4 h-4" />
              )}
              <span>{savingQ ? "সংরক্ষণ হচ্ছে..." : "প্রশ্ন সংরক্ষণ করুন"}</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================== TAB 3: CUSTOM NEON DB + STEP-BY-STEP GUIDE ==================== */}
      {activeTab === "neon" && (
        <div className="space-y-6">
          {/* Custom Neon DB Connection Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#772B91] border border-blue-200 flex items-center justify-center shrink-0">
                  <FaPlug className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-800">
                    Connect Custom Neon DB (ঐচ্ছিক / অ্যাডভান্সড)
                  </h2>
                  <p className="text-xs text-slate-500">
                    ডিফল্টভাবে সবাই সেন্ট্রাল ডেটাবেজে স্পেস পায়; তবে চাইলে নিজের Neon PostgreSQL কানেক্ট করতে পারবেন।
                  </p>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-black border self-start sm:self-auto ${
                  neonConnected
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {neonConnected ? "সংযুক্ত (Custom Neon DB)" : "সেন্ট্রাল DB সক্রিয়"}
              </span>
            </div>

            {neonConnected ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-black text-emerald-900 flex items-center gap-1.5">
                    <FaCircleCheck className="w-4 h-4 text-emerald-600" />
                    <span>আপনার নিজস্ব Neon ডেটাবেজ সংযুক্ত আছে!</span>
                  </div>
                  <p className="text-xs text-emerald-800 font-mono">
                    {maskedUrl}
                  </p>
                  {connectedAt && (
                    <p className="text-[11px] text-emerald-700">
                      সংযুক্তির সময়: {new Date(connectedAt).toLocaleString("bn-BD")}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleDisconnectNeon}
                  disabled={connecting}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <FaPlugCircleXmark className="w-3.5 h-3.5" />
                  <span>ডিসকানেক্ট করুন</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleConnectNeon} className="space-y-3">
                <label className="block text-xs font-bold text-slate-700">
                  Neon PostgreSQL Connection String
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="password"
                    value={connInput}
                    onChange={(e) => setConnInput(e.target.value)}
                    placeholder="postgresql://user:password@ep-xxxx.aws.neon.tech/neondb?sslmode=require"
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:border-[#772B91]"
                  />
                  <button
                    type="submit"
                    disabled={connecting}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-black shadow-xs cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {connecting ? (
                      <FaSpinner className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FaPlug className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {connecting ? "সংযুক্ত হচ্ছে..." : "Test & Auto-Migrate"}
                    </span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  🔒 আপনার Connection String AES-256 এনক্রিপশনের মাধ্যমে নিরাপদ রাখা হয় এবং কানেক্ট করার সাথে সাথেই <code>personal_questions</code> টেবিল অটো-মাইগ্রেট হয়ে যায়।
                </p>
              </form>
            )}
          </div>

          {/* Step-by-Step Guide Card (Exact design matching user's OMR Guide screenshot) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y divide-slate-100 overflow-hidden">
            {/* Step 1 */}
            <div className="p-6 flex items-start gap-5">
              <div className="w-16 h-16 rounded-xl border border-slate-200 bg-white flex flex-col items-center justify-center shrink-0 shadow-2xs">
                <FaListUl className="w-4 h-4 text-slate-800 mb-1" />
                <span className="text-[11px] font-extrabold text-slate-700">
                  Step 1
                </span>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  ডিফল্ট অথবা নিজস্ব Neon DB বেছে নিন
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  কোনো ঝামেলা ছাড়াই সরাসরি আমাদের সেন্ট্রাল ডেটাবেজে নিজের প্রশ্ন রাখতে পারেন। অথবা নিজস্ব ডেটাবেজ চাইলে <a href="https://neon.tech" target="_blank" rel="noopener noreferrer" className="text-[#772B91] font-bold hover:underline">Neon.tech</a> থেকে ফ্রি PostgreSQL কানেকশন স্ট্রিং এনে ওপরে <strong>Test &amp; Auto-Migrate</strong> করুন।
                </p>
                <p className="text-xs text-slate-600">
                  <strong>Note:</strong> কানেক্ট করলেই সিস্টেম স্বয়ংক্রিয়ভাবে টেবিল তৈরি করে আপনার আগের প্রশ্নগুলো সিঙ্ক করে নেবে।
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("create")}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284c7] hover:underline pt-1 cursor-pointer"
                >
                  <span>Create New Question Link</span>
                  <FaArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-6 flex items-start gap-5">
              <div className="w-16 h-16 rounded-xl border border-slate-200 bg-white flex flex-col items-center justify-center shrink-0 shadow-2xs">
                <FaKey className="w-4 h-4 text-slate-800 mb-1" />
                <span className="text-[11px] font-extrabold text-slate-700">
                  Step 2
                </span>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  প্রশ্ন তৈরি ও Visibility সেট করুন
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  শ্রেণি, বিষয়, অধ্যায় ও সঠিক উত্তর দিয়ে প্রশ্ন তৈরি করুন। এরপর নির্ধারণ করুন প্রশ্নটি শুধু আপনার (<strong>PRIVATE</strong>), প্রতিষ্ঠানের (<strong>INSTITUTE</strong>), নাকি সবার (<strong>PUBLIC</strong>) জন্য থাকবে।
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("create")}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284c7] hover:underline pt-1 cursor-pointer"
                >
                  <span>Question Builder Link</span>
                  <FaArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-6 flex items-start gap-5">
              <div className="w-16 h-16 rounded-xl border border-slate-200 bg-white flex flex-col items-center justify-center shrink-0 shadow-2xs">
                <FaSquareCheck className="w-4 h-4 text-slate-800 mb-1" />
                <span className="text-[11px] font-extrabold text-slate-700">
                  Step 3
                </span>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  ফিল্টার করে খুঁজুন ও প্রশ্নপত্রে ব্যবহার করুন
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  সংরক্ষিত প্রশ্নগুলো শ্রেণি, বিষয় ও ধরন অনুযায়ী ফিল্টার করে যেকোনো সময় Edit বা পুনর্ব্যবহার করুন এবং প্রশ্নপত্র তৈরি পেজ থেকে সরাসরি প্রিন্ট করুন।
                </p>
                <Link
                  href="/teacher/new-question"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284c7] hover:underline pt-1"
                >
                  <span>Question Paper Generator Link</span>
                  <FaArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
