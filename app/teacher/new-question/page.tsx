"use client";

import React, { useState, useEffect, useRef } from "react";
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
} from "react-icons/fa6";
import toast from "react-hot-toast";
import { TeacherInstitution } from "@/lib/teacherTypes";

// HSC & School Subjects with Chapters & Icon styles matching user's screenshots
interface SubjectItem {
  id: string;
  name: string;
  badge?: string;
  isComingSoon?: boolean;
  iconBg: string;
  iconColor: string;
  renderIcon: () => React.ReactNode;
  chapters: string[];
}

const SUBJECT_DATABASE: SubjectItem[] = [
  {
    id: "biology_1",
    name: "জীববিজ্ঞান ১ম পত্র",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-700",
    renderIcon: () => (
      // Plant Cell / Microscope icon matching screenshot
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" />
        <circle
          cx="12"
          cy="12"
          r="5"
          stroke="currentColor"
          strokeDasharray="2 2"
        />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <path
          d="M6 6l2 2M18 6l-2 2M6 18l2-2M18 18l-2-2"
          stroke="currentColor"
        />
      </svg>
    ),
    chapters: [
      "১ম অধ্যায়: কোষ ও এর গঠন",
      "২য় অধ্যায়: কোষ বিভাজন",
      "৩য় অধ্যায়: কোষ রসায়ন",
      "৪র্থ অধ্যায়: অণুজীব",
      "৫ম অধ্যায়: শৈবাল ও ছত্রাক",
      "৬ষ্ঠ অধ্যায়: ব্রায়োফাইটা ও টেরিডোফাইটা",
      "৭ম অধ্যায়: নগ্নবীজী ও আবৃতবীজী উদ্ভিদ",
      "৮ম অধ্যায়: টিস্যু ও টিস্যুতন্ত্র",
      "৯ম অধ্যায়: উদ্ভিদ শারীরতত্ত্ব",
      "১০ম অধ্যায়: উদ্ভিদ প্রজনন",
      "১১শ অধ্যায়: জীবপ্রযুক্তি",
      "১২শ অধ্যায়: জীবের পরিবেশ, বিস্তার ও সংরক্ষণ",
    ],
  },
  {
    id: "biology_2",
    name: "জীববিজ্ঞান ২য় পত্র",
    iconBg: "bg-teal-50",
    iconColor: "text-teal-700",
    renderIcon: () => (
      // DNA double helix icon matching screenshot
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M6 3c0 6 12 6 12 12M18 3c0 6-12 6-12 12M6 15c0 3 6 4 6 6M18 15c0 3-6 4-6 6" />
        <line x1="8" y1="6" x2="16" y2="6" />
        <line x1="9" y1="12" x2="15" y2="12" />
        <line x1="8" y1="18" x2="16" y2="18" />
      </svg>
    ),
    chapters: [
      "১ম অধ্যায়: প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস",
      "২য় অধ্যায়: প্রাণীর পরিচিতি (হাইড্রা)",
      "২য় অধ্যায়: প্রাণীর পরিচিতি (ঘাসফড়িং)",
      "২য় অধ্যায়: প্রাণীর পরিচিতি (রুই মাছ)",
      "৩য় অধ্যায়: মানব শারীরতত্ত্ব: পরিপাক ও শোষণ",
      "৪র্থ অধ্যায়: মানব শারীরতত্ত্ব: রক্ত ও সংবহন",
      "৫ম অধ্যায়: মানব শারীরতত্ত্ব: শ্বাসক্রিয়া ও শ্বসন",
      "৭ম অধ্যায়: মানব শারীরতত্ত্ব: চলন ও অঙ্গচালনা",
      "১১শ অধ্যায়: জিনতত্ত্ব ও বিবর্তন",
    ],
  },
  {
    id: "higher_math_1",
    name: "উচ্চতর গণিত ১ম পত্র",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    renderIcon: () => (
      // Calculus Integral symbol ∫ matching screenshot
      <span className="font-serif italic font-black text-lg leading-none">
        ∫
      </span>
    ),
    chapters: [
      "১ম অধ্যায়: ম্যাট্রিক্স ও নির্ণায়ক",
      "২য় অধ্যায়: ভেক্টর",
      "৩য় অধ্যায়: সরলরেখা",
      "৪র্থ অধ্যায়: বৃত্ত",
      "৭ম অধ্যায়: সংযুক্ত কোণের ত্রিকোণমিতিক অনুপাত",
      "৮ম অধ্যায়: ফাংশন ও ফাংশনের লেখচিত্র",
      "৯ম অধ্যায়: অন্তরীকরণ (Differentiation)",
      "১০ম অধ্যায়: যৌগজীকরণ (Integration)",
    ],
  },
  {
    id: "higher_math_2",
    name: "উচ্চতর গণিত ২য় পত্র",
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    renderIcon: () => (
      // -i complex symbol matching screenshot
      <span className="font-serif italic font-black text-sm tracking-tighter leading-none">
        -i
      </span>
    ),
    chapters: [
      "১ম অধ্যায়: বাস্তব সংখ্যা ও অসমতা",
      "২য় অধ্যায়: যোগাশ্রয়ী প্রোগ্রাম",
      "৩য় অধ্যায়: জটিল সংখ্যা (Complex Numbers)",
      "৪র্থ অধ্যায়: বহুপদী ও বহুপদী সমীকরণ",
      "৫ম অধ্যায়: দ্বিপদী বিস্তার",
      "৬ষ্ঠ অধ্যায়: কণিক (Conics)",
      "৭ম অধ্যায়: বিপরীত ত্রিকোণমিতিক ফাংশন",
      "৮ম অধ্যায়: স্থিতিবিদ্যা",
      "৯ম অধ্যায়: সমতলে বস্তুকণার গতি",
    ],
  },
  {
    id: "ict",
    name: "তথ্য ও যোগাযোগ প্রযুক্তি",
    iconBg: "bg-slate-50",
    iconColor: "text-slate-700",
    renderIcon: () => (
      // Monitor icon matching screenshot
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
    chapters: [
      "১ম অধ্যায়: বিশ্ব ও বাংলাদেশ প্রেক্ষিত",
      "২য় অধ্যায়: কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং",
      "৩য় অধ্যায় (১ম অংশ): সংখ্যা পদ্ধতি",
      "৩য় অধ্যায় (২য় অংশ): ডিজিটাল ডিভাইস ও লজিক গেট",
      "৪র্থ অধ্যায়: ওয়েব ডিজাইন পরিচিতি এবং HTML",
      "৫ম অধ্যায়: প্রোগ্রামিং ভাষা (C Programming)",
      "৬ষ্ঠ অধ্যায়: ডাটাবেজ ম্যানেজমেন্ট সিস্টেম (DBMS)",
    ],
  },
  {
    id: "bangla_1",
    name: "বাংলা ১ম পত্র",
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    renderIcon: () => (
      // Bengali 'অ' letter icon matching screenshot
      <span className="font-bold text-base leading-none">অ</span>
    ),
    chapters: [
      "অপরিচিতা",
      "বিলাসী",
      "আমার পথ",
      "মানব-কল্যাণ",
      "মাসি-পিসি",
      "বায়ান্নর দিনগুলো",
      "রেইনকোট",
      "সোনার তরী",
      "বিদ্রোহী",
      "প্রতিদান",
      "তাহারেই পড়ে মনে",
      "১৮ বছর বয়স",
      "ফেব্রুয়ারি ১৯৬৯",
      "আমি কিংবদন্তির কথা বলছি",
      "সিরাজউদ্দৌলা (নাটক)",
      "লালসালু (উপন্যাস)",
    ],
  },
  {
    id: "bangla_2",
    name: "বাংলা ২য় পত্র (Coming soon)",
    isComingSoon: true,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-700",
    renderIcon: () => (
      // Pen and ink icon matching screenshot
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18" />
        <path d="M2 2l7.586 7.586" />
        <circle cx="11" cy="11" r="2" />
      </svg>
    ),
    chapters: [
      "বাংলা উচ্চারণের নিয়ম",
      "বাংলা বানানের নিয়ম",
      "বাংলা ভাষার ব্যাকরণিক শব্দশ্রেণি",
      "বাংলা শব্দ গঠন (উপসর্গ, সমাস)",
      "বাক্যতত্ত্ব",
      "বাংলা ভাষার অপপ্রয়োগ ও শুদ্ধ প্রয়োগ",
    ],
  },
  {
    id: "business_org",
    name: "ব্যবসায় সংগঠন ও ব্যবস্থাপনা দ্বিতীয় পত্র",
    iconBg: "bg-red-50",
    iconColor: "text-rose-600",
    renderIcon: () => (
      // Flask / Chemical / Management icon matching screenshot
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M10 2v5L4 19a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3L14 7V2" />
        <line x1="8" y1="2" x2="16" y2="2" />
        <line x1="6.5" y1="16" x2="17.5" y2="16" />
      </svg>
    ),
    chapters: [
      "১ম অধ্যায়: ব্যবস্থাপনার ধারণা",
      "২য় অধ্যায়: ব্যবস্থাপনার নীতি",
      "৩য় অধ্যায়: পরিকল্পনা প্রণয়ন ও সিদ্ধান্ত গ্রহণ",
      "৪র্থ অধ্যায়: সংগঠিতকরণ",
      "৫ম অধ্যায়: কর্মীসংস্থান",
      "৬ষ্ঠ অধ্যায়: নেতৃত্ব",
      "৭ম অধ্যায়: প্রেষণা",
      "৮ম অধ্যায়: যোগাযোগ",
      "৯ম অধ্যায়: সমন্বয়সাধন",
      "১০ম অধ্যায়: নিয়ন্ত্রণ",
    ],
  },
  {
    id: "physics_1",
    name: "পদার্থবিজ্ঞান ১ম পত্র",
    iconBg: "bg-sky-50",
    iconColor: "text-sky-700",
    renderIcon: () => (
      // Magnet icon
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M4 4v7a8 8 0 0 0 16 0V4" />
        <rect x="3" y="3" width="5" height="5" rx="1" />
        <rect x="16" y="3" width="5" height="5" rx="1" />
      </svg>
    ),
    chapters: [
      "১ম অধ্যায়: ভৌতজগৎ ও পরিমাপ",
      "২য় অধ্যায়: ভেক্টর",
      "৩য় অধ্যায়: গতিবিদ্যা",
      "৪র্থ অধ্যায়: নিউটনিয়ান বলবিদ্যা",
      "৫ম অধ্যায়: কাজ, শক্তি ও ক্ষমতা",
      "৬ষ্ঠ অধ্যায়: মহাকর্ষ ও অভিকর্ষ",
      "৭ম অধ্যায়: পদার্থের গাঠনিক ধর্ম",
      "৮ম অধ্যায়: পর্যায়বৃত্ত গতি",
      "১০ম অধ্যায়: আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব",
    ],
  },
  {
    id: "chemistry_1",
    name: "রসায়ন ১ম পত্র",
    iconBg: "bg-purple-50",
    iconColor: "text-purple-700",
    renderIcon: () => (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M9 3h6v3H9zM10 6v6.5L4.5 20A1.5 1.5 0 0 0 6 22h12a1.5 1.5 0 0 0 1.5-2L14 12.5V6" />
      </svg>
    ),
    chapters: [
      "১ম অধ্যায়: ল্যাবরেটরির নিরাপদ ব্যবহার",
      "২য় অধ্যায়: গুণগত রসায়ন",
      "৩য় অধ্যায়: মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন",
      "৪র্থ অধ্যায়: রাসায়নিক পরিবর্তন",
      "৫ম অধ্যায়: কর্মমুখী রসায়ন",
    ],
  },
];

const QUESTION_TYPES = [
  { id: "MCQ", label: "বহুনির্বাচনী" },
  { id: "CREATIVE", label: "সৃজনশীল" },
  {
    id: "COMBINED",
    label: "সমন্বিত প্রশ্ন (সৃজঃ + বহুঃ + সংক্ষিপ্ত + অন্যান্য)",
  },
];

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number): string {
  return num
    .toString()
    .split("")
    .map((c) => BANGLA_NUMS[parseInt(c)] || c)
    .join("");
}

