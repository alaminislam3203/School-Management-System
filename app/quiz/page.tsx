"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { recordStudyActivity } from "@/lib/recordStudyStreak";
import { saveMistakesToNotebook } from "@/lib/mistakeNotebook";
import {
  RawQuestion,
  SUBJECT_LIST,
  getStoredFreeQuestions,
  getStoredPaidQuestions,
  getStoredSubjectQuestions,
  toBengaliClass,
  toBengaliNumber,
  QuizPrices,
  DEFAULT_QUIZ_PRICES,
  getStoredQuizPrices,
  saveStoredQuizPrices,
  AcademicGroup,
  QuizSubjectItem,
  getSubjectsForClassAndGroup,
  QuizPackageItem,
  DEFAULT_QUIZ_PACKAGES,
  getStoredQuizPackages,
  saveStoredQuizPackages,
  normalizeQuizPackages,
  PackageUnlockScope,
  QuizCovers,
  DEFAULT_QUIZ_COVERS,
  getStoredQuizCovers,
  saveStoredQuizCovers,
} from "@/lib/defaultQuizData";
import {
  generateSubjectAliases,
  resolveSubjectCover,
} from "@/lib/subjectCoverResolver";
import {
  FaAward,
  FaCircleCheck,
  FaCircleXmark,
  FaGift,
  FaGem,
  FaRotateRight,
  FaCheck,
  FaLock,
  FaKey,
  FaGear,
  FaLayerGroup,
  FaStar,
  FaClock,
  FaFilter,
  FaBookOpen,
  FaUsers,
  FaClipboardList,
  FaUserGraduate,
  FaLockOpen,
  FaAtom,
  FaScroll,
  FaBriefcase,
  FaGlobe,
  FaGraduationCap,
  FaTrophy,
  FaMedal,
  FaXmark,
  FaCopy,
  FaPhone,
  FaArrowRight,
  FaUnlock,
  FaLightbulb,
} from "react-icons/fa6";
import { HiSparkles } from "react-icons/hi2";
import SubjectIconBadge from "@/components/quiz/SubjectIconBadge";
import { CustomExam } from "@/lib/quizExamStorage";
import { showConfirmToast } from "@/lib/confirmToast";

type QuizPaymentMethodType = "BKASH" | "NAGAD" | "ROCKET" | "UPAY";

interface QuizPaymentGatewayOption {
  id: QuizPaymentMethodType;
  name: string;
  englishName: string;
  badge: string;
  number: string;
  logo: string;
  borderColor: string;
  activeBg: string;
  activeText: string;
  badgeClass: string;
}

const QUIZ_PAYMENT_GATEWAYS: QuizPaymentGatewayOption[] = [
  {
    id: "BKASH",
    name: "বিকাশ",
    englishName: "bKash",
    badge: "বিকাশ পার্সোনাল",
    number: "01723464173",
    logo: "/assets/images/bkash.png",
    borderColor: "border-[#E2136E]",
    activeBg: "bg-pink-50/90",
    activeText: "text-[#E2136E]",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    id: "NAGAD",
    name: "নগদ",
    englishName: "Nagad",
    badge: "নগদ পার্সোনাল",
    number: "01723464173",
    logo: "/assets/images/nagad.png",
    borderColor: "border-[#F7941D]",
    activeBg: "bg-orange-50/90",
    activeText: "text-[#F7941D]",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    id: "ROCKET",
    name: "রকেট",
    englishName: "Rocket",
    badge: "রকেট পার্সোনাল",
    number: "01723464173",
    logo: "/assets/images/rocket.png",
    borderColor: "border-[#8C3494]",
    activeBg: "bg-purple-50/90",
    activeText: "text-[#8C3494]",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
  },
  {
    id: "UPAY",
    name: "উপায়",
    englishName: "Upay",
    badge: "উপায় পার্সোনাল",
    number: "01723464173",
    logo: "/assets/images/upay.png",
    borderColor: "border-[#005696]",
    activeBg: "bg-blue-50/90",
    activeText: "text-[#005696]",
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
  },
];

interface QuizResultItem {
  id: string;
  name: string;
  classGrade: number;
  subject: string;
  score: number;
  total: number;
  percentage: number;
  medal: string;
  date: string;
}

export interface UserQuizPurchase {
  id: string;
  trxId: string;
  amount: number;
  paymentMethod: string;
  senderPhone?: string | null;
  status: string;
  note?: string | null;
  createdAt: string;
  pdf?: {
    id: string;
    title: string;
    classGrade: number;
    subject: string;
    price: number;
  } | null;
  scope?: "single_class" | "single_subject" | "all_classes";
  targetClass?: number;
  targetSubject?: string | null;
  packageName?: string;
}

function optimizeCoverUrl(url: string, width = 360): string {
  if (!url || typeof url !== "string") return "";
  if (url.includes("cloudinary.com") && url.includes("/upload/")) {
    const parts = url.split("/upload/");
    const base = parts[0] + "/upload/";
    const after = parts[1].replace(
      /^(?:f_auto,q_auto(?:[:a-z]+)?,w_\d+,c_[a-z]+\/)+/,
      "",
    );
    return `${base}f_auto,q_auto:eco,w_${width},c_limit/${after}`;
  }
  return url;
}

function SubjectCoverCard({
  cover,
  subjectName,
  icon,
}: {
  cover: string;
  subjectName: string;
  icon?: string;
}) {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoading(true);
    setFailed(false);
  }, [cover]);

  const optimizedUrl = useMemo(() => optimizeCoverUrl(cover, 360), [cover]);

  if (!cover || failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-slate-800 to-slate-900 text-white relative select-none">
        <div className="text-3xl mb-2 transition-transform group-hover:scale-110">
          {icon || "📚"}
        </div>
        <span className="text-xs font-black tracking-wide line-clamp-2">
          {subjectName}
        </span>
        <span className="text-[10px] text-amber-300 font-semibold mt-1">
          NCTB পাঠ্যবই
        </span>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-100">
      {loading && (
        <div className="absolute inset-0 bg-slate-200 animate-pulse flex items-center justify-center text-slate-400">
          <span className="text-2xl">{icon || "📚"}</span>
        </div>
      )}
      <img
        src={optimizedUrl}
        alt={subjectName}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoading(false)}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ${
          loading ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}

const QUIZ_CLASS_TABS = [
  { key: 4, grades: [4], label: "৪র্থ শ্রেণি", badge: null },
  { key: 5, grades: [5], label: "৫ম শ্রেণি", badge: null },
  { key: 6, grades: [6], label: "৬ষ্ঠ শ্রেণি", badge: null },
  { key: 7, grades: [7], label: "৭ম শ্রেণি", badge: null },
  { key: 8, grades: [8], label: "৮ম শ্রেণি", badge: null },
  { key: 10, grades: [9, 10], label: "৯ম-১০ম শ্রেণি", badge: "SSC" },
  { key: 12, grades: [11, 12], label: "একাদশ-দ্বাদশ", badge: "HSC" },
];

