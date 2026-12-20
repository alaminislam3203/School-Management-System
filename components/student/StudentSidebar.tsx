"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import toast from "react-hot-toast";
import { normalizeVoiceKey } from "@/lib/voiceNavigation";
import {
  FaUser,
  FaLock,
  FaShieldHalved,
  FaBuildingColumns,
  FaChalkboardUser,
  FaGear,
  FaBookOpen,
  FaGraduationCap,
  FaAward,
  FaFilePdf,
  FaBars,
  FaXmark,
  FaTrophy,
  FaTableCellsLarge,
  FaCalendarCheck,
  FaCircleExclamation,
  FaListCheck,
} from "react-icons/fa6";
import {
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiExternalLink,
  FiSearch,
  FiX,
  FiMic,
  FiLogOut,
  FiLogIn,
} from "react-icons/fi";

export function StudentMobileMenuButton() {
  return (
    <button
      type="button"
      onClick={() => {
        try {
          window.dispatchEvent(new CustomEvent("toggle-student-sidebar"));
        } catch {}
      }}
      className="lg:hidden p-2 text-slate-950 shadow-xs transition active:scale-95 shrink-0 cursor-pointer"
      aria-label="মেনু খুলুন"
      title="মেনু খুলুন"
    >
      <FaBars className="w-4 h-4" />
    </button>
  );
}

function StudentSidebarTabSync({
  pathname,
  onTabChange,
}: {
  pathname: string;
  onTabChange: (tab: string) => void;
}) {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  useEffect(() => {
    if (pathname.startsWith("/student/account")) {
      onTabChange(tab || "profile");
    }
  }, [pathname, tab, onTabChange]);
  return null;
}

