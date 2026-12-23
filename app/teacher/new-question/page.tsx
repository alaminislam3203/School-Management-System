"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import {
  FaLock,
  FaChevronDown,
  FaPrint,
  FaDownload,
  FaRotateRight,
  FaCheck,
  FaXmark,
  FaClock,
  FaBuildingColumns,
  FaFileLines,
  FaSliders,
  FaArrowLeft,
  FaMagnifyingGlass,
  FaSpinner,
  FaFileCode,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import { TeacherInstitution } from "@/lib/teacherTypes";
import QuestionStudio, {
  QuestionItem,
} from "@/components/teacher/QuestionStudio";
import SubjectIconBadge from "@/components/quiz/SubjectIconBadge";
import { NCTB_CLASSES, NCTB_SUBJECT_DATABASE } from "@/lib/nctbSubjects";
import {
  AcademicGroup,
  QuizSubjectItem,
  getSubjectsForClassAndGroup,
} from "@/lib/defaultQuizData";

type GroupFilterOption = "all" | AcademicGroup;

const GROUP_LABELS: Record<GroupFilterOption, string> = {
  all: "সকল বিভাগ",
  compulsory: "আবশ্যিক",
  science: "বিজ্ঞান",
  humanities: "মানবিক",
  commerce: "ব্যবসায় শিক্ষা",
};

function getQuizSubjectsOrdered(
  grade: number,
  group: GroupFilterOption = "all",
): QuizSubjectItem[] {
  const list = getSubjectsForClassAndGroup(grade, group);
  if (group === "all" && (grade === 9 || grade === 10)) {
    const order: Record<string, number> = {
      compulsory: 0,
      science: 1,
      humanities: 2,
      commerce: 3,
    };
    return [...list].sort(
      (a, b) => (order[a.group || ""] ?? 4) - (order[b.group || ""] ?? 4),
    );
  }
  return list;
}

function getFallbackChaptersForSubject(
  grade: number,
  subject: QuizSubjectItem,
): string[] {
  const normalizedTarget = subject.name.split("(")[0].trim().toLowerCase();

  // Try exact grade + code or name match in NCTB_SUBJECT_DATABASE
  const matched = NCTB_SUBJECT_DATABASE.find((item) => {
    const gradeMatch =
      item.classGrades.includes(grade) ||
      (grade === 9 && item.classGrades.includes(10)) ||
      (grade === 11 && item.classGrades.includes(12));
    if (!gradeMatch) return false;

    const itemBase = item.name.split("(")[0].trim().toLowerCase();
    if (itemBase === normalizedTarget) return true;
    if (item.name.toLowerCase() === subject.name.toLowerCase()) return true;
    if (subject.code && item.code && item.code === subject.code) return true;
    if (
      normalizedTarget.includes("ict") &&
      item.name.toLowerCase().includes("ict")
    ) {
      return true;
    }
    return false;
  });

  if (matched && matched.chapters.length > 0) {
    return matched.chapters;
  }

  return [
    "সকল অধ্যায় (পূর্ণাঙ্গ সিলেবাস)",
    "১ম অধ্যায়",
    "২য় অধ্যায়",
    "৩য় অধ্যায়",
    "৪র্থ অধ্যায়",
    "৫ম অধ্যায়",
    "৬ষ্ঠ অধ্যায়",
  ];
}

const QUESTION_TYPES = [
  { id: "MCQ", label: "বহুনির্বাচনী" },
  { id: "CREATIVE", label: "সৃজনশীল" },
  { id: "SHORT", label: "সংক্ষিপ্ত প্রশ্ন" },
  {
    id: "COMBINED",
    label: "সমন্বিত প্রশ্ন (সৃজঃ + বহুঃ + সংক্ষিপ্ত + অন্যান্য)",
  },
];

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number | string): string {
  return String(num).replace(/\d/g, (d) => BANGLA_NUMS[parseInt(d, 10)] || d);
}

