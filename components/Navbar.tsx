"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import Logo from "@/components/common/Logo";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { confirmSignOut } from "@/lib/logout";
import { IoLogInOutline } from "react-icons/io5";
import { CiSearch } from "react-icons/ci";
import { FiMic } from "react-icons/fi";
import {
  getNavTargetsForRole,
  matchVoiceTarget,
  type NavRoleScope,
  type VoiceNavTarget,
} from "@/lib/voiceNavigation";
import {
  FaYoutube,
  FaFacebook,
  FaPhone,
  FaLocationDot,
  FaFilePdf,
  FaRightToBracket,
  FaBars,
  FaXmark,
  FaArrowRightFromBracket,
  FaMagnifyingGlass,
  FaChevronDown,
  FaChevronRight,
  FaBuildingColumns,
  FaUserTie,
  FaBell,
  FaTrophy,
  FaImage,
  FaCalculator,
  FaFileShield,
  FaBookOpen,
  FaScissors,
  FaFont,
  FaWandMagicSparkles,
  FaChair,
  FaListOl,
  FaQrcode,
  FaHeartPulse,
  FaFileLines,
  FaArrowsLeftRight,
  FaFlask,
  FaLayerGroup,
  FaIdCard,
  FaCertificate,
  FaClock,
  FaFillDrip,
  FaAward,
  FaGear,
  FaCartShopping,
  FaRegHeart,
  FaRegCommentDots,
  FaUser,
  FaGlobe,
  FaShieldHalved,
  FaChalkboardUser,
  FaTableCellsLarge,
  FaPlus,
  FaListUl,
  FaUserGroup,
  FaTv,
  FaUserCheck,
  FaCalendarDays,
} from "react-icons/fa6";
import { TbCashBanknote } from "react-icons/tb";
import { HiSparkles } from "react-icons/hi2";

const SHOP_URL =
  process.env.NEXT_PUBLIC_SHOP_URL || "https://shop.shikkhanova.com";

const INSTANT_SITE_INDEX = [
  {
    id: "page-shop",
    title:
      "নীলফামারী ক্যাডেট একাডেমি শপ — বই ও শিক্ষা সামগ্রী (Nilphamari Cadet Academy Shop)",
    subtitle:
      "একাডেমিক বই, খাতা, স্টেশনারি, ক্যালকুলেটর ও শিক্ষা উপকরণ অর্ডার করুন",
    categoryLabel: "শপ",
    href: SHOP_URL,
    badge: "নতুন",
    keywords:
      "shop store book books খাতা বই কলম শিক্ষা সামগ্রী কিনুন অর্ডার শপ স্টোর",
  },
  {
    id: "page-courses",
    title: "নীলফামারী ক্যাডেট একাডেমি কোর্স ও অনলাইন ব্যাচ (Courses)",
    subtitle:
      "স্কিলস ডেভেলপমেন্ট, এইচএসসি ও এসএসসি স্পেশাল ব্যাচ ও এডমিশন প্রস্তুতি",
    categoryLabel: "কোর্স",
    href: "/courses",
    badge: "নতুন",
    keywords:
      "courses কোর্স কোর্সসমূহ স্কিলস আইটি গ্রাফিক ডিজাইন এইচএসসি এসএসসি ব্যাচ",
  },
  {
    id: "page-home",
    title: "হোম পেইজ (নীলফামারী ক্যাডেট একাডেমি)",
    subtitle:
      "চতুর্থ থেকে দ্বাদশ শ্রেণির ডিজিটাল শিক্ষা ব্যবস্থাপনা • নীলফামারী সদর",
    categoryLabel: "পেইজ",
    href: "/",
    keywords: "home হোম নীলফামারী ক্যাডেট একাডেমি স্লোগান শিখবো জিতবো",
  },
  {
    id: "page-about",
    title: "নীলফামারী ক্যাডেট একাডেমি সম্পর্কে (আমাদের সম্পর্কে)",
    subtitle:
      "লক্ষ্য, রূপকল্প ও একাডেমিক বৈশিষ্ট্যসমূহ • আনন্দবাবুর পুল, নীলফামারী সদর",
    categoryLabel: "আমাদের সম্পর্কে",
    href: "/about",
    keywords:
      "about আমাদের সম্পর্কে নীলফামারী ক্যাডেট একাডেমি সম্পর্কে লক্ষ্য উদ্দেশ্য",
  },
  {
    id: "page-chairman",
    title: "চেয়ারম্যানের বার্তা (রবিউল ইসলাম)",
    subtitle:
      "নীলফামারী ক্যাডেট একাডেমি একাডেমির চেয়ারম্যান ও পরিচালকের শুভেচ্ছা বার্তা",
    categoryLabel: "আমাদের সম্পর্কে",
    href: "/chairman-message",
    keywords:
      "chairman director message চেয়ারম্যানের বার্তা পরিচালকের বার্তাসুজন হোসেন ",
  },
  {
    id: "page-notices",
    title: "অফিশিয়াল নোটিশ বোর্ড",
    subtitle: "পরীক্ষার রুটিন, ভর্তি বিজ্ঞপ্তি ও একাডেমিক নোটিশসমূহ",
    categoryLabel: "নোটিশ",
    href: "/notices",
    keywords: "notice নোটিশ বিজ্ঞপ্তি রুটিন পরীক্ষা ভর্তি",
  },
  {
    id: "page-gallery",
    title: "ফটো গ্যালারি (নীলফামারী ক্যাডেট একাডেমি একাডেমি)",
    subtitle: "ক্লাসরুম পাঠদান, পরীক্ষা ও পুরস্কার বিতরণী অনুষ্ঠানের ছবিসমূহ",
    categoryLabel: "গ্যালারি",
    href: "/gallery",
    keywords: "photo gallery ফটো গ্যালারি ছবি ক্লাসরুম পুরস্কার",
  },
  {
    id: "page-pdfs",
    title: "প্রিমিয়াম পিডিএফ শিট ও হ্যান্ডনোট শপ",
    subtitle: "অধ্যায়ভিত্তিক রঙিন হ্যান্ডনোট, সাজেশন ও ফ্রি শিট ডাউনলোড",
    categoryLabel: "হ্যান্ডনোট",
    href: "/pdfs",
    badge: "PDF Shop",
    keywords:
      "pdf note sheet হ্যান্ডনোট শিট সাজেশন গণিত বিজ্ঞান ইংরেজি পদার্থ রসায়ন জীববিজ্ঞান আইসিটি",
  },
  {
    id: "page-quiz",
    title: "অনলাইন কুইজ ও মডেল টেস্ট (MCQ Model Test)",
    subtitle:
      "৪র্থ-দ্বাদশ শ্রেণির ফ্রি ও প্রিমিয়াম মডেল টেস্ট, ইনস্ট্যান্ট রেজাল্ট ও লিডারবোর্ড",
    categoryLabel: "মডেল টেস্ট",
    href: "/quiz",
    badge: "MCQ Test",
    keywords:
      "quiz mcq model test কুইজ মডেল টেস্ট পরীক্ষা mcq প্রশ্ন উত্তর ফ্রি প্রিমিয়াম",
  },
  {
    id: "page-leaderboard",
    title: "মেধা তালিকা ও লিডারবোর্ড (Quiz Leaderboard)",
    subtitle:
      "সেরা শিক্ষার্থীদের র‍্যাঙ্কিং, গোল্ড/সিলভার মেডেল ও প্রাপ্ত স্কোর",
    categoryLabel: "লিডারবোর্ড",
    href: "/leaderboard",
    badge: "Top Rank",
    keywords:
      "leaderboard লিডারবোর্ড মেধা তালিকা র‍্যাঙ্কিং মেডেল রেজাল্ট বোর্ড কুইজ সেরা",
  },
  {
    id: "page-results",
    title: "কোচিং পরীক্ষার রেজাল্ট ও মার্কশিট",
    subtitle: "শ্রেণি ও রোল নম্বর দিয়ে অফিশিয়াল গ্রেডশিট ও জিপিএ অনুসন্ধান",
    categoryLabel: "রেজাল্ট",
    href: "/results",
    badge: "GPA 5.00",
    keywords:
      "result marksheet gpa ফলাফল রেজাল্ট মার্কশিট গ্রেডশিট পরীক্ষা রোল",
  },
  {
    id: "page-videos",
    title: "ইউটিউব ভিডিও ক্লাস (@shikkhanova)",
    subtitle:
      "গণিত, বিজ্ঞান, ইংরেজি ও আইসিটি বিষয়ের অধ্যায়ভিত্তিক ভিডিও লেকচার",
    categoryLabel: "ভিডিও ক্লাস",
    href: "/videos",
    keywords: "video youtube class ভিডিও ক্লাস লেকচার ইউটিউব সমাধান",
  },
  {
    id: "cls-4",
    title: "৪র্থ শ্রেণি — হাজিরা, শিট ও রেজাল্ট",
    subtitle: "৪র্থ শ্রেণির সকল হ্যান্ডনোট, উপস্থিতি ও ফলাফল",
    categoryLabel: "৪র্থ শ্রেণি",
    href: "/pdfs",
    keywords: "4 class 4 ৪ ৪র্থ শ্রেণি প্রাথমিক গণিত বিজ্ঞান ইংরেজি",
  },
  {
    id: "cls-5",
    title: "৫ম শ্রেণি — হাজিরা, শিট ও রেজাল্ট",
    subtitle: "৫ম শ্রেণির সকল হ্যান্ডনোট, উপস্থিতি ও ফলাফল",
    categoryLabel: "৫ম শ্রেণি",
    href: "/pdfs",
    keywords: "5 class 5 ৫ ৫ম শ্রেণি প্রাথমিক গণিত বিজ্ঞান",
  },
  {
    id: "cls-6",
    title: "৬ষ্ঠ শ্রেণি — হাজিরা, শিট ও রেজাল্ট",
    subtitle: "৬ষ্ঠ শ্রেণির সকল হ্যান্ডনোট, উপস্থিতি ও ফলাফল",
    categoryLabel: "৬ষ্ঠ শ্রেণি",
    href: "/pdfs",
    keywords: "6 class 6 ৬ ৬ষ্ঠ শ্রেণি গণিত বিজ্ঞান ইংরেজি আইসিটি",
  },
  {
    id: "cls-7",
    title: "৭ম শ্রেণি (Class 7) — হাজিরা, শিট ও রেজাল্ট",
    subtitle: "৭ম শ্রেণির সকল হ্যান্ডনোট, উপস্থিতি ও ফলাফল",
    categoryLabel: "৭ম শ্রেণি",
    href: "/pdfs",
    keywords: "7 class 7 ৭ ৭ম শ্রেণি গণিত বিজ্ঞান ইংরেজি",
  },
  {
    id: "cls-8",
    title: "৮ম শ্রেণি (Class 8) — হাজিরা, শিট ও রেজাল্ট",
    subtitle: "৮ম শ্রেণির সকল হ্যান্ডনোট, উপস্থিতি ও ফলাফল",
    categoryLabel: "৮ম শ্রেণি",
    href: "/pdfs",
    keywords: "8 class 8 ৮ ৮ম শ্রেণি গণিত বিজ্ঞান ইংরেজি জ্যামিতি",
  },
  {
    id: "cls-9",
    title: "৯ম শ্রেণি (Class 9) — হাজিরা, শিট ও রেজাল্ট",
    subtitle: "৯ম শ্রেণির পদার্থ, রসায়ন, গণিত ও জীববিজ্ঞান হ্যান্ডনোট",
    categoryLabel: "৯ম শ্রেণি",
    href: "/pdfs",
    keywords: "9 class 9 ৯ ৯ম শ্রেণি পদার্থ রসায়ন জীববিজ্ঞান উচ্চতর গণিত",
  },
  {
    id: "cls-10",
    title: "১০ম শ্রেণি (Class 10 / SSC) — ফাইনাল সাজেশন ও শিট",
    subtitle: "এসএসসি ও ১০ম শ্রেণির সকল বিষয়ের স্পেশাল সাজেশন ও মডেল টেস্ট",
    categoryLabel: "১০ম শ্রেণি",
    href: "/pdfs",
    keywords: "10 class 10 ssc ১০ ১০ম শ্রেণি এসএসসি সাজেশন মডেল টেস্ট",
  },
  {
    id: "cls-11",
    title: "একাদশ শ্রেণি (Class 11 / HSC 1st) — হ্যান্ডনোট ও মডেল টেস্ট",
    subtitle: "একাদশ শ্রেণির বিজ্ঞান, মানবিক ও বাণিজ্য বিভাগের শিট ও কুইজ",
    categoryLabel: "একাদশ শ্রেণি",
    href: "/pdfs",
    keywords:
      "11 class 11 hsc ১১ একাদশ শ্রেণি পদার্থ রসায়ন জীববিজ্ঞান উচ্চতর গণিত",
  },
  {
    id: "cls-12",
    title: "দ্বাদশ শ্রেণি (Class 12 / HSC 2nd) — স্পেশাল সাজেশন ও টেস্ট",
    subtitle:
      "দ্বাদশ শ্রেণি ও এইচএসসি বোর্ড পরীক্ষার পূর্ণাঙ্গ প্রস্তুতি ও শিট",
    categoryLabel: "দ্বাদশ শ্রেণি",
    href: "/pdfs",
    keywords: "12 class 12 hsc ১২ দ্বাদশ শ্রেণি এইচএসসি সাজেশন মডেল টেস্ট",
  },
  {
    id: "page-account",
    title: "আমার একাউন্ট ও প্রোফাইল তথ্য",
    subtitle: "প্রোফাইল ছবি, নাম, মোবাইল নম্বর ও শ্রেণি-রোল আপডেট",
    categoryLabel: "একাউন্ট",
    href: "/account",
    keywords: "account profile settings photo একাউন্ট প্রোফাইল ছবি তথ্য",
  },
  {
    id: "page-password",
    title: "পাসওয়ার্ড পরিবর্তন ও নিরাপত্তা",
    subtitle: "নিরাপত্তা নিশ্চিতকরণ ও নতুন পাসওয়ার্ড আপডেট",
    categoryLabel: "পাসওয়ার্ড",
    href: "/password",
    keywords: "password security পাসওয়ার্ড সিকিউরিটি নিরাপত্তা পরিবর্তন",
  },
  {
    id: "page-my-notes",
    title: "আমার সংগৃহীত পিডিএফ হ্যান্ডনোট",
    subtitle: "ক্রয়কৃত শিট ডাউনলোড ও হিস্ট্রি",
    categoryLabel: "হ্যান্ডনোট",
    href: "/my-notes",
    keywords: "my notes pdf download সংগৃহীত শিট হ্যান্ডনোট ডাউনলোড",
  },
  {
    id: "page-pay-fee",
    title: "কোচিং মাসিক ফি পেমেন্ট ও রসিদ (৳১,২০০)",
    subtitle: "বিকাশ, নগদ ও রকেটে অনলাইন ফি জমা ও ট্রানজেকশন ট্র্যাকিং",
    categoryLabel: "ফি পেমেন্ট",
    href: "/pay-fee",
    badge: "৳১২০০",
    keywords:
      "pay fee coaching fee tuition fee কোচিং ফি মাসিক ফি বিকাশ নগদ রকেট ট্রানজেকশন রসিদ",
  },
  {
    id: "page-privacy-policy",
    title: "গোপনীয়তা নীতিমালা (Privacy Policy)",
    subtitle:
      "নীলফামারী ক্যাডেট একাডেমির অফিশিয়াল ডাটা নিরাপত্তা ও গোপনীয়তা নির্দেশিকা",
    categoryLabel: "নীতিমালা",
    href: "/privacy-policy",
    keywords: "privacy policy গোপনীয়তা নীতিমালা নিরাপত্তা শর্ত ডাটা প্রটেকশন",
  },
  {
    id: "page-terms-and-conditions",
    title: "ব্যবহারের শর্তাবলী ও নিয়মাবলী (Terms and Conditions)",
    subtitle:
      "প্ল্যাটফর্ম, কুইজ ও শিট পারচেজের যাবতীয় আইনি দিক ও একাডেমিক নিয়ম",
    categoryLabel: "নীতিমালা",
    href: "/terms-and-conditions",
    keywords: "terms and conditions শর্তাবলী নিয়মাবলী রিফান্ড কপিরাইট রুলস",
  },
];

