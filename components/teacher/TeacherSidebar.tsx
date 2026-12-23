"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { TEACHER_NAV_TARGETS, matchVoiceTarget } from "@/lib/voiceNavigation";
import {
  FaTableCellsLarge,
  FaPlus,
  FaTv,
  FaVideo,
  FaLayerGroup,
  FaDatabase,
  FaListUl,
  FaPenToSquare,
  FaUserGroup,
  FaBuildingColumns,
  FaCalendarDays,
  FaCirclePlay,
  FaKey,
  FaSquareCheck,
  FaFileShield,
  FaBookOpen,
  FaAddressBook,
  FaEnvelopeOpenText,
  FaBars,
  FaXmark,
  FaMoneyBillWave,
  FaGear,
  FaUser,
  FaLock,
  FaShieldHalved,
  FaImage,
  FaFilePdf,
  FaCalculator,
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
  FaIdCard,
  FaCertificate,
  FaClock,
  FaFillDrip,
} from "react-icons/fa6";
import {
  FiExternalLink,
  FiLogOut,
  FiLogIn,
  FiSearch,
  FiMic,
  FiX,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { signOut, useSession } from "next-auth/react";

interface TeacherSidebarProps {
  institutionName?: string;
}

function TeacherSidebarTabSync({
  pathname,
  onTabChange,
  onAccountRoute,
}: {
  pathname: string;
  onTabChange: (tab: string) => void;
  onAccountRoute: () => void;
}) {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  useEffect(() => {
    onTabChange(tab || "");
    if (pathname.startsWith("/teacher/account")) {
      onAccountRoute();
      onTabChange(tab || "profile");
    }
  }, [pathname, tab, onTabChange, onAccountRoute]);
  return null;
}

export default function TeacherSidebar({
  institutionName,
}: TeacherSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(
    pathname.startsWith("/teacher/account")
  );
  const [toolsOpen, setToolsOpen] = useState(
    pathname.startsWith("/teacher/pdf-tools") || pathname.startsWith("/tools")
  );
  const [activeAccountTab, setActiveAccountTab] = useState("profile");
  const [showBottomBar, setShowBottomBar] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sn_teacher_sidebar_collapsed");
      if (saved === "1") setIsCollapsed(true);
    } catch {}
  }, []);

  const handleCollapseToggle = useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("sn_teacher_sidebar_collapsed", next ? "1" : "0");
      } catch {}
      return next;
    });
  }, []);

  const effectiveCollapsed = isCollapsed && !mobileOpen;

  useEffect(() => {
    if (pathname.startsWith("/teacher/account")) {
      setSettingsOpen(true);
    }
    if (pathname.startsWith("/teacher/pdf-tools") || pathname.startsWith("/tools")) {
      setToolsOpen(true);
    }
    try {
      const sp = new URLSearchParams(window.location.search);
      setActiveAccountTab(sp.get("tab") || "profile");
    } catch {}
  }, [pathname]);
  const [menuQuery, setMenuQuery] = useState("");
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

  interface TeacherMenuItem {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    exact?: boolean;
    isSpecialGreen?: boolean;
    badge?: string;
  }

  const menuSections: { groupTitle: string; items: TeacherMenuItem[] }[] = [
    {
      groupTitle: "সার্বিক চিত্র",
      items: [
        {
          name: "ড্যাশবোর্ড",
          href: "/dashboard/teacher",
          icon: FaTableCellsLarge,
          exact: true,
        },
        {
          name: "১ ক্লিকে প্রশ্ন তৈরী",
          href: "/dashboard/teacher?tab=new-question",
          icon: FaPlus,
        },
        {
          name: "স্মার্টবোর্ড",
          href: "/dashboard/teacher?tab=smartboard",
          icon: FaTv,
        },
        {
          name: "টিউটোরিয়াল",
          href: "/dashboard/teacher?tab=tutorials",
          icon: FaVideo,
        },
        {
          name: "প্রশ্নব্যাংক",
          href: "/dashboard/teacher?tab=question-bank",
          icon: FaLayerGroup,
          badge: "Upcoming",
        },
      ],
    },
    {
      groupTitle: "ব্যবস্থাপনা",
      items: [
        {
          name: "পার্সোনাল ডেটাবেজ",
          href: "/dashboard/teacher?tab=personal-database",
          icon: FaDatabase,
          isSpecialGreen: true,
          badge: "NEW",
        },
        {
          name: "আমার তৈরী প্রশ্ন",
          href: "/dashboard/teacher?tab=my-questions",
          icon: FaListUl,
        },
        {
          name: "রুটিন মেকার",
          href: "/dashboard/teacher?tab=routine",
          icon: FaCalendarDays,
        },
        {
          name: "অনলাইন পরীক্ষা",
          href: "/dashboard/teacher?tab=exams",
          icon: FaPenToSquare,
        },
        {
          name: "শিক্ষার্থী",
          href: "/dashboard/teacher?tab=students",
          icon: FaUserGroup,
        },
        {
          name: "শ্রেণি ফি ও রিসিট",
          href: "/dashboard/teacher?tab=fees",
          icon: FaMoneyBillWave,
        },
      ],
    },
    {
      groupTitle: "প্রতিষ্ঠান সংক্রান্ত",
      items: [
        {
          name: "আমার প্রতিষ্ঠান",
          href: "/teacher/institution",
          icon: FaBuildingColumns,
        },
        {
          name: "আমার হাজিরা, ছুটি ও বেতন",
          href: "/dashboard/teacher?tab=my-hr",
          icon: FaMoneyBillWave,
        },
      ],
    },
    {
      groupTitle: "OMR সংক্রান্ত",
      items: [
        {
          name: "OMR টিউটোরিয়াল",
          href: "/dashboard/teacher?tab=omr-tutorial",
          icon: FaCirclePlay,
        },
        {
          name: "OMR তৈরী",
          href: "/dashboard/teacher?tab=omr",
          icon: FaListUl,
          exact: true,
        },
        {
          name: "OMR টোকেন",
          href: "/dashboard/teacher?tab=omr-tokens",
          icon: FaKey,
        },
        {
          name: "OMR মূল্যায়ন",
          href: "/dashboard/teacher?tab=omr-evaluate",
          icon: FaSquareCheck,
        },
      ],
    },
    {
      groupTitle: "হেল্প লাইন",
      items: [
        {
          name: "যোগাযোগ",
          href: "/contact-us",
          icon: FaAddressBook,
        },
        {
          name: "মতামত",
          href: "/contact-us?tab=feedback",
          icon: FaEnvelopeOpenText,
        },
      ],
    },
  ];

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

      const teacherTargets = [
        ...TEACHER_NAV_TARGETS,
        {
          id: "tch-contact",
          title: "যোগাযোগ ও হেল্পলাইন",
          shortLabel: "যোগাযোগ",
          subtitle: "হেল্পলাইন",
          categoryLabel: "হেল্প লাইন",
          href: "/contact-us",
          scope: "TEACHER" as const,
          aliases: ["যোগাযোগ", "হেল্পলাইন", "কন্টাক্ট", "contact", "helpline"],
        },
      ];

      const { best, bestScore } = matchVoiceTarget(
        trimmed,
        teacherTargets,
        "TEACHER",
      );

      if (best && bestScore >= 46) {
        setMenuQuery("");
        setMobileOpen(false);
        router.push(best.href);
        setVoiceFeedback({
          type: "success",
          text: `✓ "${trimmed}" → ${best.shortLabel}`,
        });
        scheduleFeedbackClear(3000);
        toast.success(`🎙️ ${best.title} ওপেন করা হয়েছে`);
        return;
      }

      if (best && bestScore >= 26) {
        setVoiceFeedback({
          type: "warn",
          text: `"${trimmed}" স্পষ্ট বোঝা যায়নি—আপনি কি "${best.shortLabel}" যেতে চান? আবার বলুন বা নিচে ক্লিক করুন।`,
          suggestedHref: best.href,
          suggestedLabel: best.shortLabel,
        });
        scheduleFeedbackClear(9000);
        return;
      }

      setVoiceFeedback({
        type: "error",
        text: `"${trimmed}" নামে বা সম্পর্কিত কোনো মেন্যু পাওয়া যায়নি। আবার বলুন।`,
      });
      scheduleFeedbackClear(7000);
    },
    [router, scheduleFeedbackClear],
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
        text: "শুনছি... মেন্যুর নাম বলুন (যেমন: রুটিন মেকার, নতুন প্রশ্ন, OMR মূল্যায়ন)",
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
        text: "রেকর্ড হচ্ছে... মেন্যুর নাম বলে মাইকে ট্যাপ করুন",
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
        form.append("audio", blob, "teacher_nav.webm");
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
  }, [handleVoiceCommandText, scheduleFeedbackClear, stopVoiceNav]);

  // Global keyboard shortcut to toggle Teacher Voice Mic: Alt+M (or Ctrl+. / Cmd+.) & Esc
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
    const handleOpen = () => setMobileOpen(true);
    window.addEventListener("open-teacher-sidebar", handleOpen);
    return () => window.removeEventListener("open-teacher-sidebar", handleOpen);
  }, []);

  useEffect(() => {
    return () => {
      stopVoiceNav();
      if (voiceClearTimerRef.current) clearTimeout(voiceClearTimerRef.current);
    };
  }, [stopVoiceNav]);

  const normalizedQuery = menuQuery.normalize("NFC").trim().toLowerCase();
  const filteredSections = menuSections
    .map((sec) => ({
      ...sec,
      items: sec.items.filter((item) => {
        if (!normalizedQuery) return true;
        if (item.name.normalize("NFC").toLowerCase().includes(normalizedQuery)) return true;
        const navMeta = TEACHER_NAV_TARGETS.find((t) => t.href === item.href);
        if (
          navMeta &&
          (navMeta.title.normalize("NFC").toLowerCase().includes(normalizedQuery) ||
            navMeta.aliases.some((a) =>
              a.normalize("NFC").toLowerCase().includes(normalizedQuery),
            ))
        ) {
          return true;
        }
        return false;
      }),
    }))
    .filter((sec) => sec.items.length > 0);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#051e36] text-white select-none font-sans group/sidebar">
      {/* Brand Header matching Admin Sidebar Logo Style */}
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
            title="নীলফামারী ক্যাডেট একাডেমি শিক্ষক প্যানেল"
          >
            {/* icon.png Brand Icon in white rounded box */}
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
                শিক্ষক প্যানেল
              </span>
            </div>
          </Link>
        )}
        {mobileOpen ? (
          <button
            onClick={() => setMobileOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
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

      {/* Navigation Sections matching screenshot 1 & 2 */}
      <div
        className={`flex-1 py-4 space-y-5 teacher-sidebar-scroll ${
          effectiveCollapsed ? "px-2" : "px-3.5"
        }`}
        onScroll={(e) => {
          const st = e.currentTarget.scrollTop;
          setShowBottomBar((prev) => (st > 30 ? true : st < 10 ? false : prev));
        }}
      >
        {/* Teacher Sidebar Search + Voice Navigation (Matching Admin Sidebar) */}
        <div className="space-y-1.5">
          {effectiveCollapsed ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={toggleVoiceNavigation}
                title="ভয়েস দিয়ে ট্যাবে যান (Alt + M)"
                aria-label="Voice search teacher menu"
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
                aria-label={
                  isVoiceListening
                    ? "Stop voice navigation"
                    : "Voice search teacher menu"
                }
                title={
                  isVoiceListening
                    ? "শোনা থামান (Alt + M / Esc)"
                    : "মুখে বলে যেকোনো মেন্যুতে যান — শর্টকাট: Alt + M"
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
                  {voiceFeedback.suggestedHref && (
                    <button
                      type="button"
                      onClick={() => {
                        const href = voiceFeedback.suggestedHref!;
                        const label = voiceFeedback.suggestedLabel || "পেইজ";
                        setVoiceFeedback(null);
                        setMenuQuery("");
                        setMobileOpen(false);
                        router.push(href);
                        toast.success(`🎙️ ${label} ওপেন করা হয়েছে`);
                      }}
                      className="px-2 py-0.5 rounded bg-emerald-500/30 hover:bg-emerald-500/45 border border-emerald-300/40 text-white font-bold text-[10.5px] cursor-pointer transition"
                    >
                      → {voiceFeedback.suggestedLabel} যান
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

        {filteredSections.length === 0 ? (
          <p className="text-[11px] text-slate-400 text-center py-6 px-2">
            কোনো মেন্যু পাওয়া যায়নি
          </p>
        ) : (
          <>
          {filteredSections.map((sec, sIdx) => (
            <div key={sIdx} className="space-y-1.5">
              {/* Category Title: Bold white Bengali text matching screenshot */}
              {!effectiveCollapsed && (
                <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
                  {sec.groupTitle}
                </h3>
              )}

              <div className="space-y-1">
                {sec.items.map((item, iIdx) => {
                  const Icon = item.icon;
                  const itemTab = item.href.includes("?tab=")
                    ? item.href.split("?tab=")[1]
                    : null;
                  const isActive = itemTab
                    ? pathname === "/dashboard/teacher" && activeAccountTab === itemTab
                    : item.exact
                    ? pathname === item.href && !activeAccountTab
                    : pathname === item.href ||
                      (item.href !== "/teacher" &&
                        item.href !== "/dashboard/teacher" &&
                        pathname.startsWith(item.href));

                  const handleItemClick = () => {
                    setMenuQuery("");
                    setMobileOpen(false);
                  };

                  // Special Green style for 'পার্সোনাল ডেটাবেজ'
                  if (item.isSpecialGreen) {
                    return (
                      <Link
                        key={iIdx}
                        href={item.href}
                        onClick={handleItemClick}
                        title={item.name}
                        className={`flex items-center ${
                          effectiveCollapsed ? "justify-center px-1.5" : "justify-between px-2.5"
                        } py-2 rounded-lg text-[13px] font-bold border transition-all ${
                          isActive
                            ? "bg-[#cbd5e1] text-[#0f172a] border-white"
                            : "border-[#154673] bg-[#072545]/70 text-white hover:bg-[#0a2e54]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-md bg-[#facc15] text-white flex items-center justify-center shadow-xs shrink-0">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          {!effectiveCollapsed && (
                            <span className="line-clamp-1">{item.name}</span>
                          )}
                        </div>
                        {!effectiveCollapsed && (
                          <span className="text-[10px] font-black bg-[#eab308] text-slate-950 px-2 py-0.5 rounded-md shadow-2xs">
                            NEW
                          </span>
                        )}
                      </Link>
                    );
                  }

                  // Active Item style matching Screenshot:
                  // Soft light grayish/blue container with dark text
                  if (isActive) {
                    return (
                      <Link
                        key={iIdx}
                        href={item.href}
                        onClick={handleItemClick}
                        title={item.name}
                        className={`flex items-center ${
                          effectiveCollapsed ? "justify-center px-1.5" : "justify-between px-2.5"
                        } py-2 rounded-lg text-[13px] font-bold bg-[#cbd5e1] text-[#0f172a] shadow-xs transition-all`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-md border border-slate-700/60 bg-[#1e293b] text-white flex items-center justify-center shrink-0">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          {!effectiveCollapsed && (
                            <span className="line-clamp-1">{item.name}</span>
                          )}
                        </div>
                        {!effectiveCollapsed && item.badge && (
                          <span className="text-[9px] font-black bg-emerald-500 text-white px-1.5 py-0.5 rounded">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  }

                  // Inactive Items matching Screenshot:
                  // White text with thin outline square boxes for icons
                  return (
                    <Link
                      key={iIdx}
                      href={item.href}
                      onClick={handleItemClick}
                      title={item.name}
                      className={`flex items-center ${
                        effectiveCollapsed ? "justify-center px-1.5" : "justify-between px-2.5"
                      } py-2 rounded-lg text-[13px] font-medium text-white hover:bg-white/10 transition-colors`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md border border-[#3b6088] flex items-center justify-center text-white shrink-0">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        {!effectiveCollapsed && (
                          <span className="line-clamp-1">{item.name}</span>
                        )}
                      </div>
                      {!effectiveCollapsed && item.badge && (
                        <span className="text-[9px] font-black bg-emerald-500/90 text-white px-1.5 py-0.5 rounded">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Collapsible টুলস (Tools) Dropdown */}
          {(() => {
            const toolItems = [
              {
                name: "PDF Protect",
                href: "/dashboard/teacher?tab=pdf-protect",
                icon: FaFileShield,
              },
              {
                name: "PDF to Booklet",
                href: "/dashboard/teacher?tab=pdf-booklet",
                icon: FaBookOpen,
              },
              {
                name: "ছবি ও স্বাক্ষর রিসাইজার",
                href: "/tools/photo-resizer",
                icon: FaImage,
              },
              {
                name: "Image to PDF, Merge ও Compress",
                href: "/tools/pdf-utility",
                icon: FaFilePdf,
              },
              {
                name: "SSC / HSC / দাখিল GPA ক্যালকুলেটর",
                href: "/tools/gpa-calculator",
                icon: FaCalculator,
              },
              {
                name: "Split PDF (পৃষ্ঠা আলাদা)",
                href: "/tools/pdf-split",
                icon: FaScissors,
              },
              {
                name: "PDF to JPG কনভার্টার",
                href: "/tools/pdf-to-image",
                icon: FaImage,
              },
              {
                name: "বয়স ক্যালকুলেটর",
                href: "/tools/age-calculator",
                icon: FaCalendarDays,
              },
              {
                name: "Word & Character Counter",
                href: "/tools/word-counter",
                icon: FaFont,
              },
              {
                name: "ডকুমেন্ট স্ক্যানার",
                href: "/tools/document-scanner",
                icon: FaWandMagicSparkles,
              },
              {
                name: "পরীক্ষার সিট প্ল্যান মেকার",
                href: "/tools/seat-plan",
                icon: FaChair,
              },
              {
                name: "মেধাক্রম / Rank Sorter",
                href: "/tools/rank-sorter",
                icon: FaListOl,
              },
              {
                name: "QR Code জেনারেটর",
                href: "/tools/qr-generator",
                icon: FaQrcode,
              },
              {
                name: "BMI ক্যালকুলেটর",
                href: "/tools/bmi-calculator",
                icon: FaHeartPulse,
              },
              {
                name: "অ্যাসাইনমেন্ট কভার পেজ",
                href: "/tools/cover-page-maker",
                icon: FaFileLines,
              },
              {
                name: "বিজয় ↔ ইউনিকোড",
                href: "/tools/bijoy-unicode",
                icon: FaArrowsLeftRight,
              },
              {
                name: "ইউনিট কনভার্টার ও সলভার",
                href: "/tools/unit-converter",
                icon: FaFlask,
              },
              {
                name: "Study Flashcards",
                href: "/tools/flashcards",
                icon: FaLayerGroup,
              },
              {
                name: "প্রবেশপত্র জেনারেটর",
                href: "/tools/admit-card",
                icon: FaIdCard,
              },
              {
                name: "প্রত্যয়নপত্র মেকার",
                href: "/tools/certificate-maker",
                icon: FaCertificate,
              },
              {
                name: "এক্সাম হল টাইমার",
                href: "/tools/exam-timer",
                icon: FaClock,
              },
              {
                name: "ছবির ব্যাকগ্রাউন্ড চেঞ্জার",
                href: "/tools/photo-bg",
                icon: FaFillDrip,
              },
              {
                name: "এআই ম্যাথ সলভার",
                href: "/tools/ai-math-solver",
                icon: FaWandMagicSparkles,
              },
              {
                name: "ইকুয়েশন সলভার",
                href: "/tools/equation-solver",
                icon: FaCalculator,
              },
              {
                name: "সায়েন্স ক্যালকুলেটর",
                href: "/tools/science-calculator",
                icon: FaFlask,
              },
              {
                name: "গ্রামার চেকার",
                href: "/tools/grammar-checker",
                icon: FaFont,
              },
              {
                name: "ভোকাবুলারি বিল্ডার",
                href: "/tools/vocabulary-builder",
                icon: FaBookOpen,
              },
              {
                name: "MCQ জেনারেটর",
                href: "/tools/mcq-generator",
                icon: FaListOl,
              },
              {
                name: "স্টাডি প্ল্যানার",
                href: "/tools/study-planner",
                icon: FaCalendarDays,
              },
              {
                name: "পিডিএফ ট্রান্সলেটর",
                href: "/tools/pdf-translator",
                icon: FaArrowsLeftRight,
              },
              {
                name: "টেক্সট টু স্পিচ",
                href: "/tools/text-to-speech",
                icon: FaWandMagicSparkles,
              },
              {
                name: "ক্যারিয়ার গাইড",
                href: "/tools/career-guide",
                icon: FaCertificate,
              },
              {
                name: "এআই স্টাডি অ্যাসিস্ট্যান্ট",
                href: "/tools/ai-study-assistant",
                icon: FaWandMagicSparkles,
              },
              {
                name: "অ্যাসাইনমেন্ট হেল্পার",
                href: "/tools/assignment-helper",
                icon: FaFileLines,
              },
            ].filter((t) => {
              if (!normalizedQuery) return true;
              if (t.name.normalize("NFC").toLowerCase().includes(normalizedQuery))
                return true;
              const navMeta = TEACHER_NAV_TARGETS.find((m) => m.href === t.href);
              return Boolean(
                navMeta &&
                  (navMeta.title.normalize("NFC").toLowerCase().includes(normalizedQuery) ||
                    navMeta.aliases.some((a) =>
                      a.normalize("NFC").toLowerCase().includes(normalizedQuery)
                    ))
              );
            });
            if (toolItems.length === 0) return null;
            const isToolsActive =
              pathname.startsWith("/teacher/pdf-tools") ||
              pathname.startsWith("/tools");
            const isExpanded = (toolsOpen || Boolean(normalizedQuery)) && !effectiveCollapsed;

            return (
              <div className="space-y-1.5 pt-1">
                {!effectiveCollapsed && (
                  <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
                    টুলস
                  </h3>
                )}
                <button
                  type="button"
                  title="টুলস"
                  onClick={() => {
                    if (effectiveCollapsed) {
                      setIsCollapsed(false);
                      try {
                        localStorage.setItem("sn_teacher_sidebar_collapsed", "0");
                      } catch {}
                      setToolsOpen(true);
                    } else {
                      setToolsOpen((v) => !v);
                    }
                  }}
                  aria-expanded={isExpanded}
                  className={`w-full flex items-center ${
                    effectiveCollapsed ? "justify-center px-1.5" : "justify-between px-2.5"
                  } py-2 rounded-lg text-[13px] font-bold transition-all cursor-pointer ${
                    isToolsActive
                      ? "bg-[#cbd5e1] text-[#0f172a] shadow-xs"
                      : "text-slate-200 hover:bg-[#072545] hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${
                        isToolsActive
                          ? "border-slate-700/60 bg-[#1e293b] text-white"
                          : "border-[#154673] bg-[#04172e] text-slate-300"
                      }`}
                    >
                      <FaFileShield className="w-3.5 h-3.5" />
                    </div>
                    {!effectiveCollapsed && (
                      <span className="line-clamp-1">টুলস</span>
                    )}
                  </div>
                  {!effectiveCollapsed && (
                    <FiChevronDown
                      size={14}
                      className={`transition-transform duration-300 ease-out ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </button>

                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isExpanded
                      ? "grid-rows-[1fr] opacity-100 mt-1"
                      : "grid-rows-[0fr] opacity-0 pointer-events-none"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="ml-3 pl-3 border-l border-[#154673] space-y-1 max-h-[42vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      {toolItems.map((sub) => {
                        const SubIcon = sub.icon;
                        const isSubActive = pathname.startsWith(sub.href);
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => {
                              setMenuQuery("");
                              setMobileOpen(false);
                            }}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
                              isSubActive
                                ? "bg-[#facc15] text-slate-950 shadow-2xs"
                                : "text-slate-300 hover:bg-[#072545] hover:text-white"
                            }`}
                          >
                            <SubIcon className="w-3 h-3 shrink-0" />
                            <span className="truncate">{sub.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Collapsible Account & Settings Dropdown */}
          <div className="space-y-1.5 pt-1">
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
                    localStorage.setItem("sn_teacher_sidebar_collapsed", "0");
                  } catch {}
                  setSettingsOpen(true);
                } else {
                  setSettingsOpen((v) => !v);
                }
              }}
              aria-expanded={settingsOpen && !effectiveCollapsed}
              className={`w-full flex items-center ${
                effectiveCollapsed ? "justify-center px-1.5" : "justify-between px-2.5"
              } py-2 rounded-lg text-[13px] font-bold transition-all cursor-pointer ${
                pathname.startsWith("/teacher/account")
                  ? "bg-[#cbd5e1] text-[#0f172a] shadow-xs"
                  : "text-slate-200 hover:bg-[#072545] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${
                    pathname.startsWith("/teacher/account")
                      ? "border-slate-700/60 bg-[#1e293b] text-white"
                      : "border-[#154673] bg-[#04172e] text-slate-300"
                  }`}
                >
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
                    settingsOpen ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            <div
              className={`grid transition-all duration-300 ease-in-out ${
                settingsOpen && !effectiveCollapsed
                  ? "grid-rows-[1fr] opacity-100 mt-1"
                  : "grid-rows-[0fr] opacity-0 pointer-events-none"
              }`}
            >
              <div className="overflow-hidden">
                <div className="ml-3 pl-3 border-l border-[#154673] space-y-1">
                  {[
                    {
                      tab: "profile",
                      label: "অ্যাকাউন্ট ও ছবি",
                      icon: FaUser,
                    },
                    {
                      tab: "password",
                      label: "পাসওয়ার্ড পরিবর্তন",
                      icon: FaLock,
                    },
                    {
                      tab: "2fa",
                      label: "২FA নিরাপত্তা",
                      icon: FaShieldHalved,
                    },
                    {
                      tab: "institution",
                      label: "প্রতিষ্ঠান ও প্ল্যান",
                      icon: FaBuildingColumns,
                    },
                  ].map((sub) => {
                    const SubIcon = sub.icon;
                    const isSubActive =
                      pathname.startsWith("/teacher/account") &&
                      activeAccountTab === sub.tab;
                    return (
                      <Link
                        key={sub.tab}
                        href={`/teacher/account?tab=${sub.tab}`}
                        onClick={() => {
                          setActiveAccountTab(sub.tab);
                          setMenuQuery("");
                          setMobileOpen(false);
                          try {
                            window.dispatchEvent(
                              new CustomEvent("teacher-account-tab", {
                                detail: sub.tab,
                              })
                            );
                          } catch {}
                        }}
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
          </>
        )}
      </div>

      {/* Footer / Switch View - 2 Column Layout & Animated Scroll Reveal */}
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
              href={`/login?callbackUrl=${encodeURIComponent(pathname || "/teacher")}`}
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
        <TeacherSidebarTabSync
          pathname={pathname}
          onTabChange={setActiveAccountTab}
          onAccountRoute={() => setSettingsOpen(true)}
        />
      </Suspense>
      {/* Mobile Animated Backdrop & Slide-in Drawer */}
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

      {/* Desktop Persistent Sidebar */}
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

export function TeacherMobileMenuButton() {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new CustomEvent("open-teacher-sidebar"))
      }
      className="lg:hidden p-2 text-slate-950 shadow-xs transition active:scale-95 shrink-0 cursor-pointer"
      aria-label="মেনু খুলুন"
      title="মেনু খুলুন"
    >
      <FaBars className="w-4 h-4" />
    </button>
  );
}
