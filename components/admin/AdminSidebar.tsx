"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { confirmSignOut } from "@/lib/logout";
import {
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiExternalLink,
  FiLogOut,
  FiCamera,
  FiSearch,
  FiMic,
} from "react-icons/fi";
import {
  FaAward,
  FaFilePdf,
  FaUserGroup,
  FaTableCellsLarge,
  FaBell,
  FaBookOpen,
  FaSquareCheck,
  FaImages,
  FaCommentSms,
  FaGear,
  FaGraduationCap,
  FaGlobe,
  FaComments,
  FaUsersGear,
  FaBuildingColumns,
  FaInbox,
  FaPalette,
  FaMagnifyingGlassChart,
  FaPaperPlane,
  FaIdCard,
} from "react-icons/fa6";
import { TbCashBanknote } from "react-icons/tb";

export type AdminTab =
  | "dashboard"
  | "banners"
  | "courses"
  | "achievers"
  | "addPdf"
  | "mcqQuiz"
  | "mcqAdd"
  | "mcqBulk"
  | "mcqBulkImport"
  | "mcqCovers"
  | "mcqCustomExams"
  | "mcqResults"
  | "questionBank"
  | "addResult"
  | "gallery"
  | "notices"
  | "students"
  | "users"
  | "teachers"
  | "subjects"
  | "attendance"
  | "sms"
  | "visitors"
  | "visitorsBlocked"
  | "liveChat"
  | "liveChatAiBrain"
  | "inquiries"
  | "contentAnalytics"
  | "appearance"
  | "settings"
  | "settingsBackup"
  | "settingsSecurity"
  | "settingsEnv"
  | "settingsLanding"
  | "schoolAdmission"
  | "schoolStudents"
  | "schoolStudentsPromote"
  | "schoolIdCards"
  | "schoolCertificates"
  | "tcTestimonial"
  | "schoolTeachers"
  | "schoolTeachersAttendance"
  | "schoolTeachersLeaves"
  | "schoolTeachersRoutine"
  | "schoolTeachersSalary"
  | "schoolTeachersPerformance"
  | "schoolExams"
  | "schoolExamsSeatPlan"
  | "schoolExamsAdmit"
  | "schoolExamsMarks"
  | "schoolExamsMerit"
  | "schoolFees"
  | "schoolFeesDues"
  | "schoolFeesStructures"
  | "schoolFeesLedger"
  | "myHr"
  | "teacherNewQuestion"
  | "teacherMyQuestions"
  | "teacherPersonalDb"
  | "teacherExams"
  | "teacherRoutine"
  | "teacherOmr"
  | "teacherOmrEvaluate"
  | "teacherSmartboard"
  | "teacherPdfProtect";

export interface AdminProfileInfo {
  name: string;
  email: string;
  image: string;
  phone: string;
}

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  pendingCount: number;
  feePendingCount?: number;
  pdfCount?: number;
  chatAlertCount?: number;
  inquiriesCount?: number;
  onlineVisitorsCount?: number;
  isOpen: boolean;
  onClose: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  adminProfile?: AdminProfileInfo;
  onTriggerPhotoUpload?: () => void;
}

interface MenuItem {
  id: AdminTab | string;
  label: string;
  shortLabel: string;
  icon: any;
  badge?: string | number;
  isAlertBadge?: boolean;
  keywords?: string;
  href?: string;
}

interface MenuGroup {
  title: string;
  items: MenuItem[];
}