export default function StudentSidebar({
  studentName,
  classGrade,
}: {
  studentName?: string | null;
  classGrade?: number | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { status } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sn_student_sidebar_collapsed");
      if (saved === "1") setIsCollapsed(true);
    } catch {}
  }, []);

  const handleCollapseToggle = useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("sn_student_sidebar_collapsed", next ? "1" : "0");
      } catch {}
      return next;
    });
  }, []);

  const effectiveCollapsed = isCollapsed && !mobileOpen;
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [menuQuery, setMenuQuery] = useState("");
  const [showBottomBar, setShowBottomBar] = useState(false);

  // Voice Search state
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<{
    type: "listening" | "success" | "warn" | "error";
    text: string;
  } | null>(null);
  const voiceActiveRef = useRef(false);
  const voiceRecRef = useRef<{ stop: () => void; abort: () => void } | null>(
    null
  );
  const voiceClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mainItems = [
    { tab: "profile", label: "প্রোফাইল ও ছবি", icon: FaUser },
    { tab: "institutions", label: "প্রতিষ্ঠান ও ফলাফল", icon: FaBuildingColumns },
    { tab: "become-teacher", label: "শিক্ষক হওয়ার আবেদন", icon: FaChalkboardUser },
  ];

  const settingItems = [
    { tab: "profile", label: "অ্যাকাউন্ট ও ছবি", icon: FaUser },
    { tab: "password", label: "পাসওয়ার্ড পরিবর্তন", icon: FaLock },
    { tab: "2fa", label: "২FA নিরাপত্তা", icon: FaShieldHalved },
    { tab: "institutions", label: "প্রতিষ্ঠান ও ফলাফল", icon: FaBuildingColumns },
  ];

  const studyLinks = [
    { href: "/student", label: "ড্যাশবোর্ড ওভারভিউ", icon: FaTableCellsLarge },
    { href: "/student/school-card", label: "স্কুল ID কার্ড, ফি ও ফলাফল", icon: FaGraduationCap },
    { href: "/student/syllabus", label: "সিলেবাস প্রগ্রেস ট্র্যাকার", icon: FaListCheck },
    { href: "/student/mistakes", label: "ভুল প্রশ্নের খাতা", icon: FaCircleExclamation },
    { href: "/student/results", label: "পরীক্ষার ফলাফল", icon: FaAward },
    { href: "/student/attendance", label: "উপস্থিতি ও হাজিরা", icon: FaCalendarCheck },
    { href: "/student/my-notes", label: "আমার সংগৃহীত শিট ও নোট", icon: FaFilePdf },
    { href: "/student/leaderboard", label: "লিডারবোর্ড ও মেধাতালিকা", icon: FaTrophy },
  ];

  const quickLinks = [
    { href: "/quiz", label: "অনলাইন কুইজ ও মডেল টেস্ট", icon: FaBookOpen },
    { href: "/courses", label: "আমার কোর্সসমূহ", icon: FaGraduationCap },
    { href: "/pdfs", label: "শিট ও হ্যান্ডনোট শপ", icon: FaFilePdf },
  ];

  useEffect(() => {
    const sync = () => {
      try {
        const sp = new URLSearchParams(window.location.search);
        setActiveTab(sp.get("tab") || "profile");
      } catch {}
    };
    sync();
    const onToggle = () => setMobileOpen((v) => !v);
    const onTab = (e: Event) => {
      const t = (e as CustomEvent<string>).detail;
      if (t) setActiveTab(t);
    };
    window.addEventListener("toggle-student-sidebar", onToggle);
    window.addEventListener("student-account-tab", onTab);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("toggle-student-sidebar", onToggle);
      window.removeEventListener("student-account-tab", onTab);
      window.removeEventListener("popstate", sync);
    };
  }, [pathname]);

  const navigateTab = useCallback(
    (tab: string) => {
      setActiveTab(tab);
      setMenuQuery("");
      setMobileOpen(false);
      router.push(`/student/account?tab=${tab}`);
      try {
        window.dispatchEvent(
          new CustomEvent("student-account-tab", { detail: tab })
        );
      } catch {}
    },
    [router]
  );

  const stopVoiceNav = useCallback(() => {
    voiceActiveRef.current = false;
    setIsVoiceListening(false);
    if (voiceRecRef.current) {
      try {
        voiceRecRef.current.abort();
      } catch {}
      voiceRecRef.current = null;
    }
  }, []);

  const scheduleFeedbackClear = useCallback((ms = 4000) => {
    if (voiceClearTimerRef.current) clearTimeout(voiceClearTimerRef.current);
    voiceClearTimerRef.current = setTimeout(() => setVoiceFeedback(null), ms);
  }, []);

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      const clean = transcript.trim();
      if (!clean) {
        setVoiceFeedback({
          type: "warn",
          text: "ঠিকমতো শুনতে পাইনি, অনুগ্রহ করে আবার বলুন।",
        });
        scheduleFeedbackClear(5000);
        return;
      }
      const norm = normalizeVoiceKey(clean);

      if (
        norm.includes(normalizeVoiceKey("ওভারভিউ")) ||
        norm.includes(normalizeVoiceKey("ড্যাশবোর্ড")) ||
        norm.includes("overview") ||
        norm.includes("dashboard")
      ) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → ড্যাশবোর্ড ওভারভিউ` });
        router.push("/student");
        toast.success("🎙️ ড্যাশবোর্ড ওভারভিউ ওপেন করা হয়েছে");
      } else if (
        norm.includes(normalizeVoiceKey("সিলেবাস")) ||
        norm.includes(normalizeVoiceKey("অধ্যায়")) ||
        norm.includes("syllabus")
      ) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → সিলেবাস প্রগ্রেস ট্র্যাকার` });
        router.push("/student/syllabus");
        toast.success("🎙️ সিলেবাস প্রগ্রেস ট্র্যাকার ওপেন করা হয়েছে");
      } else if (
        norm.includes(normalizeVoiceKey("ভুল")) ||
        norm.includes("mistake")
      ) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → ভুল প্রশ্নের খাতা` });
        router.push("/student/mistakes");
        toast.success("🎙️ ভুল প্রশ্নের খাতা ওপেন করা হয়েছে");
      } else if (
        norm.includes(normalizeVoiceKey("হাজিরা")) ||
        norm.includes(normalizeVoiceKey("উপস্থিতি")) ||
        norm.includes("attendance")
      ) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → উপস্থিতি ও হাজিরা` });
        router.push("/student/attendance");
        toast.success("🎙️ উপস্থিতি ও হাজিরা ওপেন করা হয়েছে");
      } else if (
        norm.includes(normalizeVoiceKey("রেজাল্ট")) ||
        norm.includes(normalizeVoiceKey("ফলাফল")) ||
        norm.includes(normalizeVoiceKey("মার্কশিট")) ||
        norm.includes("result")
      ) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → পরীক্ষার ফলাফল` });
        router.push("/student/results");
        toast.success("🎙️ পরীক্ষার ফলাফল ওপেন করা হয়েছে");
      } else if (norm.includes(normalizeVoiceKey("পাসওয়ার্ড")) || norm.includes("password")) {
        setMenuQuery("");
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → পাসওয়ার্ড পরিবর্তন` });
        navigateTab("password");
        toast.success("🎙️ পাসওয়ার্ড পরিবর্তন ওপেন করা হয়েছে");
      } else if (
        norm.includes("2fa") ||
        norm.includes(normalizeVoiceKey("২এফএ")) ||
        norm.includes(normalizeVoiceKey("নিরাপত্তা")) ||
        norm.includes(normalizeVoiceKey("টু ফ্যাক্টর"))
      ) {
        setMenuQuery("");
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → ২FA নিরাপত্তা` });
        navigateTab("2fa");
        toast.success("🎙️ ২FA নিরাপত্তা ওপেন করা হয়েছে");
      } else if (norm.includes(normalizeVoiceKey("প্রতিষ্ঠান")) || norm.includes(normalizeVoiceKey("ফলাফল"))) {
        setMenuQuery("");
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → প্রতিষ্ঠান ও ফলাফল` });
        navigateTab("institutions");
        toast.success("🎙️ প্রতিষ্ঠান ও ফলাফল ওপেন করা হয়েছে");
      } else if (norm.includes(normalizeVoiceKey("শিক্ষক"))) {
        setMenuQuery("");
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → শিক্ষক হওয়ার আবেদন` });
        navigateTab("become-teacher");
        toast.success("🎙️ শিক্ষক হওয়ার আবেদন ওপেন করা হয়েছে");
      } else if (
        norm.includes(normalizeVoiceKey("প্রোফাইল")) ||
        norm.includes(normalizeVoiceKey("অ্যাকাউন্ট")) ||
        norm.includes(normalizeVoiceKey("একাউন্ট")) ||
        norm.includes(normalizeVoiceKey("ছবি"))
      ) {
        setMenuQuery("");
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → অ্যাকাউন্ট ও ছবি` });
        navigateTab("profile");
        toast.success("🎙️ অ্যাকাউন্ট ও ছবি ওপেন করা হয়েছে");
      } else if (
        norm.includes(normalizeVoiceKey("আমার নোট")) ||
        norm.includes(normalizeVoiceKey("আমার শিট")) ||
        norm.includes(normalizeVoiceKey("সংগৃহীত")) ||
        norm.includes("my notes")
      ) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → আমার সংগৃহীত শিট ও নোট` });
        router.push("/student/my-notes");
        toast.success("🎙️ আমার সংগৃহীত শিট ও নোট ওপেন করা হয়েছে");
      } else if (
        norm.includes(normalizeVoiceKey("লিডারবোর্ড")) ||
        norm.includes(normalizeVoiceKey("মেধাতালিকা")) ||
        norm.includes("leaderboard")
      ) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → লিডারবোর্ড ও মেধাতালিকা` });
        router.push("/student/leaderboard");
        toast.success("🎙️ লিডারবোর্ড ও মেধাতালিকা ওপেন করা হয়েছে");
      } else if (norm.includes(normalizeVoiceKey("কুইজ")) || norm.includes("quiz")) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → অনলাইন কুইজ` });
        router.push("/quiz");
        toast.success("🎙️ অনলাইন কুইজ ওপেন করা হয়েছে");
      } else if (norm.includes(normalizeVoiceKey("কোর্স")) || norm.includes("course")) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → আমার কোর্সসমূহ` });
        router.push("/courses");
        toast.success("🎙️ আমার কোর্সসমূহ ওপেন করা হয়েছে");
      } else if (norm.includes(normalizeVoiceKey("শিট")) || norm.includes("pdf") || norm.includes(normalizeVoiceKey("নোট"))) {
        setMenuQuery("");
        setMobileOpen(false);
        setVoiceFeedback({ type: "success", text: `✓ "${clean}" → শিট ও হ্যান্ডনোট` });
        router.push("/pdfs");
        toast.success("🎙️ শিট ও হ্যান্ডনোট ওপেন করা হয়েছে");
      } else {
        setVoiceFeedback({
          type: "error",
          text: `"${clean}" নামে বা সম্পর্কিত কোনো মেন্যু পাওয়া যায়নি। আবার বলুন।`,
        });
      }
      scheduleFeedbackClear(4500);
    },
    [navigateTab, router, scheduleFeedbackClear]
  );

  const toggleVoiceNavigation = useCallback(() => {
    if (voiceActiveRef.current) {
      stopVoiceNav();
      setVoiceFeedback(null);
      return;
    }

    if (typeof window === "undefined" || !window.isSecureContext) {
      setVoiceFeedback({
        type: "error",
        text: "HTTPS বা localhost ছাড়া মাইক কাজ করবে না।",
      });
      scheduleFeedbackClear(4500);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => any;
      webkitSpeechRecognition?: new () => any;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setVoiceFeedback({
        type: "error",
        text: "আপনার ব্রাউজারে ভয়েস সার্চ সাপোর্ট নেই।",
      });
      scheduleFeedbackClear(4500);
      return;
    }

    const rec = new SpeechCtor();
    rec.lang = "bn-BD";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    voiceRecRef.current = rec;
    voiceActiveRef.current = true;
    setIsVoiceListening(true);
    setVoiceFeedback({
      type: "listening",
      text: "বলুন... যেমন: পাসওয়ার্ড, প্রোফাইল, কুইজ",
    });

    rec.onresult = (ev: any) => {
      const text = ev?.results?.[0]?.[0]?.transcript || "";
      stopVoiceNav();
      handleVoiceTranscript(text);
    };
    rec.onerror = () => {
      stopVoiceNav();
      setVoiceFeedback({
        type: "error",
        text: "ভয়েস শোনা যায়নি, আবার চেষ্টা করুন।",
      });
      scheduleFeedbackClear(3500);
    };
    rec.onend = () => {
      if (voiceActiveRef.current) stopVoiceNav();
    };
    try {
      rec.start();
    } catch {
      stopVoiceNav();
    }
  }, [handleVoiceTranscript, scheduleFeedbackClear, stopVoiceNav]);

  // Alt+M shortcut for Voice Search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "m" || e.key === "M")) {
        e.preventDefault();
        toggleVoiceNavigation();
      } else if (e.key === "Escape" && voiceActiveRef.current) {
        stopVoiceNav();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleVoiceNavigation, stopVoiceNav]);

  const q = normalizeVoiceKey(menuQuery);
  const filteredMain = q
    ? mainItems.filter((i) => normalizeVoiceKey(i.label).includes(q))
    : mainItems;
  const filteredSettings = q
    ? settingItems.filter((i) => normalizeVoiceKey(i.label).includes(q))
    : settingItems;
  const filteredStudy = q
    ? studyLinks.filter((i) => normalizeVoiceKey(i.label).includes(q))
    : studyLinks;
  const filteredQuick = q
    ? quickLinks.filter((i) => normalizeVoiceKey(i.label).includes(q))
    : quickLinks;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#051e36] text-white select-none font-sans group/sidebar">
      {/* Brand Header matching TeacherSidebar */}
      <div
        className={`border-b border-[#0b2b4c] flex items-center transition-all ${
          effectiveCollapsed ? "p-3 justify-center" : "p-3.5 sm:p-4 justify-between gap-2"
        }`}
      >
        {!effectiveCollapsed && (
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 no-underline min-w-0 flex-1 overflow-hidden"
            title="নীলফামারী ক্যাডেট একাডেমি শিক্ষার্থী প্যানেল"
          >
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
              <span className="text-[9.5px] font-bold text-yellow-400 tracking-wider uppercase leading-none mt-0.5 truncate">
                {studentName || "শিক্ষার্থী প্যানেল"}
                {classGrade ? ` • শ্রেণি ${classGrade}` : ""}
              </span>
            </div>
          </Link>
        )}
        {mobileOpen ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
            title="মেন্যু বন্ধ করুন"
          >
            <FaXmark className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCollapseToggle}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "প্রসারিত করুন" : "সংকুচিত করুন"}
            className="hidden lg:flex w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 border border-white/10 text-slate-300 hover:text-white items-center justify-center shrink-0 transition cursor-pointer"
          >
            {isCollapsed ? (
              <FiChevronRight size={14} />
            ) : (
              <FiChevronLeft size={14} />
            )}
          </button>
        )}
      </div>

      {/* Scrollable Navigation Sections with teacher-sidebar-scroll */}
      <div
        className={`flex-1 py-4 space-y-5 teacher-sidebar-scroll ${
          effectiveCollapsed ? "px-2" : "px-3.5"
        }`}
        onScroll={(e) => {
          const st = e.currentTarget.scrollTop;
          setShowBottomBar((prev) => (st > 30 ? true : st < 10 ? false : prev));
        }}
      >
        {/* Search Box + Voice Search matching TeacherSidebar */}
        <div className="space-y-1.5">
          {effectiveCollapsed ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={toggleVoiceNavigation}
                title="ভয়েস দিয়ে ট্যাবে যান (Alt + M)"
                aria-label="Voice search student menu"
                className={`w-9 h-9 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                  isVoiceListening
                    ? "bg-red-500 border-red-400 text-white animate-pulse"
                    : "bg-white/10 hover:bg-white/20 border-white/15 text-slate-200 hover:text-white"
                }`}
              >
                <FiMic size={15} />
              </button>
            </div>
          ) : (
          <div className="relative">
            <FiSearch className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={menuQuery}
              onChange={(e) => setMenuQuery(e.target.value)}
              placeholder={
                isVoiceListening
                  ? "শুনছি... মেন্যুর নাম বলুন"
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
                aria-label="Voice search student menu"
                title="মুখে বলে যেকোনো মেন্যুতে যান — শর্টকাট: Alt + M"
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
          )}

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
              <span className="font-semibold">{voiceFeedback.text}</span>
            </div>
          )}
        </div>

        {/* Study & Exams Section (Top) */}
        {filteredStudy.length > 0 && (
          <div className="space-y-1.5">
            {!effectiveCollapsed && (
              <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
                পড়াশোনা ও পরীক্ষা
              </h3>
            )}
            <div className="space-y-1">
              {filteredStudy.map((lnk) => {
                const Icon = lnk.icon;
                const isStudyActive =
                  lnk.href === "/student"
                    ? pathname === "/student"
                    : pathname.startsWith(lnk.href);
                return (
                  <Link
                    key={lnk.href}
                    href={lnk.href}
                    title={lnk.label}
                    onClick={() => {
                      setMenuQuery("");
                      setMobileOpen(false);
                    }}
                    className={`flex items-center ${
                      effectiveCollapsed ? "justify-center px-1.5" : "gap-2.5 px-2.5"
                    } py-2 rounded-lg text-[13px] font-bold transition-all ${
                      isStudyActive
                        ? "bg-[#cbd5e1] text-[#0f172a] shadow-xs"
                        : "text-slate-200 hover:bg-[#072545] hover:text-white"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${
                        isStudyActive
                          ? "border-slate-700/60 bg-[#1e293b] text-white"
                          : "border-[#154673] bg-[#04172e] text-sky-400"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    {!effectiveCollapsed && (
                      <span className="line-clamp-1">{lnk.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Portal Tabs */}
        {filteredMain.length > 0 && (
          <div className="space-y-1.5">
            {!effectiveCollapsed && (
              <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
                আমার ড্যাশবোর্ড
              </h3>
            )}
            <div className="space-y-1">
              {filteredMain.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname.startsWith("/student/account") &&
                  activeTab === item.tab;
                return (
                  <Link
                    key={item.tab}
                    href={`/student/account?tab=${item.tab}`}
                    onClick={() => navigateTab(item.tab)}
                    title={item.label}
                    className={`flex items-center ${
                      effectiveCollapsed ? "justify-center px-1.5" : "gap-2.5 px-2.5"
                    } py-2 rounded-lg text-[13px] font-bold transition-all ${
                      active
                        ? "bg-[#cbd5e1] text-[#0f172a] shadow-xs"
                        : "text-slate-200 hover:bg-[#072545] hover:text-white"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${
                        active
                          ? "border-slate-700/60 bg-[#1e293b] text-white"
                          : "border-[#154673] bg-[#04172e] text-slate-300"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    {!effectiveCollapsed && (
                      <span className="line-clamp-1">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Collapsible Account & Settings Dropdown */}
        {filteredSettings.length > 0 && (
          <div className="space-y-1.5">
            {!effectiveCollapsed && (
              <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
                সেটিংস
              </h3>
            )}
            <button
              type="button"
              title="অ্যাকাউন্ট ও সেটিংস"
              onClick={() => {
                if (effectiveCollapsed) {
                  setIsCollapsed(false);
                  try {
                    localStorage.setItem("sn_student_sidebar_collapsed", "0");
                  } catch {}
                  setSettingsOpen(true);
                } else {
                  setSettingsOpen((v) => !v);
                }
              }}
              aria-expanded={(settingsOpen || Boolean(q)) && !effectiveCollapsed}
              className={`w-full flex items-center ${
                effectiveCollapsed ? "justify-center px-1.5" : "justify-between px-2.5"
              } py-2 rounded-lg text-[13px] font-bold text-slate-200 hover:bg-[#072545] hover:text-white transition-all cursor-pointer`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md border border-[#154673] bg-[#04172e] text-slate-300 flex items-center justify-center shrink-0">
                  <FaGear className="w-3.5 h-3.5" />
                </div>
                {!effectiveCollapsed && (
                  <span className="line-clamp-1">অ্যাকাউন্ট ও সেটিংস</span>
                )}
              </div>
              {!effectiveCollapsed && (
                <FiChevronDown
                  size={14}
                  className={`transition-transform duration-300 ease-out ${
                    settingsOpen || q ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            <div
              className={`grid transition-all duration-300 ease-in-out ${
                (settingsOpen || Boolean(q)) && !effectiveCollapsed
                  ? "grid-rows-[1fr] opacity-100 mt-1"
                  : "grid-rows-[0fr] opacity-0 pointer-events-none"
              }`}
            >
              <div className="overflow-hidden">
                <div className="ml-3 pl-3 border-l border-[#154673] space-y-1">
                  {filteredSettings.map((sub) => {
                    const SubIcon = sub.icon;
                    const isSubActive =
                      pathname.startsWith("/student/account") &&
                      activeTab === sub.tab;
                    return (
                      <Link
                        key={sub.tab}
                        href={`/student/account?tab=${sub.tab}`}
                        onClick={() => navigateTab(sub.tab)}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
                          isSubActive
                            ? "bg-[#facc15] text-slate-950 shadow-2xs"
                            : "text-slate-300 hover:bg-[#072545] hover:text-white"
                        }`}
                      >
                        <SubIcon className="w-3 h-3 shrink-0" />
                        <span className="truncate">{sub.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Quick Links Section */}
        {filteredQuick.length > 0 && (
          <div className="space-y-1.5">
            {!effectiveCollapsed && (
              <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
                কুইক লিংক
              </h3>
            )}
            <div className="space-y-1">
              {filteredQuick.map((lnk) => {
                const Icon = lnk.icon;
                return (
                  <Link
                    key={lnk.href}
                    href={lnk.href}
                    title={lnk.label}
                    onClick={() => {
                      setMenuQuery("");
                      setMobileOpen(false);
                    }}
                    className={`flex items-center ${
                      effectiveCollapsed ? "justify-center px-1.5" : "justify-between px-2.5"
                    } py-2 rounded-lg text-[12.5px] font-bold text-slate-300 hover:bg-[#072545] hover:text-white transition-all`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      {!effectiveCollapsed && (
                        <span className="truncate">{lnk.label}</span>
                      )}
                    </span>
                    {!effectiveCollapsed && (
                      <FiExternalLink className="w-3 h-3 text-slate-500 shrink-0" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {filteredMain.length === 0 &&
          filteredSettings.length === 0 &&
          filteredStudy.length === 0 &&
          filteredQuick.length === 0 && (
            <p className="text-[11px] text-slate-400 text-center py-6 px-2">
              কোনো মেন্যু পাওয়া যায়নি
            </p>
          )}
      </div>

      {/* Footer / Switch View - 2 Column Layout & Animated Scroll Reveal matching TeacherSidebar */}
      <div
        className={`bg-[#04172a] overflow-hidden transition-all duration-300 ease-out shrink-0 ${
          showBottomBar
            ? "max-h-[100px] opacity-100 translate-y-0 p-2.5 border-t border-[#0b2b4c]"
            : "max-h-0 opacity-0 translate-y-3 p-0 border-t-0 pointer-events-none"
        }`}
        aria-hidden={!showBottomBar}
      >
        <div
          className={`grid gap-1.5 ${
            effectiveCollapsed ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          <Link
            href="/"
            target="_blank"
            title="ওয়েবসাইটে যান"
            className="inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-[#1e4e7c] font-semibold py-2 px-2 rounded-lg text-[11px] transition"
          >
            <FiExternalLink className="w-3.5 h-3.5 shrink-0" />
            {!effectiveCollapsed && <span>ওয়েবসাইট</span>}
          </Link>

          {status === "authenticated" ? (
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="লগআউট"
              className="inline-flex items-center justify-center gap-1.5 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-2 px-2 rounded-lg text-[11px] transition cursor-pointer shadow-xs"
            >
              <FiLogOut className="w-3.5 h-3.5 shrink-0" />
              {!effectiveCollapsed && <span>লগআউট</span>}
            </button>
          ) : (
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(pathname || "/student/account")}`}
              onClick={() => setMobileOpen(false)}
              title="লগইন করুন"
              className="inline-flex items-center justify-center gap-1.5 bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white font-semibold py-2 px-2 rounded-lg text-[11px] transition shadow-xs"
            >
              <FiLogIn className="w-3.5 h-3.5 shrink-0" />
              {!effectiveCollapsed && <span>লগইন</span>}
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Suspense fallback={null}>
        <StudentSidebarTabSync
          pathname={pathname}
          onTabChange={setActiveTab}
        />
      </Suspense>
      {/* Mobile Animated Backdrop & Slide-in Drawer matching TeacherSidebar */}
      <div
        className={`lg:hidden fixed inset-0 z-50 flex transition-visibility duration-300 ${
          mobileOpen
            ? "visible pointer-events-auto"
            : "invisible pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className={`fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 ease-out ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setMobileOpen(false)}
        />
        <div
          className={`relative w-64 max-w-[80vw] h-full shadow-2xl z-10 transform transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebarContent}
        </div>
      </div>

      {/* Desktop Persistent Sidebar matching TeacherSidebar */}
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 border-r border-[#08223d] shadow-xl z-20 transition-all duration-300 ease-in-out ${
          isCollapsed ? "w-[74px]" : "w-64"
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