export default function NewQuestionPage() {
  const [institution, setInstitution] = useState<TeacherInstitution | null>(
    null,
  );

  // Form State matching Screenshot 1 & 3
  const [programName, setProgramName] = useState<string>("");
  const [selectedClass, setSelectedClass] = useState<string>("এইচএসসি");
  const [selectedSubject, setSelectedSubject] = useState<SubjectItem | null>(
    null,
  );
  const [selectedChapter, setSelectedChapter] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [totalMarks, setTotalMarks] = useState<number>(100);
  const [timeMinutes, setTimeMinutes] = useState<number>(60);
  const [showTypeError, setShowTypeError] = useState<boolean>(false);

  // Modals state
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState<boolean>(false);
  const [isChapterModalOpen, setIsChapterModalOpen] = useState<boolean>(false);
  const [subjectSearch, setSubjectSearch] = useState<string>("");
  const [tempSubjectId, setTempSubjectId] = useState<string>("");
  const [tempChapter, setTempChapter] = useState<string>("");

  // Generated Paper View
  const [isGenerated, setIsGenerated] = useState<boolean>(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadInst() {
      try {
        const res = await fetch("/api/teacher/institution");
        const data = await res.json();
        if (data.success && data.institution) {
          setInstitution(data.institution);
        }
      } catch {}
    }
    loadInst();
  }, []);

  // Open Subject Modal
  const handleOpenSubjectModal = () => {
    setTempSubjectId(selectedSubject ? selectedSubject.id : "");
    setIsSubjectModalOpen(true);
  };

  // Confirm Subject
  const handleConfirmSubject = () => {
    const found = SUBJECT_DATABASE.find((s) => s.id === tempSubjectId);
    if (found) {
      if (found.isComingSoon) {
        toast.error(`${found.name} শীঘ্রই যুক্ত করা হবে!`);
        return;
      }
      setSelectedSubject(found);
      // Auto-reset or pick first chapter
      setSelectedChapter(found.chapters[0] || "");
      toast.success(`${found.name} নির্বাচিত হয়েছে`);
    }
    setIsSubjectModalOpen(false);
  };

  // Open Chapter Modal
  const handleOpenChapterModal = () => {
    if (!selectedSubject) {
      toast.error("অনুগ্রহ করে আগে বিষয় নির্বাচন করুন");
      setIsSubjectModalOpen(true);
      return;
    }
    setTempChapter(selectedChapter || selectedSubject.chapters[0] || "");
    setIsChapterModalOpen(true);
  };

  // Confirm Chapter
  const handleConfirmChapter = () => {
    if (tempChapter) {
      setSelectedChapter(tempChapter);
      toast.success(`অধ্যায় '${tempChapter}' নির্বাচিত হয়েছে`);
    }
    setIsChapterModalOpen(false);
  };

  // Form Submit: Generate Question Paper
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedType) {
      setShowTypeError(true);
      toast.error("অনুগ্রহ করে প্রশ্নের টাইপ নির্বাচন করুন");
      return;
    }
    setShowTypeError(false);

    if (!selectedSubject) {
      toast.error("অনুগ্রহ করে বিষয় সিলেক্ট করুন");
      setIsSubjectModalOpen(true);
      return;
    }

    if (!selectedChapter) {
      toast.error("অনুগ্রহ করে অধ্যায় সিলেক্ট করুন");
      setIsChapterModalOpen(true);
      return;
    }

    setIsGenerated(true);
    toast.success("প্রশ্নপত্র সফলভাবে তৈরি হয়েছে!");
  };

  const handlePrint = () => {
    window.print();
  };

  // Filtered subjects for modal search
  const filteredSubjects = SUBJECT_DATABASE.filter((s) =>
    s.name.toLowerCase().includes(subjectSearch.toLowerCase()),
  );

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      {/* Print Specific CSS */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-paper-view,
          #printable-paper-view * {
            visibility: visible;
          }
          #printable-paper-view {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 10mm;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
        }
      `}</style>

      {/* Breadcrumb / Top Bar */}
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          <Link
            href="/teacher"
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
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs"
          >
            <FaArrowLeft className="w-3 h-3" />
            <span>ফর্মে ফিরে যান</span>
          </button>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MODE 1: QUESTION GENERATION FORM (Exact Screenshot 1 & 3)
      ───────────────────────────────────────────────────────────── */}
      {!isGenerated ? (
        <div className="max-w-xl mx-auto space-y-4">
          {/* 2. Main Question Config Form matching Screenshot 1 & 3 */}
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
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Dropdown 2: শ্রেণি / স্তর (Default: এইচএসসি) */}
            <div className="relative">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-bold text-slate-800 bg-white appearance-none pr-10 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500"
              >
                <option value="এইচএসসি">এইচএসসি</option>
                <option value="আলিম">আলিম</option>
                <option value="এসএসসি / দাখিল">এসএসসি / দাখিল</option>
                <option value="১০ম শ্রেণি">১০ম শ্রেণি</option>
                <option value="৯ম শ্রেণি">৯ম শ্রেণি</option>
                <option value="৮ম শ্রেণি">৮ম শ্রেণি</option>
                <option value="৭ম শ্রেণি">৭ম শ্রেণি</option>
                <option value="৬ষ্ঠ শ্রেণি">৬ষ্ঠ শ্রেণি</option>
                <option value="৫ম শ্রেণি">৫ম শ্রেণি</option>
                <option value="৪র্থ শ্রেণি">৪র্থ শ্রেণি</option>
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                <FaChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Selector 3: বিষয় with [⛶] Expand Modal Trigger */}
            <div
              onClick={handleOpenSubjectModal}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white cursor-pointer hover:border-slate-400 flex items-center justify-between transition-colors group"
            >
              <span
                className={`font-semibold ${
                  selectedSubject
                    ? "text-slate-900 font-bold"
                    : "text-slate-400"
                }`}
              >
                {selectedSubject ? selectedSubject.name : "বিষয়"}
              </span>
              {/* 4-corner expand icon matching Screenshot 1 */}
              <div className="text-slate-400 group-hover:text-slate-700 transition-colors">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
                </svg>
              </div>
            </div>

            {/* Selector 4: অধ্যায় with [⛶] Expand Modal Trigger */}
            <div
              onClick={handleOpenChapterModal}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white cursor-pointer hover:border-slate-400 flex items-center justify-between transition-colors group"
            >
              <span
                className={`font-semibold ${
                  selectedChapter
                    ? "text-slate-900 font-bold"
                    : "text-slate-400"
                }`}
              >
                {selectedChapter ? selectedChapter : "অধ্যায়"}
              </span>
              <div className="text-slate-400 group-hover:text-slate-700 transition-colors">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
                </svg>
              </div>
            </div>

            {/* Row: টাইপ Dropdown + Number Input (100) matching Screenshot 1 & 3 */}
            <div className="grid grid-cols-12 gap-3 items-start">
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
                  <option value="">টাইপ</option>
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

              {/* Right (5 cols): Number input default 100 */}
              <div className="col-span-5">
                <input
                  type="number"
                  min={5}
                  max={200}
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(Number(e.target.value))}
                  placeholder="100"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Validation text matching Screenshot 1: 'টাইপ সিলেক্ট করুন' */}
            {(!selectedType || showTypeError) && (
              <p className="text-xs font-semibold text-red-500 pt-0.5">
                টাইপ সিলেক্ট করুন
              </p>
            )}

            {/* Subscription Alert Card matching Screenshot 3 */}
            <div className="bg-[#fef9c3] border border-amber-200/80 rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-amber-900 leading-tight">
                সম্পূর্ণ ডেটাবেজ ও আনলিমিটেড প্রশ্ন এক্সেস করুন
              </span>
              <Link
                href="/teacher/subscription"
                className="shrink-0 bg-[#10b981] hover:bg-[#059669] text-white px-3.5 py-1.5 rounded-lg font-bold text-xs shadow-2xs transition-colors"
              >
                Subscribe
              </Link>
            </div>

            {/* Big Green Submit Button matching Screenshot 1 & 3 */}
            <button
              type="submit"
              className="w-full py-3.5 bg-[#00875a] hover:bg-[#00704a] active:scale-98 text-white font-bold text-base rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              <span>প্রশ্ন তৈরী করুন</span>
            </button>
          </form>
        </div>
      ) : (
        /* ─────────────────────────────────────────────────────────────
            MODE 2: GENERATED QUESTION PAPER PRINT & PREVIEW VIEW
        ───────────────────────────────────────────────────────────── */
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs no-print">
            <div>
              <h2 className="font-bold text-slate-800 text-sm">
                {programName || "মডেল টেস্ট পরীক্ষা"} — {selectedSubject?.name}
              </h2>
              <p className="text-xs text-slate-500">
                অধ্যায়: {selectedChapter} • পূর্ণমান: {toBnNum(totalMarks)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsGenerated(false)}
                className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors"
              >
                প্যারামিটার পরিবর্তন
              </button>
              <button
                onClick={handlePrint}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <FaPrint className="w-3.5 h-3.5" />
                <span>প্রিন্ট / PDF সেভ</span>
              </button>
            </div>
          </div>

          {/* Printable Question Paper Document */}
          <div
            id="printable-paper-view"
            ref={printRef}
            className="bg-white rounded-2xl border border-slate-300 shadow-lg p-8 sm:p-12 font-serif text-slate-900 select-none"
          >
            {/* Header School Pad */}
            <div className="text-center pb-4 border-b-2 border-slate-900">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-wide">
                {institution?.institutionName || "আদর্শ উচ্চ বিদ্যালয় ও কলেজ"}
              </h1>
              {institution?.institutionEnglishName && (
                <p className="text-xs uppercase font-bold tracking-widest text-slate-600">
                  {institution.institutionEnglishName}
                </p>
              )}
              {institution?.address && (
                <p className="text-xs text-slate-600 mt-0.5">
                  {institution.address}
                </p>
              )}
              <h2 className="text-base sm:text-lg font-black mt-2 text-slate-800">
                {programName || "অর্ধ-বার্ষিক মূল্যায়ন পরীক্ষা"}
              </h2>
            </div>

            {/* Meta Row: Subject, Class, Time, Marks */}
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold border-b border-slate-300 py-2.5 mb-5 font-sans">
              <div>
                বিষয়: {selectedSubject?.name} • শ্রেণি: {selectedClass}
              </div>
              <div>
                সময়: {toBnNum(timeMinutes)} মিনিট • পূর্ণমান:{" "}
                {toBnNum(totalMarks)}
              </div>
            </div>

            {/* Chapter & Note */}
            <div className="text-center text-xs text-slate-600 italic font-sans mb-6">
              [অধ্যায়: {selectedChapter} | প্রতিটি প্রশ্নের মান ডানপাশে উল্লেখ
              করা হয়েছে]
            </div>

            {/* Questions Body */}
            {selectedType === "MCQ" ? (
              /* MCQ Questions Grid */
              <div className="space-y-4 text-sm">
                <div className="font-bold text-xs font-sans pb-1 border-b border-slate-200 text-slate-700">
                  ক-বিভাগ: বহুনির্বাচনী প্রশ্ন (সকল প্রশ্নের উত্তর দাও)
                </div>
                {[
                  {
                    q: "‘অপরিচিতা’ গল্পটি প্রথম কোন পত্রিকায় প্রকাশিত হয়?",
                    opts: ["সবুজপত্র", "বঙ্গদর্শন", "ভারতী", "প্রবাসী"],
                    ans: 0,
                  },
                  {
                    q: "অনুপমের সুন্দর চেহারার জন্য পণ্ডিতমশাই তাকে কী বলে উপহাস করতেন?",
                    opts: [
                      "শিমুল ফুল ও মাকাল ফল",
                      "কচুরিপানা",
                      "শালুক ফুল",
                      "পদ্মফুল",
                    ],
                    ans: 0,
                  },
                  {
                    q: "কল্যাণীর বাবার নাম কী ছিল?",
                    opts: [
                      "শম্ভুনাথ সেন",
                      "হরিদাস সেন",
                      "যোগেশচন্দ্র",
                      "মহিমচন্দ্র",
                    ],
                    ans: 0,
                  },
                  {
                    q: "‘অপরিচিতা’ গল্পে অনুপমের আসল অভিভাবক কে ছিলেন?",
                    opts: ["মামা", "বাবা", "মা", "শিক্ষক"],
                    ans: 0,
                  },
                  {
                    q: "কল্যাণী কোন ব্রত গ্রহণ করে দেশসেবায় আত্মনিয়োগ করেছিল?",
                    opts: [
                      "নারীশিক্ষা প্রচার",
                      "কৃষিসেবা",
                      "চিকিৎসাসেবা",
                      "রাজনীতি",
                    ],
                    ans: 0,
                  },
                  {
                    q: "রেলগাড়ির কামরায় কল্যাণীর মিষ্টি কণ্ঠ শুনে অনুপমের মন কেমন হয়েছিল?",
                    opts: ["মুগ্ধ ও চঞ্চল", "ক্রুদ্ধ", "ভীত", "বিমর্ষ"],
                    ans: 0,
                  },
                ].map((item, qIdx) => (
                  <div key={qIdx} className="space-y-1.5">
                    <div className="font-bold flex items-start gap-2">
                      <span>{toBnNum(qIdx + 1)}.</span>
                      <span>{item.q}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-5 text-xs font-sans text-slate-800">
                      {item.opts.map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-1.5">
                          <span className="font-bold">
                            ({["ক", "খ", "গ", "ঘ"][optIdx]})
                          </span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Creative / Combined Questions */
              <div className="space-y-6 text-sm">
                <div className="font-bold text-xs font-sans pb-1 border-b border-slate-200 text-slate-700">
                  সৃজনশীল অংশ (উদ্দীপকটি পড়ে নিচের প্রশ্নগুলোর উত্তর দাও)
                </div>

                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 border-l-4 border-slate-700 rounded-r-lg text-xs leading-relaxed font-sans">
                    <strong>উদ্দীপক:</strong> রাশেদ উচ্চশিক্ষিত হলেও পারিবারিক
                    সিদ্ধান্ত নেয়ার ক্ষেত্রে সর্বদা বড় মামার ওপর নির্ভরশীল ছিল।
                    তার বিয়ের আসরে মামা কনের পরিবারের কাছে যৌতুকের জন্য কড়া দাবি
                    উত্থাপন করেন। কনের বাবা স্পষ্ট ভাষায় যৌতুক দিতে অস্বীকার
                    করেন এবং আত্মমর্যাদার সাথে বিয়ে ভেঙে দেন। রাশেদ এই অন্যায়
                    দেখেও কোনো প্রতিবাদ করতে পারেনি।
                  </div>

                  <div className="space-y-2 pl-4 text-xs sm:text-sm font-sans">
                    <div className="flex justify-between font-bold">
                      <span>(ক) অনুপমের বয়স কত বছর ছিল?</span>
                      <span className="font-sans">১</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>
                        (খ) "মেয়ের বয়স যে পনেরো, তাই শুনিয়া মন ভার
                        হইল।"—ব্যাখ্যা করো।
                      </span>
                      <span className="font-sans">২</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>
                        (গ) উদ্দীপকের রাশেদের চরিত্রের সাথে ‘অপরিচিতা’ গল্পের
                        অনুপমের সাদৃশ্য আলোচনা করো।
                      </span>
                      <span className="font-sans">৩</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>
                        (ঘ) "উদ্দীপকের কনের বাবার সিদ্ধান্ত এবং শম্ভুনাথ সেনের
                        আত্মমর্যাদাবোধ একই সূত্রে গাঁথা"—যৌক্তিকতা বিশ্লেষণ করো।
                      </span>
                      <span className="font-sans">৪</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Pad Note */}
            <div className="mt-12 pt-4 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 font-sans">
              <span>প্রস্তুতকারক: শিক্ষক প্যানেল</span>
              <span>Shikkha Nova Smart Question Bank</span>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 1: বিষয় সিলেক্ট করুন (Exact Match to Screenshot 2)
      ───────────────────────────────────────────────────────────── */}
      {isSubjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-scaleUp flex flex-col max-h-[85vh]">
            {/* Top Mac-style Window Header matching Screenshot 2 */}
            <div className="bg-[#f3f4f6] px-4 py-3 border-b border-slate-200 flex items-center justify-between select-none">
              {/* 3 Mac dots: Red, Yellow, Green */}
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block shadow-2xs" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block shadow-2xs" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block shadow-2xs" />
              </div>

              {/* Italic Title matching Screenshot 2: 'বিষয় সিলেক্ট করুন' */}
              <span className="font-bold text-xs sm:text-sm text-slate-700 tracking-wide">
                বিষয় সিলেক্ট করুন
              </span>
            </div>

            {/* Search Input */}
            <div className="p-3 border-b border-slate-100 bg-white">
              <div className="relative">
                <input
                  type="text"
                  value={subjectSearch}
                  onChange={(e) => setSubjectSearch(e.target.value)}
                  placeholder="বিষয় খুঁজুন..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-hidden focus:border-emerald-600"
                />
                <FaMagnifyingGlass className="w-3 h-3 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* List of Subjects matching Screenshot 2 */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 select-none">
              {filteredSubjects.map((sub) => {
                const isSelected = tempSubjectId === sub.id;
                return (
                  <div
                    key={sub.id}
                    onClick={() => {
                      if (!sub.isComingSoon) {
                        setTempSubjectId(sub.id);
                      }
                    }}
                    className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${
                      sub.isComingSoon
                        ? "opacity-60 bg-slate-50 cursor-not-allowed"
                        : isSelected
                          ? "bg-emerald-50/60"
                          : "hover:bg-slate-50"
                    }`}
                  >
                    {/* Left: Icon + Subject Name */}
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg ${sub.iconBg} ${sub.iconColor} flex items-center justify-center shrink-0 border border-slate-200/60 shadow-2xs`}
                      >
                        {sub.renderIcon()}
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-800">
                        {sub.name}
                      </span>
                    </div>

                    {/* Right: Subtle Lock Icon 🔒 + Rounded Checkbox */}
                    <div className="flex items-center gap-3.5">
                      <FaLock className="w-3 h-3 text-slate-300" />
                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                          isSelected
                            ? "bg-emerald-600 border-emerald-600 text-white shadow-2xs"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <FaCheck className="w-3 h-3 stroke-2" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom 50/50 Split Action Bar matching Screenshot 2 */}
            <div className="grid grid-cols-2 text-center text-xs sm:text-sm font-bold border-t border-slate-200">
              <button
                type="button"
                onClick={handleConfirmSubject}
                className="py-3 bg-[#d1fae5] hover:bg-[#a7f3d0] active:bg-[#6ee7b7] text-slate-900 transition-colors cursor-pointer rounded-bl-2xl font-bold"
              >
                সিলেক্ট করুন
              </button>
              <button
                type="button"
                onClick={() => setIsSubjectModalOpen(false)}
                className="py-3 bg-[#ffe4e6] hover:bg-[#fecdd3] active:bg-[#fda4af] text-slate-900 transition-colors cursor-pointer rounded-br-2xl font-bold"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 2: অধ্যায় সিলেক্ট করুন (Chapter Selector Modal)
      ───────────────────────────────────────────────────────────── */}
      {isChapterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-scaleUp flex flex-col max-h-[85vh]">
            {/* Top Mac-style Window Header */}
            <div className="bg-[#f3f4f6] px-4 py-3 border-b border-slate-200 flex items-center justify-between select-none">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block shadow-2xs" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block shadow-2xs" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block shadow-2xs" />
              </div>
              <span className="italic font-bold text-xs sm:text-sm text-slate-700 tracking-wide">
                অধ্যায় সিলেক্ট করুন ({selectedSubject?.name})
              </span>
            </div>

            {/* List of Chapters */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 select-none">
              {selectedSubject?.chapters.map((ch, idx) => {
                const isSelected = tempChapter === ch;
                return (
                  <div
                    key={idx}
                    onClick={() => setTempChapter(ch)}
                    className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected ? "bg-emerald-50/60" : "hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold text-slate-800">
                      {ch}
                    </span>

                    <div className="flex items-center gap-3.5">
                      <FaLock className="w-3 h-3 text-slate-300" />
                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                          isSelected
                            ? "bg-emerald-600 border-emerald-600 text-white shadow-2xs"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <FaCheck className="w-3 h-3 stroke-2" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom 50/50 Split Action Bar */}
            <div className="grid grid-cols-2 text-center text-xs sm:text-sm font-bold border-t border-slate-200">
              <button
                type="button"
                onClick={handleConfirmChapter}
                className="py-3 bg-[#d1fae5] hover:bg-[#a7f3d0] active:bg-[#6ee7b7] text-slate-900 transition-colors cursor-pointer rounded-bl-2xl font-bold"
              >
                সিলেক্ট করুন
              </button>
              <button
                type="button"
                onClick={() => setIsChapterModalOpen(false)}
                className="py-3 bg-[#ffe4e6] hover:bg-[#fecdd3] active:bg-[#fda4af] text-slate-900 transition-colors cursor-pointer rounded-br-2xl font-bold"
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
