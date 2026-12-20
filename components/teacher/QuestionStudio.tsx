"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaSliders,
  FaDownload,
  FaGear,
  FaShuffle,
  FaPlus,
  FaChalkboardUser,
  FaCheck,
  FaPrint,
  FaPalette,
  FaLightbulb,
  FaAlignLeft,
  FaAlignCenter,
  FaAlignRight,
  FaAlignJustify,
  FaTrashCan,
  FaArrowLeft,
  FaXmark,
  FaChevronDown,
  FaDroplet,
  FaRotate,
  FaImage,
  FaFont,
  FaBold,
  FaItalic,
  FaMagnifyingGlass,
  FaSpinner,
  FaQrcode,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import DynamicQRCode from "@/components/common/DynamicQRCode";
import {
  buildPrintHtmlDocument,
  nativePrintHtml,
  triggerBlobDownload,
} from "@/lib/questionPaperPdf";
import { NCTB_SUBJECT_DATABASE } from "@/lib/nctbSubjects";
import { getSubjectsForClassAndGroup } from "@/lib/defaultQuizData";

// Branding Color Palette (Matching Header/Footer Settings Screenshots)
const BRANDING_PALETTE_ROWS = [
  // Dark Row
  ["#1e3a8a", "#065f46", "#7f1d1d", "#581c87", "#164e63", "#78350f", "#0f172a"],
  // Light / Pastel Row
  ["#e0f2fe", "#ecfccb", "#ffe4e6", "#f3e8ff", "#cffafe", "#fef9c3", "#f3f4f6"],
];
const BRANDING_THEME_BARS = ["#065f46", "#000000"];

const WATERMARK_QUICK_CHIPS = [
  "ব্যবহারকারীর নাম",
  "প্রশ্নের শিরোনাম",
  "আজকের তারিখ",
  "PRACTICE SET",
  "SUPER SUGGESTION",
  "SECRET",
  "CONFIDENTIAL",
  "DO NOT COPY",
];

const isLightColor = (hex: string) => {
  if (!hex || !hex.startsWith("#")) return false;
  const c = hex.substring(1);
  const rgb = parseInt(
    c.length === 3
      ? c
          .split("")
          .map((x) => x + x)
          .join("")
      : c,
    16,
  );
  const r = (rgb >> 16) & 0xff;
  const g = (rgb >> 8) & 0xff;
  const b = (rgb >> 0) & 0xff;
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luma > 180;
};

export interface QuestionSubItem {
  label: string;
  text: string;
  marks?: number;
}

export interface QuestionItem {
  id: number;
  q: string;
  context?: string; // উদ্দীপক
  romanPoints?: string[]; // (i), (ii), (iii)
  opts: string[];
  ans: number;
  isImportant?: boolean;
  info?: string;
  boardInfo?: string; // বোর্ড ও সাল তথ্য যেমন: "ঢা. বো. '২০২৩"
  isStackedOptions?: boolean; // For long options like Q8
  questionType?: "MCQ" | "CREATIVE" | "SHORT" | "OTHER";
  imageUrl?: string;
  subQuestions?: QuestionSubItem[];
  marks?: number;
  section?: string;
}

async function compressQuestionImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = String(reader.result || "");
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

const DEFAULT_QUESTIONS: QuestionItem[] = [
  {
    id: 1,
    q: "'বৃষ্টি' কবিতায় তৃষিত বনের সাথে কী জেগে ওঠে?",
    opts: ["বিদগ্ধ আকাশ", "অরণ্যের কেয়া", "রৌদ্রদগ্ধ ধানক্ষেত", "তৃষাতপ্ত মন"],
    ans: 3,
    info: "জ্ঞানমূলক",
    boardInfo: "'২০২৩",
    isImportant: true,
  },
  {
    id: 2,
    q: "কপোতাক্ষ নদের জলকে কবি কীসের সাথে তুলনা করেছেন?",
    opts: ["নিশার স্বপন", "স্নেহের তৃষ্ণা", "মাতৃদুগ্ধ", "মায়ামন্ত্রধ্বনি"],
    ans: 2,
    info: "অনুধাবনমূলক",
    boardInfo: "ঢা. বো. '২০২৩",
  },
  {
    id: 3,
    q: "'বোশেখ' কবিতায় ঝড়ো হাওয়া কার ঘর উড়িয়ে নিয়ে যায়?",
    opts: ["চাষির", "দুঃখী মায়ের", "টুনটুনি পাখির", "বাবুই পাখির"],
    ans: 2,
    info: "জ্ঞানমূলক",
    boardInfo: "ঢা. বো. '২০২৩",
  },
  {
    id: 4,
    q: "'তোমাকে পাওয়ার জন্যে, হে স্বাধীনতা' কবিতায় বর্ণিত মাঝির নাম কী?",
    opts: ["সগীর আলী", "করিম শেখ", "মতলব মিয়া", "রুস্তম শেখ"],
    ans: 2,
    info: "তথ্যভিত্তিক",
    boardInfo: "ঢা. বো. '২০২৩",
  },
  {
    id: 5,
    q: "'আমি কোনো আগন্তুক নই' কবিতায় ডুমুরের ডালে কোন পাখি বসে আছে?",
    opts: ["শালিক", "দোয়েল", "টুনটুনি", "মাছরাঙা"],
    ans: 3,
    info: "জ্ঞানমূলক",
    boardInfo: "ঢা. বো. '২০২৩",
  },
  {
    id: 6,
    q: "'বৃষ্টি' কবিতায় কবি কোথায় শিহরণ দেখতে পাচ্ছেন?",
    opts: ["মাঠে", "পথে", "অরণ্যে", "প্রান্তরে"],
    ans: 2,
    info: "অনুধাবনমূলক",
    boardInfo: "ঢা. বো. '২০২৩",
  },
  {
    id: 7,
    q: "আসমানের তারাকে কবি সাক্ষী মেনেছেন কেন?",
    opts: [
      "সৌন্দর্যের কারণে",
      "উজ্জ্বলতার কারণে",
      "শাশ্বত অবস্থানের কারণে",
      "কবির খুব পছন্দের কারণে",
    ],
    ans: 2,
    info: "উচ্চতর দক্ষতা",
    boardInfo: "ঢা. বো. '২০২৩",
  },
  {
    id: 8,
    q: "'তোমাকে পাওয়ার জন্যে, হে স্বাধীনতা' কবিতায় তেজি তরুণের পদভারে ব্যক্ত হয়েছে—",
    romanPoints: ["সাহসিকতা", "প্রেম", "দৃঢ় প্রতিজ্ঞা"],
    opts: ["i ও ii", "i ও iii", "ii ও iii", "i, ii ও iii"],
    ans: 3,
    info: "প্রয়োগমূলক",
    boardInfo: "'২০২৩",
    isImportant: true,
  },
  {
    id: 9,
    context:
      "সকলের তরে সকলে আমরা\nপ্রত্যেকে মোরা পরের তরে\nউদ্দীপক ও 'উমর ফারুক' কবিতায় ফুটে উঠেছে",
    romanPoints: ["পরোপকার", "আত্মত্যাগ", "মানব সেবা"],
    q: "নিচের কোনটি সঠিক?",
    opts: ["i ও ii", "i ও iii", "ii ও iii", "i, ii ও iii"],
    ans: 3,
    info: "বহুপদী সমাপ্তিসূচক",
    boardInfo: "ঢা. বো. '২০২৩",
  },
];

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export function toBnNum(num: number | string): string {
  return num
    .toString()
    .split("")
    .map((c) => BANGLA_NUMS[parseInt(c)] || c)
    .join("");
}

export function padZero(num: number): string {
  const str = num.toString().padStart(2, "0");
  return toBnNum(str);
}

const SET_CODES = ["ক", "খ", "গ", "ঘ"];
const OPTION_LETTERS = ["ক", "খ", "গ", "ঘ"];

const SHEET_THEME_COLORS = [
  "#064e3b", // Deep Forest Green
  "#1e3a8a", // Navy Blue
  "#881337", // Crimson Red
  "#581c87", // Deep Purple
  "#78350f", // Dark Brown
  "#0f172a", // Black / Dark Slate
  "#059669", // Emerald Green
  "#2563eb", // Royal Blue
  "#dc2626", // Red
  "#7c3aed", // Violet
  "#d97706", // Amber / Gold
  "#334155", // Slate Grey
];

interface QuestionStudioProps {
  paperId?: string;
  initialSubject?: string;
  initialSubjectCode?: string;
  initialClass?: string;
  initialClassGrade?: number;
  initialChapter?: string;
  initialExamName?: string;
  initialInstitution?: string;
  initialQuestionCount?: number;
  initialHideQuestions?: boolean;
  initialShowOmr?: boolean;
  initialShowSheet?: boolean;
  initialQuestionType?: "MCQ" | "CREATIVE" | "COMBINED";
  initialQuestions?: QuestionItem[];
  onPaperSaved?: (paper: any) => void;
  onBack?: () => void;
}