export default function NewQuestionPage() {
  const [institution, setInstitution] = useState<TeacherInstitution | null>(
    null,
  );

  // Form State - Dynamic /quiz Subject-Wise Curriculum (No default class/subject pre-selected)
  const [programName, setProgramName] = useState<string>("");
  const [selectedClassGrade, setSelectedClassGrade] = useState<number | null>(
    null,
  );
  const [selectedGroupFilter, setSelectedGroupFilter] =
    useState<GroupFilterOption>("all");
  const [selectedSubjects, setSelectedSubjects] = useState<QuizSubjectItem[]>(
    [],
  );
  const [availableChapters, setAvailableChapters] = useState<string[]>([]);
  const [isLoadingChapters, setIsLoadingChapters] = useState<boolean>(false);
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState<string>("MCQ");
  const [totalMarks, setTotalMarks] = useState<number>(30);
  const [timeMinutes, setTimeMinutes] = useState<number>(30);
  const [showTypeError, setShowTypeError] = useState<boolean>(false);

  // Modals state
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState<boolean>(false);
  const [isChapterModalOpen, setIsChapterModalOpen] = useState<boolean>(false);
  const [subjectSearch, setSubjectSearch] = useState<string>("");
  const jsonFileInputRef = useRef<HTMLInputElement>(null);
  const [tempSubjectNames, setTempSubjectNames] = useState<string[]>([]);
  const [tempChapters, setTempChapters] = useState<string[]>([]);

  const primarySubject = selectedSubjects[0] || null;
  const combinedSubjectLabel = selectedSubjects.map((s) => s.name).join(", ");
  const combinedSubjectCode = useMemo(() => {
    const codes = selectedSubjects
      .map((s) => {
        if (s.code) return s.code;
        const base = s.name.split("(")[0].trim().toLowerCase();
        const match = NCTB_SUBJECT_DATABASE.find(
          (item) =>
            item.code &&
            (item.name.toLowerCase() === s.name.toLowerCase() ||
              item.name.split("(")[0].trim().toLowerCase() === base),
        );
        return match?.code || "";
      })
      .filter(Boolean);
    return Array.from(new Set(codes)).join(", ");
  }, [selectedSubjects]);
  const combinedChapterLabel = selectedChapters.join(", ");

  // Generated Paper View & Loaded Questions
  const [loadedQuestions, setLoadedQuestions] = useState<QuestionItem[]>([]);
  const [generatedPaperId, setGeneratedPaperId] = useState<string>("");
  const [isLoadingQuestions, setIsLoadingQuestions] = useState<boolean>(false);
  const [isGenerated, setIsGenerated] = useState<boolean>(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("fromBank") === "1") {
        const raw = sessionStorage.getItem("sn_question_bank_preload");
        if (raw) {
          sessionStorage.removeItem("sn_question_bank_preload");
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed?.questions) && parsed.questions.length > 0) {
            const mapped: QuestionItem[] = parsed.questions.map(
              (q: any, idx: number) => ({
                id: idx + 1,
                questionType: q.questionType || "MCQ",
                q: q.q || "",
                context: q.context || undefined,
                opts: Array.isArray(q.options) ? q.options : [],
                ans: typeof q.ans === "number" ? q.ans : 0,
                marks: typeof q.marks === "number" ? q.marks : undefined,
                section: q.section || undefined,
                info: q.boardInfo || "প্রশ্নব্যাংক",
                boardInfo: q.boardInfo || q.chapter || "প্রশ্নব্যাংক",
                imageUrl: q.imageUrl || undefined,
                subQuestions: Array.isArray(q.subQuestions)
                  ? q.subQuestions
                  : undefined,
              })
            );
            if (parsed.title) setProgramName(parsed.title);
            if (parsed.classGrade) setSelectedClassGrade(Number(parsed.classGrade));
            if (parsed.questionType) setSelectedType(parsed.questionType);
            setLoadedQuestions(mapped);
            setGeneratedPaperId(`paper-bank-${Date.now()}`);
            setIsGenerated(true);
            toast.success(`${toBnNum(mapped.length)}টি প্রশ্নব্যাংক প্রশ্ন লোড হয়েছে!`);
          }
        }
      }
    } catch {}
  }, []);

  // All subjects for the currently selected class (exact same list as /quiz)
  const allClassSubjects = useMemo(
    () =>
      selectedClassGrade
        ? getQuizSubjectsOrdered(selectedClassGrade, "all")
        : [],
    [selectedClassGrade],
  );

  // Subjects filtered by selected group inside modal (for SSC & HSC)
  const hasGroupFilter = (selectedClassGrade ?? 0) >= 9;
  const availableSubjects = useMemo(
    () =>
      !selectedClassGrade
        ? []
        : hasGroupFilter
          ? getQuizSubjectsOrdered(selectedClassGrade, selectedGroupFilter)
          : allClassSubjects,
    [selectedClassGrade, selectedGroupFilter, hasGroupFilter, allClassSubjects],
  );

  // Reset subject & chapter whenever class changes (never auto-select a subject)
  useEffect(() => {
    setSelectedGroupFilter("all");
    setSelectedSubjects([]);
    setAvailableChapters([]);
    setSelectedChapters([]);
  }, [selectedClassGrade]);

  // Dynamically load chapters for the selected class & subject(s) (/quiz chapter-tests API + NCTB fallback)
  useEffect(() => {
    if (!selectedClassGrade || selectedSubjects.length === 0) {
      setAvailableChapters([]);
      setSelectedChapters([]);
      return;
    }

    let cancelled = false;
    const isMulti = selectedSubjects.length > 1;

    const fallbackList = isMulti
      ? [
          "সকল অধ্যায় (পূর্ণাঙ্গ সিলেবাস)",
          ...selectedSubjects.flatMap((sub) =>
            getFallbackChaptersForSubject(selectedClassGrade, sub)
              .filter((ch) => !ch.includes("সকল অধ্যায়"))
              .map((ch) => `${sub.name} — ${ch}`),
          ),
        ]
      : getFallbackChaptersForSubject(selectedClassGrade, selectedSubjects[0]);

    setAvailableChapters(fallbackList);
    setSelectedChapters(fallbackList[0] ? [fallbackList[0]] : []);
    setIsLoadingChapters(true);

    Promise.all(
      selectedSubjects.map((sub) =>
        fetch(
          `/api/quiz/chapter-tests?action=chapters&subject=${encodeURIComponent(
            sub.name,
          )}&classGrade=${selectedClassGrade}`,
          { cache: "no-store" },
        )
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => ({ sub, data }))
          .catch(() => ({ sub, data: null })),
      ),
    )
      .then((results) => {
        if (cancelled) return;

        if (!isMulti) {
          const only = results[0]?.data;
          if (
            only?.success &&
            Array.isArray(only.chapters) &&
            only.chapters.length > 0
          ) {
            const liveChapterNames: string[] = only.chapters
              .map((c: any) => c.name || c.title)
              .filter(Boolean);
            if (liveChapterNames.length > 0) {
              setAvailableChapters([
                "সকল অধ্যায় (পূর্ণাঙ্গ সিলেবাস)",
                ...liveChapterNames,
              ]);
              setSelectedChapters([liveChapterNames[0]]);
            }
          }
        } else {
          const mergedChapters: string[] = [];
          results.forEach(({ sub, data }) => {
            if (
              data?.success &&
              Array.isArray(data.chapters) &&
              data.chapters.length > 0
            ) {
              data.chapters
                .map((c: any) => c.name || c.title)
                .filter(Boolean)
                .forEach((ch: string) =>
                  mergedChapters.push(`${sub.name} — ${ch}`),
                );
            } else {
              getFallbackChaptersForSubject(selectedClassGrade, sub)
                .filter((ch) => !ch.includes("সকল অধ্যায়"))
                .forEach((ch) => mergedChapters.push(`${sub.name} — ${ch}`));
            }
          });
          if (mergedChapters.length > 0) {
            setAvailableChapters([
              "সকল অধ্যায় (পূর্ণাঙ্গ সিলেবাস)",
              ...mergedChapters,
            ]);
            setSelectedChapters(["সকল অধ্যায় (পূর্ণাঙ্গ সিলেবাস)"]);
          }
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingChapters(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedClassGrade, selectedSubjects]);

  // Load teacher's institution profile
  useEffect(() => {
    async function loadInst() {
      try {
        const res = await fetch("/api/teacher/institution", {
          cache: "no-store",
        });
        const data = await res.json();
        if (data.success && data.institution) {
          setInstitution(data.institution);
        }
      } catch {}
    }
    loadInst();
  }, []);

  // Class Change Handler
  const handleClassChange = (gradeStr: string) => {
    const grade = gradeStr ? Number(gradeStr) : null;
    setSelectedClassGrade(grade);
    setSelectedGroupFilter("all");
  };

  // Open Subject Modal (supports multiple subject selection)
  const handleOpenSubjectModal = () => {
    if (!selectedClassGrade) {
      toast.error("অনুগ্রহ করে আগে শ্রেণি নির্বাচন করুন");
      return;
    }
    setTempSubjectNames(selectedSubjects.map((s) => s.name));
    setSubjectSearch("");
    setIsSubjectModalOpen(true);
  };

  const toggleTempSubject = (subName: string) => {
    setTempSubjectNames((prev) =>
      prev.includes(subName)
        ? prev.filter((name) => name !== subName)
        : [...prev, subName],
    );
  };

  // Confirm Subjects (1 or multiple)
  const handleConfirmSubject = () => {
    if (tempSubjectNames.length === 0) {
      toast.error("অন্তত একটি বিষয় নির্বাচন করুন");
      return;
    }
    const picked = allClassSubjects.filter((s) =>
      tempSubjectNames.includes(s.name),
    );
    if (picked.length > 0) {
      setSelectedSubjects(picked);
      toast.success(
        picked.length === 1
          ? `${picked[0].name} নির্বাচিত হয়েছে`
          : `${toBnNum(picked.length)}টি বিষয় নির্বাচিত হয়েছে`,
      );
    }
    setIsSubjectModalOpen(false);
  };

  // Open Chapter Modal (supports single or multiple chapters)
  const handleOpenChapterModal = () => {
    if (!selectedClassGrade) {
      toast.error("অনুগ্রহ করে আগে শ্রেণি নির্বাচন করুন");
      return;
    }
    if (selectedSubjects.length === 0) {
      toast.error("অনুগ্রহ করে আগে বিষয় নির্বাচন করুন");
      handleOpenSubjectModal();
      return;
    }
    setTempChapters(
      selectedChapters.length > 0
        ? selectedChapters
        : availableChapters[0]
          ? [availableChapters[0]]
          : [],
    );
    setIsChapterModalOpen(true);
  };

  const toggleTempChapter = (ch: string) => {
    if (ch.includes("সকল অধ্যায়")) {
      setTempChapters([ch]);
      return;
    }
    setTempChapters((prev) => {
      const cleaned = prev.filter((item) => !item.includes("সকল অধ্যায়"));
      return cleaned.includes(ch)
        ? cleaned.filter((item) => item !== ch)
        : [...cleaned, ch];
    });
  };

  // Confirm Chapters
  const handleConfirmChapter = () => {
    const finalChs =
      tempChapters.length > 0
        ? tempChapters
        : availableChapters[0]
          ? [availableChapters[0]]
          : [];
    setSelectedChapters(finalChs);
    if (finalChs.length === 1) {
      toast.success(`অধ্যায় '${finalChs[0]}' নির্বাচিত হয়েছে`);
    } else if (finalChs.length > 1) {
      toast.success(`${toBnNum(finalChs.length)}টি অধ্যায় নির্বাচিত হয়েছে`);
    }
    setIsChapterModalOpen(false);
  };

  // Form Submit: Generate Question Paper by Fetching Exact Requested Question Count from Real MCQ Database
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedClassGrade) {
      toast.error("অনুগ্রহ করে শ্রেণি নির্বাচন করুন");
      return;
    }

    if (!selectedType) {
      setShowTypeError(true);
      toast.error("অনুগ্রহ করে প্রশ্নের টাইপ নির্বাচন করুন");
      return;
    }
    setShowTypeError(false);

    if (selectedSubjects.length === 0) {
      toast.error("অনুগ্রহ করে অন্তত একটি বিষয় সিলেক্ট করুন");
      handleOpenSubjectModal();
      return;
    }

    const requestedCount = Math.max(1, Math.min(100, Number(totalMarks) || 30));

    setIsLoadingQuestions(true);
    toast.loading("ডেটাবেজ থেকে প্রশ্ন লোড হচ্ছে...", { id: "load-mcq" });

    try {
      const specificChapters = selectedChapters
        .filter((ch) => !ch.includes("সকল অধ্যায়"))
        .map((ch) =>
          ch.includes(" — ") ? ch.split(" — ").slice(1).join(" — ") : ch,
        );

      const chapterParam =
        specificChapters.length > 0
          ? `&chapter=${encodeURIComponent(specificChapters.join("||"))}`
          : "";

      const subjectQuery = selectedSubjects.map((s) => s.name).join("||");

      let fetchedList: any[] = [];

      const res = await fetch(
        `/api/teacher/questions?classGrade=${selectedClassGrade}&subject=${encodeURIComponent(
          subjectQuery,
        )}${chapterParam}&questionType=${encodeURIComponent(selectedType)}&limit=${requestedCount}`,
        { cache: "no-store" },
      );
      const data = await res.json();
      if (
        data.success &&
        Array.isArray(data.questions) &&
        data.questions.length > 0
      ) {
        fetchedList = data.questions.slice(0, requestedCount);
      } else if (selectedType === "MCQ" || selectedType === "COMBINED") {
        // Fallback: fetch directly from /api/quiz/questions across selected subjects
        const quizResults = await Promise.all(
          selectedSubjects.map((sub) =>
            fetch(
              `/api/quiz/questions?classGrade=${selectedClassGrade}&subject=${encodeURIComponent(
                sub.name,
              )}&category=subject`,
              { cache: "no-store" },
            )
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null),
          ),
        );
        const combinedQuizQs: any[] = [];
        quizResults.forEach((qr) => {
          if (Array.isArray(qr?.questions)) {
            combinedQuizQs.push(...qr.questions);
          }
        });
        if (combinedQuizQs.length > 0) {
          fetchedList = combinedQuizQs.slice(0, requestedCount);
        }
      }

      let finalMapped: QuestionItem[] = [];
      const isMathSub =
        combinedSubjectLabel.includes("গণিত") ||
        combinedSubjectLabel.toLowerCase().includes("math");

      if (selectedType === "CREATIVE") {
        if (fetchedList.length > 0) {
          const cqLimit = Math.max(1, Math.min(20, requestedCount <= 10 ? requestedCount : Math.round(requestedCount / 10) || 8));
          finalMapped = fetchedList.slice(0, cqLimit).map((q: any, i: number) => ({
            id: i + 1,
            questionType: "CREATIVE" as const,
            q: q.q || "",
            context: q.context || q.stem || undefined,
            opts: [],
            ans: 0,
            marks: typeof q.marks === "number" ? q.marks : 10,
            info: q.boardInfo || "সৃজনশীল",
            boardInfo: q.boardInfo || q.chapter || "সৃজনশীল প্রশ্ন",
            section: q.section || undefined,
            imageUrl: q.imageUrl || undefined,
            subQuestions: Array.isArray(q.subQuestions) && q.subQuestions.length > 0
              ? q.subQuestions
              : isMathSub
              ? [
                  { label: "ক", text: "জ্ঞানমূলক প্রশ্ন লিখুন।", marks: 2 },
                  { label: "খ", text: "অনুধাবনমূলক প্রশ্ন লিখুন।", marks: 4 },
                  { label: "গ", text: "প্রয়োগমূলক প্রশ্ন লিখুন।", marks: 4 },
                ]
              : [
                  { label: "ক", text: "জ্ঞানমূলক প্রশ্ন লিখুন।", marks: 1 },
                  { label: "খ", text: "অনুধাবনমূলক প্রশ্ন লিখুন।", marks: 2 },
                  { label: "গ", text: "প্রয়োগমূলক প্রশ্ন লিখুন।", marks: 3 },
                  { label: "ঘ", text: "উচ্চতর দক্ষতামূলক প্রশ্ন লিখুন।", marks: 4 },
                ],
          }));
          setLoadedQuestions(finalMapped);
          toast.success(
            `${toBnNum(finalMapped.length)}টি সৃজনশীল প্রশ্ন লোড হয়েছে!`,
            { id: "load-mcq" },
          );
        } else {
          const cqCount = Math.max(1, Math.min(10, Math.round(requestedCount / 10) || 3));
          const subName = combinedSubjectLabel || "নির্বাচিত বিষয়";
          const chName = combinedChapterLabel || "সকল অধ্যায়";
          finalMapped = Array.from({ length: cqCount }).map((_, idx) => ({
            id: Date.now() + idx,
            questionType: "CREATIVE" as const,
            q: "",
            context: `(${subName} — ${chName}) উদ্দীপক ${toBnNum(idx + 1)}: এখানে আপনার সৃজনশীল প্রশ্নের উদ্দীপক লিখুন অথবা JSON ফাইল ইম্পোর্ট করুন।`,
            opts: [],
            ans: 0,
            marks: 10,
            info: "সৃজনশীল",
            boardInfo: chName,
            subQuestions: isMathSub
              ? [
                  { label: "ক", text: "প্রশ্ন লিখুন।", marks: 2 },
                  { label: "খ", text: "প্রশ্ন লিখুন।", marks: 4 },
                  { label: "গ", text: "প্রশ্ন লিখুন।", marks: 4 },
                ]
              : [
                  { label: "ক", text: "জ্ঞানমূলক প্রশ্ন লিখুন।", marks: 1 },
                  { label: "খ", text: "অনুধাবনমূলক প্রশ্ন লিখুন।", marks: 2 },
                  { label: "গ", text: "প্রয়োগমূলক প্রশ্ন লিখুন।", marks: 3 },
                  { label: "ঘ", text: "উচ্চতর দক্ষতামূলক প্রশ্ন লিখুন।", marks: 4 },
                ],
          }));
          setLoadedQuestions(finalMapped);
          toast.success(
            `${toBnNum(finalMapped.length)}টি সৃজনশীল প্রশ্নপত্র তৈরি হয়েছে!`,
            { id: "load-mcq" },
          );
        }
      } else if (selectedType === "SHORT") {
        if (fetchedList.length > 0) {
          finalMapped = fetchedList.map((q: any, i: number) => ({
            id: i + 1,
            questionType: "SHORT" as const,
            q: q.q || q.context || "",
            opts: [],
            ans: 0,
            marks: typeof q.marks === "number" ? q.marks : 2,
            info: "সংক্ষিপ্ত",
            boardInfo: q.boardInfo || q.chapter || "সংক্ষিপ্ত প্রশ্ন",
            section: q.section || undefined,
            imageUrl: q.imageUrl || undefined,
          }));
          setLoadedQuestions(finalMapped);
          toast.success(
            `${toBnNum(finalMapped.length)}টি সংক্ষিপ্ত প্রশ্ন লোড হয়েছে!`,
            { id: "load-mcq" },
          );
        } else {
          const shortCount = Math.max(1, Math.min(15, Math.round(requestedCount / 2) || 5));
          const subName = combinedSubjectLabel || "নির্বাচিত বিষয়";
          finalMapped = Array.from({ length: shortCount }).map((_, idx) => ({
            id: Date.now() + idx,
            questionType: "SHORT" as const,
            q: `(${subName}) সংক্ষিপ্ত প্রশ্ন ${toBnNum(idx + 1)}: এখানে প্রশ্ন লিখুন অথবা JSON ইম্পোর্ট করুন।`,
            opts: [],
            ans: 0,
            marks: 2,
            info: "সংক্ষিপ্ত",
          }));
          setLoadedQuestions(finalMapped);
          toast.success(
            `${toBnNum(finalMapped.length)}টি সংক্ষিপ্ত প্রশ্নপত্র তৈরি হয়েছে!`,
            { id: "load-mcq" },
          );
        }
      } else {
        if (fetchedList.length > 0) {
          finalMapped = fetchedList.map((q: any, i: number) => ({
            id: i + 1,
            q: q.q,
            opts:
              q.options && q.options.length === 4
                ? q.options
                : ["ক", "খ", "গ", "ঘ"],
            ans: typeof q.ans === "number" ? q.ans : 0,
            context: q.context || q.stem || undefined,
            romanPoints: Array.isArray(q.romanPoints || q.items)
              ? q.romanPoints || q.items
              : undefined,
            questionType: q.questionType || "MCQ",
            imageUrl: q.imageUrl || undefined,
            subQuestions: Array.isArray(q.subQuestions) ? q.subQuestions : undefined,
            marks: typeof q.marks === "number" ? q.marks : undefined,
            section: q.section || undefined,
            info: q.boardInfo || "জ্ঞানমূলক",
            boardInfo: q.boardInfo || q.chapter || "বোর্ড স্ট্যান্ডার্ড",
            isImportant: i === 0 || i === 7,
          }));
        }

        if (selectedType === "COMBINED") {
          const subName = combinedSubjectLabel || "নির্বাচিত বিষয়";
          const chName = combinedChapterLabel || "সকল অধ্যায়";
          const hasCq = finalMapped.some((q) => q.questionType === "CREATIVE");
          const hasShort = finalMapped.some((q) => q.questionType === "SHORT");
          if (!hasCq) {
            finalMapped.push({
              id: Date.now() + 101,
              questionType: "CREATIVE" as const,
              q: "",
              context: `[সৃজনশীল অংশ] (${subName} — ${chName}) উদ্দীপক লিখুন বা এডিট করুন।`,
              opts: [],
              ans: 0,
              marks: 10,
              info: "সৃজনশীল",
              subQuestions: isMathSub
                ? [
                    { label: "ক", text: "প্রশ্ন লিখুন।", marks: 2 },
                    { label: "খ", text: "প্রশ্ন লিখুন।", marks: 4 },
                    { label: "গ", text: "প্রশ্ন লিখুন।", marks: 4 },
                  ]
                : [
                    { label: "ক", text: "জ্ঞানমূলক প্রশ্ন লিখুন।", marks: 1 },
                    { label: "খ", text: "অনুধাবনমূলক প্রশ্ন লিখুন।", marks: 2 },
                    { label: "গ", text: "প্রয়োগমূলক প্রশ্ন লিখুন।", marks: 3 },
                    { label: "ঘ", text: "উচ্চতর দক্ষতামূলক প্রশ্ন লিখুন।", marks: 4 },
                  ],
            });
          }
          if (!hasShort) {
            finalMapped.push({
              id: Date.now() + 102,
              questionType: "SHORT" as const,
              q: `[সংক্ষিপ্ত প্রশ্ন] (${subName}) এখানে সংক্ষিপ্ত প্রশ্ন লিখুন অথবা '+ ম্যানুয়াল প্রশ্ন যোগ করুন' থেকে নতুন প্রশ্ন ও ছবি যুক্ত করুন।`,
              opts: [],
              ans: 0,
              marks: 2,
              info: "সংক্ষিপ্ত",
            });
          }
        }

        if (finalMapped.length > 0) {
          setLoadedQuestions(finalMapped);
          toast.success(
            `${toBnNum(finalMapped.length)}টি প্রশ্ন সফলভাবে লোড হয়েছে!`,
            {
              id: "load-mcq",
            },
          );
        } else {
          setLoadedQuestions([]);
          toast.success(
            "প্রশ্নপত্র প্রস্তুত হয়েছে — প্রশ্ন ব্যাংক বা ম্যানুয়াল থেকে প্রশ্ন যুক্ত করুন!",
            {
              id: "load-mcq",
            },
          );
        }
      }

      // Auto-save this newly created question paper into Cloud Saved Papers (/api/teacher/my-questions)
      const newPaperId = `paper-${Date.now()}`;
      setGeneratedPaperId(newPaperId);
      const typeLabel =
        QUESTION_TYPES.find((t) => t.id === selectedType)?.label ||
        "বহুনির্বাচনী";
      const clsObj = NCTB_CLASSES.find((c) => c.grade === selectedClassGrade);

      fetch("/api/teacher/my-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: newPaperId,
          title:
            programName.trim() ||
            `${combinedSubjectLabel || "মডেল টেস্ট"} মডেল টেস্ট`,
          subject: combinedSubjectLabel,
          className: clsObj?.label || `${selectedClassGrade}ম শ্রেণি`,
          classGrade: selectedClassGrade,
          chapter: combinedChapterLabel || "",
          type: selectedType === "COMBINED" ? "সমন্বিত" : typeLabel,
          tag: combinedChapterLabel || `${clsObj?.shortName || ""} প্রশ্নপত্র`,
          institutionName: institution?.institutionName || "নীলফামারী ক্যাডেট একাডেমি",
          isPrivate: true,
          questions: finalMapped,
          questionCount: finalMapped.length,
        }),
      }).catch(() => {});
    } catch (err) {
      console.warn("Questions fetch error, falling back:", err);
      toast.success("প্রশ্নপত্র সফলভাবে তৈরি হয়েছে!", { id: "load-mcq" });
    } finally {
      setIsLoadingQuestions(false);
      setIsGenerated(true);
    }
  };

  // Filtered subjects for modal search
  const filteredSubjects = availableSubjects.filter(
    (s) =>
      s.name.toLowerCase().includes(subjectSearch.toLowerCase()) ||
      (s.code &&
        (s.code.includes(subjectSearch) ||
          toBnNum(s.code).includes(subjectSearch))),
  );

  const currentClassObj =
    NCTB_CLASSES.find((c) => c.grade === selectedClassGrade) || null;

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      {/* Breadcrumb / Top Bar */}
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          <Link
            href="/dashboard/teacher"
            className="hover:text-slate-800 transition-colors"
          >
            ড্যাশবোর্ড
          </Link>
          <span>/</span>
          <span className="text-slate-800">১ ক্লিকে প্রশ্ন তৈরী</span>
        </div>

        {isGenerated && (
          <button
            onClick={() => setIsGenerated(false)}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs transition-colors"
          >
            <FaArrowLeft className="w-3 h-3" />
            <span>ফর্মে ফিরে যান</span>
          </button>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MODE 1: QUESTION CONFIGURATION FORM
      ───────────────────────────────────────────────────────────── */}
      {!isGenerated ? (
        <div className="max-w-xl mx-auto space-y-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-3.5"
          >
            {/* Input 1: প্রোগ্রাম/পরীক্ষার নাম লিখুন * */}
            <div>
              <input
                type="text"
                required
                value={programName}
                onChange={(e) => setProgramName(e.target.value)}
                placeholder="প্রোগ্রাম/পরীক্ষার নাম লিখুন *"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 font-bangla"
              />
            </div>

            {/* Dropdown 2: শ্রেণি / স্তর (Dynamic Website NCTB Classes) */}
            <div className="relative">
              <select
                value={selectedClassGrade ?? ""}
                onChange={(e) => handleClassChange(e.target.value)}
                required
                className={`w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white appearance-none pr-10 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 font-bangla cursor-pointer ${
                  selectedClassGrade
                    ? "font-bold text-slate-800"
                    : "font-medium text-slate-400"
                }`}
              >
                <option value="" disabled>
                  শ্রেণি নির্বাচন করুন *
                </option>
                {NCTB_CLASSES.map((c) => (
                  <option
                    key={c.id}
                    value={c.grade}
                    className="text-slate-800 font-bold"
                  >
                    {c.label}
                  </option>
                ))}
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                <FaChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Selector 3: বিষয় (এক বা একাধিক বিষয় সিলেক্ট করা যাবে) */}
            <div
              onClick={handleOpenSubjectModal}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white cursor-pointer hover:border-slate-400 flex items-center justify-between gap-2 transition-colors group font-bangla"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1 flex-wrap">
                {selectedSubjects.length === 0 ? (
                  <span className="font-semibold text-slate-400">
                    বিষয় নির্বাচন করুন (১ বা একাধিক)
                  </span>
                ) : selectedSubjects.length === 1 ? (
                  <>
                    <SubjectIconBadge
                      subjectName={primarySubject!.name}
                      size="sm"
                    />
                    <span className="font-bold text-slate-900 truncate">
                      {primarySubject!.name}
                    </span>
                  </>
                ) : (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold shrink-0">
                      {toBnNum(selectedSubjects.length)}টি বিষয়
                    </span>
                    {selectedSubjects.map((sub) => (
                      <span
                        key={sub.name}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
                      >
                        <span>{sub.name}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSubjects((prev) =>
                              prev.filter((item) => item.name !== sub.name),
                            );
                          }}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="সরান"
                        >
                          <FaXmark className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="text-xs text-blue-600 font-medium shrink-0 group-hover:underline">
                পরিবর্তন
              </span>
            </div>

            {/* Selector 4: অধ্যায় with Expand Modal Trigger */}
            <div
              onClick={handleOpenChapterModal}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white cursor-pointer hover:border-slate-400 flex items-center justify-between gap-2 transition-colors group font-bangla"
            >
              <span
                className={`font-semibold truncate ${
                  selectedChapters.length > 0
                    ? "text-slate-900 font-bold"
                    : "text-slate-400"
                }`}
              >
                {selectedChapters.length === 0
                  ? "অধ্যায় নির্বাচন করুন"
                  : selectedChapters.length === 1
                    ? selectedChapters[0]
                    : `${toBnNum(selectedChapters.length)}টি অধ্যায় নির্বাচিত`}
              </span>
              <span className="text-xs text-blue-600 font-medium shrink-0 group-hover:underline">
                পরিবর্তন
              </span>
            </div>

            {/* Row: টাইপ Dropdown + Number Input */}
            <div className="grid grid-cols-12 gap-3 items-start font-bangla">
              {/* Left (7 cols): টাইপ Dropdown */}
              <div className="col-span-7 relative">
                <select
                  value={selectedType}
                  onChange={(e) => {
                    setSelectedType(e.target.value);
                    if (e.target.value) setShowTypeError(false);
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm font-medium bg-white appearance-none pr-9 focus:outline-hidden ${
                    showTypeError
                      ? "border-red-400 ring-1 ring-red-400"
                      : "border-slate-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500"
                  }`}
                >
                  {QUESTION_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                  <FaChevronDown className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Right (5 cols): Number input default 30 */}
              <div className="col-span-5">
                <input
                  type="number"
                  min={5}
                  max={100}
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(Number(e.target.value))}
                  placeholder="প্রশ্ন সংখ্যা / পূর্ণমান"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            {/* Validation text */}
            {(!selectedType || showTypeError) && (
              <p className="text-xs font-semibold text-red-500 pt-0.5 font-bangla">
                টাইপ সিলেক্ট করুন
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoadingQuestions}
              className="w-full py-3.5 bg-[#772B91] hover:bg-slate-800 active:scale-98 text-white font-bold text-base rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 font-bangla disabled:opacity-75"
            >
              {isLoadingQuestions ? (
                <>
                  <FaSpinner className="w-4 h-4 animate-spin" />
                  <span>প্রশ্ন প্রস্তুত হচ্ছে...</span>
                </>
              ) : (
                <span>প্রশ্ন তৈরী করুন</span>
              )}
            </button>

            {/* 1-Click JSON Import (CQ & Short) */}
            <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => jsonFileInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold flex items-center justify-center gap-2 transition cursor-pointer font-bangla"
              >
                <FaFileCode className="w-4 h-4 text-emerald-700" />
                <span>JSON ফাইল থেকে ১-ক্লিকে সৃজনশীল / সংক্ষিপ্ত প্রশ্ন লোড ও সেভ করুন</span>
              </button>
              <input
                ref={jsonFileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  try {
                    const text = await file.text();
                    const parsed = JSON.parse(text);
                    toast.loading("JSON প্রশ্ন ইম্পোর্ট ও লোড হচ্ছে...", {
                      id: "json-import",
                    });
                    const res = await fetch("/api/teacher/questions", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(parsed),
                    });
                    const data = await res.json();
                    if (!res.ok) {
                      toast.error(data.error || "JSON ফাইল লোড করা যায়নি", {
                        id: "json-import",
                      });
                      return;
                    }
                    const importedList = Array.isArray(data.questions)
                      ? data.questions
                      : [];
                    if (importedList.length > 0) {
                      const mapped: QuestionItem[] = importedList.map(
                        (q: any, idx: number) => ({
                          id: idx + 1,
                          questionType: q.questionType || "CREATIVE",
                          q: q.q || "",
                          context: q.context || undefined,
                          opts: Array.isArray(q.options) ? q.options : [],
                          ans: typeof q.ans === "number" ? q.ans : 0,
                          marks: typeof q.marks === "number" ? q.marks : 10,
                          section: q.section || undefined,
                          info: q.boardInfo || "সৃজনশীল",
                          boardInfo: q.boardInfo || q.chapter || "JSON প্রশ্ন",
                          imageUrl: q.imageUrl || undefined,
                          subQuestions: Array.isArray(q.subQuestions)
                            ? q.subQuestions
                            : undefined,
                        }),
                      );
                      setLoadedQuestions(mapped);
                      setGeneratedPaperId(`paper-json-${Date.now()}`);
                      setIsGenerated(true);
                      toast.success(
                        `${toBnNum(mapped.length)}টি প্রশ্ন লোড ও ডেটাবেজে সেভ হয়েছে!`,
                        { id: "json-import" },
                      );
                    }
                  } catch {
                    toast.error("বৈধ JSON ফাইল নির্বাচন করুন!", {
                      id: "json-import",
                    });
                  }
                }}
              />
            </div>
          </form>
        </div>
      ) : (
        /* ─────────────────────────────────────────────────────────────
            MODE 2: GENERATED QUESTION PAPER FULL STUDIO EDITOR
        ───────────────────────────────────────────────────────────── */
        <QuestionStudio
          paperId={generatedPaperId}
          initialSubject={combinedSubjectLabel || "বাংলা ১ম পত্র"}
          initialSubjectCode={combinedSubjectCode}
          initialClass={currentClassObj?.label || ""}
          initialClassGrade={selectedClassGrade || 10}
          initialChapter={combinedChapterLabel}
          initialExamName={programName || "মডেল টেস্ট পরীক্ষা"}
          initialInstitution={institution?.institutionName || ""}
          initialQuestionCount={totalMarks || 30}
          initialQuestionType={
            selectedType === "SHORT"
              ? "CREATIVE"
              : (selectedType as "MCQ" | "CREATIVE" | "COMBINED") || "MCQ"
          }
          initialQuestions={loadedQuestions}
          onBack={() => setIsGenerated(false)}
        />
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 1: বিষয় সিলেক্ট করুন (NCTB Dynamic Subject Selector)
      ───────────────────────────────────────────────────────────── */}
      {isSubjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-scaleUp flex flex-col max-h-[85vh]">
            {/* Top Mac-style Window Header */}
            <div className="bg-[#f3f4f6] px-4 py-3 border-b border-slate-200 flex items-center justify-between select-none">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block shadow-2xs" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block shadow-2xs" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block shadow-2xs" />
              </div>

              <span className="font-bold text-xs sm:text-sm text-slate-700 tracking-wide font-bangla">
                বিষয় সিলেক্ট করুন{" "}
                {currentClassObj ? `(${currentClassObj.shortName})` : ""}
                {tempSubjectNames.length > 0 && (
                  <span className="ml-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                    {toBnNum(tempSubjectNames.length)}টি
                  </span>
                )}
              </span>

              <div className="flex items-center gap-2 text-[11px] font-bangla">
                <button
                  type="button"
                  onClick={() =>
                    setTempSubjectNames(
                      Array.from(
                        new Set([
                          ...tempSubjectNames,
                          ...filteredSubjects.map((s) => s.name),
                        ]),
                      ),
                    )
                  }
                  className="text-yellow-700 hover:underline font-bold cursor-pointer"
                >
                  সব সিলেক্ট
                </button>
                {tempSubjectNames.length > 0 && (
                  <>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => setTempSubjectNames([])}
                      className="text-rose-600 hover:underline font-bold cursor-pointer"
                    >
                      মুছুন
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Search Input & Group Filter Tabs (for SSC & HSC like /quiz) */}
            <div className="p-3 border-b border-slate-100 bg-white space-y-2.5">
              <div className="relative">
                <input
                  type="text"
                  value={subjectSearch}
                  onChange={(e) => setSubjectSearch(e.target.value)}
                  placeholder="বিষয় বা কোড দিয়ে খুঁজুন..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-hidden focus:border-emerald-600 font-bangla"
                />
                <FaMagnifyingGlass className="w-3 h-3 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>

              {hasGroupFilter && (
                <div className="flex flex-wrap items-center gap-1.5 font-bangla">
                  {(
                    [
                      "all",
                      "compulsory",
                      "science",
                      "humanities",
                      "commerce",
                    ] as GroupFilterOption[]
                  ).map((grp) => {
                    const active = selectedGroupFilter === grp;
                    return (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setSelectedGroupFilter(grp)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          active
                            ? "bg-yellow-600 text-white border-yellow-600 shadow-2xs"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {GROUP_LABELS[grp]}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Subjects List */}
            <div className="p-3 sm:p-4 overflow-y-auto space-y-1.5 flex-1">
              {filteredSubjects.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 font-bangla">
                  কোনো বিষয় পাওয়া যায়নি
                </div>
              ) : (
                filteredSubjects.map((sub) => {
                  const isSelected = tempSubjectNames.includes(sub.name);
                  return (
                    <div
                      key={`${sub.name}-${sub.code || ""}`}
                      onClick={() => toggleTempSubject(sub.name)}
                      className={`p-2.5 sm:p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-50/50 shadow-2xs"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SubjectIconBadge subjectName={sub.name} size="md" />
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 font-bangla truncate">
                            {sub.name}
                          </h4>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-bangla mt-0.5 flex-wrap">
                            {sub.code && (
                              <span>বিষয় কোড: {toBnNum(sub.code)}</span>
                            )}
                            {sub.group && (
                              <>
                                {sub.code && <span>•</span>}
                                <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                  {GROUP_LABELS[sub.group]}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <FaCheck className="w-3 h-3" />}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Actions */}
            <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 font-bangla">
              <button
                type="button"
                onClick={() => setIsSubjectModalOpen(false)}
                className="px-4 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleConfirmSubject}
                className="px-5 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white text-xs font-bold transition-colors shadow-2xs"
              >
                নিশ্চিত করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 2: অধ্যায় সিলেক্ট করুন (NCTB Chapter Selector)
      ───────────────────────────────────────────────────────────── */}
      {isChapterModalOpen && selectedSubjects.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-scaleUp flex flex-col max-h-[85vh]">
            {/* Top Mac-style Window Header */}
            <div className="bg-[#f3f4f6] px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block shadow-2xs" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block shadow-2xs" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block shadow-2xs" />
              </div>

              <span className="font-bold text-xs sm:text-sm text-slate-700 tracking-wide font-bangla truncate">
                অধ্যায় সিলেক্ট করুন ({combinedSubjectLabel})
              </span>
            </div>

            {/* Chapters List */}
            <div className="p-3 sm:p-4 overflow-y-auto space-y-1.5 flex-1">
              {isLoadingChapters && availableChapters.length === 0 ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500 font-bangla">
                  <FaSpinner className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                  <span>অধ্যায় লোড হচ্ছে...</span>
                </div>
              ) : (
                availableChapters.map((ch, idx) => {
                  const isSelected = tempChapters.includes(ch);
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleTempChapter(ch)}
                      className={`p-2.5 sm:p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between font-bangla ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-50/50 shadow-2xs"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                          {toBnNum(idx + 1)}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-slate-800">
                          {ch}
                        </span>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <FaCheck className="w-3 h-3" />}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Actions */}
            <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 font-bangla">
              <button
                type="button"
                onClick={() => setIsChapterModalOpen(false)}
                className="px-4 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleConfirmChapter}
                className="px-5 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white text-xs font-bold transition-colors shadow-2xs"
              >
                নিশ্চিত করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