interface NavLinkItem {
  href: string;
  label: string;
  icon?: any;
  color?: string;
  badge?: string;
  mobileOnly?: boolean;
  children?: { href: string; label: string }[];
}

const navLinks: NavLinkItem[] = [
  { href: "/courses", label: "কোর্সসমূহ" },
  { href: "/teacher", label: "শিক্ষক কর্নার" },
  {
    href: "/about",
    label: "আমাদের সম্পর্কে",
    children: [
      { href: "/about", label: "নীলফামারী ক্যাডেট একাডেমি সম্পর্কে" },
      { href: "/chairman-message", label: "চেয়ারম্যানের বার্তা" },
    ],
  },
  { href: "/quiz", label: "মডেল টেস্ট", badge: "MCQ" },
  { href: "/notices", label: "নোটিশ" },
  { href: "/results", label: "রেজাল্ট" },
  { href: "/pdfs", label: "শিট ও নোট" },
  { href: "/pay-fee", label: "কোচিং ফি", badge: "৳১২০০", mobileOnly: true },
  {
    href: "/tools",
    label: "টুলস",
    children: [
      { href: "/tools/photo-resizer", label: "ছবি ও স্বাক্ষর রিসাইজার" },
      { href: "/tools/pdf-utility", label: "Image to PDF, Merge ও Compress" },
      { href: "/tools/pdf-split", label: "Split PDF (পৃষ্ঠা আলাদা)" },
      { href: "/tools/pdf-to-image", label: "PDF to JPG কনভার্টার" },
      {
        href: "/tools/gpa-calculator",
        label: "SSC / HSC / দাখিল GPA ক্যালকুলেটর",
      },
      { href: "/tools/age-calculator", label: "বয়স ক্যালকুলেটর" },
      { href: "/tools/word-counter", label: "Word & Character Counter" },
      { href: "/tools/document-scanner", label: "মোবাইল ডকুমেন্ট স্ক্যানার" },
      { href: "/tools/seat-plan", label: "পরীক্ষার সিট প্ল্যান মেকার" },
      { href: "/tools/rank-sorter", label: "মেধাক্রম / Rank Sorter" },
      { href: "/tools/qr-generator", label: "QR Code জেনারেটর" },
      { href: "/tools/pdf-protect", label: "PDF সুরক্ষিত করুন" },
      { href: "/tools/pdf-booklet", label: "PDF বুকলেট মেকার" },
      { href: "/tools/bmi-calculator", label: "BMI ক্যালকুলেটর" },
      { href: "/tools/cover-page-maker", label: "অ্যাসাইনমেন্ট কভার পেজ" },
      { href: "/tools/bijoy-unicode", label: "বিজয় ↔ ইউনিকোড" },
      { href: "/tools/unit-converter", label: "ইউনিট কনভার্টার ও সলভার" },
      { href: "/tools/flashcards", label: "ডিজিটাল ফ্ল্যাশকার্ড" },
      { href: "/tools/admit-card", label: "প্রবেশপত্র জেনারেটর" },
      { href: "/tools/certificate-maker", label: "প্রত্যয়নপত্র মেকার" },
      { href: "/tools/exam-timer", label: "এক্সাম হল টাইমার" },
      { href: "/tools/photo-bg", label: "ছবির ব্যাকগ্রাউন্ড চেঞ্জার" },
      { href: "/tools/ai-math-solver", label: "এআই ম্যাথ সলভার" },
      { href: "/tools/equation-solver", label: "ইকুয়েশন সলভার" },
      { href: "/tools/science-calculator", label: "সায়েন্স ক্যালকুলেটর" },
      { href: "/tools/grammar-checker", label: "গ্রামার চেকার" },
      { href: "/tools/vocabulary-builder", label: "ভোকাবুলারি বিল্ডার" },
      { href: "/tools/mcq-generator", label: "এমসিকিউ প্র্যাকটিস জেনারেটর" },
      { href: "/tools/study-planner", label: "স্টাডি প্ল্যানার" },
      { href: "/tools/pdf-translator", label: "পিডিএফ ট্রান্সলেটর" },
      { href: "/tools/text-to-speech", label: "টেক্সট টু স্পিচ" },
      { href: "/tools/career-guide", label: "ক্যারিয়ার গাইড" },
      {
        href: "/tools/ai-study-assistant",
        label: "এআই স্টাডি অ্যাসিস্ট্যান্ট",
      },
      { href: "/tools/assignment-helper", label: "অ্যাসাইনমেন্ট হেল্পার" },
    ],
  },
  {
    href: "/videos",
    label: "ভিডিও ক্লাস",
    icon: FaYoutube,
    color: "text-red-500",
  },
];