const ADMIN_TAB_VOICE_ALIASES: Partial<Record<string, string[]>> = {
  dashboard: [
    "ড্যাশবোর্ড",
    "ওভারভিউ",
    "ড্যাশবোর্ড ওভারভিউ",
    "মেইন পেজ",
    "হোম",
    "হোম পেজ",
    "সামারি",
    "রিপোর্ট",
    "স্ট্যাটাস",
    "হিসাব নিকাশ",
    "গ্রাফ",
    "dashboard",
    "overview",
    "home",
    "summary",
    "stats",
  ],
  users: [
    "ইউজার",
    "ইউজার ম্যানেজমেন্ট",
    "টু এফ এ",
    "২এফএ",
    "সিকিউরিটি",
    "রোল",
    "এডমিন ইউজার",
    "একাউন্ট লিস্ট",
    "লগইন সিকিউরিটি",
    "users",
    "user",
    "2fa",
    "two factor",
    "security",
    "roles",
  ],
  teachers: [
    "শিক্ষক",
    "শিক্ষক প্যানেল",
    "টিচার",
    "টিচার প্যানেল",
    "প্রতিষ্ঠান",
    "স্কুল",
    "কলেজ",
    "ইনস্টিটিউট",
    "স্যারদের প্যানেল",
    "ওএমআর প্যানেল",
    "প্রশ্ন ব্যাংক টিচার",
    "teacher",
    "teachers",
    "institute",
    "institution",
    "faculty",
    "teacher portal",
  ],
  courses: [
    "কোর্স",
    "কোর্সসমূহ",
    "অনলাইন ব্যাচ",
    "ব্যাচ",
    "নতুন কোর্স",
    "অনলাইন ক্লাস",
    "ক্লাসরুম",
    "লেসন",
    "course",
    "courses",
    "batch",
    "online batch",
  ],
  students: [
    "শিক্ষার্থী",
    "শিক্ষার্থী তালিকা",
    "ভর্তি",
    "ছাত্র",
    "ছাত্রী",
    "স্টুডেন্ট",
    "স্টুডেন্ট লিস্ট",
    "রোল নম্বর",
    "নতুন ভর্তি",
    "student",
    "students",
    "admission",
    "admit",
  ],
  attendance: [
    "হাজিরা",
    "দৈনিক হাজিরা",
    "হাজিরা শিট",
    "উপস্থিতি",
    "অনুপস্থিতি",
    "প্রেজেন্ট",
    "এবসেন্ট",
    "ক্লাস হাজিরা",
    "attendance",
    "present",
    "absent",
    "daily attendance",
  ],
  subjects: [
    "বিষয়",
    "বই",
    "বই ও বিষয়",
    "সাবজেক্ট",
    "এনসিটিবি",
    "পাঠ্যবই",
    "সিলেবাস",
    "অধ্যায়",
    "ক্লাসের বই",
    "subject",
    "subjects",
    "book",
    "books",
    "nctb",
    "syllabus",
  ],
  addResult: [
    "রেজাল্ট আপলোড",
    "রেজাল্ট",
    "ফলাফল",
    "মার্কশিট",
    "নম্বর আপলোড",
    "পরীক্ষার রেজাল্ট",
    "পরীক্ষার নম্বর",
    "গ্রেড",
    "জিপিএ",
    "নম্বরপত্র",
    "রেজাল্ট যোগ",
    "add result",
    "upload result",
    "result",
    "results",
    "marksheet",
    "gpa",
    "marks",
  ],
  mcqQuiz: [
    "অনলাইন কুইজ",
    "কুইজ",
    "কুইজ টেস্ট",
    "এমসিকিউ",
    "মডেল টেস্ট",
    "অনলাইন পরীক্ষা",
    "অবজেক্টিভ",
    "প্রশ্ন টেস্ট",
    "quiz",
    "mcq",
    "mcq quiz",
    "model test",
    "online exam",
  ],
  questionBank: [
    "প্রশ্নব্যাংক",
    "বাল্ক আপলোড",
    "বোর্ড প্রশ্ন",
    "সৃজনশীল আপলোড",
    "question bank",
    "bulk upload",
    "board question",
  ],
  addPdf: [
    "পিডিএফ শিট",
    "পিডিএফ",
    "শিট আপলোড",
    "নতুন পিডিএফ",
    "নোট",
    "সাজেশন",
    "হ্যান্ডনোট",
    "স্টাডি শিট",
    "পিডিএফ কার্ড",
    "pdf",
    "add pdf",
    "upload pdf",
    "sheet",
    "notes",
    "suggestion",
  ],
  purchases: [
    "শিট পেমেন্ট",
    "শিট পেমেন্ট যাচাই",
    "পেমেন্ট যাচাই",
    "পিডিএফ পেমেন্ট",
    "অর্ডার",
    "অর্ডার যাচাই",
    "বিকাশ যাচাই",
    "নগদ যাচাই",
    "ট্রানজেকশন",
    "পেন্ডিং পেমেন্ট",
    "শিটের টাকা",
    "purchases",
    "purchase",
    "sheet payment",
    "verify payment",
    "orders",
    "trx",
  ],
  coachingFees: [
    "কোচিং ফি",
    "কোচিং মাসিক ফি",
    "মাসিক ফি",
    "মাসিক বেতন",
    "বেতন",
    "কোচিং বেতন",
    "টিউশন ফি",
    "১২০০ টাকা",
    "মানি রিসিপ্ট",
    "ফি রশিদ",
    "coaching fee",
    "coaching fees",
    "monthly fee",
    "tuition fee",
    "salary",
    "fee",
  ],
  sms: [
    "বাল্ক এসএমএস",
    "এসএমএস",
    "এসএমএস সেন্টার",
    "মেসেজ পাঠানো",
    "মোবাইলে মেসেজ",
    "খুদেবার্তা",
    "নোটিফিকেশন মেসেজ",
    "sms",
    "bulk sms",
    "sms center",
    "send sms",
  ],
  liveChat: [
    "লাইভ চ্যাট",
    "লাইভ চ্যাট ও এআই",
    "চ্যাট",
    "এআই",
    "নোভা এআই",
    "চ্যাটবট",
    "কাস্টমার সাপোর্ট",
    "এআই ব্রেইন",
    "live chat",
    "chat",
    "ai",
    "nova ai",
    "chatbot",
    "support chat",
  ],
  inquiries: [
    "ইনকোয়ারি",
    "যোগাযোগ",
    "ইনকোয়ারি ও যোগাযোগ",
    "ইনবক্স",
    "কন্টাক্ট মেসেজ",
    "ফর্ম মেসেজ",
    "জিজ্ঞাসা",
    "inquiry",
    "inquiries",
    "contact",
    "inbox",
    "messages",
  ],
  contentAnalytics: [
    "কনটেন্ট ও সার্চ অ্যানালিটিক্স",
    "সার্চ অ্যানালিটিক্স",
    "সার্চ রিপোর্ট",
    "কোন বিষয় বেশি খুঁজছে",
    "content analytics",
    "search analytics",
  ],
  reminders: [
    "অটো রিমাইন্ডার",
    "ডিউ রিমাইন্ডার",
    "ট্রায়াল রিমাইন্ডার",
    "বকেয়া অ্যালার্ট",
    "auto reminder",
    "due alert",
    "trial expiry",
  ],
  visitors: [
    "ভিজিটর",
    "আইপি ট্র্যাক",
    "ভিজিটর ও আইপি",
    "কে অনলাইনে আছে",
    "লাইভ ভিজিটর",
    "ট্রাফিক",
    "লোকেশন ট্র্যাক",
    "visitor",
    "visitors",
    "ip",
    "ip track",
    "online visitors",
    "traffic",
  ],
  banners: [
    "ব্যানার",
    "হিরো ব্যানার",
    "স্লাইডার",
    "ব্যানার স্লাইডার",
    "হোমপেজ ব্যানার",
    "কভার ছবি",
    "banner",
    "banners",
    "hero banner",
    "slider",
  ],
  notices: [
    "নোটিশ",
    "নোটিশ বোর্ড",
    "বিজ্ঞপ্তি",
    "ঘোষণা",
    "জরুরি নোটিশ",
    "notice",
    "notices",
    "notice board",
    "announcement",
  ],
  gallery: [
    "গ্যালারি",
    "ফটো গ্যালারি",
    "ছবি",
    "ফটো",
    "অ্যালবাম",
    "অনুষ্ঠানের ছবি",
    "gallery",
    "photo gallery",
    "photos",
    "images",
  ],
  achievers: [
    "সাফল্য গাঁথা",
    "সাফল্য",
    "আমাদের সাফল্য",
    "কৃতি শিক্ষার্থী",
    "টপার",
    "সেরা ফলাফল",
    "জিপিএ ফাইভ প্রাপ্ত",
    "পুরস্কার",
    "achievers",
    "achiever",
    "success",
    "toppers",
    "awards",
  ],
  appearance: [
    "থিম",
    "ফন্ট",
    "থিম ও ফন্ট",
    "থিম স্টুডিও",
    "ফন্ট স্টুডিও",
    "কালার",
    "রং",
    "ডিজাইন",
    "আদর নৈঋত",
    "স্টাইল",
    "theme",
    "font",
    "appearance",
    "color",
    "design",
    "style",
  ],
  schoolAdmission: [
    "অনলাইন ভর্তি",
    "ভর্তি ব্যবস্থাপনা",
    "ভর্তি ফরম",
    "ভর্তি",
    "এডমিশন",
    "admission",
    "online admission",
  ],
  schoolStudents: [
    "স্কুল শিক্ষার্থী",
    "শিক্ষার্থী তালিকা",
    "ছাত্র তালিকা",
    "স্টুডেন্ট",
    "school students",
    "student list",
  ],
  schoolStudentsPromote: [
    "ক্লাস প্রমোশন",
    "প্রমোশন",
    "অটো রোল",
    "পরবর্তী শ্রেণি",
    "উত্তীর্ণ",
    "promotion",
    "promote students",
  ],
  schoolIdCards: [
    "আইডি কার্ড স্টুডিও",
    "আইডি কার্ড",
    "কার্ড ডিজাইন",
    "বারকোড কার্ড",
    "শিক্ষার্থী আইডি",
    "শিক্ষক আইডি",
    "id card",
    "id card studio",
    "barcode card",
  ],
  schoolCertificates: [
    "সনদপত্র স্টুডিও",
    "সনদপত্র",
    "সনদ",
    "কৃতিত্ব সনদ",
    "অংশগ্রহণ সনদ",
    "অধ্যয়ন সনদ",
    "চারিত্রিক সনদ",
    "প্রত্যয়নপত্র",
    "certificate",
    "certificate studio",
  ],
  tcTestimonial: [
    "টিসি",
    "ছাড়পত্র",
    "প্রশংসাপত্র",
    "টিসি স্টুডিও",
    "ট্রান্সফার সার্টিফিকেট",
    "tc",
    "transfer certificate",
    "testimonial",
    "tc studio",
  ],
  schoolTeachers: [
    "স্কুল শিক্ষক",
    "শিক্ষক তালিকা",
    "স্যার ও ম্যাডাম",
    "নতুন শিক্ষক",
    "শিক্ষক অ্যাকাউন্ট",
    "teacher list",
    "school teachers",
  ],
  schoolTeachersAttendance: [
    "শিক্ষক হাজিরা",
    "শিক্ষক দৈনিক হাজিরা",
    "টিচার হাজিরা",
    "teacher attendance",
  ],
  schoolTeachersLeaves: [
    "ছুটির আবেদন",
    "ছুটি অনুমোদন",
    "শিক্ষকের ছুটি",
    "teacher leave",
    "leave approve",
  ],
  schoolTeachersRoutine: [
    "ক্লাস রুটিন",
    "বিষয় বরাদ্দ",
    "শিক্ষক রুটিন",
    "teacher routine",
    "class routine",
  ],
  schoolTeachersSalary: [
    "মাসিক বেতন",
    "বেতন ও পে স্লিপ",
    "পে রোল",
    "পে স্লিপ",
    "শিক্ষক বেতন",
    "teacher salary",
    "payslip",
    "payroll",
  ],
  schoolTeachersPerformance: [
    "শিক্ষক পারফরম্যান্স",
    "পারফরম্যান্স রিপোর্ট",
    "ক্লাস লোড",
    "teacher performance",
  ],
  schoolExams: [
    "স্কুল পরীক্ষা",
    "পরীক্ষা সেটআপ",
    "বিষয় সেটআপ",
    "exam setup",
    "school exams",
  ],
  schoolExamsSeatPlan: [
    "সিট প্ল্যান",
    "রুম সিট প্ল্যান",
    "আসন বিন্যাস",
    "seat plan",
  ],
  schoolExamsAdmit: [
    "অ্যাডমিট কার্ড",
    "প্রবেশপত্র",
    "২ আপ অ্যাডমিট",
    "admit card",
  ],
  schoolExamsMarks: [
    "নম্বর এন্ট্রি",
    "পরীক্ষার নম্বর",
    "মার্কস এন্ট্রি",
    "marks entry",
  ],
  schoolExamsMerit: [
    "মেধাতালিকা",
    "মার্কশিট",
    "রেজাল্ট শিট",
    "merit list",
    "marksheet",
  ],
  schoolFees: [
    "স্কুল ফি",
    "ফি আদায়",
    "২ কপি রিসিট",
    "মানি রিসিট",
    "টিউশন ফি",
    "school fees",
    "fee collect",
    "money receipt",
  ],
  schoolFeesDues: [
    "বকেয়ার তালিকা",
    "বকেয়া ফি",
    "ডিউ লিস্ট",
    "due list",
    "unpaid fees",
  ],
  schoolFeesStructures: [
    "ফি স্ট্রাকচার",
    "শ্রেণিভিত্তিক ফি",
    "fee structure",
  ],
  schoolFeesLedger: [
    "আয় ব্যয়ের হিসাব",
    "আয় ব্যয়",
    "লেজার",
    "ledger",
    "income expense",
  ],
  myHr: [
    "আমার হাজিরা",
    "আমার ছুটি",
    "আমার বেতন",
    "my hr",
    "my salary",
  ],
  teacherNewQuestion: [
    "১ ক্লিকে প্রশ্ন",
    "এক ক্লিকে প্রশ্ন",
    "প্রশ্ন তৈরি",
    "প্রশ্ন স্টুডিও",
    "question studio",
    "new question",
  ],
  teacherMyQuestions: [
    "আমার তৈরি প্রশ্ন",
    "সংরক্ষিত প্রশ্ন",
    "my questions",
  ],
  teacherPersonalDb: [
    "পার্সোনাল ডেটাবেজ",
    "নিজস্ব প্রশ্নব্যাংক",
    "personal database",
  ],
  teacherExams: [
    "অনলাইন পরীক্ষা",
    "প্রশ্নপত্র",
    "teacher exams",
  ],
  teacherRoutine: [
    "রুটিন মেকার",
    "পরীক্ষার রুটিন",
    "routine maker",
  ],
  teacherOmr: [
    "ওএমআর তৈরি",
    "ওএমআর শিট",
    "omr sheet",
    "omr generator",
  ],
  teacherOmrEvaluate: [
    "ওএমআর মূল্যায়ন",
    "ওএমআর স্ক্যানার",
    "খাতা দেখা",
    "omr scanner",
    "omr evaluate",
  ],
  teacherSmartboard: [
    "স্মার্টবোর্ড",
    "ক্লাসরুম স্মার্টবোর্ড",
    "হোয়াইটবোর্ড",
    "smartboard",
    "whiteboard",
  ],
  teacherPdfProtect: [
    "পিডিএফ প্রটেক্ট",
    "পিডিএফ টুলস",
    "ওয়াটারমার্ক",
    "pdf protect",
    "pdf tools",
  ],
  mcqAdd: ["একক এমসিকিউ", "নতুন এমসিকিউ", "add mcq", "single mcq"],
  mcqBulk: ["বাল্ক এমসিকিউ", "বাল্ক আপলোড", "bulk mcq"],
  mcqBulkImport: ["জেসন ইমপোর্ট", "অটো ইমপোর্ট", "json import"],
  mcqCovers: ["কুইজ কভার", "কভার ইমেজ", "quiz covers"],
  mcqCustomExams: ["কাস্টম এক্সাম", "কাস্টম পরীক্ষা", "custom exam"],
  mcqResults: ["কুইজ ফলাফল", "ফলাফল শিট", "quiz results"],
  visitorsBlocked: ["ব্লকড আইপি", "ফায়ারওয়াল", "blocked ip", "firewall"],
  liveChatAiBrain: ["এআই ব্রেইন", "চ্যাটবট সেটিংস", "ai brain", "chatbot settings"],
  settingsBackup: ["ডাটাবেজ ব্যাকআপ", "ব্যাকআপ", "জেসন ব্যাকআপ", "backup"],
  settingsLanding: ["ল্যান্ডিং পেজ", "হিরো কন্ট্রোল", "ফেসবুক পেজ", "landing page"],
  settingsSecurity: ["২এফএ সিকিউরিটি", "টু ফ্যাক্টর", "2fa security"],
  settingsEnv: ["এপিআই কী", "ইএনভি কনফিগ", "env settings", "api key"],
  settings: [
    "সেটিংস",
    "প্রোফাইল",
    "প্রোফাইল ও সেটিংস",
    "পাসওয়ার্ড পরিবর্তন",
    "সাইট সেটিংস",
    "কনফিগারেশন",
    "settings",
    "setting",
    "profile",
    "password",
    "config",
  ],
};

