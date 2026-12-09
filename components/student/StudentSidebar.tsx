"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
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
    { href: "/quiz", label: "অনলাইন কুইজ ও মডেল টেস্ট", icon: FaBookOpen },
    { href: "/courses", label: "আমার কোর্সসমূহ", icon: FaGraduationCap },
    { href: "/pdfs", label: "শিট ও হ্যান্ডনোট", icon: FaFilePdf },
    { href: "/results", label: "পরীক্ষার ফলাফল", icon: FaAward },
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
      if (!clean) return;
      const lower = clean.toLowerCase();

      if (lower.includes("পাসওয়ার্ড") || lower.includes("password")) {
        setVoiceFeedback({ type: "success", text: `যাচ্ছি: পাসওয়ার্ড পরিবর্তন` });
        navigateTab("password");
      } else if (lower.includes("2fa") || lower.includes("নিরাপত্তা") || lower.includes("টু ফ্যাক্টর")) {
        setVoiceFeedback({ type: "success", text: `যাচ্ছি: ২FA নিরাপত্তা` });
        navigateTab("2fa");
      } else if (lower.includes("প্রতিষ্ঠান") || lower.includes("ফলাফল")) {
        setVoiceFeedback({ type: "success", text: `যাচ্ছি: প্রতিষ্ঠান ও ফলাফল` });
        navigateTab("institutions");
      } else if (lower.includes("শিক্ষক")) {
        setVoiceFeedback({ type: "success", text: `যাচ্ছি: শিক্ষক হওয়ার আবেদন` });
        navigateTab("become-teacher");
      } else if (lower.includes("প্রোফাইল") || lower.includes("অ্যাকাউন্ট") || lower.includes("ছবি")) {
        setVoiceFeedback({ type: "success", text: `যাচ্ছি: অ্যাকাউন্ট ও ছবি` });
        navigateTab("profile");
      } else if (lower.includes("কুইজ") || lower.includes("quiz")) {
        setMenuQuery("");
        setVoiceFeedback({ type: "success", text: `যাচ্ছি: অনলাইন কুইজ` });
        router.push("/quiz");
      } else if (lower.includes("কোর্স") || lower.includes("course")) {
        setMenuQuery("");
        setVoiceFeedback({ type: "success", text: `যাচ্ছি: আমার কোর্সসমূহ` });
        router.push("/courses");
      } else if (lower.includes("শিট") || lower.includes("pdf")) {
        setMenuQuery("");
        setVoiceFeedback({ type: "success", text: `যাচ্ছি: শিট ও হ্যান্ডনোট` });
        router.push("/pdfs");
      } else {
        setMenuQuery(clean);
        setVoiceFeedback({
          type: "warn",
          text: `"${clean}" ফিল্টার করা হয়েছে`,
        });
      }
      scheduleFeedbackClear(3500);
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

  const q = menuQuery.trim().toLowerCase();
  const filteredMain = q
    ? mainItems.filter((i) => i.label.toLowerCase().includes(q))
    : mainItems;
  const filteredSettings = q
    ? settingItems.filter((i) => i.label.toLowerCase().includes(q))
    : settingItems;
  const filteredStudy = q
    ? studyLinks.filter((i) => i.label.toLowerCase().includes(q))
    : studyLinks;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#051e36] text-white select-none font-sans group/sidebar">
      {/* Brand Header matching TeacherSidebar */}
      <div
        className={`border-b border-[#0b2b4c] flex items-center justify-between transition-all ${
          effectiveCollapsed ? "p-3 justify-center gap-1" : "p-3.5 sm:p-4 gap-2"
        }`}
      >
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-2.5 no-underline min-w-0 overflow-hidden ${
            effectiveCollapsed ? "justify-center" : "flex-1"
          }`}
          title="শিক্ষা নোভা শিক্ষার্থী প্যানেল"
        >
          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center shrink-0 overflow-hidden p-1">
            <img
              src="/icon.png"
              alt="শিক্ষা নোভা"
              className="w-full h-full object-contain"
            />
          </div>
          {!effectiveCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-[13.5px] font-black text-white tracking-tight leading-tight truncate">
                শিক্ষা নোভা
              </span>
              <span className="text-[9.5px] font-bold text-yellow-400 tracking-wider uppercase leading-none mt-0.5 truncate">
                {studentName || "শিক্ষার্থী প্যানেল"}
                {classGrade ? ` • শ্রেণি ${classGrade}` : ""}
              </span>
            </div>
          )}
        </Link>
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

        {/* Learning Quick Links */}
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
          filteredStudy.length === 0 && (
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
              className="inline-flex items-center justify-center gap-1.5 bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white font-semibold py-2 px-2 rounded-lg text-[11px] transition shadow-xs"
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