export default function QuestionStudio({
  paperId,
  initialSubject = "বাংলা ১ম পত্র",
  initialSubjectCode = "",
  initialClass = "নবম/দশম",
  initialClassGrade = 9,
  initialChapter = "",
  initialExamName = "মডেল টেস্ট পরীক্ষা",
  initialInstitution = "",
  initialQuestionCount,
  initialHideQuestions = false,
  initialShowOmr = false,
  initialShowSheet = false,
  initialQuestionType = "MCQ",
  initialQuestions,
  onPaperSaved,
  onBack,
}: QuestionStudioProps) {
  // Teacher Institution Profile (Fetched dynamically from /api/teacher/institution)
  const [institution, setInstitution] = useState<any>(null);
  const [currentPaperId, setCurrentPaperId] = useState<string>(paperId || "");
  const [isSavingPaper, setIsSavingPaper] = useState<boolean>(false);

  // Questions State
  const [questions, setQuestions] = useState<QuestionItem[]>(
    initialQuestions && initialQuestions.length > 0
      ? initialQuestions
      : DEFAULT_QUESTIONS,
  );

  // Sync when initialQuestions change
  useEffect(() => {
    if (initialQuestions && initialQuestions.length > 0) {
      setQuestions(initialQuestions);
      setTimeMinutes(initialQuestionCount || initialQuestions.length);
      setOmrQuestionCount(Math.max(10, Math.min(100, initialQuestions.length)));
    }
  }, [initialQuestions, initialQuestionCount]);

  const [setCodeIndex, setSetCodeIndex] = useState<number>(0); // 0 = ক, 1 = খ...
  const [timeMinutes, setTimeMinutes] = useState<number>(
    initialQuestionCount ||
      (initialQuestions && initialQuestions.length > 0
        ? initialQuestions.length
        : 15),
  );

  // SECTION 1: প্রশ্নে সংযুক্তি (Attachments)
  const [showAnswerSheet, setShowAnswerSheet] = useState<boolean>(false);
  const [showChirbut, setShowChirbut] = useState<boolean>(false);
  const [hideQuestions, setHideQuestions] =
    useState<boolean>(initialHideQuestions);
  const [showOmr, setShowOmr] = useState<boolean>(initialShowOmr);
  const [omrQuestionCount, setOmrQuestionCount] = useState<number>(
    Math.max(
      10,
      Math.min(100, initialQuestionCount || initialQuestions?.length || 20),
    ),
  );
  const [omrColumns, setOmrColumns] = useState<2 | 3 | 4>(4);
  const [showImportant, setShowImportant] = useState<boolean>(false);
  const [showQuestionInfo, setShowQuestionInfo] = useState<boolean>(false);
  const [showStudentInfo, setShowStudentInfo] = useState<boolean>(false);
  const [showSubjectCode, setShowSubjectCode] = useState<boolean>(false);
  const [showMarksBox, setShowMarksBox] = useState<boolean>(false); // default OFF, turned ON in screenshot 6
  const [showQrCode, setShowQrCode] = useState<boolean>(true); // Dynamic PDF auto-download QR code (ON by default)

  const resolvedSubjectCode = useMemo(() => {
    if (initialSubjectCode && initialSubjectCode.trim()) {
      return initialSubjectCode.trim();
    }
    const names = (initialSubject || "")
      .split(",")
      .map((n) => n.trim())
      .filter(Boolean);
    const codes: string[] = [];
    const quizSubs = getSubjectsForClassAndGroup(
      initialClassGrade || 10,
      "all",
    );
    for (const name of names) {
      const lower = name.toLowerCase();
      const base = name.split("(")[0].trim().toLowerCase();
      const qMatch = quizSubs.find(
        (s) =>
          s.code &&
          (s.name.toLowerCase() === lower ||
            s.name.split("(")[0].trim().toLowerCase() === base),
      );
      if (qMatch?.code) {
        codes.push(qMatch.code);
        continue;
      }
      const nctbMatch = NCTB_SUBJECT_DATABASE.find(
        (item) =>
          item.code &&
          (item.name.toLowerCase() === lower ||
            item.name.split("(")[0].trim().toLowerCase() === base ||
            lower.includes(item.name.split("(")[0].trim().toLowerCase())),
      );
      if (nctbMatch?.code) {
        codes.push(nctbMatch.code);
      }
    }
    return Array.from(new Set(codes)).join(", ");
  }, [initialSubjectCode, initialSubject, initialClassGrade]);

  // Stable short share ID for scannable low-density PDF auto-download QR code
  const [qrShareId] = useState<string>(() => {
    if (paperId) {
      const clean = paperId.replace(/[^a-zA-Z0-9]/g, "").slice(-10);
      if (clean.length >= 6) return `q${clean}`;
    }
    const chars = "abcdefghjkmnpqrstuvwxyz23456789";
    let id = "q";
    for (let i = 0; i < 8; i++) {
      id += chars[Math.floor(Math.random() * chars.length)];
    }
    return id;
  });
  const [qrOrigin, setQrOrigin] = useState<string>("https://www.ncasn.com");

  useEffect(() => {
    if (typeof window !== "undefined" && window.location?.origin) {
      setQrOrigin(window.location.origin);
    }
  }, []);

  const qrPdfUrl = `${qrOrigin}/q/${qrShareId}`;

  // SECTION 2: প্রশ্নের মেটাডাটা (হেডার)
  const [institutionName, setInstitutionName] = useState<string>(
    initialInstitution || "প্রধান প্রতিষ্ঠান",
  );
  const [institutionColor, setInstitutionColor] = useState<string>("#0f172a");
  const [isInstitutionModalOpen, setIsInstitutionModalOpen] =
    useState<boolean>(false);
  const [tempInstitutionName, setTempInstitutionName] = useState<string>("");
  const [headerFontSize, setHeaderFontSize] = useState<number>(19); // 19px in screenshot
  const [showClassName, setShowClassName] = useState<boolean>(true);
  const [showSubjectName, setShowSubjectName] = useState<boolean>(true);
  const [showChapterName, setShowChapterName] = useState<boolean>(false);
  const [showSetCode, setShowSetCode] = useState<boolean>(true);
  const [showExamName, setShowExamName] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(true);

  // SECTION 3: ডকুমেন্ট কাস্টমাইজেশন
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [textAlignment, setTextAlignment] = useState<
    "left" | "center" | "right" | "justify"
  >("justify");
  const [paperSize, setPaperSize] = useState<"A4" | "Letter" | "Legal" | "A5">(
    "A4",
  );
  const [showPageNumber, setShowPageNumber] = useState<boolean>(false);
  const [isPageNumberModalOpen, setIsPageNumberModalOpen] =
    useState<boolean>(false);
  const [pageNumberText, setPageNumberText] = useState<string>("পৃষ্ঠা");
  const [pageNumberPosition, setPageNumberPosition] =
    useState<string>("উপরে ডানে");
  const [pageNumberFontSize, setPageNumberFontSize] = useState<number>(16);
  const [pageNumberFormat, setPageNumberFormat] =
    useState<string>("বাংলা (১, ২, ৩)");
  const [optionStyle, setOptionStyle] = useState<number>(1); // 0: ○, 1: ( ), 2: ., 3: )
  const [fontFamily, setFontFamily] = useState<string>("বাংলা");
  const [fontSize, setFontSize] = useState<number>(14); // 14px in screenshot
  const [columns, setColumns] = useState<1 | 2 | 3>(
    initialQuestionType === "CREATIVE" ? 1 : 2,
  ); // 1 col for creative, 2 columns for MCQ/Combined
  const [showColumnDivider, setShowColumnDivider] = useState<boolean>(true);
  const [questionGap, setQuestionGap] = useState<number>(0); // 0px in screenshot
  const [columnGap, setColumnGap] = useState<number>(15); // 15px in screenshot

  // Page Setup Modal & Margins State (Screenshot 1: media_1796015861593_bebbf15a.png)
  const [isPageSetupOpen, setIsPageSetupOpen] = useState<boolean>(false);
  const [paddingTop, setPaddingTop] = useState<number>(0);
  const [paddingBottom, setPaddingBottom] = useState<number>(0);
  const [paddingLeft, setPaddingLeft] = useState<number>(0);
  const [paddingRight, setPaddingRight] = useState<number>(0);

  // SECTION 4: সহায়ক টুলস & Sheet Settings State (Screenshot 2: media_1796015861604_a9a48e84.png)
  const [detectDuplicates, setDetectDuplicates] = useState<boolean>(false);
  const [showSheetOption, setShowSheetOption] =
    useState<boolean>(initialShowSheet);
  const [isSheetSettingsOpen, setIsSheetSettingsOpen] =
    useState<boolean>(false);
  const [sheetInstructorName, setSheetInstructorName] =
    useState<string>("Merxo Dev");
  const [showInstructorName, setShowInstructorName] = useState<boolean>(true);
  const [sheetLectureNo, setSheetLectureNo] = useState<string>("০১");
  const [showLectureNo, setShowLectureNo] = useState<boolean>(true);
  const [sheetLectureTopic, setSheetLectureTopic] =
    useState<string>("মডেল টেস্ট");
  const [showLectureTopic, setShowLectureTopic] = useState<boolean>(true);
  const [sheetDate, setSheetDate] = useState<string>("৩০/১১/২০২৬");
  const [showDate, setShowDate] = useState<boolean>(true);
  const [isColoredBackground, setIsColoredBackground] =
    useState<boolean>(false);
  const [sheetThemeColor, setSheetThemeColor] = useState<string>("#064e3b");

  // SECTION 5: ব্র্যান্ডিং
  const [showLogo, setShowLogo] = useState<boolean>(false);
  const [isLogoModalOpen, setIsLogoModalOpen] = useState<boolean>(false);
  const [logoPositionType, setLogoPositionType] = useState<"simple" | "drag">(
    "drag",
  );
  const [logoSize, setLogoSize] = useState<number>(48);
  const [logoOpacity, setLogoOpacity] = useState<number>(100);
  const [logoX, setLogoX] = useState<number>(10);
  const [logoY, setLogoY] = useState<number>(50);

  const [showHeaderBranding, setShowHeaderBranding] = useState<boolean>(false);
  const [isHeaderModalOpen, setIsHeaderModalOpen] = useState<boolean>(false);
  const [headerText, setHeaderText] = useState<string>("বুস্টার সাজেশন প্যাক");
  const [headerColor, setHeaderColor] = useState<string>("#065f46");
  const [headerBannerFontSize, setHeaderBannerFontSize] = useState<number>(20);
  const [headerHeight, setHeaderHeight] = useState<number>(40);
  const [headerAlign, setHeaderAlign] = useState<"left" | "center" | "right">(
    "center",
  );
  const [headerFont, setHeaderFont] = useState<string>("একুশ");
  const [headerBold, setHeaderBold] = useState<boolean>(true);
  const [headerItalic, setHeaderItalic] = useState<boolean>(false);
  const [headerUrl, setHeaderUrl] = useState<string>("");

  const [showFooterBranding, setShowFooterBranding] = useState<boolean>(false);
  const [isFooterModalOpen, setIsFooterModalOpen] = useState<boolean>(false);
  const [footerText, setFooterText] = useState<string>(
    "সফলতার ৩টি ধাপ। অনুশীলন! অনুশীলন! অনুশীলন!",
  );
  const [footerColor, setFooterColor] = useState<string>("#065f46");
  const [footerFontSize, setFooterFontSize] = useState<number>(16);
  const [footerHeight, setFooterHeight] = useState<number>(30);
  const [footerAlign, setFooterAlign] = useState<"left" | "center" | "right">(
    "center",
  );
  const [footerFont, setFooterFont] = useState<string>("একুশ");
  const [footerBold, setFooterBold] = useState<boolean>(true);
  const [footerItalic, setFooterItalic] = useState<boolean>(false);
  const [footerUrl, setFooterUrl] = useState<string>("");

  const [showWatermark, setShowWatermark] = useState<boolean>(false);
  const [isWatermarkModalOpen, setIsWatermarkModalOpen] =
    useState<boolean>(false);
  const [watermarkTextEnabled, setWatermarkTextEnabled] =
    useState<boolean>(true);
  const [watermarkText, setWatermarkText] = useState<string>("CONFIDENTIAL");
  const [watermarkFont, setWatermarkFont] = useState<string>("একুশ");
  const [watermarkFontSize, setWatermarkFontSize] = useState<number>(40);
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(20);
  const [watermarkImageEnabled, setWatermarkImageEnabled] =
    useState<boolean>(false);
  const [watermarkRotation, setWatermarkRotation] = useState<number>(-45);

  const [showAddress, setShowAddress] = useState<boolean>(false);
  const [showAddressSpecific, setShowAddressSpecific] = useState<boolean>(true);
  const [showAddressUpazila, setShowAddressUpazila] = useState<boolean>(true);
  const [showAddressZilla, setShowAddressZilla] = useState<boolean>(true);
  const [showAddressBivag, setShowAddressBivag] = useState<boolean>(false);
  const [addressSpecificText, setAddressSpecificText] =
    useState<string>("মিরপুর-১০");
  const [addressUpazilaText, setAddressUpazilaText] =
    useState<string>("মিরপুর");
  const [addressZillaText, setAddressZillaText] = useState<string>("ঢাকা");
  const [addressBivagText, setAddressBivagText] =
    useState<string>("ঢাকা বিভাগ");

  // Add Question Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newQuestionType, setNewQuestionType] = useState<
    "MCQ" | "CREATIVE" | "SHORT" | "OTHER"
  >(initialQuestionType === "CREATIVE" ? "CREATIVE" : "MCQ");
  const [newQuestionText, setNewQuestionText] = useState<string>("");
  const [newContext, setNewContext] = useState<string>("");
  const [newSubQuestions, setNewSubQuestions] = useState<
    { label: string; text: string; marks: number }[]
  >([
    { label: "ক", text: "", marks: 1 },
    { label: "খ", text: "", marks: 2 },
    { label: "গ", text: "", marks: 3 },
    { label: "ঘ", text: "", marks: 4 },
  ]);
  const [newMarks, setNewMarks] = useState<number>(2);
  const [newOtherTag, setNewOtherTag] = useState<string>(
    "সংক্ষিপ্ত / অন্যান্য",
  );
  const [newImageUrl, setNewImageUrl] = useState<string>("");
  const [newOptions, setNewOptions] = useState<string[]>(["", "", "", ""]);
  const [newAns, setNewAns] = useState<number>(0);
  const [saveCustomToDb, setSaveCustomToDb] = useState<boolean>(true);

  // Question Bank Search Modal State
  const [isBankModalOpen, setIsBankModalOpen] = useState<boolean>(false);
  const [bankSearchQuery, setBankSearchQuery] = useState<string>("");
  const [bankQuestions, setBankQuestions] = useState<QuestionItem[]>([]);
  const [selectedBankIds, setSelectedBankIds] = useState<Set<number>>(
    new Set(),
  );
  const [isBankLoading, setIsBankLoading] = useState<boolean>(false);
  const [bankChapterFilter, setBankChapterFilter] = useState<string>(
    initialChapter || "",
  );
  const [bankScope, setBankScope] = useState<"subject" | "chapter" | "all">(
    "subject",
  );

  // Sync institution name from prop & dynamically fetch /api/teacher/institution
  useEffect(() => {
    if (initialInstitution && initialInstitution.trim()) {
      setInstitutionName(initialInstitution.trim());
    }
  }, [initialInstitution]);

  useEffect(() => {
    let active = true;
    fetch("/api/teacher/institution", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.success || !data.institution) return;
        const inst = data.institution;
        setInstitution(inst);
        if (inst.institutionName && inst.institutionName.trim()) {
          setInstitutionName(inst.institutionName.trim());
        }
        if (inst.teacherName && inst.teacherName.trim()) {
          setSheetInstructorName(inst.teacherName.trim());
        }
        if (inst.address) setAddressSpecificText(inst.address);
        if (inst.upazila) setAddressUpazilaText(inst.upazila);
        if (inst.district) setAddressZillaText(inst.district);
        if (inst.division) setAddressBivagText(`${inst.division} বিভাগ`);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Load questions from Question Bank API
  const loadBankQuestions = async (
    search = bankSearchQuery,
    scopeOverride: "subject" | "chapter" | "all" = bankScope,
  ) => {
    setIsBankLoading(true);
    try {
      const params = new URLSearchParams();
      if (initialClassGrade)
        params.set("classGrade", String(initialClassGrade));
      if (scopeOverride !== "all" && initialSubject) {
        params.set("subject", initialSubject);
      }
      if (
        scopeOverride === "chapter" &&
        bankChapterFilter &&
        !bankChapterFilter.includes("সকল অধ্যায়")
      ) {
        params.set("chapter", bankChapterFilter);
      }
      params.set("scope", scopeOverride);
      if (search && search.trim()) params.set("search", search.trim());
      params.set("limit", "100");

      const res = await fetch(`/api/teacher/questions?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const mappedList: QuestionItem[] = (data.questions || []).map(
          (q: any, idx: number) => ({
            id: idx + 1000,
            q: q.q,
            opts: Array.isArray(q.opts)
              ? q.opts
              : Array.isArray(q.options)
                ? q.options
                : ["ক", "খ", "গ", "ঘ"],
            ans: typeof q.ans === "number" ? q.ans : 0,
            context: q.context || q.stem,
            romanPoints: Array.isArray(q.romanPoints || q.items)
              ? q.romanPoints || q.items
              : undefined,
            info:
              q.info ||
              (q.subject
                ? q.subject
                : q.classGrade
                  ? `${q.classGrade}ম শ্রেণি`
                  : "জ্ঞানমূলক"),
            boardInfo: q.boardInfo || q.chapter || "NCTB প্রশ্ন ব্যাংক",
            isImportant: q.isImportant,
            questionType: q.questionType,
            imageUrl: q.imageUrl,
            subQuestions: q.subQuestions,
            marks: q.marks,
          }),
        );
        setBankQuestions(mappedList);
      } else {
        toast.error("প্রশ্ন ব্যাংক লোড করতে ব্যর্থ হয়েছে");
      }
    } catch (err) {
      console.error("Bank questions fetch error:", err);
      toast.error("সার্ভার সমস্যা হয়েছে");
    } finally {
      setIsBankLoading(false);
    }
  };

  // Toggle selection in question bank
  const toggleSelectBankQuestion = (id: number) => {
    setSelectedBankIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Select / Unselect all in question bank
  const handleSelectAllBank = () => {
    if (
      selectedBankIds.size === bankQuestions.length &&
      bankQuestions.length > 0
    ) {
      setSelectedBankIds(new Set());
    } else {
      setSelectedBankIds(new Set(bankQuestions.map((q) => q.id)));
    }
  };

  // Insert selected bank questions into exam paper
  const handleInsertBankQuestions = () => {
    if (selectedBankIds.size === 0) {
      toast.error("অন্তত একটি প্রশ্ন নির্বাচন করুন");
      return;
    }
    const toAdd = bankQuestions
      .filter((q) => selectedBankIds.has(q.id))
      .map((q, idx) => ({
        ...q,
        id: Date.now() + idx,
      }));

    setQuestions((prev) => [...prev, ...toAdd]);
    toast.success(`${toAdd.length}টি প্রশ্ন সফলভাবে প্রশ্নপত্রে যুক্ত হয়েছে!`);
    setIsBankModalOpen(false);
    setSelectedBankIds(new Set());
  };

  const printRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);

  const getPdfFileTitle = () =>
    `${institutionName || "প্রশ্নপত্র"}-${initialSubject || "MCQ"}-${
      initialExamName || "পরীক্ষা"
    }`
      .replace(/[\\/:*?"<>|]/g, "")
      .trim();

  // Builds the exact WYSIWYG print HTML (same DOM as on screen, QR code SVG included)
  const buildCurrentPrintHtml = (): string | null => {
    const paperEl =
      printRef.current || document.getElementById("exam-paper-container");
    if (!paperEl) return null;
    return buildPrintHtmlDocument(paperEl as HTMLElement, {
      title: getPdfFileTitle(),
      paperSize,
    });
  };

  // Sync snapshot + exact print HTML to /api/public/question-pdf (powers QR auto-download & vector PDF)
  const syncPublicQuestionPdf = async (force = false): Promise<boolean> => {
    if ((!showQrCode && !force) || questions.length === 0) return false;
    try {
      const addressText = showAddress
        ? [
            showAddressSpecific && (addressSpecificText || "মিরপুর-১০"),
            showAddressUpazila && (addressUpazilaText || "মিরপুর"),
            showAddressZilla && (addressZillaText || "ঢাকা"),
            showAddressBivag && (addressBivagText || "ঢাকা বিভাগ"),
          ]
            .filter(Boolean)
            .join(", ")
        : "";

      const html = buildCurrentPrintHtml();

      const res = await fetch("/api/public/question-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shareId: qrShareId,
          html,
          fileName: getPdfFileTitle(),
          paperSize,
          institutionName:
            institutionName ||
            institution?.institutionName ||
            "নীলফামারী ক্যাডেট একাডেমি",
          institutionColor,
          headerFontSize,
          addressText,
          examName: initialExamName || "মডেল টেস্ট পরীক্ষা",
          className: initialClass,
          subject: initialSubject,
          subjectCode: resolvedSubjectCode || "101",
          chapter: initialChapter,
          setCode: SET_CODES[setCodeIndex] || "ক",
          timeMinutes,
          showClassName,
          showSubjectName,
          showChapterName,
          showSetCode,
          showExamName,
          showInstructions,
          showMarksBox,
          showSubjectCode,
          showStudentInfo,
          showAnswerSheet,
          showChirbut,
          columns,
          optionStyle,
          questions,
        }),
      });
      return res.ok;
    } catch {
      // Silently ignore for guests or offline state
      return false;
    }
  };

  // Auto-sync QR PDF snapshot whenever question paper or settings change
  useEffect(() => {
    if (!showQrCode || questions.length === 0) return;
    const timer = setTimeout(() => {
      syncPublicQuestionPdf();
    }, 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    showQrCode,
    qrShareId,
    questions,
    institutionName,
    institutionColor,
    headerFontSize,
    initialExamName,
    initialClass,
    initialSubject,
    initialChapter,
    setCodeIndex,
    timeMinutes,
    showClassName,
    showSubjectName,
    showChapterName,
    showSetCode,
    showExamName,
    showInstructions,
    showMarksBox,
    showSubjectCode,
    showStudentInfo,
    showAnswerSheet,
    showChirbut,
    showAddress,
    addressSpecificText,
    addressUpazilaText,
    addressZillaText,
    addressBivagText,
    columns,
    optionStyle,
    paperSize,
    fontFamily,
    fontSize,
    hideQuestions,
    showOmr,
  ]);

  // Save current paper to teacher's Cloud Saved Papers (/api/teacher/my-questions)
  const handleSavePaperToCloud = async () => {
    if (questions.length === 0) {
      toast.error("সেভ করার মতো কোনো প্রশ্ন নেই");
      return;
    }
    setIsSavingPaper(true);
    try {
      const targetId = currentPaperId || `paper-${Date.now()}`;
      const res = await fetch("/api/teacher/my-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: targetId,
          title: initialExamName || `${initialSubject} মডেল টেস্ট`,
          subject: initialSubject,
          className: initialClass,
          classGrade: initialClassGrade,
          chapter: initialChapter,
          type:
            initialQuestionType === "CREATIVE"
              ? "সৃজনশীল"
              : initialQuestionType === "COMBINED"
                ? "সমন্বিত"
                : "বহুনির্বাচনী",
          tag: initialChapter || "মডেল টেস্ট",
          institutionName:
            institutionName || institution?.institutionName || "",
          isPrivate: true,
          questions,
          questionCount: questions.length,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentPaperId(data.paper.id);
        onPaperSaved?.(data.paper);
        toast.success("প্রশ্নপত্র ক্লাউডে সফলভাবে সংরক্ষিত হয়েছে!");
      } else {
        toast.error(data.error || "সংরক্ষণ করতে সমস্যা হয়েছে");
      }
    } catch {
      toast.error("সার্ভার সংযোগে সমস্যা হয়েছে");
    } finally {
      setIsSavingPaper(false);
    }
  };

  // Send current questions to Smartboard
  const handleTakeToSmartboard = () => {
    if (questions.length === 0) {
      toast.error("স্মার্টবোর্ডে নেওয়ার মতো কোনো প্রশ্ন নেই");
      return;
    }
    const smartboardPayload = {
      title: initialSubject || "মডেল টেস্ট",
      author: institution?.institutionName || "নীলফামারী ক্যাডেট একাডেমি",
      subject: initialSubject,
      classGrade: initialClassGrade,
      chapter: initialChapter,
      questions: questions.map((q, idx) => ({
        id: `q-${q.id || idx + 1}`,
        questionNumber: idx + 1,
        questionText: q.q,
        options: (q.opts || []).map((opt, oIdx) => ({
          label: ["ক", "খ", "গ", "ঘ"][oIdx] || String(oIdx + 1),
          text: opt,
        })),
        correctAnswer: typeof q.ans === "number" ? q.ans : 0,
        boardTag: q.info || initialSubject || "",
      })),
    };
    try {
      localStorage.setItem(
        "teacher_smartboard_current_paper",
        JSON.stringify(smartboardPayload),
      );
    } catch {}
    toast.success(`${questions.length}টি প্রশ্ন স্মার্টবোর্ডে পাঠানো হয়েছে!`);
    router.push("/teacher/smartboard?load=current");
  };

  // Direct HD Vector PDF Download (Real copyable text + crisp vector QR code)
  const handleDownloadPdf = async () => {
    const html = buildCurrentPrintHtml();
    if (!html) {
      toast.error("প্রশ্নপত্র পাওয়া যায়নি");
      return;
    }

    setIsDownloadingPdf(true);
    const toastId = toast.loading("অরিজিনাল HD PDF তৈরি হচ্ছে...");

    try {
      // Sync QR snapshot & print HTML so scanning QR gives identical PDF
      if (showQrCode) {
        syncPublicQuestionPdf();
      }

      const fileTitle = getPdfFileTitle() || "question-paper";
      const res = await fetch("/api/teacher/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          html,
          paperSize,
          fileName: fileTitle,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("application/pdf")) {
        const blob = await res.blob();
        triggerBlobDownload(blob, `${fileTitle}.pdf`);
        toast.success("অরিজিনাল HD PDF ডাউনলোড সম্পন্ন হয়েছে!", {
          id: toastId,
        });
        return;
      }

      // If headless Chrome isn't available in local environment, open native vector Save as PDF
      toast.dismiss(toastId);
      toast.success(
        "প্রিন্ট ডায়ালগ খোলা হচ্ছে — 'Save as PDF' সিলেক্ট করলে অরিজিনাল কপিযোগ্য টেক্সট PDF সেভ হবে",
        { duration: 4000 },
      );
      await nativePrintHtml(html);
    } catch (err) {
      console.error("PDF export error:", err);
      toast.dismiss(toastId);
      await nativePrintHtml(html);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  // Crisp Native Print handler (with vector QR Code preserved)
  const handlePrint = async () => {
    if (showQrCode) {
      syncPublicQuestionPdf();
    }
    const html = buildCurrentPrintHtml();
    if (!html) {
      toast.error("প্রশ্নপত্র পাওয়া যায়নি");
      return;
    }

    toast.success(
      "প্রিন্ট / PDF ডায়ালগ খোলা হচ্ছে — 'Save as PDF' দিয়েও অরিজিনাল PDF সেভ করতে পারবেন",
      { duration: 3500 },
    );
    await nativePrintHtml(html);
  };

  // Shuffle Questions and Rotate Set Code
  const handleShuffle = () => {
    const nextCode = (setCodeIndex + 1) % SET_CODES.length;
    setSetCodeIndex(nextCode);

    // Shuffle questions array
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    toast.success(
      `প্রশ্ন শাফল করা হয়েছে এবং সেট কোড '${SET_CODES[nextCode]}' নির্বাচিত হয়েছে!`,
    );
  };

  // Add Custom Question (MCQ, Creative/সৃজনশীল, Short, Other + optional Image)
  const handleAddQuestion = () => {
    if (newQuestionType === "MCQ") {
      if (!newQuestionText.trim() && !newImageUrl) {
        toast.error("প্রশ্নের বিবরণ বা ছবি দিন");
        return;
      }
      if (newOptions.some((opt) => !opt.trim())) {
        toast.error("সবগুলো অপশন পূরণ করুন");
        return;
      }
    } else if (newQuestionType === "CREATIVE") {
      const filledSubs = newSubQuestions.filter((sq) => sq.text.trim());
      if (!newContext.trim() && !newImageUrl && filledSubs.length === 0) {
        toast.error("উদ্দীপক/ছবি অথবা ক, খ, গ, ঘ প্রশ্ন লিখুন");
        return;
      }
    } else {
      if (!newQuestionText.trim() && !newImageUrl) {
        toast.error("প্রশ্নের বিবরণ বা ছবি দিন");
        return;
      }
    }

    const filteredSubs =
      newQuestionType === "CREATIVE"
        ? newSubQuestions
            .filter((sq) => sq.text.trim())
            .map((sq) => ({
              label: sq.label,
              text: sq.text.trim(),
              marks: sq.marks,
            }))
        : undefined;

    const computedMarks =
      newQuestionType === "CREATIVE"
        ? (filteredSubs || []).reduce((s, sq) => s + (sq.marks || 0), 0) || 10
        : newQuestionType === "SHORT" || newQuestionType === "OTHER"
          ? Math.max(1, Number(newMarks) || 2)
          : 1;

    const newQ: QuestionItem = {
      id: Date.now(),
      questionType: newQuestionType,
      q: newQuestionText.trim(),
      context:
        newQuestionType === "CREATIVE"
          ? newContext.trim() || undefined
          : undefined,
      imageUrl: newImageUrl || undefined,
      subQuestions: filteredSubs,
      marks: computedMarks,
      opts: newQuestionType === "MCQ" ? newOptions.map((o) => o.trim()) : [],
      ans: newQuestionType === "MCQ" ? newAns : 0,
      info:
        newQuestionType === "CREATIVE"
          ? "সৃজনশীল"
          : newQuestionType === "SHORT"
            ? "সংক্ষিপ্ত"
            : newQuestionType === "OTHER"
              ? newOtherTag.trim() || "অন্যান্য"
              : "শিক্ষক নির্মিত",
    };

    setQuestions([...questions, newQ]);

    if (saveCustomToDb) {
      fetch("/api/teacher/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: newQ.q,
          context: newQ.context,
          questionType: newQ.questionType,
          imageUrl: newQ.imageUrl,
          subQuestions: newQ.subQuestions,
          marks: newQ.marks,
          opts: newQ.opts,
          ans: newQ.ans,
          classGrade: initialClassGrade,
          subject: initialSubject,
          chapter: initialChapter || bankChapterFilter || "",
          info: newQ.info,
        }),
      }).catch((err) => console.error("Error saving custom question:", err));
    }

    setIsAddModalOpen(false);
    setNewQuestionText("");
    setNewContext("");
    setNewSubQuestions([
      { label: "ক", text: "", marks: 1 },
      { label: "খ", text: "", marks: 2 },
      { label: "গ", text: "", marks: 3 },
      { label: "ঘ", text: "", marks: 4 },
    ]);
    setNewMarks(2);
    setNewImageUrl("");
    setNewOptions(["", "", "", ""]);
    setNewAns(0);
    toast.success("নতুন প্রশ্ন সফলভাবে যুক্ত হয়েছে!");
  };

  const handleRemoveQuestionImage = (id: number) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, imageUrl: undefined } : q)),
    );
    toast.success("প্রশ্ন থেকে ছবি সরানো হয়েছে");
  };

  // Delete Question
  const handleDeleteQuestion = (id: number) => {
    if (questions.length <= 1) {
      toast.error("কমপক্ষে একটি প্রশ্ন থাকতে হবে");
      return;
    }
    setQuestions(questions.filter((q) => q.id !== id));
    toast.success("প্রশ্নটি মুছে ফেলা হয়েছে");
  };

  // Font family CSS mapping
  const getFontFamilyStyle = () => {
    switch (fontFamily) {
      case "English":
        return "font-default-en";
      case "কালপুরুষ":
        return "font-kalpurush";
      case "সোলায়মান লিপি":
        return "font-solaiman";
      case "বাংলা":
      default:
        return "font-default-bn";
    }
  };

  // Render Option bullet
  const renderOptionBullet = (optIdx: number) => {
    const letter = OPTION_LETTERS[optIdx];
    switch (optionStyle) {
      case 0:
        return <span className="font-semibold text-slate-700">○ {letter}</span>;
      case 1:
        return (
          <span className="inline-flex items-center justify-center font-bold text-slate-800">
            ({letter})
          </span>
        );
      case 2:
        return <span className="font-semibold text-slate-700">. {letter}</span>;
      case 3:
        return <span className="font-semibold text-slate-700">{letter})</span>;
      default:
        return <span className="font-semibold text-slate-700">({letter})</span>;
    }
  };

  // Paper width style based on paperSize
  const getPaperDimensions = () => {
    switch (paperSize) {
      case "A5":
        return "max-w-[148mm] min-h-[210mm]";
      case "Legal":
        return "max-w-[216mm] min-h-[356mm]";
      case "Letter":
        return "max-w-[216mm] min-h-[279mm]";
      case "A4":
      default:
        return "max-w-[210mm] min-h-[297mm]";
    }
  };

  // Calculate Column Split for 2 Columns dynamically based on total questions
  const splitIdx = Math.ceil(questions.length / 2);
  const col1Questions =
    columns === 2 ? questions.slice(0, splitIdx) : questions;
  const col2Questions = columns === 2 ? questions.slice(splitIdx) : [];

  // Helper to format page numbers in selected style
  const formatPageNumber = (num: number, format: string) => {
    switch (format) {
      case "English (1, 2, 3)":
        return num.toString();
      case "i, ii, iii": {
        const romanLower = [
          "i",
          "ii",
          "iii",
          "iv",
          "v",
          "vi",
          "vii",
          "viii",
          "ix",
          "x",
        ];
        return romanLower[num - 1] || num.toString();
      }
      case "I, II, III": {
        const romanUpper = [
          "I",
          "II",
          "III",
          "IV",
          "V",
          "VI",
          "VII",
          "VIII",
          "IX",
          "X",
        ];
        return romanUpper[num - 1] || num.toString();
      }
      case "বাংলা (১, ২, ৩)":
      default: {
        const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
        return num
          .toString()
          .split("")
          .map((d) => bnDigits[parseInt(d, 10)] || d)
          .join("");
      }
    }
  };

  // Helper for page number position CSS classes
  const getPageNumberPositionStyle = (pos: string) => {
    switch (pos) {
      case "উপরে বামে":
        return "top-3 left-4 text-left";
      case "উপরে মাঝখানে":
        return "top-3 left-1/2 -translate-x-1/2 text-center";
      case "উপরে ডানে":
        return "top-3 right-4 text-right";
      case "নিচে বামে":
        return "bottom-3 left-4 text-left";
      case "নিচে মাঝখানে":
        return "bottom-3 left-1/2 -translate-x-1/2 text-center";
      case "নিচে ডানে":
        return "bottom-3 right-4 text-right";
      default:
        return "top-3 right-4 text-right";
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] -m-4 sm:-m-6 pb-20 animate-fadeIn font-sans relative">
      {/* Print Specific CSS */}
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;600;700&family=Hind+Siliguri:wght@400;600;700&family=Tiro+Bangla:ital@0;1&family=Noto+Serif+Bengali:wght@400;600;700&family=Inter:wght@400;600;700&display=swap");

        .font-kalpurush {
          font-family:
            "Tiro Bangla", "Noto Serif Bengali", "Kalpurush", serif !important;
        }
        .font-solaiman {
          font-family: "Anek Bangla", "SolaimanLipi", sans-serif !important;
        }
        .font-default-bn {
          font-family:
            "ClearBanglaOne", "Hind Siliguri", "Noto Sans Bengali", sans-serif !important;
        }
        .font-default-en {
          font-family:
            "Inter",
            -apple-system,
            BlinkMacSystemFont,
            sans-serif !important;
        }

        .no-scrollbar::-webkit-scrollbar {
          display: none !important;
        }
        .no-scrollbar {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
        @media print {
          header,
          aside,
          nav,
          .no-print {
            display: none !important;
          }
          body * {
            visibility: hidden;
          }
          #exam-paper-container,
          #exam-paper-container * {
            visibility: visible !important;
          }
          #exam-paper-container svg {
            max-width: none !important;
            shape-rendering: crispEdges !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          [data-qr-header-box="true"] {
            display: flex !important;
            visibility: visible !important;
          }
          #exam-paper-container {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 8mm !important;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: ${paperSize} portrait;
            margin: 8mm;
          }
        }
      `}</style>

      {/* ─────────────────────────────────────────────────────────────
          MAIN DUAL COLUMN LAYOUT:
          LEFT: LIVE EXAM PAPER VIEW
          RIGHT: CONTROL SIDEBAR (MATCHING SCREENSHOTS 2, 3, 4, 5, 6)
      ───────────────────────────────────────────────────────────── */}
      <div className="max-w-[1600px] mx-auto p-3 sm:p-5 flex flex-col xl:flex-row gap-5 items-start">
        {/* ═══════════════════════════════════════════════════════════
            LEFT: LIVE PRINTABLE QUESTION PAPER & TOP BAR
        ═══════════════════════════════════════════════════════════ */}
        <div className="flex-1 w-full flex flex-col items-center">
          {/* ─────────────────────────────────────────────────────────────
              TOP GREEN QUICK SETTINGS BAR (MATCHING SCREENSHOT 2)
          ───────────────────────────────────────────────────────────── */}
          <div className="w-full max-w-[210mm] bg-white border-t-2 border-[#008f5d] border-x border-b border-slate-200/90 rounded-t-md p-3 mb-3 text-center shadow-2xs no-print">
            {onBack && (
              <div className="text-left mb-1">
                <button
                  onClick={onBack}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-emerald-700 font-bold transition-colors cursor-pointer"
                >
                  <FaArrowLeft className="w-3.5 h-3.5" />
                  <span>প্রশ্নপত্র তালিকায় ফিরে যান</span>
                </button>
              </div>
            )}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100">
              <div className="text-left">
                <h2 className="text-sm font-bold text-slate-800">
                  কুইক সেটিংস ও প্রশ্ন ব্যাংক
                </h2>
                <div className="text-[11px] text-slate-500 font-sans">
                  {initialClass} • {initialSubject}{" "}
                  {initialChapter ? `(${initialChapter})` : ""} | মোট প্রশ্ন:{" "}
                  <span className="font-bold text-emerald-700">
                    {questions.length}টি
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSavePaperToCloud}
                  disabled={isSavingPaper}
                  className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-60 shadow-2xs"
                  title="প্রশ্নপত্রটি 'আমার তৈরী প্রশ্ন' তালিকায় সেভ করুন"
                >
                  {isSavingPaper ? (
                    <FaSpinner className="w-3 h-3 animate-spin" />
                  ) : (
                    <FaCheck className="w-3 h-3" />
                  )}
                  <span>{isSavingPaper ? "সেভ হচ্ছে..." : "ক্লাউডে সেভ"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  title="প্রশ্ন শাফল করুন"
                >
                  <FaShuffle className="w-3 h-3 text-slate-500" />
                  <span>শাফল</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => {
                  setIsBankModalOpen(true);
                  setSelectedBankIds(new Set());
                  loadBankQuestions(bankSearchQuery, bankScope);
                }}
                className="px-3.5 py-1.5 rounded-sm bg-[#008f5d] hover:bg-[#007a4f] text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <FaMagnifyingGlass className="w-3 h-3" />
                <span>প্রশ্ন ব্যাংক থেকে খুঁজুন</span>
              </button>

              <button
                onClick={() => setIsAddModalOpen(true)}
                className="px-3.5 py-1.5 rounded-sm bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <FaPlus className="w-3 h-3" />
                <span>+ ম্যানুয়াল প্রশ্ন যোগ করুন</span>
              </button>

              <button
                type="button"
                onClick={handleTakeToSmartboard}
                className="px-3.5 py-1.5 rounded-sm bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                title="এই প্রশ্নপত্রটি নিয়ে স্মার্টবোর্ড চালু করুন"
              >
                <FaChalkboardUser className="w-3 h-3" />
                <span>স্মার্টবোর্ডে নিন</span>
              </button>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              EXAM PAPER SHEET (MATCHING SCREENSHOT 2 & 6)
          ───────────────────────────────────────────────────────────── */}
          <div className="w-full flex justify-center overflow-x-auto pb-8">
            <div
              id="exam-paper-container"
              ref={printRef}
              className={`w-full ${getPaperDimensions()} bg-white shadow-md border border-slate-300 relative select-none text-slate-900 transition-all ${getFontFamilyStyle()}`}
              style={{
                textAlign: textAlignment,
                paddingTop: `${32 + paddingTop}px`,
                paddingBottom: `${32 + paddingBottom}px`,
                paddingLeft: `${40 + paddingLeft}px`,
                paddingRight: `${40 + paddingRight}px`,
              }}
            >
              {/* Watermark (if enabled) */}
              {showWatermark && (
                <div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0 overflow-hidden"
                  style={{ opacity: watermarkOpacity / 100 }}
                >
                  {watermarkTextEnabled && watermarkText && (
                    <span
                      className="font-black text-slate-900 tracking-widest uppercase transition-all whitespace-nowrap"
                      style={{
                        fontSize: `${watermarkFontSize}px`,
                        transform: `rotate(${watermarkRotation}deg)`,
                      }}
                    >
                      {watermarkText}
                    </span>
                  )}
                  {watermarkImageEnabled && (
                    <img
                      src="/icon.png"
                      alt="Watermark Logo"
                      className="w-48 h-48 object-contain transition-all"
                      style={{ transform: `rotate(${watermarkRotation}deg)` }}
                    />
                  )}
                </div>
              )}

              {/* Dynamic Page Number (Top / Bottom, Left / Center / Right based on pageNumberPosition) */}
              {showPageNumber && (
                <div
                  className={`absolute z-20 pointer-events-none text-slate-700 font-sans ${getPageNumberPositionStyle(
                    pageNumberPosition,
                  )}`}
                  style={{ fontSize: `${pageNumberFontSize}px` }}
                >
                  {pageNumberText} {formatPageNumber(1, pageNumberFormat)}
                </div>
              )}

              {/* Top Header Banner (if enabled) */}
              {showHeaderBranding && (
                <div
                  className="w-full mb-3 rounded-xs flex items-center transition-all overflow-hidden"
                  style={{
                    backgroundColor: headerColor,
                    color: isLightColor(headerColor) ? "#1e293b" : "#ffffff",
                    height: `${headerHeight}px`,
                    justifyContent:
                      headerAlign === "left"
                        ? "flex-start"
                        : headerAlign === "right"
                          ? "flex-end"
                          : "center",
                    paddingLeft: "16px",
                    paddingRight: "16px",
                    fontSize: `${headerBannerFontSize}px`,
                    fontWeight: headerBold ? "bold" : "normal",
                    fontStyle: headerItalic ? "italic" : "normal",
                  }}
                >
                  <span>{headerText}</span>
                </div>
              )}

              {/* Logo (if enabled) */}
              {showLogo && (
                <div
                  className="absolute z-20 pointer-events-none transition-all"
                  style={{
                    left: logoPositionType === "drag" ? `${logoX}%` : "24px",
                    top: logoPositionType === "drag" ? `${logoY}%` : "24px",
                    width: `${logoSize}px`,
                    opacity: logoOpacity / 100,
                  }}
                >
                  <img
                    src="/icon.png"
                    alt="Logo"
                    className="w-full h-auto object-contain"
                  />
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  HEADER: SWITCHES BETWEEN SHEET HEADER & STANDARD EXAM HEADER
              ───────────────────────────────────────────────────────────── */}
              {showSheetOption ? (
                /* ─── LECTURE SHEET HEADER (SCREENSHOT 2: media_1796015861604_a9a48e84.png) ─── */
                <div
                  className={`relative mb-4 pb-2 border-b border-slate-300 transition-colors ${
                    isColoredBackground ? "p-3 rounded-md text-white" : ""
                  } ${showQrCode ? "min-h-[86px]" : ""}`}
                  style={
                    isColoredBackground
                      ? { backgroundColor: sheetThemeColor }
                      : undefined
                  }
                >
                  {/* Top Left: Dynamic PDF QR Code + লেকচার নং */}
                  <div className="absolute top-0 left-0 flex items-start gap-2.5 font-sans">
                    {showQrCode && (
                      <div
                        data-qr-header-box="true"
                        className="shrink-0 bg-white rounded-md p-0.5"
                      >
                        <DynamicQRCode
                          value={qrPdfUrl}
                          size={50}
                          fgColor="#000000"
                          bgColor="#ffffff"
                          includeMargin={true}
                          clickableDownload={false}
                          scanMeFrame={true}
                          scanMeLabel="SCAN ME"
                          title={`PDF ডাউনলোড QR: ${qrPdfUrl}`}
                        />
                      </div>
                    )}
                    {showLectureNo && (
                      <div className="text-xs font-bold pt-0.5">
                        লেকচার নং: {sheetLectureNo}
                      </div>
                    )}
                  </div>

                  {/* Top Right: সেট কোড & তারিখ */}
                  <div className="absolute top-0 right-0 flex flex-col items-end gap-0.5 font-sans">
                    {showSetCode && (
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <span>সেট কোড:</span>
                        <span className="inline-block border border-current px-2 py-0.5 text-xs font-black min-w-[24px] text-center">
                          {SET_CODES[setCodeIndex]}
                        </span>
                      </div>
                    )}
                    {showDate && (
                      <div className="text-xs font-bold mt-0.5">
                        তারিখ: {sheetDate}
                      </div>
                    )}
                  </div>

                  {/* Center: Class, Subject, Instructor, Lecture Topic */}
                  <div className="text-center pt-1 space-y-0.5">
                    <div className="text-xs font-bold">{initialClass}</div>
                    <div className="text-xs font-bold">{initialSubject}</div>
                    {showInstructorName && (
                      <div className="text-sm font-black tracking-tight mt-0.5">
                        ইন্সট্রাক্টর: {sheetInstructorName}
                      </div>
                    )}
                    {showLectureTopic && (
                      <div className="text-xs font-bold text-slate-700">
                        লেকচার টপিক: {sheetLectureTopic}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* ─── STANDARD EXAM HEADER ─── */
                <div
                  className={`text-center relative ${
                    showQrCode ? "min-h-[86px] px-20" : ""
                  }`}
                >
                  {/* Top-Left: Dynamic PDF Auto-Download QR Code (SCAN ME Frame) */}
                  {showQrCode && (
                    <div
                      data-qr-header-box="true"
                      className="absolute top-0 left-0 flex flex-col items-center shrink-0"
                    >
                      <DynamicQRCode
                        value={qrPdfUrl}
                        size={54}
                        fgColor="#000000"
                        bgColor="#ffffff"
                        includeMargin={true}
                        clickableDownload={false}
                        scanMeFrame={true}
                        scanMeLabel="SCAN ME"
                        title={`PDF অটো ডাউনলোড QR: ${qrPdfUrl}`}
                      />
                    </div>
                  )}

                  {/* Optional Main School Pad Name */}
                  {institutionName &&
                    institutionName !== "প্রধান প্রতিষ্ঠান" && (
                      <h1
                        className="font-black leading-tight mb-1"
                        style={{
                          fontSize: `${headerFontSize}px`,
                          color: institutionColor,
                        }}
                        contentEditable={isEditMode}
                        suppressContentEditableWarning
                      >
                        {institutionName}
                      </h1>
                    )}

                  {/* Address (if enabled) */}
                  {showAddress && (
                    <p
                      className="text-xs text-slate-600 mb-2 font-sans"
                      contentEditable={isEditMode}
                      suppressContentEditableWarning
                    >
                      {[
                        showAddressSpecific &&
                          (addressSpecificText || "মিরপুর-১০"),
                        showAddressUpazila && (addressUpazilaText || "মিরপুর"),
                        showAddressZilla && (addressZillaText || "ঢাকা"),
                        showAddressBivag && (addressBivagText || "ঢাকা বিভাগ"),
                      ]
                        .filter(Boolean)
                        .join(", ") || "ঢাকা, বাংলাদেশ"}
                    </p>
                  )}

                  {/* Exam Name (if enabled) */}
                  {showExamName && (
                    <h2
                      className="text-base font-bold text-slate-800 mb-1"
                      contentEditable={isEditMode}
                      suppressContentEditableWarning
                    >
                      {initialExamName}
                    </h2>
                  )}

                  {/* Class & Subject */}
                  <div className="flex flex-col items-center justify-center gap-0.5 mt-1">
                    {showClassName && (
                      <span
                        className="text-sm font-bold text-slate-900"
                        contentEditable={isEditMode}
                        suppressContentEditableWarning
                      >
                        {initialClass}
                      </span>
                    )}
                    {showSubjectName && (
                      <span
                        className="text-sm font-bold text-slate-900"
                        contentEditable={isEditMode}
                        suppressContentEditableWarning
                      >
                        {initialSubject}
                      </span>
                    )}
                    {showChapterName && (
                      <span
                        className="text-xs text-slate-600 italic font-sans"
                        contentEditable={isEditMode}
                        suppressContentEditableWarning
                      >
                        অধ্যায়: সকল অধ্যায়
                      </span>
                    )}
                  </div>

                  {/* ─── SET CODE & PRAPTO NOMBOR BOX (SCREENSHOT 2 & 6) ─── */}
                  <div className="absolute top-0 right-0 flex flex-col items-end gap-1.5 font-sans">
                    {showSetCode && (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                        <span>সেট কোড:</span>
                        <span
                          className="inline-block border border-slate-900 px-2 py-0.5 text-xs font-black min-w-[24px] text-center"
                          contentEditable={isEditMode}
                          suppressContentEditableWarning
                        >
                          {SET_CODES[setCodeIndex]}
                        </span>
                      </div>
                    )}

                    {/* Screenshot 6: প্রাপ্ত নম্বর ঘর */}
                    {showMarksBox && (
                      <div className="border border-black text-center text-xs font-bold overflow-hidden shadow-2xs mt-1 w-24">
                        <div className="bg-black text-white px-2 py-0.5 text-[11px] font-bold tracking-tight">
                          প্রাপ্ত নম্বর
                        </div>
                        <div className="h-6 bg-white"></div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Time & Total Marks Row */}
              <div className="flex items-center justify-between text-xs sm:text-[13px] font-bold text-slate-800 mt-2.5 pt-1 border-b border-transparent font-sans">
                <div className="flex items-center gap-1">
                  <span>সময়— {toBnNum(timeMinutes)} মিনিট</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>
                    পূর্ণমান—{" "}
                    {toBnNum(
                      questions.reduce((sum, q) => {
                        if (typeof q.marks === "number") return sum + q.marks;
                        if (q.questionType === "CREATIVE") {
                          const subSum = (q.subQuestions || []).reduce(
                            (s, sq) => s + (sq.marks || 0),
                            0,
                          );
                          return sum + (subSum || 10);
                        }
                        if (
                          q.questionType === "SHORT" ||
                          q.questionType === "OTHER"
                        ) {
                          return sum + 2;
                        }
                        return sum + 1;
                      }, 0),
                    )}
                  </span>
                </div>
              </div>

              {/* Subject Code (if enabled) */}
              {showSubjectCode && (
                <div className="text-right text-xs font-bold text-slate-700 mt-1 font-sans">
                  বিষয় কোড:{" "}
                  <span
                    className="border border-slate-800 px-1.5 py-0.5"
                    contentEditable={isEditMode}
                    suppressContentEditableWarning
                  >
                    {toBnNum(resolvedSubjectCode || "১০১")}
                  </span>
                </div>
              )}

              {/* Student Info Box (if enabled) */}
              {showStudentInfo && (
                <div className="my-3 p-2 border border-dashed border-slate-400 text-xs font-sans flex flex-wrap items-center justify-between gap-3 text-slate-700">
                  <div>
                    নাম:
                    ............................................................
                  </div>
                  <div>রোল: ......................</div>
                  <div>শ্রেণি: ......................</div>
                  <div>শাখা: ............</div>
                </div>
              )}

              {/* Instructions Notice (Screenshot 2) */}
              {showInstructions && (
                <div className="text-[11px] sm:text-xs text-slate-800 leading-relaxed font-serif my-2.5 space-y-0.5 border-b border-slate-400 pb-2">
                  <p>
                    <span className="font-bold">দ্রষ্টব্য:</span> সরবরাহকৃত
                    বহুনির্বাচনি অভীক্ষার উত্তরপত্রে প্রশ্নের ক্রমিক নম্বরের
                    বিপরীতে প্রদত্ত বর্ণসম্বলিত বৃত্তসমূহ হতে সঠিক উত্তরের
                    বৃত্তটি (●) বল পয়েন্ট কলম দ্বারা সম্পূর্ণ ভরাট করো। প্রতিটি
                    প্রশ্নের মান ১।
                  </p>
                  <p className="text-center font-bold text-slate-900">
                    প্রশ্নপত্রে কোনো প্রকার দাগ/চিহ্ন দেয়া যাবে না।
                  </p>
                </div>
              )}

              {/* ─── QUESTIONS BODY (COLUMNS & DIVIDER MATCHING SCREENSHOT 2) ─── */}
              {!hideQuestions ? (
                columns === 2 ? (
                  /* EXACT 2-COLUMN SPLIT (Col 1: Q1-Q6, Col 2: Q7-Q9) */
                  <div
                    className="mt-4 grid grid-cols-2"
                    style={{ columnGap: `${columnGap}px` }}
                  >
                    {/* Column 1 (Questions 1-6) */}
                    <div className="space-y-3">
                      {col1Questions.map((qItem, idx) => (
                        <QuestionCard
                          key={qItem.id}
                          qItem={qItem}
                          qIdx={idx}
                          fontSize={fontSize}
                          questionGap={questionGap}
                          isEditMode={isEditMode}
                          showImportant={showImportant}
                          showQuestionInfo={showQuestionInfo}
                          showAnswerSheet={showAnswerSheet}
                          renderOptionBullet={renderOptionBullet}
                          handleDeleteQuestion={handleDeleteQuestion}
                          handleRemoveQuestionImage={handleRemoveQuestionImage}
                        />
                      ))}
                    </div>

                    {/* Column 2 (Questions 7-9) */}
                    <div
                      className={`space-y-3 ${
                        showColumnDivider
                          ? "border-l border-slate-300 pl-3.5"
                          : ""
                      }`}
                    >
                      {col2Questions.map((qItem, idx) => (
                        <QuestionCard
                          key={qItem.id}
                          qItem={qItem}
                          qIdx={col1Questions.length + idx}
                          fontSize={fontSize}
                          questionGap={questionGap}
                          isEditMode={isEditMode}
                          showImportant={showImportant}
                          showQuestionInfo={showQuestionInfo}
                          showAnswerSheet={showAnswerSheet}
                          renderOptionBullet={renderOptionBullet}
                          handleDeleteQuestion={handleDeleteQuestion}
                          handleRemoveQuestionImage={handleRemoveQuestionImage}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  /* 1 or 3 COLUMNS LAYOUT */
                  <div
                    className="mt-4 grid"
                    style={{
                      gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                      columnGap: `${columnGap}px`,
                    }}
                  >
                    {questions.map((qItem, idx) => (
                      <QuestionCard
                        key={qItem.id}
                        qItem={qItem}
                        qIdx={idx}
                        fontSize={fontSize}
                        questionGap={questionGap}
                        isEditMode={isEditMode}
                        showImportant={showImportant}
                        showQuestionInfo={showQuestionInfo}
                        showAnswerSheet={showAnswerSheet}
                        renderOptionBullet={renderOptionBullet}
                        handleDeleteQuestion={handleDeleteQuestion}
                        handleRemoveQuestionImage={handleRemoveQuestionImage}
                      />
                    ))}
                  </div>
                )
              ) : null}

              {/* ─── ATTACHMENT: CHIRBUT ANSWER SHEET (AUTO-WRAPPING MULTI-ROW, ZERO SCROLLBAR) ─── */}
              {showChirbut &&
                (() => {
                  const perRow = paperSize === "A5" ? 10 : 15;
                  const chunks: { q: QuestionItem; num: number }[][] = [];
                  for (let i = 0; i < questions.length; i += perRow) {
                    chunks.push(
                      questions.slice(i, i + perRow).map((q, offset) => ({
                        q,
                        num: i + offset + 1,
                      })),
                    );
                  }

                  return (
                    <div className="mt-8 pt-4 border-t-2 border-dashed border-slate-400 break-inside-avoid">
                      <div className="text-center font-bold text-xs text-slate-900 mb-2.5 font-sans flex items-center justify-center gap-2">
                        <span>✂️ চিরকুট উত্তরপত্র</span>
                        <span className="text-[11px] font-normal text-slate-600">
                          (সেট কোড: {SET_CODES[setCodeIndex]})
                        </span>
                      </div>
                      <div className="space-y-2 w-full">
                        {chunks.map((rowItems, rowIdx) => (
                          <table
                            key={rowIdx}
                            className="w-full table-fixed border-collapse border border-slate-900 text-center text-[11px] font-sans"
                          >
                            <tbody>
                              <tr className="bg-slate-100 font-bold">
                                <td className="border border-slate-900 px-1.5 py-0.5 text-[10px] w-14 whitespace-nowrap">
                                  প্রশ্ন নং
                                </td>
                                {rowItems.map((item) => (
                                  <td
                                    key={item.num}
                                    className="border border-slate-900 px-0.5 py-0.5"
                                  >
                                    {toBnNum(item.num)}
                                  </td>
                                ))}
                                {rowItems.length < perRow &&
                                  chunks.length > 1 &&
                                  Array.from({
                                    length: perRow - rowItems.length,
                                  }).map((_, emptyIdx) => (
                                    <td
                                      key={`empty-h-${emptyIdx}`}
                                      className="border border-slate-900 px-0.5 py-0.5 bg-white"
                                    />
                                  ))}
                              </tr>
                              <tr>
                                <td className="border border-slate-900 px-1.5 py-0.5 font-bold text-[10px] whitespace-nowrap">
                                  উত্তর
                                </td>
                                {rowItems.map((item) => (
                                  <td
                                    key={item.num}
                                    className="border border-slate-900 px-0.5 py-0.5 font-bold text-slate-900"
                                  >
                                    {OPTION_LETTERS[item.q.ans]}
                                  </td>
                                ))}
                                {rowItems.length < perRow &&
                                  chunks.length > 1 &&
                                  Array.from({
                                    length: perRow - rowItems.length,
                                  }).map((_, emptyIdx) => (
                                    <td
                                      key={`empty-a-${emptyIdx}`}
                                      className="border border-slate-900 px-0.5 py-0.5 bg-white"
                                    />
                                  ))}
                              </tr>
                            </tbody>
                          </table>
                        ))}
                      </div>
                    </div>
                  );
                })()}

              {/* ─── ATTACHMENT: BOTTOM ANSWER TABLE (DYNAMIC MULTI-ROW, ALL QUESTIONS) ─── */}
              {showAnswerSheet &&
                (() => {
                  const perRow = 5;
                  const rows: { q: QuestionItem; num: number }[][] = [];
                  for (let i = 0; i < questions.length; i += perRow) {
                    rows.push(
                      questions.slice(i, i + perRow).map((q, offset) => ({
                        q,
                        num: i + offset + 1,
                      })),
                    );
                  }

                  return (
                    <div className="mt-8 pt-2 break-inside-avoid">
                      <div className="text-center font-bold text-xs text-slate-900 mb-1.5 font-sans">
                        উত্তরপত্র
                      </div>
                      <div className="w-full flex justify-center">
                        <table className="w-full table-fixed border-collapse border border-slate-900 text-center text-xs font-sans">
                          <tbody>
                            {rows.map((rowItems, rowIdx) => (
                              <tr key={rowIdx}>
                                {rowItems.map((item) => (
                                  <React.Fragment key={item.num}>
                                    <td className="border border-slate-900 px-1 py-0.5 font-normal bg-slate-50">
                                      {toBnNum(item.num)}
                                    </td>
                                    <td className="border border-slate-900 px-1 py-0.5 font-bold bg-white">
                                      {OPTION_LETTERS[item.q.ans]}
                                    </td>
                                  </React.Fragment>
                                ))}
                                {rowItems.length < perRow &&
                                  Array.from({
                                    length: perRow - rowItems.length,
                                  }).map((_, i) => (
                                    <React.Fragment key={`empty-${i}`}>
                                      <td className="border border-slate-900 px-1 py-0.5 bg-white" />
                                      <td className="border border-slate-900 px-1 py-0.5 bg-white" />
                                    </React.Fragment>
                                  ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}

              {/* ─── ATTACHMENT: OMR SHEET (EXACT SCANNER-READY REPLICA) ─── */}
              {showOmr &&
                (() => {
                  const perCol = Math.ceil(omrQuestionCount / omrColumns);
                  const columns = Array.from({ length: omrColumns }).map(
                    (_, c) => {
                      const start = c * perCol + 1;
                      const end = Math.min(omrQuestionCount, (c + 1) * perCol);
                      const qList: number[] = [];
                      for (let q = start; q <= end; q++) {
                        qList.push(q);
                      }
                      return qList;
                    },
                  );

                  return (
                    <div className="mt-8 break-inside-avoid">
                      {/* Top Divider with Italic Title */}
                      <div className="relative flex items-center justify-center my-5">
                        <div className="border-t border-slate-300 w-full absolute"></div>
                        <span className="bg-white px-5 text-sm font-serif italic text-slate-500 relative z-10 tracking-wide">
                          OMR Area
                        </span>
                      </div>

                      {/* Student Info Inputs: নাম & রোল */}
                      <div className="flex items-center justify-between text-xs text-slate-800 font-sans mb-3 px-1">
                        <div className="flex items-center gap-2 flex-1 max-w-[65%]">
                          <span className="font-bold shrink-0">নাম:</span>
                          <span className="border-b border-dashed border-slate-400 flex-1 h-3.5"></span>
                        </div>
                        <div className="flex items-center gap-2 w-[30%]">
                          <span className="font-bold shrink-0">রোল :</span>
                          <span className="border-b border-dashed border-slate-400 flex-1 h-3.5"></span>
                        </div>
                      </div>

                      {/* Outer Scannable OMR Box */}
                      <div className="border-2 border-slate-900 rounded-none p-3 bg-white">
                        {/* Top Timing / Calibration Row */}
                        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-dashed border-slate-400">
                          {/* Left calibration mark */}
                          <div className="w-3.5 h-3.5 bg-black shrink-0"></div>

                          {/* Mid-left calibration squares (5 blocks) */}
                          <div className="flex items-center gap-2">
                            <div className="w-3.5 h-3.5 bg-black"></div>
                            <div className="w-3.5 h-3.5 bg-black"></div>
                            <div className="w-3.5 h-3.5 bg-black"></div>
                            <div className="w-3.5 h-3.5 bg-black"></div>
                            <div className="w-3.5 h-3.5 bg-black"></div>
                          </div>

                          {/* Spacer */}
                          <div className="flex-1"></div>

                          {/* Right calibration squares (2 blocks) */}
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="w-3.5 h-3.5 bg-black"></div>
                            <div className="w-3.5 h-3.5 bg-black"></div>
                          </div>
                        </div>

                        {/* Question Columns with Vertical Flow */}
                        <div
                          className="grid gap-x-6 gap-y-2 text-xs font-sans"
                          style={{
                            gridTemplateColumns: `repeat(${omrColumns}, minmax(0, 1fr))`,
                          }}
                        >
                          {columns.map((colQuestions, cIdx) => (
                            <div key={cIdx} className="space-y-1.5">
                              {colQuestions.map((qNum) => (
                                <div
                                  key={qNum}
                                  className="flex items-center justify-between gap-1"
                                >
                                  <span className="w-5 text-right font-bold text-xs shrink-0 font-bangla text-slate-900">
                                    {toBnNum(qNum)}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    {OPTION_LETTERS.map((letter, lIdx) => (
                                      <span
                                        key={lIdx}
                                        className="w-5 h-5 rounded-full border border-slate-800 text-[10px] flex items-center justify-center font-serif text-slate-900 font-medium"
                                      >
                                        {letter}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Bottom Verification / Code */}
                      <div className="mt-3 text-center space-y-0.5">
                        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600 italic">
                          <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[9px] not-italic font-bold">
                            ✓
                          </span>
                          <span>This OMR is scanable</span>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <div className="text-xs text-slate-600 italic font-sans">
                            OMR Code :{" "}
                            <span className="font-bold text-slate-900 not-italic">
                              14120
                            </span>
                          </div>
                          <div className="p-0.5 bg-white border border-slate-300 rounded-xs shadow-2xs">
                            <DynamicQRCode
                              value="OMR:14120"
                              size={24}
                              title="OMR Code: 14120"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

              {/* ─── FOOTER BRANDING BANNER ─── */}
              {showFooterBranding && (
                <div
                  className="w-full mt-6 rounded-xs flex items-center transition-all overflow-hidden break-inside-avoid"
                  style={{
                    backgroundColor: footerColor,
                    color: isLightColor(footerColor) ? "#1e293b" : "#ffffff",
                    height: `${footerHeight}px`,
                    justifyContent:
                      footerAlign === "left"
                        ? "flex-start"
                        : footerAlign === "right"
                          ? "flex-end"
                          : "center",
                    paddingLeft: "16px",
                    paddingRight: "16px",
                    fontSize: `${footerFontSize}px`,
                    fontWeight: footerBold ? "bold" : "normal",
                    fontStyle: footerItalic ? "italic" : "normal",
                  }}
                >
                  <span>{footerText}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════
            RIGHT: FULL CONTROL SIDEBAR (EXACT MATCH TO SCREENSHOTS 2-6)
        ═══════════════════════════════════════════════════════════ */}
        <div className="w-full xl:w-[320px] shrink-0 bg-white rounded-md border border-slate-200/90 shadow-sm p-4 space-y-4 text-slate-800 font-sans no-print text-[13px] xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {/* Header Buttons: সেটিংস & ডাউনলোড */}
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 py-1 text-slate-700 font-bold">
              <FaGear className="w-4 h-4 text-slate-600" />
              <span>সেটিংস</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className="flex-1 py-2 px-3 rounded-sm bg-[#051e36] hover:bg-[#072d52] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
              >
                {isDownloadingPdf ? (
                  <FaSpinner className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FaDownload className="w-3.5 h-3.5" />
                )}
                <span>
                  {isDownloadingPdf ? "তৈরি হচ্ছে..." : "PDF ডাউনলোড"}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                title="প্রিন্ট / ব্রাউজার Save as PDF"
                className="py-2 px-3 rounded-sm bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer shrink-0"
              >
                <FaPrint className="w-3.5 h-3.5" />
                <span>প্রিন্ট</span>
              </button>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 1: প্রশ্নে সংযুক্তি (ATTACHMENTS)
          ───────────────────────────────────────────────────────────── */}
          <div className="border-t-2 border-[#008f5d] pt-3 space-y-2.5">
            <h3 className="font-bold text-slate-900 text-sm">
              প্রশ্নে সংযুক্তি
            </h3>

            {/* উত্তরপত্র */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">উত্তরপত্র</span>
              <ToggleSwitch
                checked={showAnswerSheet}
                onChange={setShowAnswerSheet}
              />
            </div>

            {/* চিরকুট উত্তরপত্র */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">
                চিরকুট উত্তরপত্র
              </span>
              <ToggleSwitch checked={showChirbut} onChange={setShowChirbut} />
            </div>

            {/* প্রশ্ন লুকান (Screenshot 1: media_1796021956742_6b583ae9.png) */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">প্রশ্ন লুকান</span>
              <ToggleSwitch
                checked={hideQuestions}
                onChange={setHideQuestions}
              />
            </div>

            {/* OMR সংযুক্ত (Screenshot 1 & 2) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-700 font-medium">OMR সংযুক্ত</span>
                <ToggleSwitch checked={showOmr} onChange={setShowOmr} />
              </div>

              {/* Expandable OMR Settings Card (Screenshot 2: media_1796021958725_ec0f3765.png) */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  showOmr
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="p-3 rounded-lg border border-dashed border-slate-300 bg-white space-y-2.5 shadow-2xs font-sans">
                    <div>
                      <label className="text-xs font-semibold text-slate-800">
                        Number of Question
                      </label>
                      <input
                        type="number"
                        min={10}
                        max={100}
                        value={omrQuestionCount}
                        onChange={(e) =>
                          setOmrQuestionCount(
                            Math.max(
                              10,
                              Math.min(100, Number(e.target.value) || 10),
                            ),
                          )
                        }
                        className="w-full px-3 py-1.5 mt-1 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600 font-sans"
                      />
                      <span className="text-[11px] text-slate-400 italic block mt-0.5">
                        (Valid input 10 - 100)
                      </span>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-800 block mb-1">
                        Column
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {([2, 3, 4] as const).map((col) => {
                          const isSelected = omrColumns === col;
                          return (
                            <button
                              key={col}
                              type="button"
                              onClick={() => setOmrColumns(col)}
                              className={`p-2 rounded-sm border flex items-center justify-center gap-0.5 transition-all cursor-pointer ${
                                isSelected
                                  ? "border-black ring-1 ring-black bg-white shadow-xs"
                                  : "border-slate-300 bg-white hover:bg-slate-50"
                              }`}
                            >
                              {Array.from({ length: col }).map((_, i) => (
                                <span
                                  key={i}
                                  className="w-2 h-5 bg-slate-300 rounded-2xs inline-block"
                                />
                              ))}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* গুরুত্বপূর্ণ প্রশ্ন */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">
                গুরুত্বপূর্ণ প্রশ্ন
              </span>
              <div className="flex items-center gap-2">
                <FaPalette className="w-3.5 h-3.5 text-slate-600" />
                <ToggleSwitch
                  checked={showImportant}
                  onChange={setShowImportant}
                />
              </div>
            </div>

            {/* প্রশ্নের তথ্য */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">প্রশ্নের তথ্য</span>
              <div className="flex items-center gap-2">
                <FaLightbulb className="w-3.5 h-3.5 text-amber-400" />
                <ToggleSwitch
                  checked={showQuestionInfo}
                  onChange={setShowQuestionInfo}
                />
              </div>
            </div>

            {/* শিক্ষার্থীর তথ্য */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">
                শিক্ষার্থীর তথ্য
              </span>
              <ToggleSwitch
                checked={showStudentInfo}
                onChange={setShowStudentInfo}
              />
            </div>

            {/* বিষয় কোড */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">বিষয় কোড</span>
              <ToggleSwitch
                checked={showSubjectCode}
                onChange={setShowSubjectCode}
              />
            </div>

            {/* প্রাপ্ত নম্বর ঘর (SCREENSHOT 6) */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">
                প্রাপ্ত নম্বর ঘর
              </span>
              <ToggleSwitch checked={showMarksBox} onChange={setShowMarksBox} />
            </div>

            {/* QR কোড (PDF অটো ডাউনলোড) */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">QR কোড (PDF)</span>
              <div className="flex items-center gap-2">
                <FaQrcode className="w-3.5 h-3.5 text-[#051e36]" />
                <ToggleSwitch checked={showQrCode} onChange={setShowQrCode} />
              </div>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 2: প্রশ্নের মেটাডাটা (হেডার) (SCREENSHOT 2 & 3)
          ───────────────────────────────────────────────────────────── */}
          <div className="border-t-2 border-[#008f5d] pt-3 space-y-2.5">
            <h3 className="font-bold text-slate-900 text-sm">
              প্রশ্নের মেটাডাটা (হেডার)
            </h3>

            {/* প্রতিষ্ঠানের নাম Input Group (Dynamic from /teacher/institution) */}
            <div className="flex items-center border border-slate-300 rounded-sm overflow-hidden text-xs">
              <span className="bg-slate-100 px-2 py-1.5 text-slate-600 font-medium border-r border-slate-300 whitespace-nowrap">
                প্রতিষ্ঠানের নাম
              </span>
              <input
                type="text"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                placeholder="প্রতিষ্ঠানের নাম লিখুন"
                className="flex-1 min-w-0 px-2 py-1.5 bg-white text-slate-800 font-semibold focus:outline-none truncate"
              />
              <button
                type="button"
                onClick={() => {
                  setTempInstitutionName(
                    institutionName === "প্রধান প্রতিষ্ঠান"
                      ? ""
                      : institutionName,
                  );
                  setIsInstitutionModalOpen(true);
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border-l border-slate-300 font-bold text-slate-700 cursor-pointer shrink-0 transition-colors"
                title="প্রতিষ্ঠানের নাম ও স্টাইল কাস্টমাইজ করুন"
              >
                A
              </button>
            </div>

            {/* লেখার আকার Slider (Exact Row Match: 19px) */}
            <div className="flex items-center justify-between gap-2.5 text-xs">
              <span className="text-slate-700 font-medium whitespace-nowrap">
                লেখার আকার
              </span>
              <input
                type="range"
                min="12"
                max="32"
                value={headerFontSize}
                onChange={(e) => setHeaderFontSize(parseInt(e.target.value))}
                className="flex-1 accent-[#008f5d] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
              <span className="text-slate-700 font-bold w-9 text-right">
                {headerFontSize}px
              </span>
            </div>

            {/* শ্রেণির নাম */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">শ্রেণির নাম</span>
              <ToggleSwitch
                checked={showClassName}
                onChange={setShowClassName}
              />
            </div>

            {/* বিষয়ের নাম */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">বিষয়ের নাম</span>
              <ToggleSwitch
                checked={showSubjectName}
                onChange={setShowSubjectName}
              />
            </div>

            {/* অধ্যায়ের নাম */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">অধ্যায়ের নাম</span>
              <ToggleSwitch
                checked={showChapterName}
                onChange={setShowChapterName}
              />
            </div>

            {/* সেট কোড */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">সেট কোড</span>
              <ToggleSwitch checked={showSetCode} onChange={setShowSetCode} />
            </div>

            {/* প্রোগ্রাম/পরীক্ষার নাম */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">
                প্রোগ্রাম/পরীক্ষার নাম
              </span>
              <ToggleSwitch checked={showExamName} onChange={setShowExamName} />
            </div>

            {/* নির্দেশনা */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-medium">নির্দেশনা</span>
              <ToggleSwitch
                checked={showInstructions}
                onChange={setShowInstructions}
              />
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 3: ডকুমেন্ট কাস্টমাইজেশন (SCREENSHOT 3 & 4)
          ───────────────────────────────────────────────────────────── */}
          <div className="border-t-2 border-[#008f5d] pt-3 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">
              ডকুমেন্ট কাস্টমাইজেশন
            </h3>

            {/* এডিটিং মোড (Screenshots: media_1796019730214_211223e8.png, media_1796019750457_a9ef5714.png) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-700 font-medium">এডিটিং মোড</span>
                <ToggleSwitch checked={isEditMode} onChange={setIsEditMode} />
              </div>

              {/* Smooth Animated Alert for Expand / Collapse */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isEditMode
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="bg-[#fefce8] border border-[#fde047] rounded-md p-3 text-xs font-sans space-y-2 text-[#854d0e] shadow-2xs">
                    <div className="flex items-center gap-1.5 font-bold text-[#a16207]">
                      <span className="w-4 h-4 rounded-full bg-[#ca8a04] text-white flex items-center justify-center text-[10px] shrink-0 font-black">
                        ✓
                      </span>
                      <span className="text-[13px]">এডিটিং মোড চালু রয়েছে</span>
                    </div>
                    <p className="text-[11px] text-[#713f12] leading-tight pl-5">
                      যেকোনো লেখায় ক্লিক করে সহজেই সম্পাদনা করতে পারবেন।
                    </p>
                    <div className="flex items-center gap-1.5 font-bold text-[#b45309] pt-1">
                      <span className="text-sm shrink-0">⚠️</span>
                      <span className="text-[13px]">সতর্কতা!</span>
                    </div>
                    <p className="text-[11px] text-[#713f12] leading-tight pl-5">
                      এডিট স্থায়ী নয়, সম্পাদনার পর অবশ্যই ডাউনলোড করে সংরক্ষণ
                      করুন।
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* টেক্সট এলাইনমেন্ট */}
            <div className="space-y-1">
              <label className="text-xs text-slate-700 font-medium">
                টেক্সট এলাইনমেন্ট
              </label>
              <div className="flex items-center gap-1.5">
                {[
                  { id: "left", icon: FaAlignLeft },
                  { id: "center", icon: FaAlignCenter },
                  { id: "right", icon: FaAlignRight },
                  { id: "justify", icon: FaAlignJustify },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = textAlignment === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTextAlignment(item.id as any)}
                      className={`flex-1 py-1.5 rounded-sm border text-xs flex items-center justify-center transition-all ${
                        isActive
                          ? "bg-[#008f5d] text-white border-[#008f5d]"
                          : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* পেপার সাইজ */}
            <div className="space-y-1">
              <label className="text-xs text-slate-700 font-medium">
                পেপার সাইজ
              </label>
              <div className="grid grid-cols-4 gap-1.5 text-xs">
                {(["A4", "Letter", "Legal", "A5"] as const).map((size) => {
                  const isSelected = paperSize === size;
                  return (
                    <button
                      key={size}
                      onClick={() => setPaperSize(size)}
                      className={`flex flex-col items-center justify-center p-2 rounded-sm border transition-all ${
                        isSelected
                          ? "border-[#008f5d] bg-emerald-50/60 text-[#008f5d] font-bold ring-1 ring-[#008f5d]"
                          : "border-slate-300 bg-white hover:border-slate-400 text-slate-700"
                      }`}
                    >
                      <div className="w-4 h-6 border border-current rounded-2xs mb-1 opacity-70"></div>
                      <span>{size}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Page Setup Button (Screenshot 1: media_1796015861593_bebbf15a.png) */}
            <div
              onClick={() => setIsPageSetupOpen(true)}
              className="flex items-center justify-between text-xs text-slate-700 cursor-pointer hover:text-emerald-700 transition-colors p-1 -m-1 rounded-sm"
              title="Page Setup উইন্ডো খুলুন"
            >
              <span className="font-medium">Page Setup</span>
              <FaSliders className="w-3.5 h-3.5 text-slate-600" />
            </div>

            {/* পৃষ্ঠা নম্বর */}
            <div className="flex items-center justify-between text-xs">
              <span
                onClick={() => setIsPageNumberModalOpen(true)}
                className="text-slate-700 font-medium cursor-pointer hover:text-emerald-700 transition-colors"
                title="পৃষ্ঠা নম্বর সেটিংস খুলুন"
              >
                পৃষ্ঠা নম্বর
              </span>
              <div className="flex items-center gap-2">
                <ToggleSwitch
                  checked={showPageNumber}
                  onChange={(val) => {
                    setShowPageNumber(val);
                    if (val) setIsPageNumberModalOpen(true);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setIsPageNumberModalOpen(true)}
                  className="text-slate-600 hover:text-emerald-700 cursor-pointer p-0.5 transition-colors"
                  title="পৃষ্ঠা নম্বর সেটিংস"
                >
                  <FaSliders className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* অপশন স্টাইল (Screenshot 4) */}
            <div className="space-y-1">
              <label className="text-xs text-slate-700 font-medium">
                অপশন স্টাইল
              </label>
              <div className="grid grid-cols-4 gap-1.5 text-xs">
                {[
                  { id: 0, label: "○" },
                  { id: 1, label: "( )" },
                  { id: 2, label: "." },
                  { id: 3, label: ")" },
                ].map((item) => {
                  const isActive = optionStyle === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setOptionStyle(item.id)}
                      className={`py-1 rounded-sm border font-bold transition-all text-center ${
                        isActive
                          ? "bg-[#008f5d] text-white border-[#008f5d]"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ফন্ট পরিবর্তন (Screenshot 4) */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-700 font-medium">ফন্ট পরিবর্তন</span>
              <select
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="px-2.5 py-1 rounded-sm border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none"
              >
                <option value="বাংলা">বাংলা</option>
                <option value="English">English</option>
                <option value="কালপুরুষ">কালপুরুষ</option>
                <option value="সোলায়মান লিপি">সোলায়মান লিপি</option>
              </select>
            </div>

            {/* ফন্ট সাইজ (Screenshot 4: [ - ] 14 [ + ]) */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-700 font-medium">ফন্ট সাইজ</span>
              <div className="flex items-center border border-slate-300 rounded-sm overflow-hidden bg-white">
                <button
                  onClick={() => setFontSize(Math.max(10, fontSize - 1))}
                  className="px-2.5 py-0.5 hover:bg-slate-100 font-bold border-r border-slate-200 cursor-pointer"
                >
                  -
                </button>
                <span className="px-3 py-0.5 font-bold">{fontSize}</span>
                <button
                  onClick={() => setFontSize(Math.min(22, fontSize + 1))}
                  className="px-2.5 py-0.5 hover:bg-slate-100 font-bold border-l border-slate-200 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* কলাম Layout (Screenshot 4) */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-700 font-medium">কলাম</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((col) => {
                  const isActive = columns === col;
                  return (
                    <button
                      key={col}
                      onClick={() => setColumns(col as any)}
                      className={`px-3 py-1.5 rounded-sm border text-xs font-bold transition-all flex items-center gap-0.5 ${
                        isActive
                          ? "border-[#008f5d] bg-emerald-50 text-[#008f5d] ring-1 ring-[#008f5d]"
                          : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {Array.from({ length: col }).map((_, i) => (
                        <span
                          key={i}
                          className="inline-block w-1.5 h-3 bg-current rounded-2xs"
                        ></span>
                      ))}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* কলাম ডিভাইডার (Screenshot 4) */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-700 font-medium">কলাম ডিভাইডার</span>
              <ToggleSwitch
                checked={showColumnDivider}
                onChange={setShowColumnDivider}
              />
            </div>

            {/* প্রশ্নের নিচের গ্যাপ (Screenshot 4: 0px) */}
            <div className="space-y-0.5 text-xs">
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-medium">প্রশ্নের নিচের গ্যাপ</span>
                <span className="font-bold">{questionGap}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                value={questionGap}
                onChange={(e) => setQuestionGap(parseInt(e.target.value))}
                className="w-full accent-[#008f5d] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* কলামের গ্যাপ (Screenshot 4: 15px) */}
            <div className="space-y-0.5 text-xs">
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-medium">কলামের গ্যাপ</span>
                <span className="font-bold">{columnGap}px</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                value={columnGap}
                onChange={(e) => setColumnGap(parseInt(e.target.value))}
                className="w-full accent-[#008f5d] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 4: সহায়ক টুলস (SCREENSHOT 5)
          ───────────────────────────────────────────────────────────── */}
          <div className="border-t-2 border-[#008f5d] pt-3 space-y-2.5">
            <h3 className="font-bold text-slate-900 text-sm">সহায়ক টুলস</h3>

            {/* পুনরাবৃত্ত প্রশ্ন শনাক্ত */}
            <div className="space-y-0.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 font-medium">
                  পুনরাবৃত্ত প্রশ্ন শনাক্ত
                </span>
                <ToggleSwitch
                  checked={detectDuplicates}
                  onChange={setDetectDuplicates}
                />
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                একই প্রশ্ন একাধিকবার নির্বাচিত হলে সহজে শনাক্ত ও পরিবর্তন করা
                যাবে।
              </p>
            </div>

            {/* শীট (Screenshot 2: media_1796015861604_a9a48e84.png) */}
            <div className="flex items-center justify-between text-xs">
              <span
                onClick={() => setIsSheetSettingsOpen(true)}
                className="text-slate-700 font-medium cursor-pointer hover:text-emerald-700 transition-colors"
                title="শীট সেটিংস খুলুন"
              >
                শীট
              </span>
              <div className="flex items-center gap-2">
                <ToggleSwitch
                  checked={showSheetOption}
                  onChange={(val) => {
                    setShowSheetOption(val);
                    if (val) {
                      toast.success("লেকচার শীট মোড চালু হয়েছে");
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => setIsSheetSettingsOpen(true)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-600 cursor-pointer"
                  title="শীট সেটিংস খুলুন"
                >
                  <FaSliders className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>
            </div>

            {/* শাফল (সেট কোড তৈরী) (Screenshot 5: 🔀 button) */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-700 font-medium">
                শাফল (সেট কোড তৈরী)
              </span>
              <button
                onClick={handleShuffle}
                className="p-1.5 rounded-sm border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                title="প্রশ্ন শাফল করুন এবং পরবর্তী সেট কোড তৈরি করুন"
              >
                <FaShuffle className="w-3.5 h-3.5 text-slate-700" />
              </button>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 5: ব্র্যান্ডিং (SCREENSHOT 5)
          ───────────────────────────────────────────────────────────── */}
          <div className="border-t-2 border-[#008f5d] pt-3 space-y-2.5">
            <h3 className="font-bold text-slate-900 text-sm">ব্র্যান্ডিং</h3>

            {/* লোগো (Screenshot: media_1796019436892_8733c556.png) */}
            <div className="flex items-center justify-between text-xs">
              <span
                onClick={() => setIsLogoModalOpen(true)}
                className="text-slate-700 font-medium cursor-pointer hover:text-emerald-700 transition-colors"
                title="লোগো সেটিংস খুলুন"
              >
                লোগো
              </span>
              <div className="flex items-center gap-2">
                <ToggleSwitch
                  checked={showLogo}
                  onChange={(val) => {
                    setShowLogo(val);
                    if (val) setIsLogoModalOpen(true);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setIsLogoModalOpen(true)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-600 cursor-pointer"
                  title="লোগো সেটিংস"
                >
                  <FaSliders className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>
            </div>

            {/* হেডার (Screenshot: media_1796019391599_b304c2a7.png) */}
            <div className="flex items-center justify-between text-xs">
              <span
                onClick={() => setIsHeaderModalOpen(true)}
                className="text-slate-700 font-medium cursor-pointer hover:text-emerald-700 transition-colors"
                title="হেডার সেটিংস খুলুন"
              >
                হেডার
              </span>
              <div className="flex items-center gap-2">
                <ToggleSwitch
                  checked={showHeaderBranding}
                  onChange={(val) => {
                    setShowHeaderBranding(val);
                    if (val) setIsHeaderModalOpen(true);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setIsHeaderModalOpen(true)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-600 cursor-pointer"
                  title="হেডার সেটিংস"
                >
                  <FaSliders className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>
            </div>

            {/* ফুটার (Screenshot: media_1796019341914_46c64aee.png) */}
            <div className="flex items-center justify-between text-xs">
              <span
                onClick={() => setIsFooterModalOpen(true)}
                className="text-slate-700 font-medium cursor-pointer hover:text-emerald-700 transition-colors"
                title="ফুটার সেটিংস খুলুন"
              >
                ফুটার
              </span>
              <div className="flex items-center gap-2">
                <ToggleSwitch
                  checked={showFooterBranding}
                  onChange={(val) => {
                    setShowFooterBranding(val);
                    if (val) setIsFooterModalOpen(true);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setIsFooterModalOpen(true)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-600 cursor-pointer"
                  title="ফুটার সেটিংস"
                >
                  <FaSliders className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>
            </div>

            {/* জলছাপ (Screenshots: media_1796019224186_8f7a178d.png, media_1796019247181_947da04e.png, media_1796019263310_164db51a.png) */}
            <div className="flex items-center justify-between text-xs">
              <span
                onClick={() => setIsWatermarkModalOpen(true)}
                className="text-slate-700 font-medium cursor-pointer hover:text-emerald-700 transition-colors"
                title="জলছাপ সেটিংস খুলুন"
              >
                জলছাপ
              </span>
              <div className="flex items-center gap-2">
                <ToggleSwitch
                  checked={showWatermark}
                  onChange={(val) => {
                    setShowWatermark(val);
                    if (val) setIsWatermarkModalOpen(true);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setIsWatermarkModalOpen(true)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-600 cursor-pointer"
                  title="জলছাপ সেটিংস"
                >
                  <FaSliders className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>
            </div>

            {/* ঠিকানা (Screenshots: media_1796019147969_296f89e1.png, media_1796019150885_c04e9149.png) */}
            <div className="pt-1">
              <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200/80 rounded-md">
                <span className="text-slate-800 font-medium text-xs">
                  ঠিকানা
                </span>
                <ToggleSwitch checked={showAddress} onChange={setShowAddress} />
              </div>

              {/* Smooth Animated Accordion for Expand / Collapse */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  showAddress
                    ? "grid-rows-[1fr] opacity-100 mt-2"
                    : "grid-rows-[0fr] opacity-0 mt-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="p-2.5 rounded-lg border border-dashed border-slate-300 bg-white space-y-2.5 shadow-2xs">
                    {/* স্পেসিফিক ঠিকানা */}
                    <div className="flex items-center justify-between p-2 bg-slate-50/80 rounded-md">
                      <span className="text-xs font-medium text-slate-800">
                        স্পেসিফিক ঠিকানা
                      </span>
                      <BlueToggleSwitch
                        checked={showAddressSpecific}
                        onChange={setShowAddressSpecific}
                      />
                    </div>

                    {/* উপজেলা */}
                    <div className="flex items-center justify-between p-2 bg-slate-50/80 rounded-md">
                      <span className="text-xs font-medium text-slate-800">
                        উপজেলা
                      </span>
                      <BlueToggleSwitch
                        checked={showAddressUpazila}
                        onChange={setShowAddressUpazila}
                      />
                    </div>

                    {/* জেলা */}
                    <div className="flex items-center justify-between p-2 bg-slate-50/80 rounded-md">
                      <span className="text-xs font-medium text-slate-800">
                        জেলা
                      </span>
                      <BlueToggleSwitch
                        checked={showAddressZilla}
                        onChange={setShowAddressZilla}
                      />
                    </div>

                    {/* বিভাগ */}
                    <div className="flex items-center justify-between p-2 bg-slate-50/80 rounded-md">
                      <span className="text-xs font-medium text-slate-800">
                        বিভাগ
                      </span>
                      <BlueToggleSwitch
                        checked={showAddressBivag}
                        onChange={setShowAddressBivag}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MODAL 1: PAGE SETUP MODAL (SCREENSHOT 1: media_1796015861593_bebbf15a.png)
      ───────────────────────────────────────────────────────────── */}
      {isPageSetupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Header: Dark Navy with Close X button */}
            <div className="bg-[#233044] px-5 py-3.5 flex items-center justify-between select-none">
              <h3 className="text-white font-bold text-sm sm:text-base">
                Page Setup
              </h3>
              <button
                type="button"
                onClick={() => setIsPageSetupOpen(false)}
                className="w-7 h-7 rounded-sm bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                title="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 text-xs font-sans text-slate-800">
              <p className="text-[11px] text-slate-500 leading-snug">
                প্রশ্নপত্রের ডানে, বামে, উপরে, নিচে স্পেস কমানো বাড়ানো করা যাবে।
              </p>

              {/* 4 Sliders in 2x2 Grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                {/* উপরে (Green Slider) */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-medium">উপরে</span>
                    <span className="font-bold">{paddingTop}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="60"
                    value={paddingTop}
                    onChange={(e) => setPaddingTop(parseInt(e.target.value))}
                    className="w-full accent-[#008f5d] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                </div>

                {/* নিচে (Green Slider) */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-medium">নিচে</span>
                    <span className="font-bold">{paddingBottom}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="60"
                    value={paddingBottom}
                    onChange={(e) => setPaddingBottom(parseInt(e.target.value))}
                    className="w-full accent-[#008f5d] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                </div>

                {/* বামে (Blue Slider) */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-medium">বামে</span>
                    <span className="font-bold">{paddingLeft}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="60"
                    value={paddingLeft}
                    onChange={(e) => setPaddingLeft(parseInt(e.target.value))}
                    className="w-full accent-[#2563eb] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                </div>

                {/* ডানে (Blue Slider) */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-medium">ডানে</span>
                    <span className="font-bold">{paddingRight}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="60"
                    value={paddingRight}
                    onChange={(e) => setPaddingRight(parseInt(e.target.value))}
                    className="w-full accent-[#2563eb] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* পেপার সাইজ */}
              <div className="space-y-1.5 pt-1">
                <label className="text-xs text-slate-700 font-medium">
                  পেপার সাইজ
                </label>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  {(["A4", "Letter", "Legal", "A5"] as const).map((size) => {
                    const isSelected = paperSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setPaperSize(size)}
                        className={`flex flex-col items-center justify-center p-2 rounded-sm border transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#008f5d] bg-emerald-50/70 text-[#008f5d] font-bold ring-1 ring-[#008f5d]"
                            : "border-slate-300 bg-white hover:border-slate-400 text-slate-700"
                        }`}
                      >
                        <div className="w-5 h-7 border border-current rounded-2xs mb-1 opacity-70"></div>
                        <span>{size}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 2: SHEET SETTINGS MODAL (SCREENSHOT 2: media_1796015861604_a9a48e84.png)
      ───────────────────────────────────────────────────────────── */}
      {isSheetSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Header: Dark Navy with Close X button */}
            <div className="bg-[#233044] px-5 py-3.5 flex items-center justify-between select-none">
              <h3 className="text-white font-bold text-sm sm:text-base">
                Sheet Settings
              </h3>
              <button
                type="button"
                onClick={() => setIsSheetSettingsOpen(false)}
                className="w-7 h-7 rounded-sm bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                title="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-3.5 text-xs font-sans text-slate-800">
              <p className="text-[11px] text-slate-500 leading-snug">
                শীটের সকল সেটিংস স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে।
              </p>

              {/* 5 Blue Switches */}
              <div className="space-y-2.5">
                {/* ইন্সট্রাক্টর নেম */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-700">
                      ইন্সট্রাক্টর নেম
                    </span>
                    <button
                      onClick={() => {
                        const custom = prompt(
                          "ইন্সট্রাক্টরের নাম লিখুন:",
                          sheetInstructorName,
                        );
                        if (custom !== null) setSheetInstructorName(custom);
                      }}
                      className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                    >
                      ({sheetInstructorName})
                    </button>
                  </div>
                  <BlueToggleSwitch
                    checked={showInstructorName}
                    onChange={setShowInstructorName}
                  />
                </div>

                {/* লেকচার নম্বর */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-700">
                      লেকচার নম্বর
                    </span>
                    <button
                      onClick={() => {
                        const custom = prompt(
                          "লেকচার নম্বর লিখুন:",
                          sheetLectureNo,
                        );
                        if (custom !== null) setSheetLectureNo(custom);
                      }}
                      className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                    >
                      ({sheetLectureNo})
                    </button>
                  </div>
                  <BlueToggleSwitch
                    checked={showLectureNo}
                    onChange={setShowLectureNo}
                  />
                </div>

                {/* লেকচার টপিক */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-700">
                      লেকচার টপিক
                    </span>
                    <button
                      onClick={() => {
                        const custom = prompt(
                          "লেকচার টপিক লিখুন:",
                          sheetLectureTopic,
                        );
                        if (custom !== null) setSheetLectureTopic(custom);
                      }}
                      className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                    >
                      ({sheetLectureTopic})
                    </button>
                  </div>
                  <BlueToggleSwitch
                    checked={showLectureTopic}
                    onChange={setShowLectureTopic}
                  />
                </div>

                {/* তারিখ */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-700">তারিখ</span>
                    <button
                      onClick={() => {
                        const custom = prompt("তারিখ লিখুন:", sheetDate);
                        if (custom !== null) setSheetDate(custom);
                      }}
                      className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                    >
                      ({sheetDate})
                    </button>
                  </div>
                  <BlueToggleSwitch checked={showDate} onChange={setShowDate} />
                </div>

                {/* রঙ্গিন ব্যাকগ্রাউন্ড */}
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">
                    রঙ্গিন ব্যাকগ্রাউন্ড
                  </span>
                  <BlueToggleSwitch
                    checked={isColoredBackground}
                    onChange={setIsColoredBackground}
                  />
                </div>
              </div>

              {/* রঙের থিম (12 Swatches in 2 Rows of 6) */}
              <div className="space-y-1.5 pt-1">
                <label className="text-xs text-slate-700 font-medium">
                  রঙের থিম
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {SHEET_THEME_COLORS.map((color) => {
                    const isSelected = sheetThemeColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          setSheetThemeColor(color);
                          setIsColoredBackground(true);
                        }}
                        className={`h-7 rounded-xs border transition-all cursor-pointer ${
                          isSelected
                            ? "ring-2 ring-blue-600 scale-105 border-white shadow-xs"
                            : "border-slate-300 hover:scale-102"
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 3: PAGE NUMBER SETTINGS MODAL (পৃষ্ঠা নম্বর সংযুক্ত)
          (EXACT MATCH TO 4 SCREENSHOTS: media_1796018942619_d4f0c0a7.png,
           media_1796018974873_c79a068b.png, media_1796019011746_bfa8a9a5.png,
           media_1796019014688_7e15f180.png)
      ───────────────────────────────────────────────────────────── */}
      {isPageNumberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-sm sm:max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Header: Dark Slate Navy with Close X button */}
            <div className="bg-[#2f3c4c] px-5 py-3.5 flex items-center justify-between select-none">
              <h3 className="text-white font-bold text-sm sm:text-base">
                পৃষ্ঠা নম্বর সংযুক্ত
              </h3>
              <button
                type="button"
                onClick={() => setIsPageNumberModalOpen(false)}
                className="w-7 h-7 rounded-sm bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                title="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 font-sans">
              {showPageNumber ? (
                /* ─── WHEN PAGE NUMBER IS ACTIVE (SCREENSHOT 1, 2, 4) ─── */
                <div className="space-y-4">
                  {/* Alert Banner: পৃষ্ঠা নম্বর চালু আছে & বন্ধ করুন */}
                  <div className="bg-[#ecfdf5] border border-[#a7f3d0] rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <div className="text-[#facc15] font-semibold text-xs sm:text-sm">
                        পৃষ্ঠা নম্বর চালু আছে
                      </div>
                      <div className="text-[#059669] text-[11px] mt-0.5">
                        PDF এ পৃষ্ঠা নম্বর প্রদর্শিত হবে
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPageNumber(false)}
                      className="text-[#ef4444] hover:text-red-700 text-xs font-medium cursor-pointer transition-colors"
                    >
                      বন্ধ করুন
                    </button>
                  </div>

                  {/* টেক্সট Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-800">
                      টেক্সট
                    </label>
                    <input
                      type="text"
                      value={pageNumberText}
                      onChange={(e) => setPageNumberText(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-sans"
                      placeholder="পৃষ্ঠা"
                    />
                  </div>

                  {/* অবস্থান Dropdown (SCREENSHOT 4: media_1796019014688_7e15f180.png) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-800">
                      অবস্থান
                    </label>
                    <div className="relative">
                      <select
                        value={pageNumberPosition}
                        onChange={(e) => setPageNumberPosition(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-sans cursor-pointer appearance-none pr-8"
                      >
                        <option value="উপরে বামে">উপরে বামে</option>
                        <option value="উপরে মাঝখানে">উপরে মাঝখানে</option>
                        <option value="উপরে ডানে">উপরে ডানে</option>
                        <option value="নিচে বামে">নিচে বামে</option>
                        <option value="নিচে মাঝখানে">নিচে মাঝখানে</option>
                        <option value="নিচে ডানে">নিচে ডানে</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500">
                        <FaChevronDown className="w-3 h-3" />
                      </div>
                    </div>
                  </div>

                  {/* ফন্ট সাইজ Slider: 16px */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-800">
                      ফন্ট সাইজ: {pageNumberFontSize}px
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={28}
                      value={pageNumberFontSize}
                      onChange={(e) =>
                        setPageNumberFontSize(Number(e.target.value))
                      }
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                    />
                  </div>

                  {/* নম্বরের ধরন Dropdown (SCREENSHOT 2: media_1796018974873_c79a068b.png) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-800">
                      নম্বরের ধরন
                    </label>
                    <div className="relative">
                      <select
                        value={pageNumberFormat}
                        onChange={(e) => setPageNumberFormat(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-sans cursor-pointer appearance-none pr-8"
                      >
                        <option value="বাংলা (১, ২, ৩)">বাংলা (১, ২, ৩)</option>
                        <option value="English (1, 2, 3)">
                          English (1, 2, 3)
                        </option>
                        <option value="i, ii, iii">i, ii, iii</option>
                        <option value="I, II, III">I, II, III</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500">
                        <FaChevronDown className="w-3 h-3" />
                      </div>
                    </div>
                  </div>

                  {/* প্রিভিউ Container (SCREENSHOT 1) */}
                  <div className="space-y-1.5 pt-1">
                    <label className="text-xs font-semibold text-slate-800">
                      প্রিভিউ
                    </label>
                    <div className="border border-slate-200 rounded-lg bg-[#f8fafc] p-4 h-28 relative overflow-hidden shadow-inner">
                      <div
                        className={`absolute font-sans text-slate-800 font-normal transition-all ${getPageNumberPositionStyle(
                          pageNumberPosition,
                        )}`}
                        style={{ fontSize: `${pageNumberFontSize}px` }}
                      >
                        {pageNumberText} {formatPageNumber(1, pageNumberFormat)}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* ─── WHEN PAGE NUMBER IS DISABLED (SCREENSHOT 3: media_1796019011746_bfa8a9a5.png) ─── */
                <div className="py-12 px-2 flex flex-col items-center justify-center text-center">
                  <button
                    type="button"
                    onClick={() => setShowPageNumber(true)}
                    className="w-full max-w-[280px] py-2.5 px-6 rounded-lg bg-[#008f5d] hover:bg-[#007a4f] text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
                  >
                    পৃষ্ঠা নম্বর চালু করুন
                  </button>
                  <p className="text-xs text-slate-500 mt-4 font-sans">
                    চালু করলে PDF এ স্বয়ংক্রিয়ভাবে পৃষ্ঠা নম্বর যুক্ত হবে।
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 4: LOGO SETTINGS MODAL (SCREENSHOT: media_1796019436892_8733c556.png)
      ───────────────────────────────────────────────────────────── */}
      {isLogoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-sm sm:max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Header: Dark Slate Navy with Close X button */}
            <div className="bg-[#2f3c4c] px-5 py-3.5 flex items-center justify-between select-none">
              <h3 className="text-white font-bold text-sm sm:text-base">
                Logo Settings
              </h3>
              <button
                type="button"
                onClick={() => setIsLogoModalOpen(false)}
                className="w-7 h-7 rounded-sm bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                title="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 font-sans space-y-4 text-xs">
              {/* পজিশন টাইপ */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800">
                  পজিশন টাইপ
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLogoPositionType("simple")}
                    className={`py-2 rounded-md font-bold transition-all cursor-pointer text-xs ${
                      logoPositionType === "simple"
                        ? "bg-[#008f5d] text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    সহজ
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoPositionType("drag")}
                    className={`py-2 rounded-md font-bold transition-all cursor-pointer text-xs ${
                      logoPositionType === "drag"
                        ? "bg-[#008f5d] text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    Drag Mode
                  </button>
                </div>
              </div>

              {/* সাইজ Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-800">
                    সাইজ
                  </label>
                  <span className="text-slate-600 font-bold">{logoSize}px</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={120}
                  value={logoSize}
                  onChange={(e) => setLogoSize(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                />
              </div>

              {/* স্বচ্ছতা Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-800">
                    স্বচ্ছতা
                  </label>
                  <span className="text-slate-600 font-bold">
                    {logoOpacity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={logoOpacity}
                  onChange={(e) => setLogoOpacity(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                />
              </div>

              {/* নিচের LOGO বাটনটি ড্র্যাগ করুন */}
              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-semibold text-slate-800">
                  নিচের LOGO বাটনটি ড্র্যাগ করুন
                </label>
                <div
                  onMouseDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const updatePos = (clientX: number, clientY: number) => {
                      const x = Math.max(
                        0,
                        Math.min(
                          85,
                          Math.round(
                            ((clientX - rect.left) / rect.width) * 100,
                          ),
                        ),
                      );
                      const y = Math.max(
                        0,
                        Math.min(
                          80,
                          Math.round(
                            ((clientY - rect.top) / rect.height) * 100,
                          ),
                        ),
                      );
                      setLogoX(x);
                      setLogoY(y);
                    };
                    updatePos(e.clientX, e.clientY);
                    const handleMove = (ev: MouseEvent) =>
                      updatePos(ev.clientX, ev.clientY);
                    const handleUp = () => {
                      window.removeEventListener("mousemove", handleMove);
                      window.removeEventListener("mouseup", handleUp);
                    };
                    window.addEventListener("mousemove", handleMove);
                    window.addEventListener("mouseup", handleUp);
                  }}
                  className="h-36 rounded-md border border-slate-200 bg-[#f8fafc] relative overflow-hidden select-none cursor-crosshair shadow-inner"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)",
                    backgroundSize: "16px 16px",
                  }}
                >
                  <div
                    className="absolute px-3 py-1 bg-[#008f5d] hover:bg-[#007a4f] text-white text-[11px] font-bold rounded-sm shadow-sm cursor-grab active:cursor-grabbing select-none transition-all flex items-center justify-center"
                    style={{
                      left: `${logoX}%`,
                      top: `${logoY}%`,
                    }}
                  >
                    LOGO
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 font-sans">
                  X: {logoX}% | Y: {logoY}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 5: HEADER SETTINGS MODAL (SCREENSHOT: media_1796019391599_b304c2a7.png)
      ───────────────────────────────────────────────────────────── */}
      {isHeaderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-sm sm:max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Header: Dark Slate Navy with Close X button */}
            <div className="bg-[#2f3c4c] px-5 py-3.5 flex items-center justify-between select-none">
              <h3 className="text-white font-bold text-sm sm:text-base">
                Header Settings
              </h3>
              <button
                type="button"
                onClick={() => setIsHeaderModalOpen(false)}
                className="w-7 h-7 rounded-sm bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                title="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 font-sans space-y-3.5 text-xs max-h-[85vh] overflow-y-auto">
              {/* Textarea */}
              <div className="space-y-1">
                <textarea
                  value={headerText}
                  onChange={(e) => setHeaderText(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 rounded-md border border-slate-300 text-xs font-sans focus:outline-none focus:border-blue-500"
                  placeholder="বুস্টার সাজেশন প্যাক"
                />
              </div>

              {/* Color Swatches (14 Squares + 2 Wide Bars) */}
              <div className="space-y-2">
                <div className="grid grid-cols-7 gap-2">
                  {BRANDING_PALETTE_ROWS.flat().map((color, idx) => {
                    const isSelected =
                      headerColor.toLowerCase() === color.toLowerCase();
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setHeaderColor(color)}
                        className={`h-7 rounded-xs border transition-all cursor-pointer ${
                          isSelected
                            ? "ring-2 ring-blue-600 scale-105 border-white shadow-xs"
                            : "border-slate-300 hover:scale-102"
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {BRANDING_THEME_BARS.map((color, idx) => {
                    const isSelected =
                      headerColor.toLowerCase() === color.toLowerCase();
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setHeaderColor(color)}
                        className={`h-6 rounded-xs border transition-all cursor-pointer ${
                          isSelected
                            ? "ring-2 ring-blue-600 scale-102 border-white shadow-xs"
                            : "border-slate-300 hover:scale-101"
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Font Size Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-800 font-semibold">
                    Font Size
                  </span>
                  <span className="text-slate-600 font-bold">
                    {headerBannerFontSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={36}
                  value={headerBannerFontSize}
                  onChange={(e) =>
                    setHeaderBannerFontSize(Number(e.target.value))
                  }
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                />
              </div>

              {/* Height Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-800 font-semibold">Height</span>
                  <span className="text-slate-600 font-bold">
                    {headerHeight}px
                  </span>
                </div>
                <input
                  type="range"
                  min={24}
                  max={80}
                  value={headerHeight}
                  onChange={(e) => setHeaderHeight(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                />
              </div>

              {/* Alignment Buttons: left, center, right */}
              <div className="grid grid-cols-3 gap-2">
                {(["left", "center", "right"] as const).map((align) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => setHeaderAlign(align)}
                    className={`py-1.5 rounded-md font-bold transition-all cursor-pointer text-xs capitalize ${
                      headerAlign === align
                        ? "bg-[#008f5d] text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {align}
                  </button>
                ))}
              </div>

              {/* Font Selector */}
              <div className="relative">
                <select
                  value={headerFont}
                  onChange={(e) => setHeaderFont(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans cursor-pointer appearance-none pr-8"
                >
                  <option value="একুশ">একুশ</option>
                  <option value="কালপুরুষ">কালপুরুষ</option>
                  <option value="সোলায়মান লিপি">সোলায়মান লিপি</option>
                  <option value="বাংলা">বাংলা</option>
                  <option value="English">English</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500">
                  <FaChevronDown className="w-3 h-3" />
                </div>
              </div>

              {/* Formatting: [ B ] and [ I ] */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setHeaderBold(!headerBold)}
                  className={`py-1.5 rounded-md font-bold transition-all cursor-pointer text-xs ${
                    headerBold
                      ? "bg-[#008f5d] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={() => setHeaderItalic(!headerItalic)}
                  className={`py-1.5 rounded-md font-bold transition-all cursor-pointer text-xs italic ${
                    headerItalic
                      ? "bg-[#008f5d] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  I
                </button>
              </div>

              {/* Attached URL */}
              <div className="space-y-1">
                <input
                  type="text"
                  value={headerUrl}
                  onChange={(e) => setHeaderUrl(e.target.value)}
                  placeholder="Attached URL"
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 6: FOOTER SETTINGS MODAL (SCREENSHOT: media_1796019341914_46c64aee.png)
      ───────────────────────────────────────────────────────────── */}
      {isFooterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-sm sm:max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Header: Dark Slate Navy with Close X button */}
            <div className="bg-[#2f3c4c] px-5 py-3.5 flex items-center justify-between select-none">
              <h3 className="text-white font-bold text-sm sm:text-base">
                Footer Settings
              </h3>
              <button
                type="button"
                onClick={() => setIsFooterModalOpen(false)}
                className="w-7 h-7 rounded-sm bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                title="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 font-sans space-y-3.5 text-xs max-h-[85vh] overflow-y-auto">
              {/* Textarea */}
              <div className="space-y-1">
                <textarea
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 rounded-md border border-slate-300 text-xs font-sans focus:outline-none focus:border-blue-500"
                  placeholder="সফলতার ৩টি ধাপ। অনুশীলন! অনুশীলন! অনুশীলন!"
                />
              </div>

              {/* Quick Pills */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFooterText("প্রস্তুতকারক: Merxo Dev")}
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium border border-slate-200 cursor-pointer"
                >
                  প্রস্তুতকারক: Merxo Dev
                </button>
                <button
                  type="button"
                  onClick={() => setFooterText("মডেল টেস্ট")}
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium border border-slate-200 cursor-pointer"
                >
                  মডেল টেস্ট
                </button>
              </div>

              {/* Color Swatches (14 Squares + 2 Wide Bars) */}
              <div className="space-y-2">
                <div className="grid grid-cols-7 gap-2">
                  {BRANDING_PALETTE_ROWS.flat().map((color, idx) => {
                    const isSelected =
                      footerColor.toLowerCase() === color.toLowerCase();
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFooterColor(color)}
                        className={`h-7 rounded-xs border transition-all cursor-pointer ${
                          isSelected
                            ? "ring-2 ring-blue-600 scale-105 border-white shadow-xs"
                            : "border-slate-300 hover:scale-102"
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {BRANDING_THEME_BARS.map((color, idx) => {
                    const isSelected =
                      footerColor.toLowerCase() === color.toLowerCase();
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFooterColor(color)}
                        className={`h-6 rounded-xs border transition-all cursor-pointer ${
                          isSelected
                            ? "ring-2 ring-blue-600 scale-102 border-white shadow-xs"
                            : "border-slate-300 hover:scale-101"
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Font Size Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-800 font-semibold">
                    Font Size
                  </span>
                  <span className="text-slate-600 font-bold">
                    {footerFontSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={28}
                  value={footerFontSize}
                  onChange={(e) => setFooterFontSize(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                />
              </div>

              {/* Height Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-800 font-semibold">Height</span>
                  <span className="text-slate-600 font-bold">
                    {footerHeight}px
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={60}
                  value={footerHeight}
                  onChange={(e) => setFooterHeight(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                />
              </div>

              {/* Alignment Buttons: left, center, right */}
              <div className="grid grid-cols-3 gap-2">
                {(["left", "center", "right"] as const).map((align) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => setFooterAlign(align)}
                    className={`py-1.5 rounded-md font-bold transition-all cursor-pointer text-xs capitalize ${
                      footerAlign === align
                        ? "bg-[#008f5d] text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {align}
                  </button>
                ))}
              </div>

              {/* Font Selector */}
              <div className="relative">
                <select
                  value={footerFont}
                  onChange={(e) => setFooterFont(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans cursor-pointer appearance-none pr-8"
                >
                  <option value="একুশ">একুশ</option>
                  <option value="কালপুরুষ">কালপুরুষ</option>
                  <option value="সোলায়মান লিপি">সোলায়মান লিপি</option>
                  <option value="বাংলা">বাংলা</option>
                  <option value="English">English</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500">
                  <FaChevronDown className="w-3 h-3" />
                </div>
              </div>

              {/* Formatting: [ B ] and [ I ] */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFooterBold(!footerBold)}
                  className={`py-1.5 rounded-md font-bold transition-all cursor-pointer text-xs ${
                    footerBold
                      ? "bg-[#008f5d] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={() => setFooterItalic(!footerItalic)}
                  className={`py-1.5 rounded-md font-bold transition-all cursor-pointer text-xs italic ${
                    footerItalic
                      ? "bg-[#008f5d] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  I
                </button>
              </div>

              {/* Attached URL */}
              <div className="space-y-1">
                <input
                  type="text"
                  value={footerUrl}
                  onChange={(e) => setFooterUrl(e.target.value)}
                  placeholder="Attached URL"
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 7: WATERMARK SETTINGS MODAL (SCREENSHOTS: media_1796019224186_8f7a178d.png,
          media_1796019247181_947da04e.png, media_1796019263310_164db51a.png)
      ───────────────────────────────────────────────────────────── */}
      {isWatermarkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-sm sm:max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Header: Dark Slate Navy with Close X button */}
            <div className="bg-[#2f3c4c] px-5 py-3.5 flex items-center justify-between select-none">
              <h3 className="text-white font-bold text-sm sm:text-base">
                জলছাপ সেটিংস
              </h3>
              <button
                type="button"
                onClick={() => setIsWatermarkModalOpen(false)}
                className="w-7 h-7 rounded-sm bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                title="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 font-sans space-y-3.5 text-xs max-h-[85vh] overflow-y-auto">
              {/* Card 1: Master Watermark Switch */}
              <div className="rounded-xl border border-slate-200 p-3 bg-white flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                    <FaDroplet className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        জলছাপ
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                          showWatermark
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {showWatermark ? "চালু" : "বন্ধ"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      প্রশ্নপত্রে লেখা বা লোগো জলছাপ হিসেবে ব্যবহার করুন।
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={showWatermark}
                  onChange={setShowWatermark}
                />
              </div>

              {/* Yellow Alert Box when Watermark is OFF */}
              {!showWatermark && (
                <div className="bg-[#fefce8] border border-[#fef08a] rounded-lg p-3 text-[11px] text-[#a16207] leading-relaxed animate-fadeIn">
                  জলছাপ বর্তমানে বন্ধ আছে। নিচের সেটিংস পরিবর্তন করতে পারবেন,
                  তবে প্রশ্নপত্রে দেখাতে উপরের সুইচটি চালু করুন।
                </div>
              )}

              {/* Card 2: লেখা জলছাপ */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-800 font-black text-sm shrink-0">
                      A
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        লেখা জলছাপ
                      </div>
                      <p className="text-[11px] text-slate-500">
                        প্রতিষ্ঠানের নাম, ফোন, তারিখ বা নিজের লেখা ব্যবহার করুন।
                      </p>
                    </div>
                  </div>
                  {/* Dark Switch matching screenshot */}
                  <button
                    type="button"
                    onClick={() =>
                      setWatermarkTextEnabled(!watermarkTextEnabled)
                    }
                    className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                      watermarkTextEnabled ? "bg-[#0f172a]" : "bg-slate-200"
                    }`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        watermarkTextEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {watermarkTextEnabled && (
                  <div className="space-y-3 pt-1 border-t border-slate-100">
                    {/* Input Field */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-800">
                        জলছাপে কী লেখা থাকবে?
                      </label>
                      <input
                        type="text"
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans"
                        placeholder="CONFIDENTIAL"
                      />
                    </div>

                    {/* Quick Selection Chips */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-700">
                          দ্রুত নির্বাচন
                        </span>
                        <button
                          type="button"
                          onClick={() => setWatermarkText("")}
                          className="text-[11px] font-semibold text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          মুছে দিন
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {WATERMARK_QUICK_CHIPS.map((chip) => {
                          const isSelected = watermarkText === chip;
                          return (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => setWatermarkText(chip)}
                              className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-[#0f172a] text-white shadow-xs font-bold flex items-center gap-1"
                                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {isSelected && <span>✓</span>}
                              <span>{chip}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* ফন্ট Dropdown */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-800">
                        ফন্ট
                      </label>
                      <div className="relative">
                        <select
                          value={watermarkFont}
                          onChange={(e) => setWatermarkFont(e.target.value)}
                          className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans cursor-pointer appearance-none pr-8"
                        >
                          <option value="একুশ">একুশ</option>
                          <option value="কালপুরুষ">কালপুরুষ</option>
                          <option value="সোলায়মান লিপি">সোলায়মান লিপি</option>
                          <option value="বাংলা">বাংলা</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500">
                          <FaChevronDown className="w-3 h-3" />
                        </div>
                      </div>
                    </div>

                    {/* লেখার সাইজ Slider */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-800 font-semibold">
                          লেখার সাইজ
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[11px]">
                          {watermarkFontSize}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={16}
                        max={80}
                        value={watermarkFontSize}
                        onChange={(e) =>
                          setWatermarkFontSize(Number(e.target.value))
                        }
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0f172a]"
                      />
                    </div>

                    {/* লেখার স্বচ্ছতা Slider */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-800 font-semibold">
                          লেখার স্বচ্ছতা
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[11px]">
                          {watermarkOpacity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={100}
                        value={watermarkOpacity}
                        onChange={(e) =>
                          setWatermarkOpacity(Number(e.target.value))
                        }
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0f172a]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Card 3: ছবি বা লোগো জলছাপ */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                    <FaImage className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">
                      ছবি বা লোগো জলছাপ
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      আপনার প্রতিষ্ঠান বা ব্র্যান্ডের লোগো ব্যবহার করুন।
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={watermarkImageEnabled}
                  onChange={setWatermarkImageEnabled}
                />
              </div>

              {/* Card 4: জলছাপ ঘোরানো */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                    <FaRotate className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">
                      জলছাপ ঘোরানো
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      লেখা এবং ছবি কত ডিগ্রি ঘোরানো থাকবে সেটি নির্ধারণ করুন।
                    </p>
                  </div>
                </div>

                {/* Slider */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-800 font-semibold">
                      ঘোরানোর পরিমাণ
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[11px]">
                      {watermarkRotation}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-90}
                    max={90}
                    value={watermarkRotation}
                    onChange={(e) =>
                      setWatermarkRotation(Number(e.target.value))
                    }
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0f172a]"
                  />
                </div>

                {/* 5 Preset Angle Buttons */}
                <div className="grid grid-cols-5 gap-1.5 pt-1">
                  {[-90, -45, 0, 45, 90].map((angle) => {
                    const isSelected = watermarkRotation === angle;
                    return (
                      <button
                        key={angle}
                        type="button"
                        onClick={() => setWatermarkRotation(angle)}
                        className={`py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#0f172a] text-white shadow-xs"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {angle}°
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Note */}
              <div className="bg-[#f1f5f9] rounded-lg p-2.5 text-center text-xs text-slate-600 font-sans">
                পরিবর্তনগুলো সঙ্গে সঙ্গে আপনার প্রশ্নপত্রে প্রয়োগ হবে।
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL: ADD NEW CUSTOM QUESTION (MCQ / সৃজনশীল / সংক্ষিপ্ত / অন্যান্য + ছবি)
      ───────────────────────────────────────────────────────────── */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-scaleUp">
            <div className="px-5 py-3.5 bg-[#0F2C59] text-white flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base">
                প্রশ্নপত্রে নতুন প্রশ্ন যুক্ত করুন
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1 font-sans">
              {/* Question Type Selector Tabs */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  প্রশ্নের ধরন নির্বাচন করুন
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: "MCQ", label: "বহুনির্বাচনী" },
                      { id: "CREATIVE", label: "সৃজনশীল (CQ)" },
                      { id: "SHORT", label: "সংক্ষিপ্ত" },
                      { id: "OTHER", label: "অন্যান্য" },
                    ] as const
                  ).map((qt) => (
                    <button
                      key={qt.id}
                      type="button"
                      onClick={() => setNewQuestionType(qt.id)}
                      className={`py-2 px-2.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        newQuestionType === qt.id
                          ? "bg-[#008f5d] text-white border-[#008f5d] shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {qt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Image Attachment for Any Question Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>প্রশ্নের সাথে ছবি / চিত্র যুক্ত করুন (ঐচ্ছিক)</span>
                  {newImageUrl && (
                    <button
                      type="button"
                      onClick={() => setNewImageUrl("")}
                      className="text-[11px] text-red-600 hover:underline cursor-pointer"
                    >
                      ছবি মুছুন
                    </button>
                  )}
                </label>
                {newImageUrl ? (
                  <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-2 flex justify-center">
                    <img
                      src={newImageUrl}
                      alt="Question preview"
                      className="max-h-40 w-auto object-contain rounded"
                    />
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-emerald-50/40 hover:border-emerald-400 text-xs font-semibold text-slate-600 cursor-pointer transition">
                    <FaImage className="w-4 h-4 text-emerald-600" />
                    <span>জ্যামিতি / চিত্র / উদ্দীপকের ছবি আপলোড করুন</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        try {
                          const compressed =
                            await compressQuestionImageFile(file);
                          setNewImageUrl(compressed);
                        } catch {
                          toast.error("ছবি লোড করতে সমস্যা হয়েছে");
                        }
                      }}
                    />
                  </label>
                )}
              </div>

              {newQuestionType === "CREATIVE" ? (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      উদ্দীপক (অনুচ্ছেদ / তথ্য)
                    </label>
                    <textarea
                      value={newContext}
                      onChange={(e) => setNewContext(e.target.value)}
                      placeholder="সৃজনশীল প্রশ্নের উদ্দীপক লিখুন..."
                      rows={3}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">
                      উপ-প্রশ্ন (ক, খ, গ, ঘ) ও নম্বর
                    </label>
                    {newSubQuestions.map((sq, idx) => (
                      <div key={sq.label} className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black flex items-center justify-center shrink-0">
                          {sq.label}
                        </span>
                        <input
                          type="text"
                          value={sq.text}
                          onChange={(e) => {
                            const next = [...newSubQuestions];
                            next[idx] = { ...sq, text: e.target.value };
                            setNewSubQuestions(next);
                          }}
                          placeholder={`প্রশ্ন (${sq.label}) লিখুন...`}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                        />
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={sq.marks}
                          onChange={(e) => {
                            const next = [...newSubQuestions];
                            next[idx] = {
                              ...sq,
                              marks: Math.max(1, Number(e.target.value) || 1),
                            };
                            setNewSubQuestions(next);
                          }}
                          className="w-12 px-1.5 py-1.5 rounded-lg border border-slate-300 text-xs text-center font-bold"
                          title="নম্বর"
                        />
                      </div>
                    ))}
                  </div>
                </>
              ) : newQuestionType === "MCQ" ? (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      প্রশ্নের বিবরণ *
                    </label>
                    <textarea
                      value={newQuestionText}
                      onChange={(e) => setNewQuestionText(e.target.value)}
                      placeholder="এখানে প্রশ্নটি লিখুন..."
                      rows={2}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      ৪টি অপশন ও সঠিক উত্তর সিলেক্ট করুন *
                    </label>
                    {newOptions.map((opt, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setNewAns(i)}
                          className={`w-6 h-6 rounded-full text-xs font-bold shrink-0 border transition-all cursor-pointer ${
                            newAns === i
                              ? "bg-[#008f5d] text-white border-[#008f5d]"
                              : "bg-slate-100 text-slate-600 border-slate-300"
                          }`}
                        >
                          {OPTION_LETTERS[i]}
                        </button>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const updated = [...newOptions];
                            updated[i] = e.target.value;
                            setNewOptions(updated);
                          }}
                          placeholder={`অপশন ${OPTION_LETTERS[i]} লিখুন`}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                        />
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  {newQuestionType === "OTHER" && (
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        প্রশ্নের ক্যাটাগরি (যেমন: শূন্যস্থান / সত্য-মিথ্যা /
                        রচনামূলক)
                      </label>
                      <input
                        type="text"
                        value={newOtherTag}
                        onChange={(e) => setNewOtherTag(e.target.value)}
                        placeholder="যেমন: শূন্যস্থান পূরণ"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      প্রশ্নের বিবরণ *
                    </label>
                    <textarea
                      value={newQuestionText}
                      onChange={(e) => setNewQuestionText(e.target.value)}
                      placeholder="এখানে সংক্ষিপ্ত বা অন্যান্য প্রশ্নটি লিখুন..."
                      rows={3}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="text-xs font-bold text-slate-700">
                      নম্বর (Marks):
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={newMarks}
                      onChange={(e) =>
                        setNewMarks(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-center"
                    />
                  </div>
                </>
              )}

              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={saveCustomToDb}
                    onChange={(e) => setSaveCustomToDb(e.target.checked)}
                    className="rounded text-emerald-600 accent-emerald-600 w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>
                    ভবিষ্যতে ব্যবহারের জন্য প্রশ্ন ব্যাংকে সংরক্ষণ করুন
                  </span>
                </label>
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleAddQuestion}
                className="px-4 py-1.5 rounded-lg bg-[#008f5d] hover:bg-[#007a4f] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                যুক্ত করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL: SEARCH & SELECT FROM QUESTION BANK
      ───────────────────────────────────────────────────────────── */}
      {isBankModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-scaleUp">
            {/* Header */}
            <div className="px-5 py-4 bg-gradient-to-r from-emerald-800 to-teal-800 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <FaMagnifyingGlass className="w-4 h-4 text-emerald-300" />
                  <span>প্রশ্ন ব্যাংক থেকে প্রশ্ন নির্বাচন করুন</span>
                </h3>
                <p className="text-xs text-emerald-100 font-sans mt-0.5">
                  {initialClass} • {initialSubject}{" "}
                  {initialChapter ? `(${initialChapter})` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBankModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Filter / Search Bar */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadBankQuestions(bankSearchQuery, bankScope);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <FaMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
                  <input
                    type="text"
                    value={bankSearchQuery}
                    onChange={(e) => setBankSearchQuery(e.target.value)}
                    placeholder="প্রশ্নের যেকোনো শব্দ বা বিষয় লিখে সার্চ করুন..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs font-sans focus:outline-none focus:border-emerald-600 bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBankLoading}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isBankLoading ? (
                    <FaSpinner className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FaMagnifyingGlass className="w-3.5 h-3.5" />
                  )}
                  <span>খুঁজুন</span>
                </button>
              </form>

              {/* Scope Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    {
                      id: "subject",
                      label: `সম্পূর্ণ বিষয় (${initialSubject})`,
                    },
                    ...(bankChapterFilter &&
                    !bankChapterFilter.includes("সকল অধ্যায়")
                      ? [{ id: "chapter", label: "শুধু নির্বাচিত অধ্যায়" }]
                      : []),
                    { id: "all", label: "সকল বিষয় (সম্পূর্ণ ব্যাংক)" },
                  ] as { id: "subject" | "chapter" | "all"; label: string }[]
                ).map((tab) => {
                  const active = bankScope === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setBankScope(tab.id);
                        setSelectedBankIds(new Set());
                        loadBankQuestions(bankSearchQuery, tab.id);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                        active
                          ? "bg-[#008f5d] text-white border-[#008f5d] shadow-2xs"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Selection Bar */}
              <div className="flex items-center justify-between text-xs text-slate-600 font-sans">
                <div>
                  পাওয়া গেছে:{" "}
                  <span className="font-bold text-slate-900">
                    {bankQuestions.length}
                  </span>{" "}
                  টি প্রশ্ন | নির্বাচিত:{" "}
                  <span className="font-bold text-emerald-700">
                    {selectedBankIds.size}
                  </span>{" "}
                  টি
                </div>
                {bankQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSelectAllBank}
                    className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    {selectedBankIds.size === bankQuestions.length
                      ? "সব আনসিলেক্ট করুন"
                      : "সব সিলেক্ট করুন"}
                  </button>
                )}
              </div>
            </div>

            {/* Questions List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-100/60">
              {isBankLoading ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-500 gap-2">
                  <FaSpinner className="w-6 h-6 animate-spin text-emerald-600" />
                  <span className="text-xs font-sans">
                    প্রশ্ন ব্যাংক লোড হচ্ছে...
                  </span>
                </div>
              ) : bankQuestions.length === 0 ? (
                <div className="py-12 text-center text-slate-500 font-sans space-y-2">
                  <div className="text-sm font-bold text-slate-700">
                    কোনো প্রশ্ন পাওয়া যায়নি
                  </div>
                  <p className="text-xs">
                    অন্য কিওয়ার্ড দিয়ে খুঁজুন অথবা নিচের বোতাম দিয়ে নতুন প্রশ্ন
                    তৈরি করুন।
                  </p>
                  <button
                    onClick={() => {
                      setIsBankModalOpen(false);
                      setIsAddModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 mt-2 cursor-pointer"
                  >
                    <FaPlus className="w-3 h-3" />
                    <span>ম্যানুয়ালি প্রশ্ন তৈরি করুন</span>
                  </button>
                </div>
              ) : (
                bankQuestions.map((bq, idx) => {
                  const isSelected = selectedBankIds.has(bq.id);
                  return (
                    <div
                      key={bq.id}
                      onClick={() => toggleSelectBankQuestion(bq.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer bg-white ${
                        isSelected
                          ? "border-emerald-600 shadow-sm ring-2 ring-emerald-500/20"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}} // handled by parent div
                          className="mt-1 w-4 h-4 rounded text-emerald-600 accent-emerald-600 cursor-pointer"
                        />
                        <div className="flex-1 text-left">
                          {/* Board / Tag Info */}
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[11px] font-bold text-slate-500 font-sans">
                              #{idx + 1}
                            </span>
                            {bq.boardInfo && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200 font-sans">
                                {bq.boardInfo}
                              </span>
                            )}
                            {bq.info && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold border border-amber-200 font-sans">
                                {bq.info}
                              </span>
                            )}
                          </div>

                          {/* Context / উদ্দীপক */}
                          {bq.context && (
                            <p className="text-xs italic text-slate-600 mb-1 font-serif bg-slate-50 p-2 rounded">
                              {bq.context}
                            </p>
                          )}

                          {/* Question Text */}
                          <h4 className="font-bold text-slate-900 text-sm leading-snug">
                            {bq.q}
                          </h4>

                          {/* Roman Points */}
                          {bq.romanPoints && (
                            <div className="my-1 pl-2 text-xs space-y-0.5 text-slate-700 font-serif">
                              {bq.romanPoints.map((pt, pIdx) => (
                                <div key={pIdx}>
                                  ({["i", "ii", "iii", "iv"][pIdx]}) {pt}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Options Grid */}
                          <div className="grid grid-cols-2 gap-1.5 mt-2 text-xs font-serif">
                            {bq.opts.map((opt, optIdx) => {
                              const isCorrect = bq.ans === optIdx;
                              return (
                                <div
                                  key={optIdx}
                                  className={`px-2 py-1 rounded border flex items-center gap-1.5 ${
                                    isCorrect
                                      ? "bg-emerald-50/80 border-emerald-300 text-emerald-900 font-bold"
                                      : "bg-slate-50 border-slate-200 text-slate-700"
                                  }`}
                                >
                                  <span className="text-[11px] font-bold text-slate-600">
                                    ({OPTION_LETTERS[optIdx]})
                                  </span>
                                  <span className="truncate">{opt}</span>
                                  {isCorrect && (
                                    <FaCheck className="w-2.5 h-2.5 text-emerald-600 ml-auto shrink-0" />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsBankModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
              >
                বন্ধ করুন
              </button>

              <button
                type="button"
                onClick={handleInsertBankQuestions}
                disabled={selectedBankIds.size === 0}
                className="px-5 py-2 rounded-lg bg-[#008f5d] hover:bg-[#007a4f] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FaCheck className="w-3.5 h-3.5" />
                <span>
                  নির্বাচিত {selectedBankIds.size}টি প্রশ্ন যুক্ত করুন
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL: প্রতিষ্ঠানের নাম ও স্টাইল কাস্টমাইজেশন (Replaces native prompt)
      ───────────────────────────────────────────────────────────── */}
      {isInstitutionModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn no-print"
          onClick={() => setIsInstitutionModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#051e36] px-5 py-3.5 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center font-black text-xs">
                  A
                </span>
                <div>
                  <h3 className="font-bold text-sm leading-tight">
                    প্রতিষ্ঠানের নাম ও স্টাইল
                  </h3>
                  <p className="text-[10px] text-slate-300">
                    প্রশ্নপত্রের শীর্ষে প্রদর্শিত হেডার কাস্টমাইজ করুন
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsInstitutionModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Body */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = tempInstitutionName.trim();
                if (cleaned) {
                  setInstitutionName(cleaned);
                  toast.success("প্রতিষ্ঠানের নাম আপডেট হয়েছে");
                }
                setIsInstitutionModalOpen(false);
              }}
              className="p-5 space-y-4 font-sans"
            >
              {/* Live Preview Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  প্রিভিউ
                </span>
                <div
                  className="font-black leading-snug break-words"
                  style={{
                    fontSize: `${headerFontSize}px`,
                    color: institutionColor,
                  }}
                >
                  {tempInstitutionName.trim() || "আপনার প্রতিষ্ঠানের নাম"}
                </div>
              </div>

              {/* Input Field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    প্রতিষ্ঠানের নাম লিখুন
                  </label>
                  {institution?.institutionName && (
                    <button
                      type="button"
                      onClick={() =>
                        setTempInstitutionName(institution.institutionName)
                      }
                      className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      আমার প্রতিষ্ঠানের নাম বসান
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  autoFocus
                  value={tempInstitutionName}
                  onChange={(e) => setTempInstitutionName(e.target.value)}
                  placeholder="যেমন: নীলফামারী সরকারি বালিকা উচ্চ বিদ্যালয়"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15 transition"
                />
              </div>

              {/* Font Size Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">লেখার আকার</span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {headerFontSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={32}
                  value={headerFontSize}
                  onChange={(e) => setHeaderFontSize(parseInt(e.target.value))}
                  className="w-full accent-[#008f5d] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              {/* Color Swatches */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  লেখার রং
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    "#0f172a",
                    "#051e36",
                    "#065f46",
                    "#991b1b",
                    "#1d4ed8",
                    "#581c87",
                    "#78350f",
                  ].map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setInstitutionColor(col)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer flex items-center justify-center ${
                        institutionColor === col
                          ? "border-emerald-500 scale-110 ring-2 ring-emerald-500/30"
                          : "border-white shadow-xs hover:scale-105"
                      }`}
                      style={{ backgroundColor: col }}
                      title={col}
                    >
                      {institutionColor === col && (
                        <FaCheck className="w-2.5 h-2.5 text-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsInstitutionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#008f5d] hover:bg-[#007a4f] text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <FaCheck className="w-3 h-3" />
                  <span>সংরক্ষণ করুন</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── REUSABLE INDIVIDUAL QUESTION CARD ───
function QuestionCard({
  qItem,
  qIdx,
  fontSize,
  questionGap,
  isEditMode,
  showImportant,
  showQuestionInfo,
  showAnswerSheet,
  renderOptionBullet,
  handleDeleteQuestion,
  handleRemoveQuestionImage,
}: {
  qItem: QuestionItem;
  qIdx: number;
  fontSize: number;
  questionGap: number;
  isEditMode: boolean;
  showImportant: boolean;
  showQuestionInfo: boolean;
  showAnswerSheet: boolean;
  renderOptionBullet: (optIdx: number) => React.ReactNode;
  handleDeleteQuestion: (id: number) => void;
  handleRemoveQuestionImage?: (id: number) => void;
}) {
  const qNum = padZero(qIdx + 1);
  const qType = qItem.questionType || "MCQ";

  return (
    <div
      className="relative text-left break-inside-avoid"
      style={{
        marginBottom: `${questionGap}px`,
        fontSize: `${fontSize}px`,
      }}
    >
      {/* Delete button in Edit mode */}
      {isEditMode && (
        <button
          onClick={() => handleDeleteQuestion(qItem.id)}
          className="absolute -top-1 -right-1 text-red-500 hover:text-red-700 text-xs p-1 cursor-pointer"
          title="প্রশ্ন মুছে ফেলুন"
        >
          <FaTrashCan className="w-3 h-3" />
        </button>
      )}

      {/* Important Question Star/Badge */}
      {showImportant && qItem.isImportant && (
        <span className="inline-block bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.2 rounded-sm mr-1.5 font-sans">
          ★ গুরুত্বপূর্ণ
        </span>
      )}

      {qItem.section && (
        <div className="mb-1 text-[11px] font-black text-slate-800 border-b border-slate-300/80 pb-0.5 inline-block">
          {qItem.section}
        </div>
      )}

      {/* CREATIVE (সৃজনশীল) RENDERING */}
      {qType === "CREATIVE" ? (
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-1.5 font-serif text-slate-900 leading-snug">
              <span className="font-bold shrink-0">{qNum}।</span>
              <div className="space-y-1">
                {qItem.context && (
                  <p
                    className="whitespace-pre-line"
                    contentEditable={isEditMode}
                    suppressContentEditableWarning
                  >
                    {qItem.context}
                  </p>
                )}
                {qItem.q && (
                  <p
                    className="font-bold"
                    contentEditable={isEditMode}
                    suppressContentEditableWarning
                  >
                    {qItem.q}
                  </p>
                )}
              </div>
            </div>
            {showQuestionInfo && (qItem.boardInfo || qItem.info) && (
              <span className="shrink-0 text-amber-600 font-bold text-xs font-sans whitespace-nowrap">
                [{qItem.boardInfo || qItem.info}]
              </span>
            )}
          </div>

          {qItem.imageUrl && (
            <div className="relative my-1.5 pl-4">
              <img
                src={qItem.imageUrl}
                alt={`Question ${qNum}`}
                className="max-h-44 w-auto max-w-full object-contain rounded border border-slate-200"
              />
              {isEditMode && handleRemoveQuestionImage && (
                <button
                  type="button"
                  onClick={() => handleRemoveQuestionImage(qItem.id)}
                  className="mt-1 text-[10px] text-red-600 hover:underline font-sans cursor-pointer"
                >
                  ছবি সরান
                </button>
              )}
            </div>
          )}

          {Array.isArray(qItem.subQuestions) &&
            qItem.subQuestions.length > 0 && (
              <div className="pl-5 space-y-1 text-xs font-serif text-slate-800">
                {qItem.subQuestions.map((sq, sIdx) => (
                  <div
                    key={sIdx}
                    className="flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-1.5">
                      <span className="font-bold shrink-0">{sq.label}.</span>
                      <span
                        contentEditable={isEditMode}
                        suppressContentEditableWarning
                      >
                        {sq.text}
                      </span>
                    </div>
                    {typeof sq.marks === "number" && (
                      <span className="shrink-0 font-bold text-slate-700 font-sans">
                        {toBnNum(sq.marks)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
        </div>
      ) : qType === "SHORT" || qType === "OTHER" ? (
        /* SHORT / OTHER RENDERING */
        <div className="space-y-1.5">
          <div className="font-bold text-slate-900 leading-snug flex items-start justify-between gap-2">
            <div className="flex items-start gap-1">
              <span className="shrink-0">{qNum}।</span>
              <div>
                {qType === "OTHER" && qItem.info && (
                  <span className="text-[10.5px] font-bold text-emerald-700 mr-1.5 font-sans">
                    [{qItem.info}]
                  </span>
                )}
                <span
                  contentEditable={isEditMode}
                  suppressContentEditableWarning
                >
                  {qItem.q}
                </span>
              </div>
            </div>
            <span className="shrink-0 font-bold text-xs text-slate-700 font-sans whitespace-nowrap">
              [{toBnNum(qItem.marks || 2)}]
            </span>
          </div>

          {qItem.imageUrl && (
            <div className="relative my-1.5 pl-4">
              <img
                src={qItem.imageUrl}
                alt={`Question ${qNum}`}
                className="max-h-40 w-auto max-w-full object-contain rounded border border-slate-200"
              />
              {isEditMode && handleRemoveQuestionImage && (
                <button
                  type="button"
                  onClick={() => handleRemoveQuestionImage(qItem.id)}
                  className="mt-1 text-[10px] text-red-600 hover:underline font-sans cursor-pointer"
                >
                  ছবি সরান
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        /* DEFAULT MCQ RENDERING + OPTIONAL IMAGE */
        <>
          {/* Question Context / উদ্দীপক (if any, matching Q8 & Q9) */}
          {qItem.context && (
            <div
              className="text-xs text-slate-800 font-serif italic mb-1 leading-snug whitespace-pre-line"
              contentEditable={isEditMode}
              suppressContentEditableWarning
            >
              {qItem.context}
            </div>
          )}

          {/* Roman Points (i), (ii), (iii) if any (Q9) */}
          {qItem.romanPoints && (
            <div className="pl-4 text-xs space-y-0.5 text-slate-800 font-serif mb-1">
              {qItem.romanPoints.map((pt, pIdx) => (
                <div key={pIdx}>
                  ({["i", "ii", "iii", "iv"][pIdx]}) {pt}
                </div>
              ))}
            </div>
          )}

          {/* Question Title & Question Info Tag (Screenshot 3) */}
          <div className="font-bold text-slate-900 leading-snug flex items-start justify-between gap-1">
            <div className="flex items-start gap-1">
              <span className="shrink-0">{qNum}।</span>
              <span contentEditable={isEditMode} suppressContentEditableWarning>
                {qItem.q}
              </span>
            </div>
            {showQuestionInfo && (qItem.boardInfo || qItem.info) && (
              <span className="shrink-0 text-amber-600 font-bold text-xs font-sans whitespace-nowrap pt-0.5">
                [{qItem.boardInfo || qItem.info}]
              </span>
            )}
          </div>

          {qItem.imageUrl && (
            <div className="relative my-1.5 pl-4">
              <img
                src={qItem.imageUrl}
                alt={`Question ${qNum}`}
                className="max-h-36 w-auto max-w-full object-contain rounded border border-slate-200"
              />
              {isEditMode && handleRemoveQuestionImage && (
                <button
                  type="button"
                  onClick={() => handleRemoveQuestionImage(qItem.id)}
                  className="mt-1 text-[10px] text-red-600 hover:underline font-sans cursor-pointer"
                >
                  ছবি সরান
                </button>
              )}
            </div>
          )}

          {/* Options Layout with Right Side Answer Circle (Screenshot 1 & 3) */}
          {qItem.isStackedOptions ? (
            /* Q8 Style: Stacked Vertically for long sentences */
            <div className="flex items-end justify-between mt-1 pl-4">
              <div className="space-y-0.5 flex-1 text-xs font-serif text-slate-800">
                {qItem.opts.map((opt, optIdx) => (
                  <div
                    key={optIdx}
                    className="flex items-start gap-1 leading-tight"
                  >
                    <span className="shrink-0">
                      {renderOptionBullet(optIdx)}
                    </span>
                    <span
                      contentEditable={isEditMode}
                      suppressContentEditableWarning
                    >
                      {opt}
                    </span>
                  </div>
                ))}
              </div>
              {showAnswerSheet && (
                <div className="w-5 h-5 rounded-full bg-black text-white text-[11px] font-bold flex items-center justify-center shrink-0 ml-2 mb-0.5">
                  {OPTION_LETTERS[qItem.ans]}
                </div>
              )}
            </div>
          ) : (
            /* Standard 2x2 Grid Options */
            <div className="flex items-center justify-between mt-1 pl-4">
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 flex-1 text-xs font-serif text-slate-800">
                {qItem.opts.map((opt, optIdx) => (
                  <div
                    key={optIdx}
                    className="flex items-start gap-1 leading-tight"
                  >
                    <span className="shrink-0">
                      {renderOptionBullet(optIdx)}
                    </span>
                    <span
                      contentEditable={isEditMode}
                      suppressContentEditableWarning
                    >
                      {opt}
                    </span>
                  </div>
                ))}
              </div>
              {showAnswerSheet && (
                <div className="w-5 h-5 rounded-full bg-black text-white text-[11px] font-bold flex items-center justify-center shrink-0 ml-2">
                  {OPTION_LETTERS[qItem.ans]}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── REUSABLE GREEN TOGGLE SWITCH COMPONENT ───
function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
        checked ? "bg-[#008f5d]" : "bg-slate-200"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
          checked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}

// ─── REUSABLE BLUE TOGGLE SWITCH COMPONENT (FOR SHEET SETTINGS MODAL) ───
function BlueToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
        checked ? "bg-[#2563eb]" : "bg-slate-200"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
          checked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}