const NAVBAR_TOOL_CARDS = [
  {
    href: "/tools/photo-resizer",
    title: "ছবি ও স্বাক্ষর রিসাইজার",
    desc: "300×300 ছবি ও 300×80 স্বাক্ষর + KB কমপ্রেস",
    icon: FaImage,
    iconBg: "from-[#0d6efd] to-[#1E3A8A]",
  },
  {
    href: "/tools/pdf-utility",
    title: "Image to PDF, Merge ও Compress",
    desc: "ছবি থেকে PDF, একাধিক PDF মার্জ ও MB→KB",
    icon: FaFilePdf,
    iconBg: "from-[#C8102E] to-[#991B1B]",
  },
  {
    href: "/tools/gpa-calculator",
    title: "SSC / HSC / দাখিল GPA ক্যালকুলেটর",
    desc: "4th Subject বোনাসসহ বোর্ড নিয়মে GPA হিসাব",
    icon: FaCalculator,
    iconBg: "from-emerald-600 to-teal-800",
  },
  {
    href: "/tools/pdf-protect",
    title: "PDF সুরক্ষিত করুন",
    desc: "PDF-এ ওপেন পাসওয়ার্ড ও ওয়াটারমার্ক যুক্ত করুন",
    icon: FaFileShield,
    iconBg: "from-indigo-600 to-slate-900",
  },
  {
    href: "/tools/pdf-booklet",
    title: "PDF বুকলেট মেকার",
    desc: "A4 কাগজে A5 প্রিন্ট-রেডি বুকলেট তৈরি",
    icon: FaBookOpen,
    iconBg: "from-amber-600 to-orange-800",
  },
  {
    href: "/tools/pdf-split",
    title: "Split PDF",
    desc: "বড় PDF থেকে নির্দিষ্ট পৃষ্ঠা আলাদা করুন",
    icon: FaScissors,
    iconBg: "from-orange-500 to-rose-700",
  },
  {
    href: "/tools/pdf-to-image",
    title: "PDF to JPG",
    desc: "PDF-এর পৃষ্ঠা ছবি হিসেবে সেভ করুন",
    icon: FaImage,
    iconBg: "from-pink-600 to-rose-800",
  },
  {
    href: "/tools/age-calculator",
    title: "বয়স ক্যালকুলেটর",
    desc: "ভর্তি ও চাকরির পরীক্ষার সঠিক বয়স হিসাব",
    icon: FaCalendarDays,
    iconBg: "from-teal-600 to-emerald-800",
  },
  {
    href: "/tools/word-counter",
    title: "Word Counter",
    desc: "বাংলা ও ইংরেজি শব্দ, অক্ষর ও বাক্য গণনা",
    icon: FaFont,
    iconBg: "from-cyan-600 to-blue-800",
  },
  {
    href: "/tools/document-scanner",
    title: "ডকুমেন্ট স্ক্যানার",
    desc: "ফোনে তোলা ছবি পরিষ্কার স্ক্যান কপিতে রূপান্তর",
    icon: FaWandMagicSparkles,
    iconBg: "from-violet-600 to-purple-900",
  },
  {
    href: "/tools/seat-plan",
    title: "সিট প্ল্যান মেকার",
    desc: "১ ক্লিকে প্রিন্ট-রেডি পরীক্ষার সিট প্ল্যান",
    icon: FaChair,
    iconBg: "from-lime-600 to-emerald-800",
  },
  {
    href: "/tools/rank-sorter",
    title: "মেধাক্রম / Rank Sorter",
    desc: "নম্বর থেকে ১ম, ২য়, ৩য় মেধাতালিকা ও গ্রেড",
    icon: FaListOl,
    iconBg: "from-fuchsia-600 to-purple-800",
  },
  {
    href: "/tools/qr-generator",
    title: "QR Code জেনারেটর",
    desc: "লিংক বা নোটের জন্য PNG QR কোড তৈরি",
    icon: FaQrcode,
    iconBg: "from-slate-700 to-slate-950",
  },
  {
    href: "/tools/bmi-calculator",
    title: "BMI ক্যালকুলেটর",
    desc: "উচ্চতা ও ওজন দিয়ে আদর্শ ওজন ও BMI হিসাব",
    icon: FaHeartPulse,
    iconBg: "from-rose-600 to-red-800",
  },
  {
    href: "/tools/cover-page-maker",
    title: "কভার পেজ মেকার",
    desc: "অ্যাসাইনমেন্ট ও ল্যাব রিপোর্ট প্রিন্ট কভার",
    icon: FaFileLines,
    iconBg: "from-blue-600 to-indigo-800",
  },
  {
    href: "/tools/bijoy-unicode",
    title: "বিজয় ↔ ইউনিকোড",
    desc: "SutonnyMJ থেকে ইউনিকোড ও ইউনিকোড থেকে বিজয়",
    icon: FaArrowsLeftRight,
    iconBg: "from-emerald-600 to-green-800",
  },
  {
    href: "/tools/unit-converter",
    title: "ইউনিট কনভার্টার ও সলভার",
    desc: "বিজ্ঞান একক ও দ্বিঘাত সমীকরণ সমাধান",
    icon: FaFlask,
    iconBg: "from-indigo-600 to-blue-900",
  },
  {
    href: "/tools/flashcards",
    title: "Study Flashcards",
    desc: "সূত্র ও ভোকাবুলারি মুখস্থ করার ফ্লিপ কার্ড",
    icon: FaLayerGroup,
    iconBg: "from-amber-600 to-yellow-800",
  },
  {
    href: "/tools/admit-card",
    title: "প্রবেশপত্র জেনারেটর",
    desc: "রোল রেঞ্জ দিয়ে একসাথে প্রিন্ট-রেডি প্রবেশপত্র",
    icon: FaIdCard,
    iconBg: "from-sky-600 to-blue-800",
  },
  {
    href: "/tools/certificate-maker",
    title: "প্রত্যয়নপত্র মেকার",
    desc: "স্কুল ও কোচিংয়ের প্রত্যয়নপত্র তৈরি",
    icon: FaCertificate,
    iconBg: "from-yellow-600 to-amber-800",
  },
  {
    href: "/tools/exam-timer",
    title: "এক্সাম হল টাইমার",
    desc: "ফুলস্ক্রিন পরীক্ষার সময় গণনাকারী ঘড়ি",
    icon: FaClock,
    iconBg: "from-teal-600 to-cyan-800",
  },
  {
    href: "/tools/photo-bg",
    title: "ছবির ব্যাকগ্রাউন্ড চেঞ্জার",
    desc: "সাদা বা নীল ব্যাকগ্রাউন্ড পাসপোর্ট ছবি",
    icon: FaFillDrip,
    iconBg: "from-cyan-600 to-sky-800",
  },
  {
    href: "/tools/ai-math-solver",
    title: "এআই ম্যাথ সলভার",
    desc: "ধাপে ধাপে গণিত প্রশ্নের সমাধান",
    icon: FaWandMagicSparkles,
    iconBg: "from-purple-600 to-indigo-800",
  },
  {
    href: "/tools/equation-solver",
    title: "ইকুয়েশন সলভার",
    desc: "রৈখিক, দ্বিঘাত ও সহসমীকরণ সমাধান",
    icon: FaCalculator,
    iconBg: "from-blue-600 to-indigo-800",
  },
  {
    href: "/tools/science-calculator",
    title: "সায়েন্স ক্যালকুলেটর",
    desc: "ত্রিকোণমিতি, লগ ও বৈজ্ঞানিক হিসাব",
    icon: FaFlask,
    iconBg: "from-indigo-600 to-slate-800",
  },
  {
    href: "/tools/grammar-checker",
    title: "গ্রামার চেকার",
    desc: "ইংরেজি ও বাংলা ব্যাকরণ যাচাই",
    icon: FaFont,
    iconBg: "from-emerald-600 to-teal-800",
  },
  {
    href: "/tools/vocabulary-builder",
    title: "ভোকাবুলারি বিল্ডার",
    desc: "ইংরেজি শব্দার্থ, Synonym ও প্র্যাকটিস",
    icon: FaBookOpen,
    iconBg: "from-amber-600 to-orange-800",
  },
  {
    href: "/tools/mcq-generator",
    title: "MCQ প্র্যাকটিস জেনারেটর",
    desc: "টপিক অনুযায়ী তাৎক্ষণিক MCQ অনুশীলন",
    icon: FaListOl,
    iconBg: "from-rose-600 to-red-800",
  },
  {
    href: "/tools/study-planner",
    title: "স্টাডি প্ল্যানার",
    desc: "দৈনিক পড়াশোনার রুটিন ও টাস্ক ট্র্যাকার",
    icon: FaCalendarDays,
    iconBg: "from-teal-600 to-emerald-800",
  },
  {
    href: "/tools/pdf-translator",
    title: "পিডিএফ ট্রান্সলেটর",
    desc: "PDF ও ডকুমেন্ট বাংলা-ইংরেজি অনুবাদ",
    icon: FaArrowsLeftRight,
    iconBg: "from-sky-600 to-blue-800",
  },
  {
    href: "/tools/text-to-speech",
    title: "টেক্সট টু স্পিচ",
    desc: "বাংলা ও ইংরেজি লেখা ভয়েসে শুনুন",
    icon: FaWandMagicSparkles,
    iconBg: "from-violet-600 to-purple-800",
  },
  {
    href: "/tools/career-guide",
    title: "ক্যারিয়ার গাইড",
    desc: "বিভাগ ও আগ্রহ অনুযায়ী উচ্চশিক্ষা রোডম্যাপ",
    icon: FaCertificate,
    iconBg: "from-lime-600 to-emerald-800",
  },
  {
    href: "/tools/ai-study-assistant",
    title: "এআই স্টাডি অ্যাসিস্ট্যান্ট",
    desc: "সহজ বাংলায় যেকোনো অধ্যায় ও নোট বোঝা",
    icon: FaWandMagicSparkles,
    iconBg: "from-fuchsia-600 to-purple-800",
  },
  {
    href: "/tools/assignment-helper",
    title: "অ্যাসাইনমেন্ট হেল্পার",
    desc: "ভূমিকা, মূল আলোচনা ও উপসংহার ড্রাফট",
    icon: FaFileLines,
    iconBg: "from-orange-600 to-red-800",
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [aboutMenuOpen, setAboutMenuOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [liveAvatar, setLiveAvatar] = useState<string>("");
  const [liveRole, setLiveRole] = useState<string>("");
  const [liveName, setLiveName] = useState<string>("");
  const aboutDropdownRef = useRef<HTMLDivElement>(null);
  const toolsDropdownRef = useRef<HTMLDivElement>(null);

  // Instant 0ms Global Website Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [animatedPlaceholder, setAnimatedPlaceholder] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [dbSearchItems, setDbSearchItems] = useState<any[]>([]);
  const dbFetchedRef = useRef(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchContainerRef = useRef<HTMLDivElement>(null);

  // Role-Aware Voice Search States & Refs
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<{
    type: "listening" | "success" | "warn" | "error";
    text: string;
    suggestedHref?: string;
    suggestedLabel?: string;
  } | null>(null);
  const voiceActiveRef = useRef(false);
  const voiceRecRef = useRef<{ stop: () => void; abort: () => void } | null>(
    null,
  );
  const voiceRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceStreamRef = useRef<MediaStream | null>(null);
  const voiceSilenceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const voiceClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Typewriter loop animation for Navbar search placeholders (cycles current site features)
  useEffect(() => {
    if (searchQuery.length > 0) {
      setAnimatedPlaceholder("");
      return;
    }

    const prompts = [
      "কোর্স, পিডিএফ শিট, কুইজ খুঁজুন...",
      "OMR মেকার, প্রশ্ন স্টুডিও খুঁজুন...",
      "ক্লাস ৪–১২, রেজাল্ট, নোটিশ খুঁজুন...",
      "মডেল টেস্ট, কোচিং ফি খুঁজুন...",
    ];

    const splitGraphemes = (str: string): string[] => {
      const intlObj = Intl as unknown as {
        Segmenter?: new (
          locale: string,
          opts: { granularity: "grapheme" },
        ) => { segment: (s: string) => Iterable<{ segment: string }> };
      };
      if (typeof Intl !== "undefined" && intlObj.Segmenter) {
        const seg = new intlObj.Segmenter("bn", { granularity: "grapheme" });
        return Array.from(seg.segment(str), (x) => x.segment);
      }
      return Array.from(str);
    };

    let promptIdx = 0;
    let graphemes = splitGraphemes(prompts[0]);
    let charIdx = 0;
    let phase: "typing" | "hold" | "erasing" | "wait" = "typing";
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      if (phase === "typing") {
        charIdx += 1;
        setAnimatedPlaceholder(graphemes.slice(0, charIdx).join("") + "|");
        if (charIdx >= graphemes.length) {
          phase = "hold";
          timer = setTimeout(tick, 1300);
        } else {
          timer = setTimeout(tick, 62);
        }
      } else if (phase === "hold") {
        setAnimatedPlaceholder(prompts[promptIdx]);
        phase = "erasing";
        timer = setTimeout(tick, 420);
      } else if (phase === "erasing") {
        charIdx -= 1;
        if (charIdx <= 0) {
          charIdx = 0;
          setAnimatedPlaceholder("");
          phase = "wait";
          timer = setTimeout(tick, 320);
        } else {
          setAnimatedPlaceholder(graphemes.slice(0, charIdx).join("") + "|");
          timer = setTimeout(tick, 26);
        }
      } else {
        promptIdx = (promptIdx + 1) % prompts.length;
        graphemes = splitGraphemes(prompts[promptIdx]);
        phase = "typing";
        timer = setTimeout(tick, 120);
      }
    };

    timer = setTimeout(tick, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  // Sync user avatar, name & role live from DB profile (/api/user/profile) and upload events
  useEffect(() => {
    if (session?.user?.image) {
      setLiveAvatar(session.user.image);
    }
    if (session?.user) {
      fetch("/api/user/profile", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.user) {
            if (data.user.image) setLiveAvatar(data.user.image);
            if (data.user.role)
              setLiveRole(String(data.user.role).toUpperCase().trim());
            if (data.user.name) setLiveName(data.user.name);
          }
        })
        .catch(() => {});
    } else {
      setLiveAvatar("");
      setLiveRole("");
      setLiveName("");
    }
  }, [session?.user?.email, session?.user?.image]);

  useEffect(() => {
    const handlePhotoUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ image?: string }>;
      if (customEvent.detail?.image) {
        setLiveAvatar(customEvent.detail.image);
      }
    };
    window.addEventListener("profile-photo-updated", handlePhotoUpdate);
    return () => {
      window.removeEventListener("profile-photo-updated", handlePhotoUpdate);
    };
  }, []);

  const userAvatar = liveAvatar || session?.user?.image || "";
  const effectiveRole = String(liveRole || session?.user?.role || "STUDENT")
    .toUpperCase()
    .trim();
  const displayUserName = liveName || session?.user?.name || "ব্যবহারকারী";

  const preferredRoleScope: NavRoleScope = !session?.user
    ? "PUBLIC"
    : effectiveRole === "ADMIN"
      ? "ADMIN"
      : effectiveRole === "TEACHER"
        ? "TEACHER"
        : "STUDENT";

  const roleNavTargets = useMemo<VoiceNavTarget[]>(
    () => getNavTargetsForRole(effectiveRole, Boolean(session?.user)),
    [effectiveRole, session?.user],
  );

  const roleSearchItems = useMemo(
    () =>
      roleNavTargets.map((item) => ({
        id: item.id,
        title: item.title,
        shortLabel: item.shortLabel,
        subtitle: item.subtitle,
        categoryLabel: item.categoryLabel,
        href: item.href,
        badge: item.badge,
        scope: item.scope,
        aliases: item.aliases,
        keywords: `${item.aliases.join(" ")} ${item.categoryLabel} ${item.shortLabel}`,
      })),
    [roleNavTargets],
  );

  const searchableVoicePoolRef = useRef<
    Array<{
      id: string;
      title: string;
      shortLabel?: string;
      href: string;
      aliases?: string[];
      keywords?: string;
      scope?: NavRoleScope;
    }>
  >([]);
  searchableVoicePoolRef.current = [
    ...roleSearchItems,
    ...dbSearchItems.map((d) => ({
      id: String(d.id || d.href),
      title: String(d.title || ""),
      shortLabel: String(d.title || ""),
      href: String(d.href || "/"),
      keywords: `${d.keywords || ""} ${d.categoryLabel || ""} ${d.subtitle || ""}`,
      scope: "PUBLIC" as NavRoleScope,
    })),
    ...INSTANT_SITE_INDEX.map((p) => ({
      ...p,
      shortLabel: p.title,
      scope: "PUBLIC" as NavRoleScope,
    })),
  ];

  // Track window scroll to smoothly animate top announcement bar in and out
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 25) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock scroll & handle ESC key for the right slide-over drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  // Listen for mobile bottom nav search trigger event
  useEffect(() => {
    const handleOpenSearch = () => {
      ensureDbIndexLoaded();
      setMobileOpen(false);
      setMobileSearchOpen((prev) => {
        const next = !prev;
        if (next) {
          setTimeout(() => {
            mobileSearchInputRef.current?.focus();
          }, 150);
        }
        return next;
      });
    };

    window.addEventListener("open-mobile-search", handleOpenSearch);
    return () => {
      window.removeEventListener("open-mobile-search", handleOpenSearch);
    };
  }, []);

  // Close dropdown & search on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        aboutDropdownRef.current &&
        !aboutDropdownRef.current.contains(event.target as Node)
      ) {
        setAboutMenuOpen(false);
      }
      if (
        toolsDropdownRef.current &&
        !toolsDropdownRef.current.contains(event.target as Node)
      ) {
        setToolsMenuOpen(false);
      }
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
      if (
        mobileSearchContainerRef.current &&
        !mobileSearchContainerRef.current.contains(event.target as Node)
      ) {
        const target = event.target as HTMLElement;
        if (!target.closest?.('[data-mobile-search-btn="true"]')) {
          setMobileSearchOpen(false);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close menus on route navigation
  useEffect(() => {
    setDrawerOpen(false);
    setAboutMenuOpen(false);
    setToolsMenuOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setVoiceFeedback(null);
  }, [pathname]);

  // Preload DB search items silently in the background once when search opens
  const ensureDbIndexLoaded = useCallback(() => {
    if (dbFetchedRef.current) return;
    dbFetchedRef.current = true;

    try {
      const cached = sessionStorage.getItem("sn_search_db_cache");
      if (cached) {
        setDbSearchItems(JSON.parse(cached));
      }
    } catch {}

    fetch("/api/search")
      .then((r) => r.json())
      .then((data) => {
        if (data.results && Array.isArray(data.results)) {
          setDbSearchItems(data.results);
          try {
            sessionStorage.setItem(
              "sn_search_db_cache",
              JSON.stringify(data.results),
            );
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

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
        scheduleFeedbackClear(6500);
        return;
      }

      const { best, bestScore } = matchVoiceTarget(
        trimmed,
        searchableVoicePoolRef.current,
        preferredRoleScope,
      );

      if (best && bestScore >= 46) {
        setSearchQuery("");
        setSearchOpen(false);
        setMobileSearchOpen(false);
        setVoiceFeedback(null);
        if (voiceClearTimerRef.current) {
          clearTimeout(voiceClearTimerRef.current);
          voiceClearTimerRef.current = null;
        }
        const label = best.shortLabel || best.title;
        toast.success(`🎙️ "${trimmed}" → ${label}`);
        router.push(best.href);
        return;
      }

      if (best && bestScore >= 26) {
        const label = best.shortLabel || best.title;
        setVoiceFeedback({
          type: "warn",
          text: `"${trimmed}" স্পষ্ট বোঝা যায়নি—আপনি কি "${label}" যেতে চান? আবার বলুন বা নিচে ট্যাপ করুন।`,
          suggestedHref: best.href,
          suggestedLabel: label,
        });
        scheduleFeedbackClear(9000);
        return;
      }

      setVoiceFeedback({
        type: "error",
        text: `"${trimmed}" নামে বা সম্পর্কিত কোনো পেইজ/ট্যাব পাওয়া যায়নি। আবার বলুন।`,
      });
      scheduleFeedbackClear(7000);
    },
    [preferredRoleScope, router, scheduleFeedbackClear],
  );

  const toggleVoiceSearch = useCallback(async () => {
    ensureDbIndexLoaded();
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

    if (typeof window !== "undefined") {
      if (window.innerWidth < 1024) {
        setMobileOpen(false);
        setMobileSearchOpen(true);
      } else {
        setSearchOpen(true);
      }
    }

    if (typeof window === "undefined" || !window.isSecureContext) {
      setVoiceFeedback({
        type: "error",
        text: "HTTPS বা localhost ছাড়া মাইক কাজ করবে না।",
      });
      scheduleFeedbackClear(5000);
      return;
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
        text:
          effectiveRole === "ADMIN"
            ? "শুনছি... কোর্স, শিট বা অ্যাডমিন ট্যাবের নাম বলুন"
            : effectiveRole === "TEACHER"
              ? "শুনছি... রুটিন, প্রশ্ন তৈরী, OMR বা পেইজের নাম বলুন"
              : "শুনছি... কী খুঁজছেন বলুন (যেমন: কুইজ, পিডিএফ, রেজাল্ট)",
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
              text: "মাইক্রোফোন অনুমতি দেওয়া হয়নি—অ্যাড্রেস বারের 🔒 থেকে Mic Allow করুন।",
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
        text: "রেকর্ড হচ্ছে... নাম বলে মাইকে আবার ট্যাপ করুন",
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
        form.append("audio", blob, "navbar_voice.webm");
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
    effectiveRole,
    ensureDbIndexLoaded,
    handleVoiceCommandText,
    scheduleFeedbackClear,
    stopVoiceNav,
  ]);

  // Global keyboard shortcut to toggle Navbar Voice Mic: Alt+M (or Ctrl+. / Cmd+.) & Esc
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
        void toggleVoiceSearch();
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
  }, [stopVoiceNav, toggleVoiceSearch]);

  useEffect(() => {
    return () => {
      stopVoiceNav();
      if (voiceClearTimerRef.current) clearTimeout(voiceClearTimerRef.current);
    };
  }, [stopVoiceNav]);

  // 0ms Instant Synchronous Search Filtering (Role-aware + DB + Static Site Index)
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const seen = new Set<string>();
    const combined = [
      ...roleSearchItems,
      ...dbSearchItems,
      ...INSTANT_SITE_INDEX,
    ].filter((item) => {
      const key = `${item.href}::${item.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    if (!q) {
      return combined.slice(0, 6);
    }

    return combined
      .filter(
        (item) =>
          item.title?.toLowerCase().includes(q) ||
          item.subtitle?.toLowerCase().includes(q) ||
          item.categoryLabel?.toLowerCase().includes(q) ||
          item.keywords?.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [searchQuery, dbSearchItems, roleSearchItems]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      setSearchOpen(false);
      router.push(searchResults[0].href);
    }
  };

  const handleMobileSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      setMobileSearchOpen(false);
      router.push(searchResults[0].href);
    }
  };

  return (
    <>
      {/* Top Header Bar - Animated Entrance & Exit (No Red Border Line) */}
      <div
        className={`hidden sm:block bg-[#0d6efd] text-white text-xs px-4 overflow-hidden transition-all duration-300 ease-in-out shadow-xs ${
          isScrolled
            ? "max-h-0 opacity-0 -translate-y-full py-0 pointer-events-none"
            : "max-h-16 opacity-100 translate-y-0 py-2 pointer-events-auto"
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-4 flex-wrap justify-center sm:justify-start">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-100">
              <FaLocationDot className="text-[#EF5350]" />
              আনন্দবাবুর পুল, নীলফামারী সদর
            </span>
            <span className="hidden md:inline text-slate-500">|</span>
            <a
              href="tel:01723464173"
              onClick={() => {
                navigator.clipboard?.writeText("01723464173");
                toast.success("হেল্পলাইন নম্বর (01723464173) কপি হয়েছে!");
              }}
              className="inline-flex items-center gap-1.5 text-white hover:text-red-300 transition font-bn-normal font-bold cursor-pointer"
              title="কল করতে ও নম্বর কপি করতে ক্লিক করুন"
            >
              <FaPhone className="text-emerald-400" />
              <span>হেল্পলাইন: ০১৭২৩৪৬৪১৭৩</span>
            </a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://facebook.com/shikkhanova"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white bg-blue-600/50 hover:bg-blue-600 px-2.5 py-0.5 rounded-full text-[11px] transition"
            >
              <FaFacebook /> Facebook
            </a>
            <a
              href="https://youtube.com/@shikkhanova"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white bg-red-600/60 hover:bg-red-600 px-2.5 py-0.5 rounded-full text-[11px] transition"
            >
              <FaYoutube /> @shikkhanova
            </a>
            <span className="text-[11px] text-brand-200 font-mono">
              shikkhanova.com
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Brand Logo Component */}
            <Logo size="md" />

            {/* Desktop Navigation Links + Global Search Box */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks
                .filter((link) => !link.mobileOnly && link.href !== "/notices")
                .map((link) => {
                  const Icon = link.icon;
                  const isChildActive = link.children?.some(
                    (c) => pathname === c.href,
                  );
                  const active =
                    pathname === link.href || Boolean(isChildActive);

                  if (link.children && link.href === "/tools") {
                    return (
                      <div
                        key={link.href}
                        ref={toolsDropdownRef}
                        onMouseEnter={() => setToolsMenuOpen(true)}
                        onMouseLeave={() => setToolsMenuOpen(false)}
                        className="relative"
                      >
                        <button
                          type="button"
                          onClick={() => setToolsMenuOpen((prev) => !prev)}
                          className={`px-3 py-2 rounded-sm text-sm font-semibold transition-all flex items-center gap-1.5 relative whitespace-nowrap ${
                            active
                              ? "bg-[#0d6efd] text-white shadow-sm font-bold"
                              : "text-black hover:text-[#C8102E] hover:bg-red-50/50"
                          }`}
                        >
                          <span>{link.label}</span>
                          <FaChevronDown
                            className={`w-3 h-3 transition-transform duration-200 ${
                              toolsMenuOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        <div
                          className={`absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[900px] max-w-[94vw] z-[100] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top [perspective:1200px] ${
                            toolsMenuOpen
                              ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                              : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                          }`}
                        >
                          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-[0_24px_60px_rgba(10,30,60,0.22)] border border-slate-200/90 p-3.5 space-y-2.5">
                            <div className="px-2 pt-0.5 pb-2 border-b border-slate-100 flex items-center justify-between">
                              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                নীলফামারী ক্যাডেট একাডেমি স্মার্ট ইউটিলিটি টুলস
                                (২২টি ফ্রি টুল)
                              </span>
                              <span className="text-[10px] font-extrabold text-[#0d6efd] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                                ১০০% ফ্রি
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[68vh] overflow-y-auto p-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                              {NAVBAR_TOOL_CARDS.map((tc, idx) => {
                                const TIcon = tc.icon;
                                const isCur = pathname === tc.href;
                                return (
                                  <Link
                                    key={tc.href}
                                    href={tc.href}
                                    onClick={() => setToolsMenuOpen(false)}
                                    style={{
                                      transitionDelay: toolsMenuOpen
                                        ? `${Math.min(idx, 14) * 20}ms`
                                        : "0ms",
                                    }}
                                    className={`group p-2.5 rounded-xl border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center gap-3 cursor-pointer ${
                                      toolsMenuOpen
                                        ? "opacity-100 scale-100 rotate-0 translate-y-0"
                                        : "opacity-0 scale-75 -rotate-6 translate-y-2"
                                    } ${
                                      isCur
                                        ? "bg-blue-50 border-[#0d6efd] ring-1 ring-[#0d6efd]/30 shadow-xs"
                                        : "bg-slate-50/90 hover:bg-gradient-to-br hover:from-blue-50/90 hover:via-white hover:to-indigo-50/60 border-slate-200/90 hover:border-blue-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-6px_rgba(13,110,253,0.22)]"
                                    }`}
                                  >
                                    <div
                                      style={{
                                        transitionDelay: toolsMenuOpen
                                          ? `${Math.min(idx, 14) * 20}ms`
                                          : "0ms",
                                      }}
                                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${tc.iconBg} text-white flex items-center justify-center shadow-sm shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[360deg] group-hover:scale-110 group-hover:shadow-md ${
                                        toolsMenuOpen
                                          ? "rotate-0 scale-100"
                                          : "-rotate-180 scale-50"
                                      }`}
                                    >
                                      <TIcon className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between gap-1">
                                        <h4 className="text-xs font-black text-slate-900 group-hover:text-[#0d6efd] transition-colors truncate">
                                          {tc.title}
                                        </h4>
                                        <FaChevronRight className="w-2.5 h-2.5 text-blue-600 opacity-0 -translate-x-1 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-200 shrink-0" />
                                      </div>
                                      <p className="text-[11px] text-slate-600 font-medium truncate mt-0.5">
                                        {tc.desc}
                                      </p>
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (link.children) {
                    return (
                      <div
                        key={link.href}
                        ref={aboutDropdownRef}
                        onMouseEnter={() => setAboutMenuOpen(true)}
                        onMouseLeave={() => setAboutMenuOpen(false)}
                        className="relative"
                      >
                        <button
                          type="button"
                          onClick={() => setAboutMenuOpen((prev) => !prev)}
                          className={`px-3 py-2 rounded-sm text-sm font-semibold transition-all flex items-center gap-1.5 relative whitespace-nowrap ${
                            active
                              ? "bg-[#0d6efd] text-white shadow-sm font-bold"
                              : "text-black hover:text-[#C8102E] hover:bg-red-50/50"
                          }`}
                        >
                          <span>{link.label}</span>
                          <FaChevronDown
                            className={`w-3 h-3 transition-transform duration-200 ${
                              aboutMenuOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {/* 2-Card Animated Floating Dropdown */}
                        <div
                          className={`absolute left-0 top-full pt-2 w-[450px] z-[100] transition-all duration-200 ease-out origin-top-left ${
                            aboutMenuOpen
                              ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                              : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                          }`}
                        >
                          {/* Solid Opaque Container - Absolutely NO Transparency */}
                          <div className="bg-white rounded-2xl shadow-[0_20px_50px_rgba(10,30,60,0.22)] border border-slate-200 p-3.5 space-y-2.5">
                            {/* Header */}
                            <div className="px-2 pt-0.5 pb-2 border-b border-slate-100 flex items-center justify-between">
                              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                আমাদের একাডেমি পরিচিতি
                              </span>
                              <span className="text-[10px] font-extrabold text-[#C8102E] bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200">
                                শিখবো, জিতবো
                              </span>
                            </div>

                            {/* The 2 Cards */}
                            <div className="space-y-2">
                              {/* Card 1: নীলফামারী ক্যাডেট একাডেমি সম্পর্কে */}
                              <Link
                                href="/about"
                                onClick={() => setAboutMenuOpen(false)}
                                className={`group p-3 rounded-xl border transition-all duration-200 flex items-center gap-3.5 cursor-pointer ${
                                  pathname === "/about"
                                    ? "bg-red-50/90 border-[#C8102E] ring-1 ring-[#C8102E]/30"
                                    : "bg-slate-50 hover:bg-blue-50/60 border-slate-200/90 hover:border-blue-300 hover:shadow-sm"
                                }`}
                              >
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0d6efd] to-[#1E3A8A] text-white flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform">
                                  <FaBuildingColumns className="w-5 h-5 text-cyan-300" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <h4 className="text-sm font-black text-slate-900 group-hover:text-[#0d6efd] transition-colors">
                                      নীলফামারী ক্যাডেট একাডেমি সম্পর্কে
                                    </h4>
                                    <span className="text-[11px] font-bold text-blue-600 group-hover:text-blue-700 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                      বিস্তারিত{" "}
                                      <FaChevronRight className="w-2.5 h-2.5" />
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600 font-medium leading-relaxed mt-0.5">
                                    আমাদের প্রাতিষ্ঠানিক লক্ষ্য, রূপকল্প ও অনন্য
                                    একাডেমিক বৈশিষ্ট্যসমূহ।
                                  </p>
                                </div>
                              </Link>

                              {/* Card 2: চেয়ারম্যানের বার্তা */}
                              <Link
                                href="/chairman-message"
                                onClick={() => setAboutMenuOpen(false)}
                                className={`group p-3 rounded-xl border transition-all duration-200 flex items-center gap-3.5 cursor-pointer ${
                                  pathname === "/chairman-message"
                                    ? "bg-red-50/90 border-[#C8102E] ring-1 ring-[#C8102E]/30"
                                    : "bg-slate-50 hover:bg-red-50/60 border-slate-200/90 hover:border-red-300 hover:shadow-sm"
                                }`}
                              >
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#C8102E] to-[#991B1B] text-white flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform">
                                  <FaUserTie className="w-5 h-5 text-amber-200" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <h4 className="text-sm font-black text-slate-900 group-hover:text-[#C8102E] transition-colors">
                                      চেয়ারম্যানের বার্তা
                                    </h4>
                                    <span className="text-[11px] font-bold text-[#C8102E] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                      পড়ুন{" "}
                                      <FaChevronRight className="w-2.5 h-2.5" />
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600 font-medium leading-relaxed mt-0.5">
                                    প্রতিষ্ঠাতা ও পরিচালক মোঃ সুজন হোসেন ের
                                    দিকনির্দেশনামূলক বার্তা।
                                  </p>
                                </div>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-3 py-2 rounded-sm text-sm font-semibold transition-all flex items-center gap-1.5 relative whitespace-nowrap ${
                        active
                          ? "bg-[#0d6efd] text-white shadow-sm font-bold"
                          : "text-black hover:text-[#C8102E] hover:bg-red-50/50"
                      }`}
                    >
                      {Icon && (
                        <Icon
                          className={`w-4 h-4 ${active ? "text-white" : link.color || "text-slate-500"}`}
                        />
                      )}
                      <span>{link.label}</span>
                      {link.badge && (
                        <span className="text-[10px] bg-nova-500 text-white px-1.5 py-0.5 rounded-full font-bold">
                          {link.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}

              <a
                href={SHOP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-sm text-sm font-bold text-[#0F2C59] hover:text-[#C8102E] hover:bg-red-50/50 transition-all flex items-center gap-1.5 whitespace-nowrap"
              >
                <FaCartShopping className="w-4 h-4 text-[#C8102E]" />
                <span>শপ</span>
              </a>

              {/* Global Website Search Box (Modern Sleek Pill with Integrated Voice & Search Actions) */}
              <div className="relative ml-2" ref={searchRef}>
                <form
                  onSubmit={handleSearchSubmit}
                  className="group relative flex items-center h-9 w-48 xl:w-64 bg-slate-50/90 hover:bg-white focus-within:bg-white border border-slate-200 hover:border-slate-300 focus-within:border-[#0F2C59] focus-within:ring-2 focus-within:ring-[#0F2C59]/10 rounded-full transition-all duration-200 shadow-2xs overflow-hidden"
                >
                  <div className="relative flex-1 min-w-0 h-full flex items-center pl-3 pr-1">
                    <CiSearch className="text-slate-400 group-focus-within:text-[#0F2C59] text-base pointer-events-none transition-colors shrink-0" />
                    <input
                      type="text"
                      aria-label="কোর্স, পিডিএফ শিট, কুইজ, OMR ও রেজাল্ট খুঁজুন"
                      value={searchQuery}
                      onFocus={() => {
                        setSearchOpen(true);
                        ensureDbIndexLoaded();
                      }}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setSearchOpen(true);
                        ensureDbIndexLoaded();
                      }}
                      placeholder={
                        isVoiceListening
                          ? "শুনছি... কথা বলুন"
                          : animatedPlaceholder
                      }
                      className="w-full min-w-0 h-full bg-transparent pl-2 pr-1 text-xs font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setSearchOpen(false);
                        }}
                        className="text-slate-400 hover:text-slate-600 p-0.5 rounded-full transition-colors shrink-0 cursor-pointer"
                        aria-label="সার্চ টেক্সট ক্লিয়ার করুন"
                      >
                        <FaXmark className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={toggleVoiceSearch}
                      aria-label={
                        isVoiceListening
                          ? "ভয়েস সার্চ থামান"
                          : "ভয়েস দিয়ে সার্চ করুন"
                      }
                      title={
                        isVoiceListening
                          ? "শোনা থামান (Alt+M / Esc)"
                          : "ভয়েস দিয়ে পেইজ বা ট্যাবে যান (Alt+M)"
                      }
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                        isVoiceListening
                          ? "bg-red-500 text-white animate-pulse shadow-xs"
                          : "text-slate-400 hover:text-[#0d6efd] hover:bg-blue-50"
                      }`}
                    >
                      <FiMic className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Integrated Search Action Button */}
                  <button
                    type="submit"
                    className="h-full px-3 bg-[#0d6efd] group-focus-within:bg-[#0d6efd] hover:bg-[#0d6efd] text-white group-focus-within:text-white hover:text-white flex items-center justify-center transition-colors border-l border-slate-200/90 cursor-pointer shrink-0"
                    aria-label="অনুসন্ধান"
                    title="অনুসন্ধান করুন"
                  >
                    <CiSearch className="text-base font-bold" />
                  </button>
                </form>

                {/* Instant 0ms Global Search Results Dropdown */}
                {(searchOpen || voiceFeedback) && (
                  <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200/90 py-2.5 z-50 max-h-96 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                    {voiceFeedback && (
                      <div
                        className={`mx-2.5 mb-2 rounded-xl px-3 py-2 text-xs border ${
                          voiceFeedback.type === "listening"
                            ? "bg-blue-50 border-blue-200 text-blue-800"
                            : voiceFeedback.type === "success"
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : voiceFeedback.type === "warn"
                                ? "bg-amber-50 border-amber-200 text-amber-900"
                                : "bg-red-50 border-red-200 text-red-800"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold leading-snug">
                            {voiceFeedback.text}
                          </span>
                          <button
                            type="button"
                            onClick={() => setVoiceFeedback(null)}
                            className="opacity-60 hover:opacity-100 shrink-0 mt-0.5 cursor-pointer"
                            aria-label="Close voice status"
                          >
                            <FaXmark className="w-3 h-3" />
                          </button>
                        </div>
                        {(voiceFeedback.type === "warn" ||
                          voiceFeedback.type === "error") && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {voiceFeedback.suggestedHref && (
                              <button
                                type="button"
                                onClick={() => {
                                  const href = voiceFeedback.suggestedHref!;
                                  const label =
                                    voiceFeedback.suggestedLabel || "পেইজ";
                                  setVoiceFeedback(null);
                                  setSearchOpen(false);
                                  toast.success(`🎙️ ${label} ওপেন করা হয়েছে`);
                                  router.push(href);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#0d6efd] hover:bg-[#0b5ed7] text-white font-bold text-[11px] cursor-pointer transition"
                              >
                                → {voiceFeedback.suggestedLabel} যান
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={toggleVoiceSearch}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-[11px] cursor-pointer transition"
                            >
                              <FiMic className="w-3 h-3" /> আবার বলুন
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500">
                      <span className="flex items-center gap-1.5 text-slate-700">
                        <HiSparkles className="text-[#C8102E] text-sm" />
                        {searchQuery.trim()
                          ? `"${searchQuery}" এর ফলাফল`
                          : "দ্রুত এক্সপ্লোর করুন"}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                        {searchResults.length} টি রেজাল্ট
                      </span>
                    </div>

                    {searchResults.length === 0 ? (
                      <div className="py-8 px-4 text-center">
                        <div className="w-10 h-10 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
                          <CiSearch className="text-xl" />
                        </div>
                        <p className="text-xs font-bold text-slate-700">
                          কোনো ফলাফল পাওয়া যায়নি
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          অন্য কি-ওয়ার্ড বা বিষয়ের নাম দিয়ে চেষ্টা করুন
                        </p>
                      </div>
                    ) : (
                      <div className="p-1.5 space-y-1">
                        {searchResults.map((item) => (
                          <Link
                            key={item.id}
                            href={item.href}
                            onClick={() => setSearchOpen(false)}
                            className="px-3 py-2 rounded-xl hover:bg-slate-50 group flex items-start justify-between gap-3 transition-colors block border border-transparent hover:border-slate-100"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#0F2C59]/10 text-[#0F2C59] border border-[#0F2C59]/15 shrink-0">
                                  {item.categoryLabel}
                                </span>
                                <p className="text-xs font-bold text-slate-800 group-hover:text-[#C8102E] transition-colors truncate">
                                  {item.title}
                                </p>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate">
                                {item.subtitle}
                              </p>
                            </div>

                            {item.badge && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </nav>

            {/* Right Side: Auth / Profile Dropdown & Mobile Icons */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Mobile Top Navbar Search Icon (opens mobile search box cleanly) */}
              <button
                type="button"
                data-mobile-search-btn="true"
                onClick={() => {
                  ensureDbIndexLoaded();
                  setMobileOpen(false);
                  setMobileSearchOpen((prev) => {
                    const next = !prev;
                    if (next) {
                      setTimeout(() => {
                        mobileSearchInputRef.current?.focus();
                      }, 150);
                    }
                    return next;
                  });
                }}
                className={`lg:hidden p-2 rounded-xl transition flex items-center justify-center cursor-pointer ${
                  mobileSearchOpen
                    ? "bg-[#0d6efd] text-white shadow-xs"
                    : "text-slate-700 hover:text-[#0d6efd] hover:bg-blue-50/70"
                }`}
                aria-label="সার্চ বক্স খুলুন"
                title="খুঁজুন"
              >
                <CiSearch className="w-5 h-5 stroke-[0.7]" />
              </button>

              {/* Mobile Notice Bell Icon (Notice replaces user profile on mobile per design) */}
              <Link
                href="/notices"
                className="relative lg:hidden p-2 text-slate-700 hover:text-[#C8102E] hover:bg-red-50/60 rounded-xl transition flex items-center justify-center"
                aria-label="অফিশিয়াল নোটিশ বোর্ড"
                title="নোটিশ বোর্ড"
              >
                <FaBell className="w-5 h-5 text-[#0d6efd]" />
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0d6efd] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0d6efd]"></span>
                </span>
              </Link>

              {mounted && session?.user ? (
                <div
                  className="hidden lg:block relative"
                  suppressHydrationWarning
                >
                  {/* Profile Trigger Button - Avatar Only */}
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className={`rounded-full p-0.5 transition-all focus:outline-none ${
                      drawerOpen
                        ? "ring-2 ring-brand-600 ring-offset-2 ring-offset-white"
                        : "hover:ring-2 hover:ring-brand-500/50 hover:ring-offset-1"
                    }`}
                    aria-expanded={drawerOpen}
                    aria-label="আমার অ্যাকাউন্ট"
                    title={session.user.name || "আমার অ্যাকাউন্ট"}
                  >
                    {/* User Avatar */}
                    <div
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border-2 border-brand-600 bg-brand-50 flex items-center justify-center shrink-0 shadow-sm transition-transform hover:scale-105 active:scale-95"
                      style={{
                        width: "36px",
                        height: "36px",
                        minWidth: "36px",
                        minHeight: "36px",
                        maxWidth: "40px",
                        maxHeight: "40px",
                      }}
                    >
                      {userAvatar ? (
                        <img
                          src={userAvatar}
                          alt={session.user.name || "User"}
                          width={40}
                          height={40}
                          className="w-full h-full object-cover rounded-full"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <span className="text-xs sm:text-sm font-black text-brand-700">
                          {session.user.name?.charAt(0) || "U"}
                        </span>
                      )}
                    </div>
                  </button>
                </div>
              ) : mounted && status !== "loading" ? (
                <div className="hidden lg:flex items-center gap-2 xl:gap-3 shrink-0">
                  <Link
                    href="/login"
                    className="px-2.5 py-2 text-xs xl:text-sm font-bold text-slate-900 hover:text-[#0d6efd] transition-colors whitespace-nowrap"
                  >
                    লগ ইন
                  </Link>
                  <Link
                    href="/teacher/register"
                    className="inline-flex items-center justify-center rounded-full bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white font-black px-4 xl:px-5 py-2 text-xs xl:text-sm shadow-xs hover:shadow-sm transition-all duration-200 active:scale-95 whitespace-nowrap"
                  >
                    ফ্রি শুরু করুন
                  </Link>
                </div>
              ) : null}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? "মেন্যু বন্ধ করুন" : "মেন্যু খুলুন"}
                className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition"
              >
                {mobileOpen ? (
                  <FaXmark className="w-6 h-6" />
                ) : (
                  <FaBars className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Dropdown (Smooth Top-to-Bottom Slide Animation) */}
          <div
            className={`lg:hidden grid transition-all duration-300 ease-in-out ${
              mobileOpen
                ? "grid-rows-[1fr] opacity-100 border-t border-slate-200 shadow-xl"
                : "grid-rows-[0fr] opacity-0 border-t-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div className="py-4 space-y-1.5 px-0.5">
                {[
                  ...navLinks.filter((l) => l.href === "/courses"),
                  ...navLinks.filter((l) => l.href === "/tools"),
                  ...navLinks.filter(
                    (l) => l.href !== "/courses" && l.href !== "/tools",
                  ),
                ].map((link) => {
                  const Icon = link.icon;
                  const isChildActive = link.children?.some(
                    (c) => pathname === c.href,
                  );
                  const active =
                    pathname === link.href || Boolean(isChildActive);

                  if (link.children && link.href === "/tools") {
                    return (
                      <div key={link.href} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setMobileToolsOpen((prev) => !prev)}
                          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                            active
                              ? "bg-[#0d6efd] text-white font-bold shadow-xs"
                              : "text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <span>{link.label}</span>
                          <FaChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              mobileToolsOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        <div
                          className={`grid transition-all duration-200 ease-in-out ${
                            mobileToolsOpen
                              ? "grid-rows-[1fr] opacity-100 mt-1 mb-1"
                              : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden px-1">
                            <div className="grid grid-cols-2 gap-2 max-h-[46vh] overflow-y-auto py-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                              {NAVBAR_TOOL_CARDS.map((tc) => {
                                const TIcon = tc.icon;
                                const isCur = pathname === tc.href;
                                return (
                                  <Link
                                    key={tc.href}
                                    href={tc.href}
                                    onClick={() => {
                                      setMobileToolsOpen(false);
                                      setMobileOpen(false);
                                    }}
                                    className={`group p-2 rounded-xl border transition-all duration-200 flex items-start gap-2 ${
                                      isCur
                                        ? "bg-blue-50 border-[#0d6efd] ring-1 ring-[#0d6efd]/30"
                                        : "bg-slate-50 hover:bg-blue-50/60 border-slate-200/90 hover:border-blue-300"
                                    }`}
                                  >
                                    <div
                                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${tc.iconBg} text-white flex items-center justify-center shadow-xs shrink-0 mt-0.5`}
                                    >
                                      <TIcon className="w-3.5 h-3.5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="text-[11px] font-black text-slate-900 leading-tight line-clamp-2 group-hover:text-[#0d6efd] transition-colors">
                                        {tc.title}
                                      </h4>
                                      <p className="text-[10px] text-slate-600 font-medium truncate mt-0.5">
                                        {tc.desc}
                                      </p>
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (link.children) {
                    return (
                      <div key={link.href} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setMobileAboutOpen((prev) => !prev)}
                          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                            active
                              ? "bg-[#0d6efd] text-white font-bold shadow-xs"
                              : "text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <span>{link.label}</span>
                          <FaChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              mobileAboutOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {/* Smooth accordion dropdown for sub-items with 2 cards */}
                        <div
                          className={`grid transition-all duration-200 ease-in-out ${
                            mobileAboutOpen
                              ? "grid-rows-[1fr] opacity-100 mt-2 mb-1"
                              : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden px-1">
                            <div className="grid grid-cols-2 gap-2">
                              <Link
                                href="/about"
                                onClick={() => setMobileOpen(false)}
                                className={`p-2.5 rounded-xl border flex flex-col justify-between transition-all ${
                                  pathname === "/about"
                                    ? "bg-red-50 border-[#C8102E] text-[#C8102E] shadow-2xs"
                                    : "bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300"
                                }`}
                              >
                                <div className="w-7 h-7 rounded-lg bg-[#0d6efd] text-cyan-300 flex items-center justify-center mb-1.5 shadow-2xs">
                                  <FaBuildingColumns className="w-3.5 h-3.5" />
                                </div>
                                <div className="text-xs font-bold leading-tight">
                                  নীলফামারী ক্যাডেট একাডেমি সম্পর্কে
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                                  লক্ষ্য ও রূপকল্প
                                </div>
                              </Link>

                              <Link
                                href="/chairman-message"
                                onClick={() => setMobileOpen(false)}
                                className={`p-2.5 rounded-xl border flex flex-col justify-between transition-all ${
                                  pathname === "/chairman-message"
                                    ? "bg-red-50 border-[#C8102E] text-[#C8102E] shadow-2xs"
                                    : "bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300"
                                }`}
                              >
                                <div className="w-7 h-7 rounded-lg bg-[#0d6efd] text-amber-200 flex items-center justify-center mb-1.5 shadow-2xs">
                                  <FaUserTie className="w-3.5 h-3.5" />
                                </div>
                                <div className="text-xs font-bold leading-tight">
                                  চেয়ারম্যানের বার্তা
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                                  পরিচালকের বার্তা
                                </div>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        active
                          ? "bg-[#0d6efd] text-white font-bold shadow-xs"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {Icon && (
                          <Icon
                            className={`w-4 h-4 ${active ? "text-white" : link.color || "text-slate-500"}`}
                          />
                        )}
                        <span>{link.label}</span>
                      </div>
                      {link.badge && (
                        <span className="text-[10px] bg-nova-500 text-white px-2 py-0.5 rounded-full font-bold">
                          {link.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}

                <a
                  href={SHOP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold text-[#0F2C59] bg-red-50/60 hover:bg-red-50 transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <FaCartShopping className="w-4 h-4 text-[#C8102E]" />
                    <span>নীলফামারী ক্যাডেট একাডেমি শপ</span>
                  </div>
                  <span className="text-[10px] bg-[#C8102E] text-white px-2 py-0.5 rounded-full font-bold">
                    নতুন
                  </span>
                </a>

                {mounted && session?.user && (
                  <div
                    className="pt-3 mt-2 border-t border-slate-200 space-y-1.5"
                    suppressHydrationWarning
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setDrawerOpen(true);
                      }}
                      className="w-full text-left px-4 py-2.5 bg-slate-50 hover:bg-slate-100 rounded-2xl flex items-center gap-3 transition"
                    >
                      <div className="w-9 h-9 rounded-full overflow-hidden border border-brand-500 bg-brand-50 flex items-center justify-center shrink-0">
                        {userAvatar ? (
                          <img
                            src={userAvatar}
                            alt="Avatar"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-black text-brand-700">
                            {session.user.name?.charAt(0) || "U"}
                          </span>
                        )}
                      </div>
                      <div className="overflow-hidden min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 truncate uppercase">
                          {session.user.name}
                        </p>
                        <p className="text-[10px] text-slate-500 font-mono truncate">
                          {session.user.email}
                        </p>
                      </div>
                      <span className="text-xs text-brand-600 font-bold shrink-0">
                        আমার অ্যাকাউন্ট →
                      </span>
                    </button>

                    {effectiveRole === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="block px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-700 hover:bg-brand-800"
                      >
                        অ্যাডমিন প্যানেল
                      </Link>
                    )}

                    {effectiveRole === "TEACHER" && (
                      <>
                        <Link
                          href="/teacher"
                          onClick={() => setMobileOpen(false)}
                          className="block px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#051e36] hover:bg-[#0a3054]"
                        >
                          শিক্ষক ড্যাশবোর্ড
                        </Link>
                        <Link
                          href="/teacher/new-question"
                          onClick={() => setMobileOpen(false)}
                          className="block px-4 py-2.5 rounded-xl text-sm font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                        >
                          ১ ক্লিকে প্রশ্ন তৈরী
                        </Link>
                      </>
                    )}

                    <Link
                      href="/account"
                      onClick={() => setMobileOpen(false)}
                      className="block px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100"
                    >
                      অ্যাকাউন্ট সেটিংস
                    </Link>

                    {effectiveRole === "STUDENT" && (
                      <>
                        <Link
                          href="/leaderboard"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-amber-50 hover:text-amber-800"
                        >
                          <span>লিডারবোর্ড (মেধাতালিকা)</span>
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            Rank
                          </span>
                        </Link>

                        <Link
                          href="/pay-fee"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold text-emerald-700 hover:bg-emerald-50"
                        >
                          <span className="flex items-center gap-2">
                            <TbCashBanknote className="w-4 h-4 text-emerald-600" />
                            <span>কোচিং ফি প্রদান ও রসিদ</span>
                          </span>
                          <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            ৳১২০০
                          </span>
                        </Link>

                        <Link
                          href="/account"
                          onClick={() => setMobileOpen(false)}
                          className="block px-4 py-2.5 rounded-xl text-sm font-bold text-nova-600 hover:bg-nova-50"
                        >
                          আমার ড্যাশবোর্ড ও শিটসমূহ
                        </Link>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        confirmSignOut();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 text-left cursor-pointer"
                    >
                      <FaArrowRightFromBracket /> লগআউট করুন
                    </button>

                    <div className="pt-2 flex items-center justify-center">
                      <a
                        href="https://merxodevsolutions.pro.bd/"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Visit Merxo Dev Solutions"
                        className="inline-flex items-center"
                      >
                        <img
                          src="/assets/development.gif"
                          alt="Developed by Merxo Dev Solutions"
                          className="h-9 w-auto object-contain"
                        />
                      </a>
                    </div>
                  </div>
                )}

                {mounted && !session?.user && status !== "loading" && (
                  <div className="pt-3 mt-2 border-t border-slate-200 flex items-center gap-2.5">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 flex items-center justify-center px-4 py-2.5 rounded-full text-sm font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors"
                    >
                      লগ ইন
                    </Link>
                    <Link
                      href="/teacher/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 flex items-center justify-center px-4 py-2.5 rounded-full text-sm font-black text-slate-950 bg-[#facc15] hover:bg-[#0A1E3C] transition-colors shadow-xs"
                    >
                      ফ্রি শুরু করুন
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Animated Search Box (Opened directly beneath sticky navbar) */}
          {mobileSearchOpen && (
            <div
              ref={mobileSearchContainerRef}
              className="lg:hidden border-t border-slate-200/90 bg-white/98 backdrop-blur-md px-3.5 py-3 shadow-xl transition-all duration-300 animate-in slide-in-from-top-3 fade-in"
            >
              <form onSubmit={handleMobileSearchSubmit} className="relative">
                <div className="relative flex items-center h-11 bg-slate-50 hover:bg-white focus-within:bg-white border border-slate-200 focus-within:border-[#0F2C59] focus-within:ring-2 focus-within:ring-[#0F2C59]/10 rounded-full transition-all overflow-hidden shadow-2xs">
                  <div className="relative flex-1 min-w-0 h-full flex items-center pl-3.5 pr-1.5">
                    <CiSearch className="text-slate-400 text-lg pointer-events-none shrink-0" />
                    <input
                      ref={mobileSearchInputRef}
                      type="search"
                      aria-label="মোবাইল সার্চ: কোর্স, পিডিএফ শিট, কুইজ, OMR ও রেজাল্ট খুঁজুন"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        isVoiceListening
                          ? "শুনছি... কথা বলুন"
                          : animatedPlaceholder
                      }
                      className="w-full min-w-0 h-full bg-transparent pl-2.5 pr-1 text-slate-900 placeholder:text-slate-400 text-xs font-semibold focus:outline-none"
                    />
                    {searchQuery ? (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="p-1 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
                        aria-label="ক্লিয়ার করুন"
                      >
                        <FaXmark className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label="সার্চ বন্ধ করুন"
                        onClick={() => setMobileSearchOpen(false)}
                        className="p-1 text-slate-400 hover:text-[#C8102E] rounded-full transition-colors cursor-pointer"
                      >
                        <FaXmark className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={toggleVoiceSearch}
                      aria-label={
                        isVoiceListening
                          ? "ভয়েস সার্চ থামান"
                          : "ভয়েস দিয়ে সার্চ করুন"
                      }
                      title="ভয়েস দিয়ে পেইজ বা ট্যাবে যান"
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${
                        isVoiceListening
                          ? "bg-red-500 text-white animate-pulse shadow-xs"
                          : "text-slate-500 hover:text-[#0d6efd] hover:bg-blue-50"
                      }`}
                    >
                      <FiMic className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    type="submit"
                    className="h-full px-4 bg-[#0d6efd] hover:bg-[#0b5ed7] text-white flex items-center justify-center border-l border-slate-200 transition-colors shrink-0 cursor-pointer"
                    aria-label="অনুসন্ধান"
                  >
                    <CiSearch className="text-lg font-bold" />
                  </button>
                </div>
              </form>

              {voiceFeedback && (
                <div
                  className={`mt-2 rounded-xl px-3 py-2 text-xs border ${
                    voiceFeedback.type === "listening"
                      ? "bg-blue-50 border-blue-200 text-blue-800"
                      : voiceFeedback.type === "success"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : voiceFeedback.type === "warn"
                          ? "bg-amber-50 border-amber-200 text-amber-900"
                          : "bg-red-50 border-red-200 text-red-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold leading-snug">
                      {voiceFeedback.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => setVoiceFeedback(null)}
                      className="opacity-60 hover:opacity-100 shrink-0 mt-0.5 cursor-pointer"
                      aria-label="Close voice status"
                    >
                      <FaXmark className="w-3 h-3" />
                    </button>
                  </div>
                  {(voiceFeedback.type === "warn" ||
                    voiceFeedback.type === "error") && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {voiceFeedback.suggestedHref && (
                        <button
                          type="button"
                          onClick={() => {
                            const href = voiceFeedback.suggestedHref!;
                            const label =
                              voiceFeedback.suggestedLabel || "পেইজ";
                            setVoiceFeedback(null);
                            setMobileSearchOpen(false);
                            toast.success(`🎙️ ${label} ওপেন করা হয়েছে`);
                            router.push(href);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#0d6efd] hover:bg-[#0b5ed7] text-white font-bold text-[11px] cursor-pointer transition"
                        >
                          → {voiceFeedback.suggestedLabel} যান
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={toggleVoiceSearch}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-[11px] cursor-pointer transition"
                      >
                        <FiMic className="w-3 h-3" /> আবার বলুন
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Instant Search Results Dropdown */}
              <div className="mt-2.5 max-h-72 overflow-y-auto divide-y divide-slate-100 rounded-2xl bg-white border border-slate-200/90 shadow-md">
                <div className="px-3.5 py-2 bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex justify-between items-center rounded-t-2xl">
                  <span>
                    {searchQuery ? "অনুসন্ধানের ফলাফল" : "জনপ্রিয় অনুসন্ধান"}
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    ট্যাপ করে প্রবেশ করুন
                  </span>
                </div>
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">
                    কোনো তথ্য পাওয়া যায়নি
                  </div>
                ) : (
                  searchResults.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => {
                        setMobileSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="px-3.5 py-2.5 hover:bg-slate-50 active:bg-slate-100 flex items-start justify-between gap-2.5 transition"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-[#0F2C59]/10 text-[#0F2C59] border border-[#0F2C59]/15 shrink-0 shadow-2xs">
                            {item.categoryLabel}
                          </span>
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {item.title}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                      {item.badge && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Right Side Slide-over Drawer for User Account (Matching Design) */}
      <div
        className={`fixed inset-0 z-[100] transition-visibility duration-300 ${
          drawerOpen ? "visible" : "invisible pointer-events-none delay-300"
        }`}
        aria-hidden={!drawerOpen}
      >
        {/* Backdrop Overlay with blur */}
        <div
          onClick={() => setDrawerOpen(false)}
          className={`fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity duration-300 ease-out ${
            drawerOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        />

        {/* Slide-in Sidebar Panel */}
        <aside
          className={`fixed top-0 right-0 bottom-0 w-full max-w-[320px] sm:max-w-[360px] bg-white shadow-2xl flex flex-col z-[101] transition-transform duration-300 ease-out transform ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
          role="dialog"
          aria-label="আমার অ্যাকাউন্ট মেনু"
        >
          {/* 1. Header: Close + Title */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="p-1 -ml-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
              aria-label="মেনু বন্ধ করুন"
            >
              <FaXmark className="w-5 h-5" />
            </button>
            <h2 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
              আমার অ্যাকাউন্ট
            </h2>
          </div>

          {/* 2. Scrollable Body Content */}
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
            {/* User Profile Section */}
            {session?.user && (
              <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100">
                <div className="w-14 h-14 rounded-full overflow-hidden border border-slate-200 bg-white flex items-center justify-center shrink-0 shadow-xs">
                  {userAvatar ? (
                    <img
                      src={userAvatar}
                      alt={displayUserName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-bold text-slate-700">
                      {displayUserName.charAt(0) || "U"}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate tracking-tight">
                    {displayUserName}
                  </h3>
                  <p className="text-xs text-slate-500 truncate mt-0.5 font-normal">
                    {session.user.email}
                  </p>
                  <span
                    className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-1.5 ${
                      effectiveRole === "ADMIN"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : effectiveRole === "TEACHER"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-blue-50 text-blue-700 border border-blue-200"
                    }`}
                  >
                    {effectiveRole === "ADMIN"
                      ? "অ্যাডমিন"
                      : effectiveRole === "TEACHER"
                        ? "শিক্ষক"
                        : "শিক্ষার্থী"}
                  </span>
                </div>
              </div>
            )}

            {/* Role-Dynamic Navigation Menu List */}
            <nav className="space-y-1.5">
              {/* ─── ADMIN ROLE MENU ─── */}
              {effectiveRole === "ADMIN" && (
                <>
                  <Link
                    href="/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-bold text-[#051e36] bg-slate-100 hover:bg-slate-200/80 transition"
                  >
                    <FaShieldHalved className="w-4 h-4 text-[#051e36] shrink-0" />
                    <span>অ্যাডমিন ড্যাশবোর্ড</span>
                  </Link>

                  <Link
                    href="/attendance"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaUserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>দৈনিক রোল হাজিরা</span>
                  </Link>

                  <Link
                    href="/admin?tab=coachingFees"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <TbCashBanknote className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>কোচিং ফি ব্যবস্থাপনা</span>
                  </Link>

                  <Link
                    href="/results"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaAward className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>রেজাল্ট ও মার্কশিট</span>
                  </Link>

                  <Link
                    href="/account"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaGear className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
                    <span>অ্যাকাউন্ট সেটিংস</span>
                  </Link>
                </>
              )}

              {/* ─── TEACHER ROLE MENU ─── */}
              {effectiveRole === "TEACHER" && (
                <>
                  <Link
                    href="/teacher"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-bold text-white bg-[#051e36] hover:bg-[#0a3054] transition shadow-xs"
                  >
                    <FaTableCellsLarge className="w-4 h-4 text-sky-300 shrink-0" />
                    <span>শিক্ষক ড্যাশবোর্ড</span>
                  </Link>

                  <Link
                    href="/teacher/new-question"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100/80 transition"
                  >
                    <div className="flex items-center gap-3.5">
                      <FaPlus className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>১ ক্লিকে প্রশ্ন তৈরী</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                      Studio
                    </span>
                  </Link>

                  <Link
                    href="/teacher/my-questions"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaListUl className="w-4 h-4 text-slate-400 group-hover:text-[#051e36] transition-colors shrink-0" />
                    <span>আমার তৈরী প্রশ্ন</span>
                  </Link>

                  <Link
                    href="/teacher/students"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaUserGroup className="w-4 h-4 text-slate-400 group-hover:text-[#051e36] transition-colors shrink-0" />
                    <span>শিক্ষার্থী ব্যবস্থাপনা</span>
                  </Link>

                  <Link
                    href="/teacher/smartboard"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaTv className="w-4 h-4 text-slate-400 group-hover:text-[#051e36] transition-colors shrink-0" />
                    <span>স্মার্টবোর্ড</span>
                  </Link>

                  <Link
                    href="/teacher/omr"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaFilePdf className="w-4 h-4 text-slate-400 group-hover:text-[#051e36] transition-colors shrink-0" />
                    <span>OMR শিট তৈরি</span>
                  </Link>

                  <Link
                    href="/teacher/institution"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaBuildingColumns className="w-4 h-4 text-slate-400 group-hover:text-[#051e36] transition-colors shrink-0" />
                    <span>আমার প্রতিষ্ঠান</span>
                  </Link>

                  <Link
                    href="/teacher/subscription"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaCalendarDays className="w-4 h-4 text-slate-400 group-hover:text-[#051e36] transition-colors shrink-0" />
                    <span>আমার সাবস্ক্রিপশন</span>
                  </Link>

                  <Link
                    href="/account"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaGear className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
                    <span>অ্যাকাউন্ট সেটিংস</span>
                  </Link>
                </>
              )}

              {/* ─── STUDENT ROLE MENU ─── */}
              {effectiveRole !== "ADMIN" && effectiveRole !== "TEACHER" && (
                <>
                  <Link
                    href="/account"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaUser className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
                    <span>আমার ড্যাশবোর্ড ও শিটসমূহ</span>
                  </Link>

                  <Link
                    href="/account"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaGear className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
                    <span>অ্যাকাউন্ট সেটিংস</span>
                  </Link>

                  <Link
                    href="/results"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaAward className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
                    <span>আমার রেজাল্ট ও মার্কশিট</span>
                  </Link>

                  <Link
                    href="/pdfs"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <FaFilePdf className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
                    <span>পিডিএফ নোট ও হ্যান্ডনোট</span>
                  </Link>

                  <Link
                    href="/pay-fee"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center gap-3.5">
                      <TbCashBanknote className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>কোচিং ফি প্রদান ও রসিদ</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ৳১২০০
                    </span>
                  </Link>

                  <Link
                    href="/leaderboard"
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center gap-3.5">
                      <FaTrophy className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>কুইজ লিডারবোর্ড</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      Top
                    </span>
                  </Link>
                </>
              )}
            </nav>

            {/* 3. Logout Action (in Red with Hot Toast Confirmation) */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  confirmSignOut();
                }}
                className="w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition text-left cursor-pointer"
              >
                <FaArrowRightFromBracket className="w-4 h-4 text-red-500 shrink-0" />
                <span>লগ আউট</span>
              </button>

              <div className="flex items-center justify-center pt-1">
                <a
                  href="https://merxodevsolutions.pro.bd/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Visit Merxo Dev Solutions"
                  className="inline-flex items-center"
                >
                  <img
                    src="/assets/development.gif"
                    alt="Developed by Merxo Dev Solutions"
                    className="h-9 w-auto object-contain"
                  />
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