export default function QuizPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const requireLoginForQuiz = (customMsg?: string, targetUrl?: string) => {
    toast.error(
      customMsg || "পেমেন্ট করতে অনুগ্রহ করে আগে আপনার অ্যাকাউন্টে লগইন করুন!",
    );
    const dest = targetUrl || "/quiz";
    router.push(`/login?callbackUrl=${encodeURIComponent(dest)}`);
  };

  // Navigation / Filter States
  const [selectedClass, setSelectedClass] = useState<number | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<AcademicGroup>("science");
  const [selectedSubject, setSelectedSubject] =
    useState<string>("বাংলা ১ম পত্র");

  const currentSubjects = useMemo(() => {
    if (!selectedClass) return [];
    try {
      if (typeof getSubjectsForClassAndGroup === "function") {
        const list = getSubjectsForClassAndGroup(selectedClass, selectedGroup);
        if (Array.isArray(list) && list.length > 0) return list;
      }
    } catch {}
    return [];
  }, [selectedClass, selectedGroup]);

  // Subject Question Summary State (Fetched from API for live badges)
  const [subjectCounts, setSubjectCounts] = useState<Record<string, number>>(
    {},
  );
  const [isLoadingCounts, setIsLoadingCounts] = useState<boolean>(false);

  // Active Quiz State
  const [isTestActive, setIsTestActive] = useState<boolean>(false);
  const [activeTestTitle, setActiveTestTitle] = useState<string>("");
  const [activeTestSubtitle, setActiveTestSubtitle] = useState<string>("");
  const [activeTestBadge, setActiveTestBadge] = useState<string>("");
  const [activeQuestions, setActiveQuestions] = useState<RawQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number>
  >({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Live Timer State (in seconds)
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [totalTime, setTotalTime] = useState<number>(0);

  // Review Filter after submission: "all" | "wrong" | "correct" | "unanswered"
  const [reviewFilter, setReviewFilter] = useState<
    "all" | "wrong" | "correct" | "unanswered"
  >("all");

  // Student Identity
  const [studentNameInput, setStudentNameInput] = useState<string>("");
  const [studentRollInput, setStudentRollInput] = useState<string>("");

  // Custom Live Exams State
  const [customExams, setCustomExams] = useState<CustomExam[]>([]);
  const [loadingCustomExams, setLoadingCustomExams] = useState<boolean>(false);
  const [activeCustomExamId, setActiveCustomExamId] = useState<string | null>(
    null,
  );
  const [examCodeModalOpen, setExamCodeModalOpen] = useState<boolean>(false);
  const [targetExamForCode, setTargetExamForCode] = useState<CustomExam | null>(
    null,
  );
  const [inputExamCode, setInputExamCode] = useState<string>("");

  // Leaderboard / Result Board State
  const [resultsList, setResultsList] = useState<QuizResultItem[]>([]);

  // Unlocked Paid Tests (persisted in localStorage)
  const [unlockedClasses, setUnlockedClasses] = useState<number[]>([]);
  const [unlockedSubjects, setUnlockedSubjects] = useState<string[]>([]);
  const [hasVipAll, setHasVipAll] = useState<boolean>(false);

  // Dynamic Quiz Pricing State (SSR safe: defaults match between server and client initially)
  const [quizPrices, setQuizPrices] = useState<QuizPrices>(DEFAULT_QUIZ_PRICES);
  const [quizPackages, setQuizPackages] = useState<QuizPackageItem[]>(
    DEFAULT_QUIZ_PACKAGES,
  );
  const [quizCovers, setQuizCovers] = useState<QuizCovers>(DEFAULT_QUIZ_COVERS);

  // Payment / Unlock Modal
  const [paymentModalOpen, setPaymentModalOpen] = useState<boolean>(false);
  const [paymentTargetClass, setPaymentTargetClass] = useState<number>(6);
  const [paymentTargetSubject, setPaymentTargetSubject] =
    useState<string>("বাংলা");
  const [paymentPackageName, setPaymentPackageName] =
    useState<string>("Paid Model Test");
  const [paymentAmount, setPaymentAmount] = useState<number>(50);
  const [selectedPackageScope, setSelectedPackageScope] =
    useState<PackageUnlockScope>("single_class");
  const [accessCodeInput, setAccessCodeInput] = useState<string>("");
  const [senderPhoneInput, setSenderPhoneInput] = useState<string>("");
  const [selectedPaymentGateway, setSelectedPaymentGateway] =
    useState<QuizPaymentMethodType>("BKASH");
  const [unlockSuccessMsg, setUnlockSuccessMsg] = useState<string>("");
  const [userPurchases, setUserPurchases] = useState<UserQuizPurchase[]>([]);
  const [submittingPayment, setSubmittingPayment] = useState<boolean>(false);

  const fetchUserQuizPurchases = async () => {
    if (!session?.user) return;
    try {
      const res = await fetch("/api/quiz/purchases", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.purchases)) {
        setUserPurchases(data.purchases);

        // Detect approved purchases and unlock corresponding tests automatically
        const approvedClasses: number[] = [];
        const approvedSubjects: string[] = [];
        let isVipActive = false;

        data.purchases.forEach((pur: UserQuizPurchase) => {
          if (pur.status === "APPROVED") {
            const isVip =
              pur.scope === "all_classes" ||
              pur.packageName?.toLowerCase().includes("vip") ||
              pur.pdf?.title?.toLowerCase().includes("vip") ||
              pur.note?.toLowerCase().includes("all_classes") ||
              pur.note?.toLowerCase().includes("vip");

            if (isVip) {
              isVipActive = true;
              // Full VIP unlocks ALL classes in system: 4, 5, 6, 7, 8, 9, 10, 11, 12
              [4, 5, 6, 7, 8, 9, 10, 11, 12].forEach((c) => {
                if (!approvedClasses.includes(c)) approvedClasses.push(c);
              });
            } else if (pur.scope === "single_class" && pur.targetClass) {
              if (!approvedClasses.includes(pur.targetClass)) {
                approvedClasses.push(pur.targetClass);
              }
            } else if (
              pur.scope === "single_subject" &&
              pur.targetClass &&
              pur.targetSubject
            ) {
              approvedSubjects.push(`${pur.targetClass}_${pur.targetSubject}`);
            }
          }
        });

        // Directly set to approved classes & subjects from live database (allows relocking when reverted to PENDING)
        setHasVipAll(isVipActive);
        setUnlockedClasses(approvedClasses);
        setUnlockedSubjects(approvedSubjects);

        if (session?.user?.id) {
          try {
            localStorage.setItem(
              `sn_has_vip_${session.user.id}`,
              isVipActive ? "true" : "false",
            );
            localStorage.setItem(
              `sn_unlocked_classes_${session.user.id}`,
              JSON.stringify(approvedClasses),
            );
            localStorage.setItem(
              `sn_unlocked_subjects_${session.user.id}`,
              JSON.stringify(approvedSubjects),
            );
          } catch {}
        }
      }
    } catch {}
  };

  useEffect(() => {
    if (session?.user) {
      fetchUserQuizPurchases();
    }
  }, [session?.user]);

  // Live polling: poll every 5 seconds so Admin status updates (Approve / Pending / Reject) reflect immediately in real time
  useEffect(() => {
    if (!session?.user) return;

    const timer = setInterval(() => {
      fetchUserQuizPurchases();
    }, 5000);

    return () => clearInterval(timer);
  }, [session?.user]);

  const handleCopyNumber = (num: string, name: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(num);
        toast.success(`${name} নম্বর (${num}) সফলভাবে কপি করা হয়েছে!`);
      }
    } catch {
      toast.success(`${name} নম্বর: ${num}`);
    }
  };

  // Subjects available for currently selected target class in payment modal
  const targetClassSubjects = useMemo(() => {
    try {
      if (typeof getSubjectsForClassAndGroup === "function") {
        const list = getSubjectsForClassAndGroup(paymentTargetClass, "all");
        if (Array.isArray(list) && list.length > 0) return list;
      }
    } catch {}
    return [];
  }, [paymentTargetClass]);

  useEffect(() => {
    if (targetClassSubjects.length > 0) {
      if (!targetClassSubjects.some((s) => s.name === paymentTargetSubject)) {
        setPaymentTargetSubject(targetClassSubjects[0].name);
      }
    }
  }, [targetClassSubjects, paymentTargetSubject]);

  // Refs for scrolling
  const testAreaRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const subjectModelTestRef = useRef<HTMLDivElement>(null);

  // Smooth scroll to subject model test section on class selection
  const handleSelectClass = (cls: number) => {
    setSelectedClass(cls);
    setTimeout(() => {
      subjectModelTestRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 120);
  };

  // Hydrate and fetch latest prices and packages safely after mount
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const cls = params.get("class") || params.get("classGrade");
        if (cls) {
          let parsed: number | null = null;
          if (cls.includes("11") || cls.includes("12")) parsed = 12;
          else if (cls.includes("9") || cls.includes("10")) parsed = 10;
          else {
            const num = parseInt(cls.replace(/\D/g, ""), 10);
            if (num >= 4 && num <= 12) parsed = num;
          }
          if (parsed !== null) {
            setSelectedClass(parsed);
            setTimeout(() => {
              const el = document.getElementById("subject-model-tests-section");
              if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }, 350);
          }
        }
      }
    } catch {}

    try {
      const stored = getStoredQuizPrices();
      if (stored) {
        setQuizPrices(stored);
      }
    } catch {}

    try {
      const storedPkgs = getStoredQuizPackages();
      if (storedPkgs && storedPkgs.length > 0) {
        setQuizPackages(storedPkgs);
      }
    } catch {}

    fetch("/api/quiz/prices")
      .then((res) => res.json())
      .then((data) => {
        if (data?.prices) {
          setQuizPrices(data.prices);
          saveStoredQuizPrices(data.prices);
        }
      })
      .catch(() => {});

    fetch("/api/quiz/packages")
      .then((res) => res.json())
      .then((data) => {
        if (data?.packages && Array.isArray(data.packages)) {
          const normalized = normalizeQuizPackages(data.packages);
          setQuizPackages(normalized);
          saveStoredQuizPackages(normalized);
        }
      })
      .catch(() => {});

    // Clean legacy corrupted storage to prevent browser cache leaks on mobile & desktop
    try {
      localStorage.removeItem("sn_quiz_covers");
      localStorage.removeItem("sn_quiz_covers_v1");
      localStorage.removeItem("sn_quiz_covers_v2");
    } catch {}

    try {
      const storedCovers = getStoredQuizCovers();
      if (storedCovers) {
        setQuizCovers(storedCovers);
      }
    } catch {}

    // Live sync quiz covers and individual subject book covers together via Promise.all
    Promise.all([
      fetch("/api/quiz/covers")
        .then((res) => res.json())
        .catch(() => ({ covers: null })),
      fetch("/api/subjects")
        .then((res) => res.json())
        .catch(() => ({ subjects: [] })),
    ])
      .then(([coversData, subjectsData]) => {
        const baseCovers =
          coversData?.covers || getStoredQuizCovers() || DEFAULT_QUIZ_COVERS;
        const mergedSubjects: Record<string, string> = {
          ...(baseCovers.subjects || {}),
        };

        if (subjectsData?.subjects && Array.isArray(subjectsData.subjects)) {
          subjectsData.subjects.forEach((s: any) => {
            if (s.coverImage && s.classGrade) {
              const classPrefix = `${s.classGrade}_`;

              // 1. Strict Index by Subject Code (Bengali & English digits)
              if (s.subjectCode) {
                const rawCode = String(s.subjectCode).trim();
                const bnCode = rawCode.replace(
                  /\d/g,
                  (d) => "০১২৩৪৫৬৭৮৯"[Number(d)],
                );
                const enCode = rawCode.replace(/[০-৯]/g, (d) =>
                  String("০১২৩৪৫৬৭৮৯".indexOf(d)),
                );
                mergedSubjects[`${classPrefix}code_${rawCode}`] = s.coverImage;
                mergedSubjects[`${classPrefix}code_${bnCode}`] = s.coverImage;
                mergedSubjects[`${classPrefix}code_${enCode}`] = s.coverImage;
                mergedSubjects[`${classPrefix}${rawCode}`] = s.coverImage;
                mergedSubjects[`${classPrefix}${bnCode}`] = s.coverImage;
                mergedSubjects[`${classPrefix}${enCode}`] = s.coverImage;
              }

              // 2. Strict Index by Subject Name & Canonical Aliases
              const allAliases = generateSubjectAliases(
                s.classGrade,
                s.subjectName,
                s.bookTitle,
              );
              allAliases.forEach((aliasKey) => {
                const scopedKey = aliasKey.startsWith(classPrefix)
                  ? aliasKey
                  : `${classPrefix}${aliasKey}`;
                mergedSubjects[scopedKey] = s.coverImage;
              });

              mergedSubjects[`${classPrefix}${s.subjectName}`] = s.coverImage;
              mergedSubjects[
                `${classPrefix}${s.subjectName.split(" (")[0].trim()}`
              ] = s.coverImage;
            }
          });
        }

        const finalCovers: QuizCovers = {
          classes: { ...(baseCovers.classes || {}) },
          subjects: mergedSubjects,
        };

        setQuizCovers(finalCovers);
        saveStoredQuizCovers(finalCovers);
      })
      .catch(() => {});
  }, []);

  // Fetch dynamic question counts for the currently selected class
  useEffect(() => {
    if (!selectedClass) {
      setSubjectCounts({});
      setIsLoadingCounts(false);
      return;
    }
    setIsLoadingCounts(true);
    fetch(`/api/quiz/questions?classGrade=${selectedClass}&action=summary`, {
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.summary && typeof data.summary === "object") {
          setSubjectCounts(data.summary);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingCounts(false));
  }, [selectedClass]);

  // Aggregate total question count for active class
  const totalQuestionsInClass = useMemo(() => {
    const sum = Object.values(subjectCounts).reduce(
      (acc, curr) => acc + (Number(curr) || 0),
      0,
    );
    return sum > 0 ? sum : 350;
  }, [subjectCounts]);

  // Fetch active custom exams for the selected class
  useEffect(() => {
    if (!selectedClass) {
      setCustomExams([]);
      setLoadingCustomExams(false);
      return;
    }
    setLoadingCustomExams(true);
    fetch(
      `/api/quiz/custom-exams?classGrade=${selectedClass}&activeOnly=true`,
      {
        cache: "no-store",
      },
    )
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.exams)) {
          setCustomExams(data.exams);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingCustomExams(false));
  }, [selectedClass]);

  // Fetch live centralized leaderboard submissions
  const loadLiveLeaderboard = () => {
    const url = selectedClass
      ? `/api/quiz/submissions?classGrade=${selectedClass}`
      : `/api/quiz/submissions`;
    fetch(url, {
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.submissions) && data.submissions.length > 0) {
          const mapped: QuizResultItem[] = data.submissions.map((s: any) => ({
            id: s.id,
            name: s.rollNumber
              ? `${s.studentName} (রোল: ${s.rollNumber})`
              : s.studentName,
            classGrade: s.classGrade,
            subject: s.examTitle || s.subject,
            score: s.score,
            total: s.total,
            percentage: s.percentage,
            medal: s.medal || "⭐ Top 10",
            date: new Date(s.submittedAt).toLocaleDateString("bn-BD", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
          }));
          setResultsList(mapped);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadLiveLeaderboard();
  }, [selectedClass]);

  // Load persisted results and user-specific unlocked classes on mount
  useEffect(() => {
    try {
      const storedResults = localStorage.getItem("sn_quiz_results");
      if (storedResults) {
        setResultsList(JSON.parse(storedResults));
      }

      const storedName = localStorage.getItem("sn_student_quiz_name");
      if (storedName) {
        setStudentNameInput(storedName);
      }

      const storedRoll = localStorage.getItem("sn_student_quiz_roll");
      if (storedRoll) {
        setStudentRollInput(storedRoll);
      }

      // Remove old global unscoped storage to prevent leaks across students
      try {
        localStorage.removeItem("sn_unlocked_classes");
        localStorage.removeItem("sn_unlocked_subjects");
      } catch {}

      if (session?.user?.id) {
        const userVipKey = `sn_has_vip_${session.user.id}`;
        const storedVip = localStorage.getItem(userVipKey);
        if (storedVip === "true") {
          setHasVipAll(true);
        } else {
          setHasVipAll(false);
        }

        const userUnlockedKey = `sn_unlocked_classes_${session.user.id}`;
        const storedUnlocked = localStorage.getItem(userUnlockedKey);
        if (storedUnlocked) {
          setUnlockedClasses(JSON.parse(storedUnlocked));
        } else {
          setUnlockedClasses([]);
        }

        const userSubKey = `sn_unlocked_subjects_${session.user.id}`;
        const storedSub = localStorage.getItem(userSubKey);
        if (storedSub) {
          setUnlockedSubjects(JSON.parse(storedSub));
        } else {
          setUnlockedSubjects([]);
        }
      } else {
        setHasVipAll(false);
        setUnlockedClasses([]);
        setUnlockedSubjects([]);
      }

      if (session?.user?.name && !storedName) {
        setStudentNameInput(session.user.name);
      }
      if ((session?.user as any)?.rollNumber && !storedRoll) {
        setStudentRollInput(String((session?.user as any)?.rollNumber));
      }

      // Check if URL has #leaderboard and scroll smoothly
      if (
        typeof window !== "undefined" &&
        window.location.hash === "#leaderboard"
      ) {
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 300);
      }
    } catch {}
  }, [session?.user?.id, session?.user?.name]);

  // Countdown Timer Effect
  useEffect(() => {
    if (!isTestActive || isSubmitted) return;

    if (timeLeft <= 0) {
      handleSubmitTest(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isTestActive, isSubmitted, timeLeft]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainderSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainderSecs.toString().padStart(2, "0")}`;
  };

  const scrollTo = (ref: React.RefObject<HTMLDivElement>) => {
    setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  // Start Free Test for a specific class (5-10) — Strictly Requires Login
  const handleStartFreeClassTest = async (classGrade: number) => {
    if (!session?.user) {
      requireLoginForQuiz();
      return;
    }
    setSelectedClass(classGrade);
    let questions = getStoredFreeQuestions(classGrade);

    try {
      const res = await fetch(
        `/api/quiz/questions?classGrade=${classGrade}&category=free`,
        { cache: "no-store" },
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.questions) && data.questions.length > 0) {
          questions = data.questions;
        }
      }
    } catch {}

    let displayQuestions = questions;
    if (questions.length > 25) {
      const shuffled = [...questions].sort(() => 0.5 - Math.random());
      displayQuestions = shuffled.slice(0, 25);
    }

    setActiveQuestions(displayQuestions);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setIsTestActive(true);
    setReviewFilter("all");
    setActiveTestTitle(
      `${toBengaliClass(classGrade)} শ্রেণি — অল-ইন-ওয়ান ফ্রি মডেল টেস্ট`,
    );
    setActiveTestSubtitle(
      "বোর্ড স্ট্যান্ডার্ড সকল বিষয়ের সমন্বয়ে ২৫টি গুরুত্বপূর্ণ MCQ",
    );
    setActiveTestBadge("Free Board Model Test");

    const secs = Math.max(10, Math.min(25, displayQuestions.length)) * 60;
    setTimeLeft(secs);
    setTotalTime(secs);

    scrollTo(testAreaRef);
  };

  // Start or open Paid Test — Strictly Requires Login & Purchase Verification
  const handleOpenPaidClassTest = (classGrade: number) => {
    const payUrl = `/payment?scope=single_class&class=${classGrade}&returnUrl=/quiz`;

    if (!session?.user) {
      requireLoginForQuiz(
        "পেমেন্ট সম্পন্ন করতে অনুগ্রহ করে আগে আপনার অ্যাকাউন্টে লগইন করুন!",
        payUrl,
      );
      return;
    }
    setSelectedClass(classGrade);
    const isUnlocked =
      hasVipAll ||
      unlockedClasses.includes(classGrade) ||
      session?.user?.role === "ADMIN";

    if (isUnlocked) {
      handleStartPaidAfterUnlock(classGrade);
    } else {
      router.push(payUrl);
    }
  };

  // Start Subject Test — Strictly Requires Login
  const handleStartSubjectTest = async (subjectName: string) => {
    if (!session?.user) {
      requireLoginForQuiz();
      return;
    }
    if (!selectedClass) {
      toast.error("অনুগ্রহ করে একটি শ্রেণি নির্বাচন করুন");
      return;
    }
    const targetClass = selectedClass;
    setSelectedSubject(subjectName);
    let questions = getStoredSubjectQuestions(targetClass, subjectName);

    try {
      const res = await fetch(
        `/api/quiz/questions?classGrade=${targetClass}&subject=${encodeURIComponent(
          subjectName,
        )}&category=subject`,
        { cache: "no-store" },
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.questions) && data.questions.length > 0) {
          questions = data.questions;
        }
      }
    } catch {}

    const totalBankCount = questions.length;
    let displayQuestions = questions;
    if (questions.length > 30) {
      const shuffled = [...questions].sort(() => 0.5 - Math.random());
      displayQuestions = shuffled.slice(0, 30);
    }

    setActiveQuestions(displayQuestions);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setIsTestActive(true);
    setReviewFilter("all");
    setActiveTestTitle(
      `${toBengaliClass(targetClass)} শ্রেণি — ${subjectName} বিষয়ভিত্তিক টেস্ট`,
    );
    setActiveTestSubtitle(
      totalBankCount > 30
        ? `মোট ${totalBankCount.toLocaleString("bn-BD")}টি প্রশ্নের ব্যাংক থেকে ৩০টি বাছাইকৃত প্রশ্ন`
        : `মোট ${totalBankCount}টি প্রশ্নের মডেল টেস্ট`,
    );
    setActiveTestBadge(subjectName);

    const secs = Math.max(10, Math.min(30, displayQuestions.length)) * 60;
    setTimeLeft(secs);
    setTotalTime(secs);

    scrollTo(testAreaRef);
  };

  // Submit Active Test
  const handleSubmitTest = (isAuto = false) => {
    let score = 0;
    const wrongList: {
      id: string;
      question: string;
      options: string[];
      correctAnswer: number;
      userAnswer: number;
      explanation?: string;
      subject: string;
      classGrade: number;
    }[] = [];

    activeQuestions.forEach((q, idx) => {
      const picked = selectedAnswers[idx];
      if (picked === q.ans) {
        score++;
      } else {
        wrongList.push({
          id: `${Date.now()}-${idx}`,
          question: q.q,
          options: q.options || [],
          correctAnswer: q.ans,
          userAnswer: typeof picked === "number" ? picked : -1,
          explanation: q.explanation,
          subject: activeTestTitle.split("—")[1]?.trim() || "মডেল টেস্ট",
          classGrade: selectedClass ?? 7,
        });
      }
    });

    if (wrongList.length > 0) {
      saveMistakesToNotebook(wrongList);
    }

    const total = activeQuestions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    setQuizScore(score);
    setIsSubmitted(true);
    setReviewFilter("all");

    // Determine Medal
    let medal = "Top 10";
    if (percentage === 100) medal = "Gold";
    else if (percentage >= 80) medal = "Silver";
    else if (percentage >= 60) medal = "Bronze";

    const finalStudentName =
      studentNameInput.trim() ||
      session?.user?.name ||
      `শিক্ষার্থী #${Math.floor(100 + Math.random() * 900)}`;

    const finalRoll =
      studentRollInput.trim() ||
      (session?.user as any)?.rollNumber ||
      undefined;

    if (studentNameInput.trim()) {
      try {
        localStorage.setItem("sn_student_quiz_name", studentNameInput.trim());
      } catch {}
    }
    if (studentRollInput.trim()) {
      try {
        localStorage.setItem("sn_student_quiz_roll", studentRollInput.trim());
      } catch {}
    }

    const newRecord: QuizResultItem = {
      id: String(Date.now()),
      name: finalRoll
        ? `${finalStudentName} (রোল: ${finalRoll})`
        : finalStudentName,
      classGrade: selectedClass ?? 7,
      subject: activeTestTitle.split("—")[1]?.trim() || "মডেল টেস্ট",
      score,
      total,
      percentage,
      medal,
      date: new Date().toLocaleDateString("bn-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    };

    const updated = [newRecord, ...resultsList].slice(0, 30);
    setResultsList(updated);
    try {
      localStorage.setItem("sn_quiz_results", JSON.stringify(updated));
    } catch {}

    void recordStudyActivity("quiz");

    // Save to centralized server API
    fetch("/api/quiz/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        examId: activeCustomExamId || "general_model_test",
        examTitle: activeTestTitle,
        classGrade: selectedClass ?? 7,
        subject: activeTestTitle.split("—")[1]?.trim() || "মডেল টেস্ট",
        studentName: finalStudentName,
        rollNumber: finalRoll,
        score,
        total,
        timeTakenSeconds: totalTime - timeLeft,
      }),
    })
      .then(() => loadLiveLeaderboard())
      .catch(() => {});

    if (!isAuto) {
      toast.success(`পরীক্ষা জমা দেওয়া হয়েছে! আপনার স্কোর: ${score}/${total}`);
    } else {
      setIsTestActive(false);
      toast.error(
        "সময় সমাপ্ত! আপনার উত্তরপত্র স্বয়ংক্রিয়ভাবে জমা নিয়ে পরীক্ষা ক্লোজ করা হয়েছে।",
        { duration: 5000 },
      );
    }
  };

  // Start Custom Exam Created by Admin
  const handleStartCustomExam = (exam: CustomExam) => {
    if (!session?.user) {
      requireLoginForQuiz();
      return;
    }

    if (exam.examCode && exam.examCode.trim()) {
      setTargetExamForCode(exam);
      setInputExamCode("");
      setExamCodeModalOpen(true);
      return;
    }

    launchCustomExam(exam);
  };

  const handleVerifyExamCodeAndStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetExamForCode) return;

    if (
      inputExamCode.trim().toUpperCase() !==
      targetExamForCode.examCode?.trim().toUpperCase()
    ) {
      toast.error("সঠিক অ্যাক্সেস কোড প্রদান করুন।");
      return;
    }

    setExamCodeModalOpen(false);
    launchCustomExam(targetExamForCode);
  };

  const launchCustomExam = async (exam: CustomExam) => {
    const loadingToastId = toast.loading("পরীক্ষার প্রশ্ন লোড হচ্ছে...");
    try {
      const res = await fetch(
        `/api/quiz/custom-exams?id=${encodeURIComponent(exam.id)}`,
        { cache: "no-store" },
      );
      const data = await res.json();
      toast.dismiss(loadingToastId);

      if (Array.isArray(data?.questions) && data.questions.length > 0) {
        setActiveCustomExamId(exam.id);
        setActiveQuestions(data.questions);
        setSelectedAnswers({});
        setIsSubmitted(false);
        setIsTestActive(true);
        setReviewFilter("all");
        setActiveTestTitle(exam.title);
        setActiveTestSubtitle(
          exam.subtitle ||
            `${toBengaliClass(exam.classGrade)} শ্রেণি — ${exam.subject} স্পেশাল টেস্ট`,
        );
        setActiveTestBadge(` ${exam.subject}`);

        const secs = (exam.durationMinutes || 20) * 60;
        setTimeLeft(secs);
        setTotalTime(secs);

        scrollTo(testAreaRef);
        toast.success(
          `"${exam.title}" শুরু হয়েছে! সময়: ${exam.durationMinutes} মিনিট`,
        );
      } else {
        toast.error("এই পরীক্ষার জন্য কোনো প্রশ্ন পাওয়া যায়নি।");
      }
    } catch {
      toast.dismiss(loadingToastId);
      toast.error("পরীক্ষা লোড করতে সমস্যা হয়েছে।");
    }
  };

  // Filtered Questions and Stats for Review
  const filteredReviewQuestions = useMemo(() => {
    const mapped = activeQuestions.map((q, idx) => ({
      ...q,
      originalIndex: idx,
    }));
    if (!isSubmitted || reviewFilter === "all") return mapped;
    return mapped.filter((item) => {
      const userSelected = selectedAnswers[item.originalIndex];
      const isAnswered = userSelected !== undefined;
      const isCorrect = isAnswered && userSelected === item.ans;
      if (reviewFilter === "wrong") return isAnswered && !isCorrect;
      if (reviewFilter === "correct") return isCorrect;
      if (reviewFilter === "unanswered") return !isAnswered;
      return true;
    });
  }, [activeQuestions, selectedAnswers, isSubmitted, reviewFilter]);

  const reviewStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    activeQuestions.forEach((q, idx) => {
      const userSelected = selectedAnswers[idx];
      if (userSelected === undefined) {
        unanswered++;
      } else if (userSelected === q.ans) {
        correct++;
      } else {
        wrong++;
      }
    });
    return { correct, wrong, unanswered, total: activeQuestions.length };
  }, [activeQuestions, selectedAnswers]);

  // Submit payment request to server for Admin Verification & Approval
  const handleVerifyUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) {
      requireLoginForQuiz();
      return;
    }

    const code = accessCodeInput.trim().toUpperCase();
    const phone = senderPhoneInput.trim();
    const activeGateway =
      QUIZ_PAYMENT_GATEWAYS.find((g) => g.id === selectedPaymentGateway) ||
      QUIZ_PAYMENT_GATEWAYS[0];

    if (!phone) {
      toast.error("অনুগ্রহ করে যে নম্বর থেকে টাকা পাঠিয়েছেন তা লিখুন।");
      return;
    }

    if (phone.length < 11) {
      toast.error("অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।");
      return;
    }

    // Valid TrxID check (minimum 6 characters)
    if (code.length < 6) {
      toast.error(
        `অনুগ্রহ করে ${activeGateway.name} থেকে পাওয়া সঠিক TrxID লিখুন (কমপক্ষে ৬ অক্ষর)।`,
      );
      return;
    }

    setSubmittingPayment(true);

    try {
      const res = await fetch("/api/quiz/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethod: activeGateway.id,
          senderPhone: phone,
          trxId: code,
          amount: paymentAmount,
          packageName: paymentPackageName,
          scope: selectedPackageScope,
          targetClass: paymentTargetClass,
          targetSubject:
            selectedPackageScope === "single_subject"
              ? paymentTargetSubject
              : null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "পেমেন্ট রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে");
      }

      if (data.purchase) {
        setUserPurchases((prev) => [
          data.purchase,
          ...prev.filter((p) => p.trxId !== data.purchase.trxId),
        ]);
      }

      setUnlockSuccessMsg(
        `পেমেন্ট রিকোয়েস্ট সফলভাবে অ্যাডমিন প্যানেলে পাঠানো হয়েছে! (TrxID: ${code}) — অ্যাডমিন স্টেটমেন্ট যাচাই করে অনুমোদন করার সাথে সাথে টেস্টটি আনলক হয়ে যাবে।`,
      );

      toast.success(
        `পেমেন্ট রিকোয়েস্ট জমা হয়েছে! অ্যাডমিন যাচাই করার পর টেস্ট আনলক হবে।`,
        { duration: 6000 },
      );

      await fetchUserQuizPurchases();

      setTimeout(() => {
        setPaymentModalOpen(false);
      }, 3500);
    } catch (err: any) {
      toast.error(err.message || "পেমেন্ট রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে");
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleStartPaidAfterUnlock = async (classGrade: number) => {
    let questions = getStoredPaidQuestions(classGrade);

    try {
      const res = await fetch(
        `/api/quiz/questions?classGrade=${classGrade}&category=paid`,
        { cache: "no-store" },
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.questions) && data.questions.length > 0) {
          questions = data.questions;
        }
      }
    } catch {}

    let displayQuestions = questions;
    if (questions.length > 30) {
      const shuffled = [...questions].sort(() => 0.5 - Math.random());
      displayQuestions = shuffled.slice(0, 30);
    }

    setActiveQuestions(displayQuestions);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setIsTestActive(true);
    setReviewFilter("all");
    setActiveTestTitle(
      `${toBengaliClass(classGrade)} শ্রেণি — প্রিমিয়াম মডেল টেস্ট`,
    );
    setActiveTestSubtitle(
      `বোর্ড স্ট্যান্ডার্ড সকল বিষয় থেকে বাছাইকৃত স্পেশাল ৩০টি প্রশ্ন`,
    );
    setActiveTestBadge("Premium Test");

    const secs = Math.max(10, Math.min(30, displayQuestions.length)) * 60;
    setTimeLeft(secs);
    setTotalTime(secs);

    scrollTo(testAreaRef);
  };

  // Clear Leaderboard
  const handleClearResults = () => {
    showConfirmToast({
      title: "লিডারবোর্ড পরিষ্কার করবেন?",
      message: "আপনি কি রেজাল্ট বোর্ডের সকল ফলাফল পরিষ্কার করতে চান?",
      confirmText: "হ্যাঁ, পরিষ্কার করুন",
      cancelText: "বাতিল",
      onConfirm: () => {
        setResultsList([]);
        try {
          localStorage.removeItem("sn_quiz_results");
        } catch {}
        toast.success("রেজাল্ট বোর্ড সফলভাবে পরিষ্কার করা হয়েছে।");
      },
    });
  };

  return (
    <div className="space-y-8 sm:space-y-12 pb-16">
      {/* ─────────────────────────────────────────────────────────────
          1. LIVE QUIZ STATS & ANALYTICS STRIP
      ───────────────────────────────────────────────────────────── */}
      <section className="space-y-3 sm:space-y-4">
        {/* Top Compact Info & Student Capsule Bar (Same balanced layout on mobile & desktop, scaled down) */}
        <div className="bg-gradient-to-r from-[#0A1E3C] via-[#0F2C59] to-[#1A0E2A] text-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-7 shadow-xl border border-slate-700/40 relative overflow-hidden">
          {/* Subtle Glows */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#0d6efd]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-5">
            {/* Title & Badge */}
            <div className="space-y-1 sm:space-y-2">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-bold text-amber-300">
                <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-emerald-500"></span>
                </span>
                <HiSparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
                <span>ডিজিটাল মডেল টেস্ট ২০২৬ • লাইভ সেশন</span>
              </div>

              <h1 className="text-base sm:text-2xl md:text-3xl font-black text-white tracking-tight">
                অনলাইন কুইজ ও মডেল টেস্ট হাব
              </h1>

              <p className="text-[10px] sm:text-xs md:text-sm text-slate-300 font-medium max-w-xl leading-relaxed">
                চতুর্থ থেকে দ্বাদশ শ্রেণির অধ্যায়ভিত্তিক প্রস্তুতি, ইনস্ট্যান্ট
                অটো রেজাল্ট, সঠিক উত্তরের ব্যাখ্যা ও রিয়েলটাইম মেধা মূল্যায়ন।
              </p>
            </div>

            {/* Quick Student Bar & Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 bg-white/5 backdrop-blur-md p-1.5 sm:p-3 rounded-xl sm:rounded-2xl border border-white/10 shrink-0 self-stretch sm:self-auto justify-between sm:justify-start">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="relative w-28 sm:w-40">
                  <input
                    type="text"
                    value={studentNameInput}
                    onChange={(e) => setStudentNameInput(e.target.value)}
                    placeholder="আপনার নাম..."
                    className="w-full bg-white/10 border border-white/20 focus:border-[#C8102E] rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs text-white placeholder-slate-400 outline-none transition"
                  />
                </div>
                <div className="relative w-14 sm:w-24">
                  <input
                    type="text"
                    value={studentRollInput}
                    onChange={(e) => setStudentRollInput(e.target.value)}
                    placeholder="রোল"
                    className="w-full bg-white/10 border border-white/20 focus:border-[#C8102E] rounded-lg sm:rounded-xl px-1.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs text-white placeholder-slate-400 outline-none font-mono text-center transition"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollTo(resultsRef)}
                  className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-[10px] sm:text-xs shadow-md transition active:scale-95 flex items-center justify-center gap-1 cursor-pointer shrink-0"
                >
                  <FaAward className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-950" />
                  <span className="hidden xs:inline sm:inline">লিডারবোর্ড</span>
                </button>

                {session?.user?.role === "ADMIN" && (
                  <Link
                    href="/admin?tab=mcqQuiz"
                    className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 font-bold text-[10px] sm:text-xs border border-amber-400/30 transition flex items-center gap-1 shrink-0"
                  >
                    <FaGear className="w-3 h-3 text-amber-400" />
                    <span className="hidden xs:inline sm:inline">অ্যাডমিন</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 4 Interactive Live Stats Cards in a single scaled-down 4-col strip */}
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {/* Stat 1: Total Question Bank */}
          <div className="bg-white rounded-xl sm:rounded-3xl p-2.5 sm:p-5 border border-slate-200/90 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 mb-1 sm:mb-3">
              <span className="w-6 h-6 sm:w-10 sm:h-10 rounded-lg sm:rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xs sm:text-base group-hover:scale-110 transition-transform">
                <FaBookOpen />
              </span>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100 hidden sm:inline-block">
                লাইভ ব্যাংক
              </span>
            </div>
            <div>
              <div className="text-xs sm:text-2xl font-black text-slate-800 tracking-tight truncate">
                {toBengaliNumber(totalQuestionsInClass)}+
              </div>
              <div className="text-[9px] sm:text-xs font-bold text-slate-500 mt-0.5 truncate">
                {selectedClass
                  ? `${toBengaliClass(selectedClass)} শ্রেণির প্রশ্ন`
                  : "প্রশ্ন ব্যাংক"}
              </div>
            </div>
          </div>

          {/* Stat 2: Active Subjects */}
          <div className="bg-white rounded-xl sm:rounded-3xl p-2.5 sm:p-5 border border-slate-200/90 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 mb-1 sm:mb-3">
              <span className="w-6 h-6 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs sm:text-base group-hover:scale-110 transition-transform">
                <FaLayerGroup />
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 hidden sm:inline-block">
                পাঠ্যসূচি
              </span>
            </div>
            <div>
              <div className="text-xs sm:text-2xl font-black text-slate-800 tracking-tight truncate">
                {selectedClass
                  ? `${toBengaliNumber(currentSubjects.length)}টি বিষয়`
                  : "সকল বিষয়"}
              </div>
              <div className="text-[9px] sm:text-xs font-bold text-slate-500 mt-0.5 truncate">
                {selectedClass ? "মডেল টেস্ট" : "সিলেবাস ভিত্তিক"}
              </div>
            </div>
          </div>

          {/* Stat 3: Participants */}
          <div className="bg-white rounded-xl sm:rounded-3xl p-2.5 sm:p-5 border border-slate-200/90 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 mb-1 sm:mb-3">
              <span className="w-6 h-6 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-xs sm:text-base group-hover:scale-110 transition-transform">
                <FaUsers />
              </span>
              <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100 hidden sm:inline-block">
                অংশগ্রহণ
              </span>
            </div>
            <div>
              <div className="text-xs sm:text-2xl font-black text-slate-800 tracking-tight truncate">
                {toBengaliNumber(Math.max(resultsList.length * 12 + 150, 1250))}
                +
              </div>
              <div className="text-[9px] sm:text-xs font-bold text-slate-500 mt-0.5 truncate">
                পরীক্ষা সম্পন্ন
              </div>
            </div>
          </div>

          {/* Stat 4: Leaderboard / Merits */}
          <div
            onClick={() => scrollTo(resultsRef)}
            className="bg-gradient-to-br from-amber-50 to-orange-50/60 rounded-xl sm:rounded-3xl p-2.5 sm:p-5 border border-amber-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-1 mb-1 sm:mb-3">
              <span className="w-6 h-6 sm:w-10 sm:h-10 rounded-lg sm:rounded-2xl bg-amber-500 text-white flex items-center justify-center text-xs sm:text-base group-hover:rotate-12 transition-transform shadow-xs">
                <FaAward />
              </span>
              <span className="text-[10px] font-black text-amber-800 bg-amber-200/60 px-2 py-0.5 rounded-full hidden sm:inline-flex items-center gap-1">
                <span>র‍্যাংকিং</span>
                <FaArrowRight className="w-2 h-2" />
              </span>
            </div>
            <div>
              <div className="text-xs sm:text-2xl font-black text-amber-950 tracking-tight truncate">
                শীর্ষ ফলাফল
              </div>
              <div className="text-[9px] sm:text-xs font-bold text-amber-800/80 mt-0.5 truncate flex items-center gap-1">
                <span>মেরিট লিস্ট</span>
                <FaArrowRight className="w-2 h-2" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. CLASS SELECTION TABS
      ───────────────────────────────────────────────────────────── */}
      <section id="class-selection-section" className="space-y-4">
        <div className="text-center space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-[#0A1E3C]">
            শ্রেণি নির্বাচন করুন
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            প্রতিটি ক্লাসের জন্য আলাদা ফ্রি ও প্রিমিয়াম মডেল টেস্ট প্রস্তুত করা
            আছে
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 sm:gap-3 max-w-7xl mx-auto">
          {QUIZ_CLASS_TABS.map((tab) => {
            const isSelected =
              selectedClass !== null && tab.grades.includes(selectedClass);
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleSelectClass(tab.key)}
                className={`p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border text-center transition-all duration-200 group relative overflow-hidden cursor-pointer ${
                  isSelected
                    ? "bg-gradient-to-tr from-[#9B0D23] via-[#C8102E] to-[#E5254A] text-white border-transparent shadow-lg shadow-red-600/25 scale-102"
                    : "bg-white hover:bg-red-50/40 text-slate-700 border-slate-200 hover:border-red-200 shadow-xs"
                }`}
              >
                {tab.badge && (
                  <span
                    className={`absolute top-1.5 right-1.5 text-[9px] font-black px-1.5 py-0.5 rounded-md ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : tab.badge === "SSC"
                          ? "bg-amber-100 text-amber-800 border border-amber-200"
                          : "bg-red-100 text-[#C8102E] border border-red-200"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
                <div className="text-xl sm:text-2xl mb-0.5 sm:mb-1 flex justify-center">
                  <FaGraduationCap
                    className={`w-6 h-6 ${isSelected ? "text-amber-300" : "text-slate-600 group-hover:text-[#C8102E]"}`}
                  />
                </div>
                <div className="font-black text-xs sm:text-base">
                  {tab.label}
                </div>
                <div
                  className={`text-[10px] mt-0.5 ${isSelected ? "text-red-100" : "text-slate-400"}`}
                >
                  মডেল টেস্ট
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. ACTIVE TEST PANEL (EXAMINATION AREA)
      ───────────────────────────────────────────────────────────── */}
      <div ref={testAreaRef}>
        {isTestActive && (
          <section className="bg-white rounded-3xl border-2 border-[#C8102E]/30 shadow-2xl p-6 sm:p-10 space-y-6 animate-in slide-in-from-top-4 duration-300 relative overflow-hidden">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-red-50 text-[#C8102E] text-xs font-bold border border-red-200">
                    {activeTestBadge}
                  </span>
                  {activeTestSubtitle && (
                    <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {activeTestSubtitle}
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-[#0A1E3C]">
                  {activeTestTitle}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  মোট প্রশ্ন: {activeQuestions.length}টি • প্রতিটি প্রশ্নের সঠিক
                  উত্তর নির্বাচন করুন
                </p>
              </div>

              {/* Timer & Controls */}
              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end shrink-0">
                {!isSubmitted && totalTime > 0 && (
                  <div
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border font-mono font-black text-sm shadow-xs transition ${
                      timeLeft <= 180
                        ? "bg-rose-50 text-rose-600 border-rose-300 animate-pulse"
                        : "bg-teal-50 text-teal-800 border-teal-200"
                    }`}
                  >
                    <FaClock
                      className={
                        timeLeft <= 180 ? "text-rose-600" : "text-teal-600"
                      }
                    />
                    <span>{formatTime(timeLeft)}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (!isSubmitted) {
                      showConfirmToast({
                        title: "পরীক্ষা বন্ধ করবেন?",
                        message: "আপনি কি পরীক্ষাটি বন্ধ করতে চান?",
                        confirmText: "হ্যাঁ, বন্ধ করুন",
                        cancelText: "না, চালিয়ে যান",
                        onConfirm: () => {
                          setIsTestActive(false);
                          toast.success("পরীক্ষা বন্ধ করা হয়েছে।");
                        },
                      });
                      return;
                    }
                    setIsTestActive(false);
                  }}
                  className="px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                >
                  <FaXmark className="w-3.5 h-3.5" />
                  <span>বন্ধ করুন</span>
                </button>
              </div>
            </div>

            {/* Results Score Banner & Mistakes Filter Bar (Visible after Submission) */}
            {isSubmitted && (
              <div className="space-y-3 sm:space-y-4">
                <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-[#0A1E3C] text-white flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 shadow-xl">
                  <div className="space-y-1 text-center sm:text-left">
                    <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs text-amber-300 font-bold bg-white/10 px-2.5 sm:px-3 py-0.5 rounded-full">
                      <FaAward /> পরীক্ষার ফলাফল ও মূল্যায়ন
                    </div>
                    <h4 className="text-lg sm:text-2xl font-black">
                      আপনার স্কোর: {quizScore} / {activeQuestions.length} (
                      {Math.round((quizScore / activeQuestions.length) * 100)}%)
                    </h4>
                    <p className="text-[11px] sm:text-xs text-slate-300">
                      {quizScore === activeQuestions.length
                        ? "অসাধারণ! আপনি ১০০% সঠিক উত্তর দিয়ে গোল্ড মেডেল অর্জন করেছেন!"
                        : quizScore >= activeQuestions.length * 0.8
                          ? "খুব চমৎকার ফলাফল! সিলভার মেডেল নিশ্চিত হয়েছে।"
                          : "ভুল উত্তরগুলো ফিল্টার করে সঠিক ব্যাখ্যা পড়ে নিন। পরবর্তী টেস্টের জন্য শুভকামনা!"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAnswers({});
                        setIsSubmitted(false);
                        const secs =
                          Math.max(10, Math.min(30, activeQuestions.length)) *
                          60;
                        setTimeLeft(secs);
                        setTotalTime(secs);
                      }}
                      className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] sm:text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <FaRotateRight className="w-3.5 h-3.5" /> পুনরায় পরীক্ষা
                      দিন
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollTo(resultsRef)}
                      className="px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-[#0d6efd] hover:bg-[#A50D26] text-white text-[11px] sm:text-xs font-black shadow-lg transition cursor-pointer"
                    >
                      লিডারবোর্ড দেখুন
                    </button>
                  </div>
                </div>

                {/* Filter Review Questions Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-100/90 rounded-2xl border border-slate-200">
                  <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <FaFilter className="text-slate-500" />
                    <span>উত্তর পর্যালোচনা ফিল্টার:</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setReviewFilter("all")}
                      className={`px-3 py-1 rounded-xl text-xs font-black transition cursor-pointer ${
                        reviewFilter === "all"
                          ? "bg-[#0A1E3C] text-white shadow-xs"
                          : "bg-white text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      সকল প্রশ্ন ({reviewStats.total})
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewFilter("wrong")}
                      className={`px-3 py-1 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1 ${
                        reviewFilter === "wrong"
                          ? "bg-rose-600 text-white shadow-xs"
                          : "bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
                      }`}
                    >
                      <FaCircleXmark className="w-3 h-3" />
                      <span>ভুল উত্তর ({reviewStats.wrong})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewFilter("correct")}
                      className={`px-3 py-1 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1 ${
                        reviewFilter === "correct"
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                      }`}
                    >
                      <FaCircleCheck className="w-3 h-3" />
                      <span>সঠিক উত্তর ({reviewStats.correct})</span>
                    </button>
                    {reviewStats.unanswered > 0 && (
                      <button
                        type="button"
                        onClick={() => setReviewFilter("unanswered")}
                        className={`px-3 py-1 rounded-xl text-xs font-black transition cursor-pointer ${
                          reviewFilter === "unanswered"
                            ? "bg-amber-600 text-white shadow-xs"
                            : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
                        }`}
                      >
                        উত্তরহীন ({reviewStats.unanswered})
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Questions List */}
            {filteredReviewQuestions.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-sm bg-slate-50 rounded-2xl border border-slate-200">
                {isSubmitted
                  ? "এই ফিল্টারে কোনো প্রশ্ন নেই।"
                  : "এই ক্যাটাগরিতে এখনও কোনো প্রশ্ন আপলোড করা হয়নি।"}
              </div>
            ) : (
              <div className="space-y-6">
                {filteredReviewQuestions.map((item) => {
                  const qIdx = item.originalIndex;
                  const userSelected = selectedAnswers[qIdx];
                  const isAnswered = userSelected !== undefined;
                  const isCorrect = isAnswered && userSelected === item.ans;

                  return (
                    <div
                      key={qIdx}
                      className={`p-5 rounded-2xl border transition-all ${
                        isSubmitted
                          ? isCorrect
                            ? "bg-emerald-50/60 border-emerald-300"
                            : isAnswered
                              ? "bg-rose-50/50 border-rose-300"
                              : "bg-amber-50/40 border-amber-200"
                          : isAnswered
                            ? "bg-slate-50/80 border-[#C8102E]/30"
                            : "bg-slate-50/40 border-slate-200"
                      }`}
                    >
                      {/* Question Title */}
                      <div className="flex items-start gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-[#0A1E3C] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                          {qIdx + 1}
                        </span>
                        <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                          {item.q}
                        </p>
                      </div>

                      {/* Options (A, B, C, D) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4 pl-0 sm:pl-8">
                        {item.options.map((optText, opIdx) => {
                          const isChosen = userSelected === opIdx;
                          const isTheCorrectOne =
                            isSubmitted && opIdx === item.ans;
                          const isWrongChoice =
                            isSubmitted && isChosen && !isTheCorrectOne;

                          let optStyles =
                            "bg-white border-slate-200 hover:border-slate-300 text-slate-700";

                          if (!isSubmitted && isChosen) {
                            optStyles =
                              "bg-red-50 border-[#C8102E] text-[#C8102E] font-bold shadow-xs";
                          } else if (isSubmitted) {
                            if (isTheCorrectOne) {
                              optStyles =
                                "bg-emerald-100/80 border-emerald-500 text-emerald-900 font-bold";
                            } else if (isWrongChoice) {
                              optStyles =
                                "bg-rose-100/80 border-rose-500 text-rose-900 font-bold line-through";
                            }
                          }

                          return (
                            <label
                              key={opIdx}
                              className={`flex items-center gap-3 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all ${optStyles}`}
                            >
                              <input
                                type="radio"
                                name={`question_${qIdx}`}
                                value={opIdx}
                                disabled={isSubmitted}
                                checked={isChosen}
                                onChange={() => {
                                  setSelectedAnswers((prev) => ({
                                    ...prev,
                                    [qIdx]: opIdx,
                                  }));
                                }}
                                className="text-[#C8102E] focus:ring-[#C8102E] w-4 h-4 cursor-pointer"
                              />
                              <span className="font-bold uppercase text-slate-400">
                                {String.fromCharCode(65 + opIdx)}.
                              </span>
                              <span className="flex-1">{optText}</span>
                              {isSubmitted && isTheCorrectOne && (
                                <FaCircleCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                              )}
                              {isSubmitted && isWrongChoice && (
                                <FaCircleXmark className="w-4 h-4 text-rose-600 shrink-0" />
                              )}
                            </label>
                          );
                        })}
                      </div>

                      {/* Explanation Box (Visible after submission) */}
                      {isSubmitted && item.explanation && (
                        <div className="mt-3.5 pl-0 sm:pl-8">
                          <div className="bg-white/90 border border-slate-200 p-3 rounded-xl text-xs text-slate-600 space-y-1">
                            <p className="font-bold text-slate-800 flex items-center gap-1.5">
                              <FaLightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              <span>ব্যাখ্যা ও সঠিক উত্তর:</span>
                            </p>
                            <p>{item.explanation}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Submit Action Footer (Shown during test) */}
            {activeQuestions.length > 0 && !isSubmitted && (
              <div className="pt-4 border-t border-slate-200">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-xs text-slate-500 font-medium">
                    উত্তর দেওয়া হয়েছে:{" "}
                    <span className="font-bold text-[#C8102E]">
                      {Object.keys(selectedAnswers).length}
                    </span>{" "}
                    / {activeQuestions.length} টি
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSubmitTest(false)}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black text-sm shadow-xl transition active:scale-95 cursor-pointer"
                  >
                    পরীক্ষা জমা দিন (Submit Test)
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3.5  LIVE CLASS TESTS & CUSTOM EXAMS (Created by Teacher/Admin)
      ───────────────────────────────────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 px-3 py-0.5 rounded-full border border-red-200 mb-1">
              <FaClipboardList /> শিক্ষক কর্তৃক নির্ধারিত ক্লাস টেস্ট
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0A1E3C]">
              {selectedClass
                ? `${toBengaliClass(selectedClass)} শ্রেণির লাইভ কাস্টম এক্সাম`
                : "লাইভ কাস্টম এক্সাম"}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              আপনার ব্যাচ বা শ্রেণির জন্য নির্ধারিত সাপ্তাহিক ও মাসিক মূল্যায়ন
              পরীক্ষা
            </p>
          </div>
          {customExams.length > 0 && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{customExams.length}টি লাইভ এক্সাম চলমান</span>
            </span>
          )}
        </div>

        {!selectedClass ? (
          <div className="bg-slate-50/80 rounded-2xl p-5 border border-dashed border-slate-300 text-center space-y-1.5">
            <FaClipboardList className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-xs font-bold text-slate-600">
              লাইভ কাস্টম এক্সাম দেখতে ওপরে আপনার শ্রেণি নির্বাচন করুন।
            </p>
          </div>
        ) : loadingCustomExams ? (
          <div className="py-8 text-center text-slate-400 font-bold text-xs">
            লাইভ পরীক্ষার তথ্য লোড হচ্ছে...
          </div>
        ) : customExams.length === 0 ? (
          <div className="bg-slate-50/80 rounded-2xl p-5 border border-dashed border-slate-300 text-center space-y-1.5">
            <FaClipboardList className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-xs font-bold text-slate-600">
              বর্তমানে {toBengaliClass(selectedClass)} শ্রেণির জন্য কোনো কাস্টম
              এক্সাম শিডিউল করা নেই।
            </p>
            <p className="text-[11px] text-slate-400">
              আপনি নিচের বিষয়ভিত্তিক মডেল টেস্ট বা ফ্রি টেস্টে অংশ নিয়ে
              প্রস্তুতি নিতে পারেন।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {customExams.map((exam) => {
              const hasCode = !!(exam.examCode && exam.examCode.trim());
              return (
                <div
                  key={exam.id}
                  className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200 shadow-xs hover:shadow-lg transition-all duration-300 space-y-3 sm:space-y-4 flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="space-y-2 sm:space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
                      <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-black text-[10px] sm:text-[11px] border border-blue-200 w-fit">
                        {exam.subject}
                      </span>
                      {hasCode ? (
                        <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold text-[9px] sm:text-[10px] border border-purple-200 flex items-center gap-1 w-fit">
                          <FaLock className="w-2 sm:w-2.5 h-2 sm:h-2.5" />
                          <span>কোড প্রয়োজন</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[9px] sm:text-[10px] border border-emerald-200 flex items-center gap-1 w-fit">
                          <FaLockOpen className="w-2 sm:w-2.5 h-2 sm:h-2.5" />
                          <span>উন্মুক্ত</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-xs sm:text-base font-black text-slate-800 leading-snug group-hover:text-[#C8102E] transition line-clamp-2">
                      {exam.title}
                    </h3>

                    {exam.subtitle && (
                      <p className="text-[10px] sm:text-xs text-slate-500 leading-relaxed font-medium line-clamp-1 sm:line-clamp-2">
                        {exam.subtitle}
                      </p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 pt-2 border-t border-slate-100 text-[10px] sm:text-xs">
                      <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-50 flex items-center gap-1 sm:gap-1.5 text-slate-700 font-bold">
                        <FaClock className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {exam.durationMinutes} মিনিট
                        </span>
                      </div>
                      <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-50 flex items-center gap-1 sm:gap-1.5 text-slate-700 font-bold">
                        <FaBookOpen className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {exam.questionCount}টি প্রশ্ন
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStartCustomExam(exam)}
                    className="w-full py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#0A1E3C] to-[#C8102E] hover:from-[#122A54] hover:to-[#A50D26] text-white font-black text-[11px] sm:text-xs shadow-xs transition transform active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>টেস্ট দিন</span>
                    {hasCode ? (
                      <FaLock className="w-2.5 sm:w-3 h-2.5 sm:h-3" />
                    ) : (
                      <FaArrowRight className="w-2.5 sm:w-3 h-2.5 sm:h-3" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. SUBJECT-WISE MODEL TESTS
      ───────────────────────────────────────────────────────────── */}
      <section
        id="subject-model-tests-section"
        ref={subjectModelTestRef}
        className="space-y-5 scroll-mt-24 sm:scroll-mt-28"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0A1E3C]">
              {selectedClass
                ? selectedClass === 9 || selectedClass === 10
                  ? "৯ম-১০ম (SSC) শ্রেণির বিষয় নির্বাচন করুন"
                  : selectedClass === 11 || selectedClass === 12
                    ? "একাদশ-দ্বাদশ (HSC) শ্রেণির বিষয় নির্বাচন করুন"
                    : `${toBengaliClass(selectedClass)} শ্রেণির বিষয় নির্বাচন করুন`
                : "বিষয়ভিত্তিক মডেল টেস্ট"}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              {selectedClass
                ? selectedClass >= 9
                  ? "বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা ও আবশ্যিক বিষয়ের ওপর মডেল টেস্ট"
                  : "যেকোনো বিষয়ের ওপর মডেল টেস্ট অনুশীলন করুন"
                : "মডেল টেস্ট দেখতে ওপরে আপনার শ্রেণি নির্বাচন করুন"}
            </p>
          </div>

          {/* Quick Class Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto flex-wrap">
            {QUIZ_CLASS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedClass(tab.key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition flex items-center gap-1 ${
                  selectedClass !== null && tab.grades.includes(selectedClass)
                    ? "bg-[#0d6efd] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>{tab.label.replace(" শ্রেণি", "")}</span>
                {tab.badge && (
                  <span
                    className={`text-[9px] font-extrabold px-1 rounded ${
                      selectedClass !== null &&
                      tab.grades.includes(selectedClass)
                        ? "bg-white/20 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Academic Group Selector for Class 9-12 (SSC & HSC) */}
        {selectedClass && selectedClass >= 9 && (
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <span className="font-black text-slate-800 flex items-center gap-1.5">
                <span>বিভাগ নির্বাচন করুন:</span>
                <span className="text-[10px] bg-red-50 text-[#C8102E] font-bold px-2 py-0.5 rounded-full border border-red-200">
                  {toBengaliClass(selectedClass)} শ্রেণি
                </span>
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                আপনার বিভাগের বিষয়গুলোতে ক্লিক করে স্পেশাল মডেল টেস্ট দিন
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedGroup("science")}
                className={`py-2 px-3 rounded-xl text-xs font-black transition border flex items-center justify-center gap-2 ${
                  selectedGroup === "science"
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-slate-50 text-slate-700 hover:bg-blue-50 hover:border-blue-200 border-slate-200"
                }`}
              >
                <FaAtom className="w-3.5 h-3.5" />
                <span>বিজ্ঞান বিভাগ</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedGroup("humanities")}
                className={`py-2 px-3 rounded-xl text-xs font-black transition border flex items-center justify-center gap-2 ${
                  selectedGroup === "humanities"
                    ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                    : "bg-slate-50 text-slate-700 hover:bg-amber-50 hover:border-amber-200 border-slate-200"
                }`}
              >
                <FaScroll className="w-3.5 h-3.5" />
                <span>মানবিক বিভাগ</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedGroup("commerce")}
                className={`py-2 px-3 rounded-xl text-xs font-black transition border flex items-center justify-center gap-2 ${
                  selectedGroup === "commerce"
                    ? "bg-yellow-600 text-white border-yellow-600 shadow-sm"
                    : "bg-slate-50 text-slate-700 hover:bg-yellow-50 hover:border-yellow-200 border-slate-200"
                }`}
              >
                <FaBriefcase className="w-3.5 h-3.5" />
                <span>ব্যবসায় শিক্ষা</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedGroup("compulsory")}
                className={`py-2 px-3 rounded-xl text-xs font-black transition border flex items-center justify-center gap-2 ${
                  selectedGroup === "compulsory"
                    ? "bg-[#0A1E3C] text-white border-[#0A1E3C] shadow-sm"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100 hover:border-slate-300 border-slate-200"
                }`}
              >
                <FaGlobe className="w-3.5 h-3.5" />
                <span>আবশ্যিক বিষয়</span>
              </button>
            </div>
          </div>
        )}

        {/* Subjects Cards Grid */}
        {!selectedClass ? (
          <div className="bg-slate-50/80 rounded-3xl p-8 sm:p-12 border border-dashed border-slate-300 text-center space-y-3">
            <FaGraduationCap className="w-12 h-12 text-slate-400 mx-auto" />
            <h3 className="text-base sm:text-lg font-black text-slate-800">
              মডেল টেস্ট দেখতে প্রথমে আপনার শ্রেণি নির্বাচন করুন
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              ওপরের যেকোনো শ্রেণি (৪র্থ ,৫ম, ৬ষ্ঠ, ৭ম, ৮ম, ৯ম-১০ম বা
              একাদশ-দ্বাদশ) নির্বাচন করলে সংশ্লিষ্ট বিষয়ের তালিকা ও সকল মডেল
              টেস্ট এখানে দেখা যাবে।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {currentSubjects.map((sub) => {
              const count = subjectCounts[sub.name] || 0;
              const subjectUrl = `/quiz/subject?class=${selectedClass}&subject=${encodeURIComponent(
                sub.name,
              )}`;

              return (
                <Link
                  key={sub.name}
                  href={subjectUrl}
                  className="bg-white rounded-2xl p-3 sm:p-3.5 border border-slate-200/90 hover:border-[#C8102E]/50 shadow-xs hover:shadow-lg transition-all duration-300 group flex flex-col justify-between cursor-pointer relative overflow-hidden"
                >
                  {/* NCTB Book Cover (Realistic 3:4 portrait book proportions) */}
                  <div className="w-full aspect-[3/4] rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 mb-2 relative shadow-xs group-hover:shadow-md transition-shadow">
                    {/* 3D Book Spine Shadow on left edge */}
                    <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/30 via-black/10 to-transparent z-10 pointer-events-none" />
                    {/* Subtle book page edge highlight */}
                    <div className="absolute inset-y-0 right-0 w-[1.5px] bg-white/40 z-10 pointer-events-none" />

                    <SubjectCoverCard
                      cover={resolveSubjectCover(
                        quizCovers.subjects,
                        selectedClass,
                        sub.name,
                        undefined,
                        (sub as any).code,
                      )}
                      subjectName={sub.name}
                      icon={sub.icon}
                    />
                  </div>

                  {/* Card Bottom Area */}
                  <div className="space-y-1.5 w-full pt-0.5">
                    {/* Top Row: Left side Subject Icon, Right side MCQ count badge */}
                    <div className="flex items-center justify-between gap-1.5">
                      <SubjectIconBadge subjectName={sub.name} />
                      <div>
                        {count > 0 ? (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 shadow-2xs">
                            {count.toLocaleString("bn-BD")}টি MCQ
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 shadow-2xs">
                            মডেল টেস্ট প্রস্তুত
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Row: Subject Name on left, "টেস্টসমূহ দেখুন" button on right */}
                    <div className="flex items-center justify-between gap-1.5 pt-0.5">
                      <h4
                        className="text-xs sm:text-sm font-black text-slate-800 text-left line-clamp-1 group-hover:text-[#C8102E] transition-colors flex-1"
                        title={sub.name}
                      >
                        {sub.name}
                      </h4>
                      <div className="shrink-0 px-2 sm:px-2.5 py-1.5 rounded-lg bg-[#0d6efd] group-hover:bg-[#9B0017] text-white font-bold text-[10px] sm:text-[11px] transition-colors flex items-center gap-1 shadow-xs">
                        <span>টেস্টসমূহ দেখুন</span>
                        <FaArrowRight className="w-2.5 h-2.5 shrink-0" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          7. SPECIAL PACKAGES & PRICING
      ───────────────────────────────────────────────────────────── */}
      <section className="space-y-5">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8102E] bg-red-50 px-3 py-0.5 rounded-full border border-red-200 mb-1">
            <FaGem /> বিশেষ অফার ও প্যাকেজ
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#0A1E3C]">
            স্পেশাল মডেল টেস্ট প্যাকেজ
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            বিকাশ, নগদ, রকেট বা উপায় পেমেন্ট করে যেকোনো আকর্ষণীয় প্যাকেজ আনলক
            করুন
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {quizPackages
            .filter((pkg) => pkg.isActive)
            .map((pkg) => {
              const isPopular = pkg.isPopular;
              const discountPct =
                pkg.originalPrice && pkg.originalPrice > pkg.price
                  ? Math.round(
                      ((pkg.originalPrice - pkg.price) / pkg.originalPrice) *
                        100,
                    )
                  : null;

              return (
                <div
                  key={pkg.id}
                  className={`bg-white rounded-3xl p-6 transition-all duration-300 space-y-4 relative flex flex-col justify-between ${
                    isPopular
                      ? "border-2 border-[#C8102E] shadow-xl md:-translate-y-1.5"
                      : "border border-slate-200 shadow-md hover:shadow-xl hover:border-slate-300"
                  }`}
                >
                  {isPopular && (
                    <div className="absolute top-0 right-0 bg-gradient-to-r from-[#9B0D23] to-[#C8102E] text-white text-[10px] font-black uppercase px-4 py-1 rounded-bl-2xl shadow-xs">
                      {pkg.badge || "জনপ্রিয় অফার"}
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="space-y-1">
                      {!isPopular && pkg.badge && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 inline-block">
                          {pkg.badge}
                        </span>
                      )}
                      <h3 className="text-lg font-black text-slate-900">
                        {pkg.title}
                      </h3>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-[#C8102E]">
                        ৳{pkg.price}
                      </span>
                      {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                        <span className="text-sm font-bold text-slate-400 line-through">
                          ৳{pkg.originalPrice}
                        </span>
                      )}
                      {discountPct && (
                        <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded">
                          {discountPct}% ছাড়
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      {pkg.tagline}
                    </p>

                    <ul className="text-xs text-slate-600 space-y-2 pt-3 border-t border-slate-100">
                      {pkg.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2">
                          <FaCheck className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="leading-snug">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2">
                    {(() => {
                      const isVipPkg =
                        pkg.unlockScope === "all_classes" ||
                        pkg.title.toLowerCase().includes("vip");

                      const isAllUnlocked =
                        hasVipAll || unlockedClasses.length >= 6;
                      const isClassUnlocked =
                        hasVipAll ||
                        (pkg.unlockScope === "single_class" &&
                          selectedClass &&
                          unlockedClasses.includes(selectedClass));

                      const isPackageUnlocked = isVipPkg
                        ? hasVipAll
                        : isAllUnlocked || isClassUnlocked;

                      const isPending = userPurchases.some(
                        (p) =>
                          p.status === "PENDING" &&
                          (p.scope === "all_classes" ||
                            (p.scope === pkg.unlockScope &&
                              (!selectedClass ||
                                p.targetClass === selectedClass))),
                      );

                      if (isPackageUnlocked) {
                        return (
                          <div className="w-full py-3 rounded-2xl font-black text-xs text-center bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center gap-1.5">
                            <FaCircleCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>আনলকড (সক্রিয়)</span>
                          </div>
                        );
                      }

                      if (isPending) {
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              const targetCls = selectedClass || 6;
                              const payUrl = `/payment?scope=${pkg.unlockScope}&packageId=${encodeURIComponent(
                                pkg.id,
                              )}&class=${targetCls}&returnUrl=/quiz`;
                              router.push(payUrl);
                            }}
                            className="w-full py-3 rounded-2xl font-black text-xs text-center bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <FaClock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
                            <span>ভেরিফিকেশন অপেক্ষমাণ (Pending)</span>
                          </button>
                        );
                      }

                      return (
                        <button
                          type="button"
                          onClick={() => {
                            const targetCls = selectedClass || 6;
                            const payUrl = `/payment?scope=${pkg.unlockScope}&packageId=${encodeURIComponent(
                              pkg.id,
                            )}&class=${targetCls}&returnUrl=/quiz`;

                            if (!session?.user) {
                              requireLoginForQuiz(
                                "প্যাকেজ কিনতে অনুগ্রহ করে আগে আপনার অ্যাকাউন্টে লগইন করুন!",
                                payUrl,
                              );
                              return;
                            }
                            router.push(payUrl);
                          }}
                          className={`w-full py-3 rounded-2xl font-black text-xs transition active:scale-98 cursor-pointer ${
                            isPopular
                              ? "bg-gradient-to-r from-[#9B0D23] via-[#C8102E] to-[#E5254A] text-white shadow-lg shadow-red-600/30 hover:opacity-95"
                              : "bg-slate-900 hover:bg-black text-white"
                          }`}
                        >
                          প্যাকেজ কিনুন
                        </button>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          8. RESULT BOARD / LEADERBOARD SECTION
      ───────────────────────────────────────────────────────────── */}
      <section
        ref={resultsRef}
        id="leaderboard"
        className="space-y-3 sm:space-y-5 scroll-mt-24"
      >
        <div className="flex flex-row items-center sm:items-end justify-between gap-2 border-b border-slate-200 pb-2.5 sm:pb-3">
          <div>
            <div className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-amber-700 bg-amber-50 px-2 sm:px-3 py-0.5 rounded-full border border-amber-200 mb-0.5 sm:mb-1">
              <FaAward className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> মেধা তালিকা ও
              র‍্যাঙ্কিং
            </div>
            <h2 className="text-base sm:text-2xl font-black text-[#0A1E3C]">
              Result Board (লিডারবোর্ড)
            </h2>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
              সাম্প্রতিক পরীক্ষার ফলাফল ও সেরা শিক্ষার্থীদের মেডেল তালিকা
            </p>
          </div>

          {resultsList.length > 0 && (
            <button
              type="button"
              onClick={handleClearResults}
              className="text-[10px] sm:text-xs font-bold text-rose-600 hover:text-rose-800 hover:underline shrink-0"
            >
              ফলাফল পরিষ্কার করুন
            </button>
          )}
        </div>

        {/* 4 Medals Highlights */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
          <div className="bg-white p-1.5 sm:p-4 rounded-xl sm:rounded-2xl border border-amber-200/80 shadow-2xs text-center space-y-0.5 sm:space-y-1.5">
            <div className="flex justify-center text-amber-500">
              <FaTrophy className="w-4 h-4 sm:w-7 sm:h-7 text-amber-500" />
            </div>
            <h4 className="text-[10px] sm:text-sm font-black text-slate-800 truncate">
              Gold Rank
            </h4>
            <p className="text-[8px] sm:text-[10px] text-slate-500 truncate">
              ১ম (১০০% স্কোর)
            </p>
          </div>
          <div className="bg-white p-1.5 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200 shadow-2xs text-center space-y-0.5 sm:space-y-1.5">
            <div className="flex justify-center text-slate-400">
              <FaAward className="w-4 h-4 sm:w-7 sm:h-7 text-slate-400" />
            </div>
            <h4 className="text-[10px] sm:text-sm font-black text-slate-800 truncate">
              Silver Rank
            </h4>
            <p className="text-[8px] sm:text-[10px] text-slate-500 truncate">
              ২য় (৮০%+ স্কোর)
            </p>
          </div>
          <div className="bg-white p-1.5 sm:p-4 rounded-xl sm:rounded-2xl border border-orange-200/80 shadow-2xs text-center space-y-0.5 sm:space-y-1.5">
            <div className="flex justify-center text-amber-700">
              <FaMedal className="w-4 h-4 sm:w-7 sm:h-7 text-amber-700" />
            </div>
            <h4 className="text-[10px] sm:text-sm font-black text-slate-800 truncate">
              Bronze Rank
            </h4>
            <p className="text-[8px] sm:text-[10px] text-slate-500 truncate">
              ৩য় (৬০%+ স্কোর)
            </p>
          </div>
          <div className="bg-white p-1.5 sm:p-4 rounded-xl sm:rounded-2xl border border-blue-200/80 shadow-2xs text-center space-y-0.5 sm:space-y-1.5">
            <div className="flex justify-center text-yellow-500">
              <FaStar className="w-4 h-4 sm:w-7 sm:h-7 text-yellow-500" />
            </div>
            <h4 className="text-[10px] sm:text-sm font-black text-slate-800 truncate">
              Top 10
            </h4>
            <p className="text-[8px] sm:text-[10px] text-slate-500 truncate">
              সেরা প্রতিযোগী
            </p>
          </div>
        </div>

        {/* Result Table */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] sm:min-w-full text-left text-[10px] sm:text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase text-[9px] sm:text-[11px]">
                  <th className="py-2 px-2 sm:py-3 sm:px-4 w-10 sm:w-14">
                    Rank
                  </th>
                  <th className="py-2 px-2 sm:py-3 sm:px-4 min-w-[100px] sm:min-w-0">
                    শিক্ষার্থী
                  </th>
                  <th className="py-2 px-2 sm:py-3 sm:px-4 min-w-[65px] sm:min-w-0">
                    ক্লাস
                  </th>
                  <th className="py-2 px-2 sm:py-3 sm:px-4 min-w-[90px] sm:min-w-0">
                    বিষয়/টেস্ট
                  </th>
                  <th className="py-2 px-2 sm:py-3 sm:px-4 text-center">
                    স্কোর
                  </th>
                  <th className="py-2 px-2 sm:py-3 sm:px-4 text-center">
                    Percentage
                  </th>
                  <th className="py-2 px-2 sm:py-3 sm:px-4">মেডেল</th>
                  <th className="py-2 px-2 sm:py-3 sm:px-4">তারিখ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resultsList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-6 sm:py-8 text-center text-slate-400 font-medium text-[11px] sm:text-xs"
                    >
                      এখনও কোনো ফলাফল জমা পড়েনি। উপরে টেস্ট দিয়ে সবার আগে
                      লিডারবোর্ডে যুক্ত হোন!
                    </td>
                  </tr>
                ) : (
                  resultsList.map((res, i) => (
                    <tr
                      key={res.id || i}
                      className="hover:bg-slate-50/60 transition"
                    >
                      <td className="py-2 px-2 sm:py-3 sm:px-4 font-black text-slate-800 whitespace-nowrap">
                        {i === 0 ? (
                          <span className="inline-flex items-center gap-0.5 sm:gap-1 text-amber-600">
                            <FaTrophy className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-500" />{" "}
                            ১
                          </span>
                        ) : i === 1 ? (
                          <span className="inline-flex items-center gap-0.5 sm:gap-1 text-slate-500">
                            <FaAward className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-400" />{" "}
                            ২
                          </span>
                        ) : i === 2 ? (
                          <span className="inline-flex items-center gap-0.5 sm:gap-1 text-amber-700">
                            <FaMedal className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-700" />{" "}
                            ৩
                          </span>
                        ) : (
                          toBengaliNumber(i + 1)
                        )}
                      </td>
                      <td className="py-2 px-2 sm:py-3 sm:px-4 font-bold text-slate-900 whitespace-nowrap">
                        {res.name}
                      </td>
                      <td className="py-2 px-2 sm:py-3 sm:px-4 text-slate-600 whitespace-nowrap">
                        {toBengaliClass(res.classGrade)} শ্রেণি
                      </td>
                      <td className="py-2 px-2 sm:py-3 sm:px-4 font-semibold text-slate-700 max-w-[120px] sm:max-w-xs truncate">
                        {res.subject}
                      </td>
                      <td className="py-2 px-2 sm:py-3 sm:px-4 text-center font-black text-[#C8102E] whitespace-nowrap">
                        {toBengaliNumber(res.score)}/
                        {toBengaliNumber(res.total)}
                      </td>
                      <td className="py-2 px-2 sm:py-3 sm:px-4 text-center font-bold text-emerald-700 whitespace-nowrap">
                        {toBengaliNumber(res.percentage)}%
                      </td>
                      <td className="py-2 px-2 sm:py-3 sm:px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border ${
                            res.percentage === 100
                              ? "bg-amber-50 text-amber-800 border-amber-300"
                              : res.percentage >= 80
                                ? "bg-slate-100 text-slate-800 border-slate-300"
                                : res.percentage >= 60
                                  ? "bg-orange-50 text-orange-800 border-orange-200"
                                  : "bg-blue-50 text-blue-800 border-blue-200"
                          }`}
                        >
                          <FaAward className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                          <span>
                            {res.percentage === 100
                              ? "গোল্ড"
                              : res.percentage >= 80
                                ? "সিলভার"
                                : res.percentage >= 60
                                  ? "ব্রোঞ্জ"
                                  : "শীর্ষ ১০"}
                          </span>
                        </span>
                      </td>
                      <td className="py-2 px-2 sm:py-3 sm:px-4 text-slate-500 text-[9px] sm:text-[11px] whitespace-nowrap">
                        {res.date}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          10. PAYMENT & ACCESS CODE MODAL
      ───────────────────────────────────────────────────────────── */}
      {paymentModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setPaymentModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 overflow-y-auto animate-in fade-in"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-slate-200 my-auto max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 text-slate-800">
            <div className="shrink-0 flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase text-[#C8102E] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  পেমেন্ট ও আনলক
                </span>
                <h3 className="text-base font-black text-slate-800">
                  {paymentPackageName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                title="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto pr-1 space-y-4 sm:space-y-5 flex-1 overscroll-contain">
              {/* Step 1: Select Payment Gateway (bKash, Nagad, Rocket, Upay) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-800">
                    ১. পেমেন্ট মাধ্যম নির্বাচন করুন (Select Method):
                  </label>
                  <span className="text-[10px] font-bold text-[#C8102E] bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                    {
                      QUIZ_PAYMENT_GATEWAYS.find(
                        (g) => g.id === selectedPaymentGateway,
                      )?.name
                    }{" "}
                    নির্বাচিত
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {QUIZ_PAYMENT_GATEWAYS.map((gw) => {
                    const isSelected = selectedPaymentGateway === gw.id;
                    return (
                      <button
                        key={gw.id}
                        type="button"
                        onClick={() => setSelectedPaymentGateway(gw.id)}
                        className={`p-2.5 rounded-2xl transition border-2 flex flex-col items-center justify-center text-center space-y-1.5 cursor-pointer relative ${
                          isSelected
                            ? `${gw.borderColor} ${gw.activeBg} shadow-xs ring-2 ring-offset-1 ring-slate-400/20`
                            : "border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        {/* Check badge when selected */}
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 text-xs">
                            <FaCircleCheck
                              className={`${gw.activeText} w-3.5 h-3.5`}
                            />
                          </div>
                        )}

                        <div className="h-7 w-12 bg-white rounded-lg p-0.5 border border-slate-200/80 flex items-center justify-center shadow-2xs">
                          <img
                            src={gw.logo}
                            alt={gw.englishName}
                            className="h-full w-auto object-contain max-h-5"
                          />
                        </div>

                        <div className="space-y-0.5">
                          <span
                            className={`text-xs font-black block leading-tight ${
                              isSelected ? gw.activeText : "text-slate-800"
                            }`}
                          >
                            {gw.name}
                          </span>
                          <span className="text-[9px] font-bold text-slate-400 block font-mono">
                            {gw.englishName}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Gateway Direct Send Money Card */}
              {(() => {
                const activeGw =
                  QUIZ_PAYMENT_GATEWAYS.find(
                    (g) => g.id === selectedPaymentGateway,
                  ) || QUIZ_PAYMENT_GATEWAYS[0];

                return (
                  <div
                    className={`p-3.5 rounded-2xl border ${activeGw.borderColor} ${activeGw.activeBg} space-y-2.5 transition-all`}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-10 bg-white rounded-md p-0.5 border border-slate-200 flex items-center justify-center shadow-2xs">
                          <img
                            src={activeGw.logo}
                            alt={activeGw.englishName}
                            className="h-full w-auto object-contain max-h-4"
                          />
                        </div>
                        <div>
                          <span className="text-xs font-black text-slate-800">
                            {activeGw.badge} নম্বর:
                          </span>
                          <p className="text-[10px] text-slate-500">
                            Send Money করুন
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-black text-[#C8102E] bg-white px-2.5 py-1 rounded-xl border border-red-200 shadow-2xs">
                        নির্ধারিত ফি: ৳{paymentAmount}
                      </span>
                    </div>

                    {/* Number Bar with Copy Button */}
                    <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200/90 shadow-2xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-base sm:text-lg text-[#0F2C59] tracking-wider">
                          {activeGw.number}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          (পার্সোনাল)
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopyNumber(activeGw.number, activeGw.name)
                        }
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer active:scale-95"
                        title="নম্বরটি কপি করুন"
                      >
                        <FaCopy className="w-3 h-3 text-slate-500" />
                        <span>কপি</span>
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-600 leading-tight">
                      আপনার{" "}
                      <strong className="text-slate-900">
                        {activeGw.name}
                      </strong>{" "}
                      অ্যাপ বা ডায়াল কোড ব্যবহার করে উপরের নম্বরে{" "}
                      <strong>৳{paymentAmount}</strong> Send Money করে প্রাপ্ত
                      Transaction ID (TrxID) নিচে লিখুন।
                    </p>
                  </div>
                );
              })()}

              {/* Scope / Class / Subject Target Selection */}
              {selectedPackageScope === "all_classes" ? (
                <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 p-3 rounded-xl text-xs text-purple-900 font-bold flex items-center gap-2">
                  <FaStar className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>
                    এই অল-ইন-ওয়ান প্যাকেজটি কিনলে চতুর্থ থেকে দ্বাদশ সকল শ্রেণির
                    সব মডেল টেস্ট সম্পূর্ণ আনলক হবে!
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-slate-700">
                        কোন শ্রেণির জন্য আনলক করতে চান?
                      </label>
                      <span className="font-black text-[#C8102E]">
                        {toBengaliClass(paymentTargetClass)} শ্রেণি
                      </span>
                    </div>
                    <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5">
                      {[4, 5, 6, 7, 8, 9, 10, 11, 12].map((cls) => (
                        <button
                          key={cls}
                          type="button"
                          onClick={() => setPaymentTargetClass(cls)}
                          className={`py-1.5 rounded-xl text-xs font-black transition border cursor-pointer ${
                            paymentTargetClass === cls
                              ? "bg-[#0d6efd] text-white border-[#C8102E] shadow-xs"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {toBengaliClass(cls)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Single Subject Selection - shown below class selection */}
                  {selectedPackageScope === "single_subject" && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs">
                        <label className="font-bold text-slate-700">
                          কোন বিষয়টি আনলক করতে চান?
                        </label>
                        <span className="font-black text-[#C8102E] truncate max-w-[160px]">
                          {paymentTargetSubject}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto pr-1">
                        {targetClassSubjects.map((sub) => {
                          const isSelected = paymentTargetSubject === sub.name;
                          return (
                            <button
                              key={sub.name}
                              type="button"
                              onClick={() => setPaymentTargetSubject(sub.name)}
                              className={`p-2 rounded-xl text-left text-xs font-bold transition border flex items-center gap-1.5 cursor-pointer ${
                                isSelected
                                  ? "bg-[#0A1E3C] text-white border-[#0A1E3C] shadow-xs"
                                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              <span className="text-sm shrink-0">
                                {sub.icon}
                              </span>
                              <span className="truncate">{sub.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Admin Verification Info Card */}
              <div className="bg-amber-50 border border-amber-200/90 rounded-2xl p-3 space-y-1 text-xs">
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <FaClock className="text-amber-700 w-3.5 h-3.5 shrink-0" />
                  <span>অ্যাডমিন ভেরিফিকেশন ও আনলক প্রক্রিয়া:</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  টাকা পাঠিয়ে TrxID সাবমিট করার পর রিকোয়েস্টটি সরাসরি অ্যাডমিন
                  প্যানেলে যাবে। অ্যাডমিন bKash/Nagad স্টেটমেন্ট যাচাই করে
                  অনুমোদন দেওয়ার সাথে সাথেই টেস্টটি স্বয়ংক্রিয়ভাবে আনলক হয়ে
                  যাবে।
                </p>
              </div>

              {/* Any Pending Requests for this user */}
              {userPurchases.filter((p) => p.status === "PENDING").length >
                0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2 text-xs">
                  <span className="font-bold text-slate-700 block">
                    আপনার অপেক্ষমাণ পেমেন্ট রিকোয়েস্ট:
                  </span>
                  {userPurchases
                    .filter((p) => p.status === "PENDING")
                    .slice(0, 2)
                    .map((pur) => (
                      <div
                        key={pur.id}
                        className="bg-white p-2.5 rounded-xl border border-slate-200 flex items-center justify-between shadow-2xs"
                      >
                        <div>
                          <p className="font-mono font-bold text-slate-900">
                            TrxID: {pur.trxId}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {pur.paymentMethod} • ৳{pur.amount} •{" "}
                            {pur.packageName || "কুইজ প্যাকেজ"}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300 flex items-center gap-1 shrink-0">
                          <FaClock className="w-2.5 h-2.5 text-amber-600 animate-spin" />
                          <span>অপেক্ষমাণ</span>
                        </span>
                      </div>
                    ))}
                </div>
              )}

              {/* Step 2: Verification Form */}
              <form onSubmit={handleVerifyUnlock} className="space-y-3 pt-1">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    যে নম্বর থেকে টাকা পাঠিয়েছেন (Sender Mobile Number){" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={senderPhoneInput}
                      onChange={(e) => setSenderPhoneInput(e.target.value)}
                      placeholder="যেমন: 017XXXXXXXX"
                      className="w-full bg-slate-50 border border-slate-300 focus:border-[#C8102E] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs text-slate-800 outline-none font-mono"
                    />
                    <FaPhone className="absolute right-3.5 top-3 text-slate-400 w-3.5 h-3.5" />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    যে বিকাশ/নগদ/রকেট/উপায় নম্বর থেকে টাকা পাঠিয়েছেন তা লিখুন।
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    TrxID (Transaction ID) লিখুন{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={accessCodeInput}
                      onChange={(e) => setAccessCodeInput(e.target.value)}
                      placeholder="যেমন: B10XYZ23A (TrxID)"
                      className="w-full bg-slate-50 border border-slate-300 focus:border-[#C8102E] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs text-slate-800 outline-none font-mono uppercase"
                    />
                    <FaKey className="absolute right-3.5 top-3 text-slate-400 w-3.5 h-3.5" />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    টাকা পাঠানোর পর প্রাপ্ত ট্রানজ্যাকশন আইডি (TrxID) টি লিখুন।
                  </p>
                </div>

                {unlockSuccessMsg && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-2">
                    <FaCircleCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="leading-relaxed">{unlockSuccessMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="w-full py-3 rounded-2xl bg-[#0d6efd] hover:bg-[#A50D26] text-white font-black text-xs shadow-lg transition active:scale-98 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {submittingPayment ? (
                    <>
                      <FaClock className="w-3.5 h-3.5 animate-spin" />
                      <span>পেমেন্ট রিকোয়েস্ট পাঠানো হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <FaUnlock className="w-3.5 h-3.5" />
                      <span>
                        পেমেন্ট রিকোয়েস্ট পাঠান (অ্যাডমিন ভেরিফিকেশন)
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* Helpline Link */}
              <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100 flex items-center justify-center gap-1.5">
                <span>যেকোনো প্রয়োজনে কল করুন:</span>
                <a
                  href="tel:01723464173"
                  className="font-bold text-[#C8102E] hover:underline flex items-center gap-1"
                >
                  <FaPhone className="w-2.5 h-2.5" />
                  <span>০১৭১২৫৯২৫১৯</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Exam Code Access Modal */}
      {examCodeModalOpen && targetExamForCode && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h4 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                <FaLock className="w-3.5 h-3.5 text-[#C8102E]" />
                <span>অ্যাক্সেস কোড প্রয়োজন</span>
              </h4>
              <button
                type="button"
                onClick={() => setExamCodeModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs p-1"
                title="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              <span className="font-bold text-slate-800">
                "{targetExamForCode.title}"
              </span>{" "}
              পরীক্ষায় অংশগ্রহণের জন্য আপনার শিক্ষকের দেওয়া এক্সাম কোডটি লিখুন:
            </p>

            <form onSubmit={handleVerifyExamCodeAndStart} className="space-y-3">
              <input
                type="text"
                value={inputExamCode}
                onChange={(e) => setInputExamCode(e.target.value.toUpperCase())}
                placeholder="যেমন: MATH26"
                className="w-full bg-slate-50 border border-slate-300 focus:border-[#C8102E] rounded-xl px-3.5 py-2.5 text-center font-mono font-black text-sm tracking-wider uppercase text-slate-800 outline-none"
                autoFocus
                required
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setExamCodeModalOpen(false)}
                  className="w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-[#A50D26] text-white font-black text-xs shadow-md transition flex items-center justify-center gap-1"
                >
                  <span>শুরু করুন</span>
                  <FaArrowRight className="w-3 h-3" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