function normalizePhoneticKey(str: string): string {
  return (
    String(str || "")
      .toLowerCase()
      .replace(/[.,?!।;:'"()[\]{}\-_/\\]+/g, " ")
      // Unify common Bengali phonetic spelling variants from SpeechRecognition
      .replace(/ী/g, "ি")
      .replace(/ূ/g, "ু")
      .replace(/ণ/g, "ন")
      .replace(/[শষ]/g, "স")
      .replace(/[ড়ঢ়]/g, "র")
      .replace(/ঁ/g, "")
      .replace(/ং/g, "ঙ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

const VOICE_FILLER_PHRASES = [
  "নিয়ে যাও",
  "নিয়ে যান",
  "ওপেন করো",
  "বের করো",
  "যেতে চাই",
  "দয়া করে",
  "take me to",
  "go to",
  "আমাকে",
  "একটু",
  "প্লিজ",
  "চলো",
  "যাবো",
  "যাব",
  "ওপেন",
  "খোলো",
  "খুলো",
  "দেখাও",
  "দেখবো",
  "ট্যাবে",
  "ট্যাব",
  "প্যানেলে",
  "সেকশনে",
  "সেকশন",
  "পেজে",
  "পেজ",
  "মেন্যুতে",
  "মেন্যু",
  "অপশনে",
  "অপশন",
  "যাও",
  "করো",
  "দিন",
  "দাও",
  "open",
  "goto",
  "show",
  "navigate",
  "tab",
  "page",
  "section",
  "menu",
  "please",
];

function stripVoiceCommandFillers(str: string): string {
  let out = ` ${String(str || "").toLowerCase()} `;
  for (const phrase of VOICE_FILLER_PHRASES) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`(^|\\s)${escaped}(?=\\s|$)`, "gi"), " ");
  }
  return out.replace(/\s+/g, " ").trim();
}

function diceBigramSimilarity(a: string, b: string): number {
  const s1 = a.replace(/\s+/g, "");
  const s2 = b.replace(/\s+/g, "");
  if (!s1 || !s2) return 0;
  if (s1 === s2) return 1;
  if (s1.length < 2 || s2.length < 2) return 0;

  const bigrams = new Map<string, number>();
  for (let i = 0; i < s1.length - 1; i++) {
    const bg = s1.slice(i, i + 2);
    bigrams.set(bg, (bigrams.get(bg) || 0) + 1);
  }
  let hits = 0;
  for (let i = 0; i < s2.length - 1; i++) {
    const bg = s2.slice(i, i + 2);
    const count = bigrams.get(bg) || 0;
    if (count > 0) {
      bigrams.set(bg, count - 1);
      hits++;
    }
  }
  return (2 * hits) / (s1.length - 1 + (s2.length - 1));
}

function matchSpokenToAdminTab(
  spokenRaw: string,
  items: MenuItem[],
): {
  best: MenuItem | null;
  bestScore: number;
  runnerUp: MenuItem | null;
} {
  const rawNorm = normalizePhoneticKey(spokenRaw);
  const coreNorm = normalizePhoneticKey(stripVoiceCommandFillers(spokenRaw));
  const queryForms = Array.from(new Set([coreNorm, rawNorm].filter(Boolean)));
  if (queryForms.length === 0) {
    return { best: null, bestScore: 0, runnerUp: null };
  }

  const scored = items.map((item) => {
    const candidates = [
      item.label,
      item.shortLabel,
      item.id,
      ...(item.keywords ? item.keywords.split(/\s+/) : []),
      ...(ADMIN_TAB_VOICE_ALIASES[item.id] || []),
    ];

    let maxScore = 0;
    for (const q of queryForms) {
      const qTokens = q.split(" ").filter((t) => t.length >= 2);
      for (const candRaw of candidates) {
        const cand = normalizePhoneticKey(candRaw);
        if (!cand) continue;

        if (q === cand) {
          maxScore = Math.max(maxScore, 110 + Math.min(cand.length, 20));
          continue;
        }
        if (cand.length >= 3 && q.includes(cand)) {
          maxScore = Math.max(maxScore, 78 + Math.min(cand.length * 2, 26));
        } else if (q.length >= 3 && cand.includes(q)) {
          maxScore = Math.max(maxScore, 72 + Math.min(q.length * 2, 22));
        }

        // Token overlap
        if (qTokens.length > 0) {
          const candTokens = cand.split(" ").filter((t) => t.length >= 2);
          let matchedTokens = 0;
          for (const qt of qTokens) {
            if (
              candTokens.some(
                (ct) =>
                  ct === qt ||
                  (qt.length >= 3 && (ct.includes(qt) || qt.includes(ct))) ||
                  diceBigramSimilarity(qt, ct) >= 0.72,
              )
            ) {
              matchedTokens++;
            }
          }
          if (matchedTokens > 0) {
            const ratio =
              matchedTokens / Math.max(qTokens.length, candTokens.length);
            maxScore = Math.max(maxScore, Math.round(44 + ratio * 42));
          }
        }

        // Whole-phrase fuzzy bigram similarity for slight mispronunciations
        const sim = diceBigramSimilarity(q, cand);
        if (sim >= 0.58) {
          maxScore = Math.max(maxScore, Math.round(sim * 86));
        }
      }
    }

    return { item, score: maxScore };
  });

  scored.sort((a, b) => b.score - a.score);
  return {
    best: scored[0]?.item || null,
    bestScore: scored[0]?.score || 0,
    runnerUp: scored[1]?.score >= 28 ? scored[1].item : null,
  };
}

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  pendingCount,
  feePendingCount,
  pdfCount,
  chatAlertCount,
  inquiriesCount,
  onlineVisitorsCount,
  isOpen,
  onClose,
  collapsed: controlledCollapsed,
  onToggleCollapse,
  adminProfile,
  onTriggerPhotoUpload,
}: AdminSidebarProps) {
  const { data: session } = useSession();
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [showBottomBar, setShowBottomBar] = useState(false);
  const [menuQuery, setMenuQuery] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "ওভারভিউ ও অ্যাকাউন্ট": true,
    "স্কুল ম্যানেজমেন্ট (ERP)": true,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nca_admin_sidebar_groups_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setOpenGroups((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {}
  }, []);

  // Auto-open the group containing activeTab ONLY when activeTab changes (so user can still close it manually)
  useEffect(() => {
    const matchingGroup = menuGroups.find((g) =>
      g.items.some((it) => !it.href && it.id === activeTab),
    );
    if (matchingGroup) {
      setOpenGroups((prev) => {
        if (prev[matchingGroup.title]) return prev;
        return { ...prev, [matchingGroup.title]: true };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const toggleGroup = useCallback((title: string) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [title]: !prev[title] };
      try {
        localStorage.setItem(
          "nca_admin_sidebar_groups_v1",
          JSON.stringify(next),
        );
      } catch {}
      return next;
    });
  }, []);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<{
    type: "listening" | "success" | "warn" | "error";
    text: string;
    suggestedItem?: MenuItem | null;
  } | null>(null);

  const voiceActiveRef = useRef(false);
  const voiceRecRef = useRef<{ stop: () => void; abort: () => void } | null>(
    null,
  );
  const voiceRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceStreamRef = useRef<MediaStream | null>(null);
  const voiceSilenceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const voiceClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Lock body scroll on mobile drawer open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const isCollapsed =
    controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;

  const handleCollapseToggle = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed((prev) => !prev);
    }
  };

  const displayName =
    adminProfile?.name || session?.user?.name || "রবিউল ইসলাম (পরিচালক)";
  const displayEmail =
    adminProfile?.email || session?.user?.email || "ncasn2019@gmail.com";
  const displayImage = adminProfile?.image || session?.user?.image || "";

  const menuGroups: MenuGroup[] = [
    {
      title: "ওভারভিউ ও অ্যাকাউন্ট",
      items: [
        {
          id: "dashboard",
          label: "ড্যাশবোর্ড ওভারভিউ",
          shortLabel: "ড্যাশবোর্ড",
          icon: FaTableCellsLarge,
          keywords: "dashboard overview analytics",
        },
        {
          id: "users",
          label: "ইউজার ও ২FA ম্যানেজমেন্ট",
          shortLabel: "Users & 2FA",
          icon: FaUsersGear,
          keywords: "users roles security 2fa",
        },
      ],
    },
    {
      title: "ভর্তি ও শিক্ষার্থী (ERP)",
      items: [
        {
          id: "schoolAdmission",
          label: "অনলাইন ভর্তি ব্যবস্থাপনা",
          shortLabel: "অনলাইন ভর্তি",
          icon: FaUserGroup,
          keywords: "admission online form merit admit card",
        },
        {
          id: "schoolStudents",
          label: "শিক্ষার্থী তালিকা ও TC",
          shortLabel: "শিক্ষার্থী ও TC",
          icon: FaGraduationCap,
          keywords: "school students list profile tc",
        },
        {
          id: "schoolStudentsPromote",
          label: "ক্লাস প্রমোশন (অটো রোল)",
          shortLabel: "ক্লাস প্রমোশন",
          icon: FaGraduationCap,
          keywords: "promotion next class roll",
        },
        {
          id: "schoolIdCards",
          label: "আইডি কার্ড স্টুডিও",
          shortLabel: "আইডি কার্ড স্টুডিও",
          icon: FaIdCard,
          keywords: "id card barcode qr student teacher guardian studio",
        },
        {
          id: "schoolCertificates",
          label: "সনদপত্র স্টুডিও",
          shortLabel: "সনদপত্র স্টুডিও",
          icon: FaAward,
          keywords:
            "certificate merit participation studentship character testimonial",
        },
        {
          id: "tcTestimonial",
          label: "TC ও প্রশংসাপত্র স্টুডিও",
          shortLabel: "TC ও প্রশংসাপত্র",
          icon: FaFilePdf,
          keywords: "tc transfer certificate testimonial portrait",
        },
        {
          id: "attendance",
          label: "শিক্ষার্থী দৈনিক হাজিরা",
          shortLabel: "হাজিরা",
          icon: FaSquareCheck,
          keywords: "attendance present absent",
        },
      ],
    },
    {
      title: "শিক্ষক ও পে-রোল (HR)",
      items: [
        {
          id: "schoolTeachers",
          label: "শিক্ষক তালিকা ও অ্যাকাউন্ট",
          shortLabel: "শিক্ষক তালিকা",
          icon: FaBuildingColumns,
          keywords: "teacher list account create",
        },
        {
          id: "schoolTeachersAttendance",
          label: "শিক্ষক দৈনিক হাজিরা",
          shortLabel: "শিক্ষক হাজিরা",
          icon: FaSquareCheck,
          keywords: "teacher attendance",
        },
        {
          id: "schoolTeachersLeaves",
          label: "ছুটির আবেদন অনুমোদন",
          shortLabel: "ছুটি অনুমোদন",
          icon: FaBell,
          keywords: "teacher leave approve",
        },
        {
          id: "schoolTeachersRoutine",
          label: "ক্লাস রুটিন ও বিষয় বরাদ্দ",
          shortLabel: "ক্লাস রুটিন",
          icon: FaTableCellsLarge,
          keywords: "teacher routine assignment",
        },
        {
          id: "schoolTeachersSalary",
          label: "মাসিক বেতন ও পে-স্লিপ",
          shortLabel: "বেতন ও পে-স্লিপ",
          icon: TbCashBanknote,
          keywords: "teacher salary payslip payroll",
        },
        {
          id: "schoolTeachersPerformance",
          label: "শিক্ষক পারফরম্যান্স রিপোর্ট",
          shortLabel: "পারফরম্যান্স",
          icon: FaMagnifyingGlassChart,
          keywords: "teacher performance report analytics",
        },
        {
          id: "teachers",
          label: "টিচার পোর্টাল ও অনুমোদন",
          shortLabel: "টিচার পোর্টাল",
          icon: FaUsersGear,
          keywords: "teacher portal approve suspend",
        },
      ],
    },
    {
      title: "পরীক্ষা ও ফলাফল",
      items: [
        {
          id: "schoolExams",
          label: "পরীক্ষা ও বিষয় সেটআপ",
          shortLabel: "পরীক্ষা সেটআপ",
          icon: FaAward,
          keywords: "exam setup subjects",
        },
        {
          id: "schoolExamsSeatPlan",
          label: "সিট প্ল্যান",
          shortLabel: "সিট প্ল্যান",
          icon: FaTableCellsLarge,
          keywords: "seat plan room",
        },
        {
          id: "schoolExamsAdmit",
          label: "অ্যাডমিট কার্ড",
          shortLabel: "অ্যাডমিট কার্ড",
          icon: FaUserGroup,
          keywords: "admit card bulk print",
        },
        {
          id: "schoolExamsMarks",
          label: "পরীক্ষার নম্বর এন্ট্রি",
          shortLabel: "নম্বর এন্ট্রি",
          icon: FaBookOpen,
          keywords: "marks entry mcq written",
        },
        {
          id: "schoolExamsMerit",
          label: "মেধাতালিকা ও মার্কশিট",
          shortLabel: "মেধাতালিকা",
          icon: FaAward,
          keywords: "merit list marksheet gpa",
        },
        {
          id: "addResult",
          label: "রেজাল্ট আপলোড",
          shortLabel: "রেজাল্ট",
          icon: FaAward,
          keywords: "result marksheet gpa",
        },
      ],
    },
    {
      title: "বেতন, ফি",
      items: [
        {
          id: "schoolFees",
          label: "ফি আদায়",
          shortLabel: "ফি ও রিসিট",
          icon: TbCashBanknote,
          keywords: "fees collection receipt",
        },
        {
          id: "schoolFeesDues",
          label: "বকেয়ার তালিকা",
          shortLabel: "বকেয়ার তালিকা",
          icon: TbCashBanknote,
          keywords: "due list unpaid fees",
        },
        {
          id: "schoolFeesStructures",
          label: "শ্রেণিভিত্তিক ফি স্ট্রাকচার",
          shortLabel: "ফি স্ট্রাকচার",
          icon: FaGear,
          keywords: "fee structure",
        },
        {
          id: "schoolFeesLedger",
          label: "মাসিক আয়-ব্যয়ের হিসাব",
          shortLabel: "আয়-ব্যয়",
          icon: TbCashBanknote,
          keywords: "income expense ledger",
        },
      ],
    },
    {
      title: "টিচার স্টুডিও ও টুলস",
      items: [
        {
          id: "teacherNewQuestion",
          label: "১ ক্লিকে প্রশ্ন তৈরি (Studio)",
          shortLabel: "প্রশ্ন তৈরি",
          icon: FaBookOpen,
          keywords: "teacher question studio paper",
        },
        {
          id: "teacherMyQuestions",
          label: "আমার তৈরি প্রশ্ন",
          shortLabel: "আমার প্রশ্ন",
          icon: FaFilePdf,
          keywords: "teacher my questions",
        },
        {
          id: "teacherPersonalDb",
          label: "পার্সোনাল ডেটাবেজ",
          shortLabel: "ডেটাবেজ",
          icon: FaFilePdf,
          keywords: "teacher personal database",
        },
        {
          id: "teacherExams",
          label: "অনলাইন পরীক্ষা",
          shortLabel: "অনলাইন পরীক্ষা",
          icon: FaFilePdf,
          keywords: "teacher exams question paper",
        },
        {
          id: "teacherRoutine",
          label: "রুটিন মেকার",
          shortLabel: "রুটিন",
          icon: FaTableCellsLarge,
          keywords: "routine maker class schedule",
        },
        {
          id: "teacherOmr",
          label: "A4 OMR শিট তৈরি",
          shortLabel: "OMR তৈরি",
          icon: FaSquareCheck,
          keywords: "omr sheet generator",
        },
        {
          id: "teacherOmrEvaluate",
          label: "OMR ক্যামেরা মূল্যায়ন",
          shortLabel: "OMR মূল্যায়ন",
          icon: FaMagnifyingGlassChart,
          keywords: "omr scanner evaluator",
        },
        {
          id: "teacherSmartboard",
          label: "ক্লাসরুম স্মার্টবোর্ড",
          shortLabel: "স্মার্টবোর্ড",
          icon: FaTableCellsLarge,
          keywords: "smartboard whiteboard",
        },
        {
          id: "teacherPdfProtect",
          label: "PDF প্রটেক্ট ও টুলস",
          shortLabel: "PDF টুলস",
          icon: FaFilePdf,
          keywords: "pdf protect booklet",
        },
      ],
    },
    {
      title: "একাডেমিক ও কুইজ",
      items: [
        {
          id: "subjects",
          label: "বিষয় ও NCTB বই (প্লে-১০ম)",
          shortLabel: "বই ও বিষয়",
          icon: FaBookOpen,
          badge: "NCTB",
          keywords: "subjects nctb books",
        },
        {
          id: "mcqQuiz",
          label: "কুইজ প্রশ্ন তালিকা",
          shortLabel: "প্রশ্ন তালিকা",
          icon: FaBookOpen,
          badge: "MCQ",
          keywords: "quiz mcq list questions",
        },
        {
          id: "mcqAdd",
          label: "একক MCQ প্রশ্ন যোগ",
          shortLabel: "একক MCQ",
          icon: FaBookOpen,
          keywords: "quiz add single mcq",
        },
        {
          id: "mcqBulk",
          label: "বাল্ক MCQ আপলোড",
          shortLabel: "বাল্ক MCQ",
          icon: FaBookOpen,
          keywords: "quiz bulk text upload",
        },
        {
          id: "mcqBulkImport",
          label: "JSON ফাইল অটো-ইমপোর্ট",
          shortLabel: "JSON ইমপোর্ট",
          icon: FaBookOpen,
          keywords: "quiz json auto import",
        },
        {
          id: "mcqCovers",
          label: "কুইজ কার্ড কভার ইমেজ",
          shortLabel: "কভার ইমেজ",
          icon: FaImages,
          keywords: "quiz card cover image",
        },
        {
          id: "mcqCustomExams",
          label: "কাস্টম এক্সাম তৈরি",
          shortLabel: "কাস্টম এক্সাম",
          icon: FaAward,
          keywords: "custom exam quiz",
        },
        {
          id: "mcqResults",
          label: "কুইজ ফলাফল শিট (লাইভ)",
          shortLabel: "ফলাফল শিট",
          icon: FaAward,
          keywords: "quiz results leaderboard live",
        },
        {
          id: "questionBank",
          label: "প্রশ্নব্যাংক",
          shortLabel: "প্রশ্নব্যাংক",
          icon: FaBookOpen,
          badge: "Bulk",
          keywords: "question bank bulk upload",
        },
      ],
    },
    {
      title: "কমিউনিকেশন ও অ্যানালিটিক্স",
      items: [
        {
          id: "sms",
          label: "বাল্ক এসএমএস সেন্টার",
          shortLabel: "এসএমএস",
          icon: FaCommentSms,
          badge: "SMS",
          keywords: "sms message notification",
        },
        {
          id: "liveChat",
          label: "লাইভ চ্যাট ইনবক্স",
          shortLabel: "Live Chat",
          icon: FaComments,
          badge: chatAlertCount && chatAlertCount > 0 ? chatAlertCount : "AI",
          isAlertBadge: chatAlertCount !== undefined && chatAlertCount > 0,
          keywords: "chat ai support",
        },
        {
          id: "liveChatAiBrain",
          label: "AI চ্যাটবট সেটিংস (Brain)",
          shortLabel: "AI Brain",
          icon: FaGear,
          keywords: "ai chatbot prompt brain settings",
        },
        {
          id: "inquiries",
          label: "ইনকোয়ারি ও যোগাযোগ",
          shortLabel: "ইনকোয়ারি",
          icon: FaInbox,
          badge:
            inquiriesCount && inquiriesCount > 0 ? inquiriesCount : undefined,
          isAlertBadge: inquiriesCount !== undefined && inquiriesCount > 0,
          keywords: "contact inquiry message",
        },
        {
          id: "visitors",
          label: "ভিজিটর ও অ্যানালিটিক্স",
          shortLabel: "Visitors",
          icon: FaGlobe,
          badge:
            onlineVisitorsCount && onlineVisitorsCount > 0
              ? onlineVisitorsCount
              : undefined,
          keywords: "visitors analytics",
        },
        {
          id: "visitorsBlocked",
          label: "ব্লকড IP ও ফায়ারওয়াল",
          shortLabel: "IP ফায়ারওয়াল",
          icon: FaUsersGear,
          keywords: "blocked ip firewall security",
        },
        {
          id: "contentAnalytics",
          label: "কনটেন্ট ও সার্চ অ্যানালিটিক্স",
          shortLabel: "সার্চ অ্যানালিটিক্স",
          icon: FaMagnifyingGlassChart,
          keywords: "search analytics demand report",
        },
      ],
    },
    {
      title: "ওয়েবসাইট ও কন্টেন্ট",
      items: [
        {
          id: "banners",
          label: "হিরো ব্যানার স্লাইডার",
          shortLabel: "ব্যানার",
          icon: FaImages,
          keywords: "banners hero slider",
        },
        {
          id: "notices",
          label: "নোটিশ বোর্ড",
          shortLabel: "নোটিশ",
          icon: FaBell,
          keywords: "notice announcement",
        },
        {
          id: "gallery",
          label: "ফটো গ্যালারি",
          shortLabel: "গ্যালারি",
          icon: FaImages,
          keywords: "gallery photos",
        },
        {
          id: "achievers",
          label: "আমাদের সাফল্য গাঁথা",
          shortLabel: "সাফল্য গাঁথা",
          icon: FaAward,
          keywords: "achievers success toppers",
        },
      ],
    },
    {
      title: "সেটিংস ও সিস্টেম",
      items: [
        {
          id: "settings",
          label: "প্রোফাইল ও প্রতিষ্ঠানের তথ্য",
          shortLabel: "প্রোফাইল ও তথ্য",
          icon: FaGear,
          keywords: "settings profile password",
        },
        {
          id: "settingsBackup",
          label: "ডাটাবেজ ব্যাকআপ (JSON)",
          shortLabel: "ডাটা ব্যাকআপ",
          icon: FaGear,
          keywords: "backup json export restore",
        },
        {
          id: "settingsLanding",
          label: "ল্যান্ডিং পেজ ও হিরো কন্ট্রোল",
          shortLabel: "ল্যান্ডিং পেজ",
          icon: FaGlobe,
          keywords: "landing page facebook chairman principal marquee",
        },
        {
          id: "appearance",
          label: "থিম ও ফন্ট স্টুডিও",
          shortLabel: "থিম ও ফন্ট",
          icon: FaPalette,
          keywords: "theme font color appearance ador noirrit",
        },
        {
          id: "settingsSecurity",
          label: "টু-ফ্যাক্টর সিকিউরিটি (2FA)",
          shortLabel: "২FA সিকিউরিটি",
          icon: FaUsersGear,
          keywords: "2fa security otp password",
        },
        {
          id: "settingsEnv",
          label: "API Key ও .env কনফিগ",
          shortLabel: "API ও .env",
          icon: FaGear,
          keywords: "env api key gemini groq sms cloudinary",
        },
      ],
    },
  ];

  const normalizedQuery = menuQuery.trim().toLowerCase();
  const allMenuItems = menuGroups.flatMap((g) => g.items);
  const allMenuItemsRef = useRef<MenuItem[]>(allMenuItems);
  allMenuItemsRef.current = allMenuItems;

  const stopVoiceNav = useCallback(() => {
    voiceActiveRef.current = false;
    setIsVoiceListening(false);
    if (voiceSilenceRef.current) {
      clearTimeout(voiceSilenceRef.current);
      voiceSilenceRef.current = null;
    }
    if (voiceRecRef.current) {
      try {
        voiceRecRef.current.abort();
      } catch {}
      voiceRecRef.current = null;
    }
    if (
      voiceRecorderRef.current &&
      voiceRecorderRef.current.state !== "inactive"
    ) {
      try {
        voiceRecorderRef.current.stop();
      } catch {}
    }
    voiceRecorderRef.current = null;
    if (voiceStreamRef.current) {
      voiceStreamRef.current.getTracks().forEach((t) => t.stop());
      voiceStreamRef.current = null;
    }
  }, []);

  const scheduleFeedbackClear = useCallback((ms = 5500) => {
    if (voiceClearTimerRef.current) clearTimeout(voiceClearTimerRef.current);
    voiceClearTimerRef.current = setTimeout(() => {
      setVoiceFeedback(null);
    }, ms);
  }, []);

  const handleVoiceCommandText = useCallback(
    (spokenText: string) => {
      const trimmed = spokenText.trim();
      if (!trimmed) {
        setVoiceFeedback({
          type: "warn",
          text: "ঠিকমতো শুনতে পাইনি, অনুগ্রহ করে আবার বলুন।",
        });
        scheduleFeedbackClear(6000);
        return;
      }

      const { best, bestScore } = matchSpokenToAdminTab(
        trimmed,
        allMenuItemsRef.current,
      );

      if (best && bestScore >= 46) {
        setMenuQuery("");
        setActiveTab(best.id as AdminTab);
        if (isOpen) onClose();
        setVoiceFeedback({
          type: "success",
          text: `✓ "${trimmed}" → ${best.shortLabel}`,
        });
        scheduleFeedbackClear(3000);
        toast.success(`🎙️ ${best.label} ওপেন করা হয়েছে`);
        return;
      }

      if (best && bestScore >= 26) {
        setVoiceFeedback({
          type: "warn",
          text: `"${trimmed}" স্পষ্ট বোঝা যায়নি—আপনি কি "${best.shortLabel}" যেতে চান? আবার বলুন বা নিচে ক্লিক করুন।`,
          suggestedItem: best,
        });
        scheduleFeedbackClear(9000);
        return;
      }

      setVoiceFeedback({
        type: "error",
        text: `"${trimmed}" নামে বা সম্পর্কিত কোনো ট্যাব পাওয়া যায়নি। আবার বলুন।`,
      });
      scheduleFeedbackClear(7000);
    },
    [isOpen, onClose, scheduleFeedbackClear, setActiveTab],
  );

  const toggleVoiceNavigation = useCallback(async () => {
    if (voiceClearTimerRef.current) {
      clearTimeout(voiceClearTimerRef.current);
      voiceClearTimerRef.current = null;
    }

    if (voiceActiveRef.current) {
      if (
        voiceRecorderRef.current &&
        voiceRecorderRef.current.state !== "inactive"
      ) {
        voiceActiveRef.current = false;
        setIsVoiceListening(false);
        try {
          voiceRecorderRef.current.stop();
        } catch {}
        return;
      }
      stopVoiceNav();
      setVoiceFeedback(null);
      return;
    }

    if (typeof window === "undefined" || !window.isSecureContext) {
      setVoiceFeedback({
        type: "error",
        text: "HTTPS বা localhost ছাড়া মাইক কাজ করবে না।",
      });
      scheduleFeedbackClear(5000);
      return;
    }

    // Expand sidebar if user clicked mic while collapsed
    if (isCollapsed && onToggleCollapse) {
      onToggleCollapse();
    } else if (isCollapsed) {
      setInternalCollapsed(false);
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult:
          | ((ev: {
              results: ArrayLike<{
                isFinal: boolean;
                0: { transcript: string };
              }>;
            }) => void)
          | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult:
          | ((ev: {
              results: ArrayLike<{
                isFinal: boolean;
                0: { transcript: string };
              }>;
            }) => void)
          | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
    };

    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechCtor) {
      voiceActiveRef.current = true;
      setIsVoiceListening(true);
      setVoiceFeedback({
        type: "listening",
        text: "শুনছি... ট্যাবের নাম বলুন (যেমন: রেজাল্ট আপলোড, হাজিরা, কোচিং ফি)",
      });

      try {
        const rec = new SpeechCtor();
        rec.lang = "bn-BD";
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 1;

        let finalized = false;
        let captured = "";

        const finishCapture = (txt: string) => {
          if (finalized) return;
          finalized = true;
          voiceActiveRef.current = false;
          setIsVoiceListening(false);
          if (voiceSilenceRef.current) {
            clearTimeout(voiceSilenceRef.current);
            voiceSilenceRef.current = null;
          }
          try {
            rec.stop();
          } catch {}
          voiceRecRef.current = null;
          handleVoiceCommandText(txt);
        };

        rec.onresult = (ev) => {
          if (!voiceActiveRef.current || finalized) return;
          let combined = "";
          let isFinal = false;
          for (let i = 0; i < ev.results.length; i++) {
            combined += ev.results[i][0].transcript;
            if (ev.results[i].isFinal) isFinal = true;
          }
          const trimmed = combined.trim();
          if (!trimmed) return;
          captured = trimmed;
          setVoiceFeedback({
            type: "listening",
            text: `শুনছি: "${trimmed}"`,
          });

          if (isFinal) {
            finishCapture(trimmed);
            return;
          }

          if (voiceSilenceRef.current) clearTimeout(voiceSilenceRef.current);
          voiceSilenceRef.current = setTimeout(() => {
            if (voiceActiveRef.current && !finalized && captured.trim()) {
              finishCapture(captured);
            }
          }, 480);
        };

        rec.onerror = (ev) => {
          finalized = true;
          stopVoiceNav();
          if (
            ev.error === "not-allowed" ||
            ev.error === "service-not-allowed"
          ) {
            setVoiceFeedback({
              type: "error",
              text: "মাইক্রোফোন অনুমতি দেওয়া হয়নি—ব্রাউজারে Mic Allow করুন।",
            });
            scheduleFeedbackClear(6500);
            return;
          }
          if (ev.error === "no-speech") {
            setVoiceFeedback({
              type: "warn",
              text: "কিছু শোনা যায়নি, অনুগ্রহ করে আবার বলুন।",
            });
            scheduleFeedbackClear(6000);
            return;
          }
          if (ev.error !== "aborted") {
            setVoiceFeedback({
              type: "warn",
              text: "শুনতে সমস্যা হয়েছে, অনুগ্রহ করে আবার বলুন।",
            });
            scheduleFeedbackClear(6000);
          }
        };

        rec.onend = () => {
          voiceRecRef.current = null;
          if (!finalized && voiceActiveRef.current) {
            finalized = true;
            voiceActiveRef.current = false;
            setIsVoiceListening(false);
            handleVoiceCommandText(captured);
          }
        };

        voiceRecRef.current = rec;
        rec.start();
        return;
      } catch {
        stopVoiceNav();
      }
    }

    // Fallback: MediaRecorder -> /api/chat/voice STT for Firefox / Safari
    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceFeedback({
        type: "error",
        text: "এই ব্রাউজারে ভয়েস সার্চ সাপোর্টেড নয়।",
      });
      scheduleFeedbackClear(5000);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      voiceStreamRef.current = stream;
      const chunks: Blob[] = [];
      const mr = new MediaRecorder(stream);
      voiceRecorderRef.current = mr;
      voiceActiveRef.current = true;
      setIsVoiceListening(true);
      setVoiceFeedback({
        type: "listening",
        text: "রেকর্ড হচ্ছে... ট্যাবের নাম বলে মাইকে ট্যাপ করুন",
      });

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mr.onstop = async () => {
        voiceActiveRef.current = false;
        setIsVoiceListening(false);
        stream.getTracks().forEach((t) => t.stop());
        if (voiceStreamRef.current === stream) voiceStreamRef.current = null;
        if (chunks.length === 0) {
          handleVoiceCommandText("");
          return;
        }
        setVoiceFeedback({ type: "listening", text: "কথা বোঝা হচ্ছে..." });
        const blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" });
        const form = new FormData();
        form.append("audio", blob, "admin_nav.webm");
        form.append("language", "bn");
        try {
          const sttRes = await fetch("/api/chat/voice", {
            method: "POST",
            body: form,
          });
          const sttData = (await sttRes.json()) as {
            success?: boolean;
            transcript?: string;
          };
          handleVoiceCommandText(sttData.transcript || "");
        } catch {
          handleVoiceCommandText("");
        }
      };

      mr.start();
    } catch {
      stopVoiceNav();
      setVoiceFeedback({
        type: "error",
        text: "মাইক্রোফোন অনুমতি দেওয়া হয়নি।",
      });
      scheduleFeedbackClear(5000);
    }
  }, [
    handleVoiceCommandText,
    isCollapsed,
    onToggleCollapse,
    scheduleFeedbackClear,
    stopVoiceNav,
  ]);

  // Global keyboard shortcut to toggle Admin Voice Mic: Alt+M (or Ctrl+. / Cmd+.) & Esc to stop
  useEffect(() => {
    const handleVoiceShortcut = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const isAltM =
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        (e.code === "KeyM" || e.key.toLowerCase() === "m");
      const isCtrlPeriod =
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        (e.code === "Period" || e.key === ".");

      if (isAltM || isCtrlPeriod) {
        e.preventDefault();
        void toggleVoiceNavigation();
        return;
      }

      if (e.key === "Escape" && voiceActiveRef.current) {
        e.preventDefault();
        stopVoiceNav();
        setVoiceFeedback(null);
      }
    };

    window.addEventListener("keydown", handleVoiceShortcut);
    return () => window.removeEventListener("keydown", handleVoiceShortcut);
  }, [stopVoiceNav, toggleVoiceNavigation]);

  useEffect(() => {
    return () => {
      stopVoiceNav();
      if (voiceClearTimerRef.current) clearTimeout(voiceClearTimerRef.current);
    };
  }, [stopVoiceNav]);

  const filteredGroups = menuGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          !normalizedQuery ||
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.shortLabel.toLowerCase().includes(normalizedQuery) ||
          (item.keywords || "").toLowerCase().includes(normalizedQuery) ||
          (ADMIN_TAB_VOICE_ALIASES[item.id] || []).some((alias) =>
            alias.toLowerCase().includes(normalizedQuery),
          ),
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      {/* Mobile Backdrop (MerxoDev Style) */}
      {isOpen && (
        <div
          className="admin-sidebar-mobile-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Main Admin Sidebar */}
      <aside
        className={
          "admin-sidebar" +
          (isCollapsed ? " admin-sidebar-collapsed" : "") +
          (isOpen ? " admin-sidebar-mobile-open" : "")
        }
      >
        {/* Brand Header (Hides logo when collapsed, showing only collapse/expand button) */}
        <div className="admin-sidebar-brand">
          {!isCollapsed && (
            <Link
              href="/"
              onClick={onClose}
              className="flex items-center gap-2.5 no-underline min-w-0 flex-1 overflow-hidden"
              title="নীলফামারী ক্যাডেট একাডেমি অ্যাডমিন প্যানেল"
            >
              {/* icon.png Brand Icon */}
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center shrink-0 overflow-hidden p-1">
                <img
                  src="/icon.png"
                  alt="নীলফামারী ক্যাডেট একাডেমি"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex flex-col min-w-0">
                <span className="text-[13.5px] font-black text-white tracking-tight leading-tight truncate">
                  নীলফামারী ক্যাডেট একাডেমি
                </span>
                <span className="text-[9.5px] font-bold text-yellow-400 tracking-wider uppercase leading-none mt-0.5">
                  অ্যাডমিন প্যানেল
                </span>
              </div>
            </Link>
          )}

          {/* Close button for mobile drawer */}
          <button
            type="button"
            className="admin-sidebar-mobile-close-btn"
            onClick={onClose}
            aria-label="Close navigation"
            title="মেন্যু বন্ধ করুন"
          >
            <FiX size={18} />
          </button>

          {/* Desktop collapse button */}
          <button
            type="button"
            className="admin-sidebar-collapse-btn"
            onClick={handleCollapseToggle}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "প্রসারিত করুন" : "সংকুচিত করুন"}
          >
            {isCollapsed ? (
              <FiChevronRight size={14} />
            ) : (
              <FiChevronLeft size={14} />
            )}
          </button>
        </div>

        {/* Scrollable Navigation List */}
        <nav
          className="admin-sidebar-nav"
          onScroll={(e) => {
            const st = e.currentTarget.scrollTop;
            setShowBottomBar((prev) =>
              st > 30 ? true : st < 10 ? false : prev,
            );
          }}
        >
          {isCollapsed ? (
            <div className="mb-2 flex justify-center">
              <button
                type="button"
                onClick={toggleVoiceNavigation}
                title="ভয়েস দিয়ে ট্যাবে যান (Alt + M)"
                aria-label="Voice navigate admin tabs"
                className={`w-8 h-8 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                  isVoiceListening
                    ? "bg-red-500 border-red-400 text-white animate-pulse"
                    : "bg-white/10 hover:bg-white/20 border-white/15 text-slate-200 hover:text-white"
                }`}
              >
                <FiMic size={14} />
              </button>
            </div>
          ) : (
            <div className="mb-2 px-1 space-y-1.5">
              <div className="relative">
                <FiSearch className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={menuQuery}
                  onChange={(e) => setMenuQuery(e.target.value)}
                  placeholder={
                    isVoiceListening
                      ? "শুনছি... ট্যাবের নাম বলুন"
                      : "মেন্যু খুঁজুন বা বলুন..."
                  }
                  className="w-full bg-white/10 hover:bg-white/15 focus:bg-white/15 text-white placeholder:text-slate-400 text-[12px] pl-8 pr-[74px] py-1.5 rounded-lg border border-white/10 focus:border-blue-400/60 outline-none transition"
                />
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {menuQuery ? (
                    <button
                      type="button"
                      onClick={() => setMenuQuery("")}
                      aria-label="Clear menu filter"
                      title="মুছুন"
                      className="p-1 rounded text-slate-300 hover:text-white cursor-pointer"
                    >
                      <FiX size={13} />
                    </button>
                  ) : (
                    !isVoiceListening && (
                      <kbd className="hidden sm:inline-block px-1 py-0.5 rounded bg-white/10 border border-white/10 text-[9px] font-mono text-slate-300 pointer-events-none leading-none">
                        Alt+M
                      </kbd>
                    )
                  )}
                  <button
                    type="button"
                    onClick={toggleVoiceNavigation}
                    aria-label={
                      isVoiceListening
                        ? "Stop voice navigation"
                        : "Voice search admin tab"
                    }
                    title={
                      isVoiceListening
                        ? "শোনা থামান (Alt + M / Esc)"
                        : "মুখে বলে যেকোনো ট্যাবে যান — শর্টকাট: Alt + M"
                    }
                    className={`w-6 h-6 rounded-md flex items-center justify-center transition cursor-pointer ${
                      isVoiceListening
                        ? "bg-red-500 text-white animate-pulse shadow-sm"
                        : "text-slate-300 hover:text-white hover:bg-white/15"
                    }`}
                  >
                    <FiMic size={13} />
                  </button>
                </div>
              </div>

              {voiceFeedback && (
                <div
                  className={`rounded-lg px-2.5 py-2 text-[11px] leading-snug border transition-all ${
                    voiceFeedback.type === "listening"
                      ? "bg-blue-500/20 border-blue-400/40 text-blue-100"
                      : voiceFeedback.type === "success"
                        ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-100"
                        : voiceFeedback.type === "warn"
                          ? "bg-amber-500/20 border-amber-400/40 text-amber-100"
                          : "bg-red-500/20 border-red-400/40 text-red-100"
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <span className="font-semibold">{voiceFeedback.text}</span>
                    <button
                      type="button"
                      onClick={() => setVoiceFeedback(null)}
                      className="opacity-70 hover:opacity-100 shrink-0 mt-0.5 cursor-pointer"
                      aria-label="Close voice feedback"
                    >
                      <FiX size={12} />
                    </button>
                  </div>

                  {(voiceFeedback.type === "warn" ||
                    voiceFeedback.type === "error") && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {voiceFeedback.suggestedItem && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = voiceFeedback.suggestedItem!;
                            setVoiceFeedback(null);
                            setMenuQuery("");
                            setActiveTab(target.id as AdminTab);
                            if (isOpen) onClose();
                            toast.success(`🎙️ ${target.label} ওপেন করা হয়েছে`);
                          }}
                          className="px-2 py-0.5 rounded bg-emerald-500/30 hover:bg-emerald-500/45 border border-emerald-300/40 text-white font-bold text-[10.5px] cursor-pointer transition"
                        >
                          → {voiceFeedback.suggestedItem.shortLabel} যান
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={toggleVoiceNavigation}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-white font-bold text-[10.5px] cursor-pointer transition"
                      >
                        <FiMic size={10} /> আবার বলুন
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {filteredGroups.length === 0 ? (
            <p className="text-[11px] text-slate-400 text-center py-6 px-2">
              কোনো মেন্যু পাওয়া যায়নি
            </p>
          ) : (
            <>
              {!isCollapsed && !menuQuery.trim() && (
                <div className="flex items-center justify-between px-1 pb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200/60">
                    মেনু গ্রুপ ({filteredGroups.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const allOpen = filteredGroups.every((g) => openGroups[g.title]);
                      const next: Record<string, boolean> = {};
                      filteredGroups.forEach((g) => {
                        next[g.title] = !allOpen;
                      });
                      setOpenGroups(next);
                    }}
                    className="text-[10px] font-bold text-blue-200/80 hover:text-white px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 transition cursor-pointer"
                  >
                    {filteredGroups.every((g) => openGroups[g.title])
                      ? "সব বন্ধ করুন"
                      : "সব খুলুন"}
                  </button>
                </div>
              )}
              {filteredGroups.map((group, groupIdx) => {
              const hasActiveChild = group.items.some(
                (it) => !it.href && it.id === activeTab,
              );
              const isGroupOpen =
                isCollapsed ||
                Boolean(menuQuery.trim()) ||
                Boolean(openGroups[group.title]);

              return (
                <div key={group.title} className="space-y-1">
                  {!isCollapsed ? (
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.title)}
                      aria-expanded={isGroupOpen}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left transition-all duration-200 cursor-pointer group/grp ${
                        groupIdx === 0 ? "mt-0" : "mt-1.5"
                      } ${
                        isGroupOpen
                          ? "bg-white/10 text-white"
                          : hasActiveChild
                            ? "bg-white/10 ring-1 ring-white/25 text-white"
                            : "bg-white/[0.04] hover:bg-white/10 text-blue-100/80"
                      }`}
                    >
                      <span className="text-[10.5px] font-black uppercase tracking-wider truncate flex items-center gap-1.5">
                        {hasActiveChild && !isGroupOpen && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        )}
                        {group.title}
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-200">
                          {group.items.length}
                        </span>
                        <FiChevronDown
                          className={`w-3.5 h-3.5 text-slate-300 transition-transform duration-300 ease-out ${
                            isGroupOpen ? "rotate-180 text-white" : "rotate-0"
                          }`}
                        />
                      </span>
                    </button>
                  ) : (
                    groupIdx > 0 && (
                      <div className="my-1.5 border-t border-white/15 mx-2" />
                    )
                  )}

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isGroupOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0 pointer-events-none"
                    }`}
                  >
                    <div className="overflow-hidden space-y-1 pt-0.5">
                      {group.items.map((item) => {
                        const isActive = !item.href && activeTab === item.id;
                        const Icon = item.icon;
                        const innerContent = (
                          <>
                            <span
                              className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                isActive
                                  ? "border-slate-700/60 bg-[#772B91] text-white"
                                  : "border-white/25 text-white"
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </span>

                            {!isCollapsed && (
                              <span className="flex-1 text-left truncate text-[13px]">
                                {item.label}
                              </span>
                            )}

                            {!isCollapsed && item.badge !== undefined && (
                              <span
                                className={`inline-flex items-center justify-center text-[10px] font-black rounded-md transition ${
                                  item.isAlertBadge
                                    ? "bg-[#eab308] text-slate-950 px-1.5 py-0.5 min-w-[20px] shadow-2xs animate-pulse"
                                    : isActive
                                      ? "bg-[#772B91] text-white px-1.5 py-0.5 text-[9.5px]"
                                      : "bg-white/15 text-slate-100 px-1.5 py-0.5 text-[9.5px]"
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}

                            {!isCollapsed && isActive && (
                              <span className="admin-sidebar-active-dot" />
                            )}
                          </>
                        );

                        if (item.href) {
                          return (
                            <Link
                              key={item.id}
                              href={item.href}
                              onClick={onClose}
                              title={isCollapsed ? item.label : ""}
                              className={
                                "admin-sidebar-item w-full no-underline" +
                                (isCollapsed ? " justify-center px-0" : "")
                              }
                            >
                              {innerContent}
                            </Link>
                          );
                        }

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setActiveTab(item.id as AdminTab);
                              onClose();
                            }}
                            title={isCollapsed ? item.label : ""}
                            className={
                              "admin-sidebar-item w-full" +
                              (isActive ? " admin-sidebar-item-active" : "") +
                              (isCollapsed ? " justify-center px-0" : "")
                            }
                          >
                            {innerContent}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
            </>
          )}
        </nav>

        {/* Bottom Profile & Footer Section - Animated Scroll Reveal */}
        <div
          className={`admin-sidebar-bottom overflow-hidden transition-all duration-300 ease-out ${
            showBottomBar
              ? "max-h-[160px] opacity-100 translate-y-0 p-2.5 pt-2.5 border-t border-white/15 space-y-2"
              : "max-h-0 opacity-0 translate-y-3 !p-0 !border-t-0 pointer-events-none"
          }`}
          aria-hidden={!showBottomBar}
        >
          {/* Admin Profile Card */}
          <div
            className={`bg-white/10 border border-white/15 rounded-lg transition ${
              isCollapsed
                ? "p-1 flex justify-center"
                : "p-1.5 px-2 flex items-center gap-2"
            }`}
          >
            <div className="relative shrink-0" title={displayName}>
              <div
                onClick={() => {
                  setActiveTab("settings");
                  onClose();
                }}
                className="w-7 h-7 rounded-lg overflow-hidden border border-emerald-400/50 bg-white/15 flex items-center justify-center shadow-2xs cursor-pointer shrink-0"
              >
                {displayImage ? (
                  <img
                    src={displayImage}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-black text-[11px] text-white">
                    {displayName.charAt(0) || "A"}
                  </span>
                )}
              </div>

              {onTriggerPhotoUpload && !isCollapsed && (
                <button
                  type="button"
                  onClick={onTriggerPhotoUpload}
                  title="ছবি পরিবর্তন"
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-2xs border border-white/25 transition cursor-pointer"
                >
                  <FiCamera className="w-1.5 h-1.5" />
                </button>
              )}
            </div>

            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse shrink-0" />
                  <p className="text-[11px] font-bold text-white truncate leading-tight">
                    {displayName}
                  </p>
                </div>
                <p className="text-[9.5px] text-slate-300 font-mono truncate leading-tight mt-0.5">
                  {displayEmail}
                </p>
              </div>
            )}
          </div>

          {/* Quick Action Links: Website & Sign out */}
          <div
            className={`grid gap-1.5 ${isCollapsed ? "grid-cols-1" : "grid-cols-2"}`}
          >
            <Link
              href="/"
              target="_blank"
              title="ওয়েবসাইটে যান"
              className="inline-flex items-center justify-center gap-1 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold py-1.5 px-1.5 rounded-lg text-[11px] transition"
            >
              <FiExternalLink className="w-3 h-3 shrink-0" />
              {!isCollapsed && <span>ওয়েবসাইট</span>}
            </Link>

            <button
              type="button"
              onClick={() => confirmSignOut()}
              title="লগআউট"
              className="inline-flex items-center justify-center gap-1 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-1.5 px-1.5 rounded-lg text-[11px] transition cursor-pointer shadow-xs"
            >
              <FiLogOut className="w-3 h-3 shrink-0" />
              {!isCollapsed && <span>লগআউট</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
