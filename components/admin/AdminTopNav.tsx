"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { confirmSignOut } from "@/lib/logout";
import { AdminTab, AdminProfileInfo } from "@/components/admin/AdminSidebar";
import {
  FiSearch,
  FiGrid,
  FiHelpCircle,
  FiBell,
  FiPlus,
  FiMaximize,
  FiMinimize,
  FiExternalLink,
  FiCheck,
  FiX,
  FiLayers,
  FiUser,
  FiLogOut,
  FiChevronRight,
  FiCopy,
  FiBook,
  FiFileText,
  FiAward,
  FiMessageSquare,
  FiSettings,
  FiMenu,
} from "react-icons/fi";
import { FaVolumeHigh, FaVolumeXmark } from "react-icons/fa6";
import { TbCashBanknote } from "react-icons/tb";

export interface RouteMeta {
  title: string;
  category: string;
}

export const ADMIN_TAB_META: Record<AdminTab, RouteMeta> = {
  dashboard: { title: "Dashboard", category: "Core" },
  banners: { title: "Banners Slider", category: "Marketing" },
  courses: { title: "Course Management", category: "Academics" },
  achievers: { title: "Achievers", category: "Social Proof" },
  purchases: { title: "Sheet Payments", category: "Accounting" },
  coachingFees: { title: "Coaching Fees", category: "Accounting" },
  addPdf: { title: "PDF Materials", category: "Content" },
  mcqQuiz: { title: "Online Quiz & MCQ", category: "Exam" },
  questionBank: { title: "Question Bank (Bulk Upload)", category: "Exam" },
  addResult: { title: "Exam Results", category: "Exam" },
  gallery: { title: "Photo Gallery", category: "Media" },
  notices: { title: "Notice Board", category: "Communication" },
  students: { title: "Student Database", category: "Records" },
  users: { title: "User Management", category: "Security" },
  teachers: { title: "Teachers & Institutes", category: "Teacher Portal" },
  subjects: { title: "NCTB Books & Subjects", category: "Academics" },
  attendance: { title: "Daily Attendance", category: "Academics" },
  sms: { title: "Bulk SMS Center", category: "Communication" },
  visitors: { title: "Visitors & IP Track", category: "Security" },
  liveChat: { title: "Live Chat & AI", category: "Support" },
  inquiries: { title: "Contact Inquiries", category: "Support" },
  contentAnalytics: { title: "Content & Search Analytics", category: "Analytics" },
  reminders: { title: "Auto Trial & Due Reminders", category: "Automation" },
  appearance: { title: "Theme & Font Studio", category: "Design" },
  settings: { title: "Admin Settings", category: "System" },
  schoolAdmission: { title: "Online Admission", category: "School ERP" },
  schoolStudents: { title: "Students, ID & Certificates", category: "School ERP" },
  schoolTeachers: { title: "Teachers, Attendance & Payroll", category: "School ERP" },
  schoolExams: { title: "Exams, Seat Plan & Marksheet", category: "School ERP" },
  schoolFees: { title: "Fees, Receipts & Ledger", category: "School ERP" },
};

interface AdminTopNavProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  pendingCount: number;
  feePendingCount: number;
  totalRevenue: number;
  adminProfile: AdminProfileInfo;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenMobileMenu: () => void;
  onOpenCommandPalette: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function AdminTopNav({
  activeTab,
  onSelectTab,
  pendingCount,
  feePendingCount,
  totalRevenue,
  adminProfile,
  isFullscreen,
  onToggleFullscreen,
  onOpenMobileMenu,
  onOpenCommandPalette,
  soundEnabled,
  onToggleSound,
}: AdminTopNavProps) {
  const [activeDropdown, setActiveDropdown] = useState<
    "grid" | "notifications" | "plus" | "profile" | null
  >(null);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState<boolean>(false);
  const [notifFilter, setNotifFilter] = useState<"all" | "purchases" | "fees">(
    "all",
  );
  const [dismissedNotifs, setDismissedNotifs] = useState<boolean>(false);
  const [emailCopied, setEmailCopied] = useState<boolean>(false);

  const navRef = useRef<HTMLElement>(null);
  const gKeyTimerRef = useRef<NodeJS.Timeout | null>(null);
  const gKeyPressedRef = useRef<boolean>(false);

  const currentTabMeta = ADMIN_TAB_META[activeTab] || {
    title: "Console",
    category: "Admin",
  };

  const totalAlerts = dismissedNotifs ? 0 : pendingCount + feePendingCount;

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Global Keyboard Shortcuts (Ctrl+K, ?, G+Key Navigation)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      const isInput =
        activeTag === "input" ||
        activeTag === "textarea" ||
        (document.activeElement as HTMLElement)?.isContentEditable;

      if (e.key === "Escape") {
        setActiveDropdown(null);
        setShortcutsModalOpen(false);
        return;
      }

      if (isInput) return;

      // '?' opens shortcuts cheat sheet
      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setShortcutsModalOpen((prev) => !prev);
        return;
      }

      // 'G' then [Key] rapid linear navigation
      if (e.key.toLowerCase() === "g") {
        gKeyPressedRef.current = true;
        if (gKeyTimerRef.current) clearTimeout(gKeyTimerRef.current);
        gKeyTimerRef.current = setTimeout(() => {
          gKeyPressedRef.current = false;
        }, 1200);
        return;
      }

      if (gKeyPressedRef.current) {
        gKeyPressedRef.current = false;
        const key = e.key.toLowerCase();
        const keyMap: Record<string, AdminTab> = {
          d: "dashboard",
          p: "purchases",
          f: "coachingFees",
          b: "addPdf",
          q: "mcqQuiz",
          r: "addResult",
          n: "notices",
          s: "subjects",
          a: "attendance",
          m: "sms",
          v: "visitors",
          l: "liveChat",
          i: "inquiries",
          u: "users",
          t: "teachers",
          g: "appearance",
          c: "settings",
        };
        if (keyMap[key]) {
          e.preventDefault();
          onSelectTab(keyMap[key]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSelectTab]);

  const toggleDropdown = (
    name: "grid" | "notifications" | "plus" | "profile",
  ) => {
    setActiveDropdown((prev) => (prev === name ? null : name));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(adminProfile.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {}
  };

  return (
    <>
      <header
        ref={navRef}
        style={{
          height: 52,
          minHeight: 52,
          maxHeight: 52,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 18px",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderBottom: "1px solid #e2e8f0",
          boxShadow: "0 2px 10px -2px rgba(0, 0, 0, 0.03)",
          transition: "all 0.2s ease",
          zIndex: 80,
          position: "sticky",
          top: 0,
          width: "100%",
        }}
        className="admin-topnav"
      >
        {/* Left Side: Mobile Hamburger, Breadcrumb & Search Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            minWidth: 0,
          }}
        >
          {/* Mobile Drawer Hamburger Button (Exact MerxoDev style) */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="admin-mobile-menu-btn lg:hidden"
            aria-label="Open mobile navigation drawer"
            title="Open Menu"
          >
            <FiMenu size={18} />
          </button>

          {/* Breadcrumb Navigation Indicator */}
          <div className="admin-topnav-breadcrumb hidden md:flex items-center gap-1.5 text-[12.5px] font-medium pr-3 border-r border-slate-200 shrink-0 whitespace-nowrap text-slate-500">
            <button
              type="button"
              onClick={() => onSelectTab("dashboard")}
              className="text-slate-500 hover:text-slate-900 transition cursor-pointer"
            >
              Admin
            </button>
            <FiChevronRight size={13} className="text-slate-400 opacity-60" />
            <span className="font-bold text-slate-900">
              {currentTabMeta.title}
            </span>
          </div>

          {/* Mobile Page Title display */}
          <div className="md:hidden flex items-center gap-1.5 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#772B91] shrink-0" />
            <h1 className="text-xs font-bold text-slate-800 truncate leading-tight max-w-[130px] sm:max-w-[200px]">
              {currentTabMeta.title}
            </h1>
          </div>

          {/* Search Button matching reference MerxoDev topnav */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="admin-topnav-search-btn hidden sm:flex items-center gap-2.5 h-9 px-3.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-500 hover:text-slate-800 transition text-[13px] cursor-pointer text-left shrink-0 group"
            style={{ width: "clamp(180px, 24vw, 320px)" }}
            title="Search (Ctrl + K)"
          >
            <FiSearch
              size={15}
              className="text-slate-400 group-hover:text-[#C8102E] shrink-0 transition"
            />
            <span className="admin-topnav-search-label flex-1 font-normal truncate">
              Search
            </span>
            <kbd className="admin-topnav-search-kbd text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-600 border border-slate-300 font-mono shrink-0">
              Ctrl + K
            </kbd>
          </button>
        </div>

        {/* Right Side: Revenue, Mobile Search, Fullscreen, Sound, Help, Bell, Plus & Profile */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
          }}
        >
          {/* Revenue Pill (Desktop) */}
          {totalRevenue > 0 && (
            <div
              title="শিট বিক্রয় বাবদ মোট সংগৃহীত আয়"
              className="hidden xl:flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black px-2.5 py-1 rounded-lg shrink-0"
            >
              <TbCashBanknote className="w-4 h-4 text-emerald-600" />
              <span>৳{totalRevenue.toLocaleString("bn-BD")}</span>
            </div>
          )}

          {/* Quick Search Button on Mobile */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="sm:hidden w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
            title="Search"
          >
            <FiSearch size={15} className="text-slate-600" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Full Screen"}
            className="hidden sm:flex w-8 h-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
          >
            {isFullscreen ? (
              <FiMinimize size={16} className="text-sky-600" />
            ) : (
              <FiMaximize size={16} />
            )}
          </button>

          {/* Sound Alerts Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? "Sound Alerts: On" : "Sound Alerts: Muted"}
            className="hidden sm:flex w-8 h-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
          >
            {soundEnabled ? (
              <FaVolumeHigh className="w-3.5 h-3.5 text-slate-600" />
            ) : (
              <FaVolumeXmark className="w-3.5 h-3.5 text-amber-600" />
            )}
          </button>

          {/* Keyboard Shortcuts Help Icon */}
          <button
            type="button"
            onClick={() => setShortcutsModalOpen(true)}
            className="hidden lg:flex w-8 h-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
            title="Keyboard Shortcuts (?)"
          >
            <FiHelpCircle size={16} />
          </button>

          {/* Notifications Center Bell with indicator dot */}
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => {
                toggleDropdown("notifications");
                setDismissedNotifs(false);
              }}
              title="Notifications"
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer relative ${
                activeDropdown === "notifications"
                  ? "bg-slate-200 text-slate-900"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
              }`}
            >
              <FiBell size={16} />
              {/* Alert Indicator Dot */}
              <span
                style={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: totalAlerts > 0 ? "#ef4444" : "#3b82f6",
                  border: "1.5px solid #ffffff",
                }}
              />
            </button>

            {/* Notifications Popover */}
            {activeDropdown === "notifications" && (
              <div
                className="admin-topnav-dropdown-menu"
                style={{
                  position: "absolute",
                  top: 40,
                  right: 0,
                  width: 320,
                  maxWidth: "calc(100vw - 24px)",
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  boxShadow: "0 15px 35px -5px rgba(0,0,0,0.12)",
                  padding: "12px 14px",
                  zIndex: 99,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#0f172a",
                      }}
                    >
                      নোটিফিকেশন
                    </span>
                    {totalAlerts > 0 && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: "1px 6px",
                          borderRadius: 999,
                          background: "#ef4444",
                          color: "#fff",
                        }}
                      >
                        {totalAlerts} new
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDismissedNotifs(true)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--sn-accent, #772B91)",
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    সব পঠিত করুন
                  </button>
                </div>

                {/* Filter tabs */}
                <div
                  style={{
                    display: "flex",
                    gap: 4,
                    marginBottom: 10,
                    padding: 3,
                    borderRadius: 8,
                    background: "#f1f5f9",
                  }}
                >
                  {(["all", "purchases", "fees"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setNotifFilter(f)}
                      style={{
                        flex: 1,
                        background:
                          notifFilter === f ? "#ffffff" : "transparent",
                        border: "none",
                        color: notifFilter === f ? "#0f172a" : "#64748b",
                        fontSize: 11,
                        fontWeight: 600,
                        padding: "4px 0",
                        borderRadius: 6,
                        cursor: "pointer",
                        boxShadow:
                          notifFilter === f
                            ? "0 1px 3px rgba(0,0,0,0.06)"
                            : "none",
                      }}
                    >
                      {f === "all" && "সবগুলো"}
                      {f === "purchases" && `শিট (${pendingCount})`}
                      {f === "fees" && `ফি (${feePendingCount})`}
                    </button>
                  ))}
                </div>

                {/* Notifications list */}
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {(notifFilter === "all" || notifFilter === "purchases") &&
                    pendingCount > 0 && (
                      <div
                        onClick={() => {
                          onSelectTab("purchases");
                          setActiveDropdown(null);
                        }}
                        className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 transition cursor-pointer flex items-start gap-2.5"
                      >
                        <div className="w-7 h-7 rounded-lg bg-amber-200 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                          <TbCashBanknote className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-900 leading-snug">
                            {pendingCount}টি শিট ক্রয় অনুরোধ অপেক্ষমাণ!
                          </p>
                          <p className="text-[10.5px] text-slate-500 mt-0.5">
                            ট্রানজেকশন আইডি যাচাই করে অনুমোদন দিন।
                          </p>
                        </div>
                      </div>
                    )}

                  {(notifFilter === "all" || notifFilter === "fees") &&
                    feePendingCount > 0 && (
                      <div
                        onClick={() => {
                          onSelectTab("coachingFees");
                          setActiveDropdown(null);
                        }}
                        className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/80 transition cursor-pointer flex items-start gap-2.5"
                      >
                        <div className="w-7 h-7 rounded-lg bg-emerald-200 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
                          <FiAward className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-900 leading-snug">
                            {feePendingCount}টি মাসিক ফি জমা পড়েছে!
                          </p>
                          <p className="text-[10.5px] text-slate-500 mt-0.5">
                            পেমেন্ট রসিদ ভেরিফাই করে অনুমোদন করুন।
                          </p>
                        </div>
                      </div>
                    )}

                  {pendingCount === 0 && feePendingCount === 0 && (
                    <div className="py-6 text-center text-slate-400 space-y-1">
                      <FiCheck className="w-6 h-6 mx-auto text-emerald-500" />
                      <p className="text-xs font-bold text-slate-600">
                        সবকিছু আপ-টু-ডেট আছে!
                      </p>
                      <p className="text-[11px] text-slate-400">
                        কোনো অপেক্ষমাণ পেমেন্ট নেই।
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Circular Red Plus Button (MerxoDev style) */}
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => toggleDropdown("plus")}
              title="Quick Add..."
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background:
                  "linear-gradient(135deg, var(--sn-primary, #772B91) 0%, var(--sn-accent, #772B91) 100%)",
                border: "none",
                color: "#ffffff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  "0 2px 10px color-mix(in srgb, var(--sn-accent, #772B91) 35%, transparent)",
                transition: "transform 0.15s ease, box-shadow 0.15s ease",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform = "scale(1.08)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "scale(1)")
              }
            >
              <FiPlus size={16} strokeWidth={2.6} />
            </button>

            {activeDropdown === "plus" && (
              <div
                className="admin-topnav-dropdown-menu"
                style={{
                  position: "absolute",
                  top: 40,
                  right: 0,
                  width: 210,
                  maxWidth: "calc(100vw - 24px)",
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  boxShadow: "0 15px 35px -5px rgba(0,0,0,0.12)",
                  padding: 8,
                  zIndex: 99,
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#64748b",
                    padding: "4px 8px",
                    textTransform: "uppercase",
                  }}
                >
                  Quick Action
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab("subjects");
                    setActiveDropdown(null);
                  }}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiBook size={14} className="text-emerald-600" />
                  <span>নতুন বিষয়/বই যোগ</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab("addResult");
                    setActiveDropdown(null);
                  }}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiAward size={14} className="text-amber-600" />
                  <span>রেজাল্ট আপলোড করুন</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab("addPdf");
                    setActiveDropdown(null);
                  }}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiFileText size={14} className="text-sky-600" />
                  <span>নতুন পিডিএফ যুক্ত</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab("mcqQuiz");
                    setActiveDropdown(null);
                  }}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiLayers size={14} className="text-indigo-600" />
                  <span>কুইজ টেস্ট তৈরি করুন</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab("sms");
                    setActiveDropdown(null);
                  }}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiMessageSquare size={14} className="text-purple-600" />
                  <span>এসএমএস পাঠান</span>
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              width: 1,
              height: 18,
              background: "#e2e8f0",
              margin: "0 2px",
            }}
            className="hidden sm:block"
          />

          {/* Admin Avatar & Profile Dropdown (Exact MerxoDev style) */}
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => toggleDropdown("profile")}
              title={`Logged in as ${adminProfile.name}`}
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background:
                  "linear-gradient(135deg, var(--sn-primary, #772B91) 0%, var(--sn-accent, #772B91) 100%)",
                border:
                  "2px solid color-mix(in srgb, var(--sn-accent, #772B91) 25%, white)",
                color: "#ffffff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 700,
                position: "relative",
                padding: 0,
                boxShadow:
                  "0 2px 8px color-mix(in srgb, var(--sn-accent, #772B91) 25%, transparent)",
              }}
            >
              {adminProfile.image ? (
                <img
                  src={adminProfile.image}
                  alt={adminProfile.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                adminProfile.name.charAt(0) || "A"
              )}
              {/* Online Green Status Dot */}
              <span
                style={{
                  position: "absolute",
                  bottom: -1,
                  right: -1,
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#facc15",
                  border: "1.5px solid #ffffff",
                }}
              />
            </button>

            {activeDropdown === "profile" && (
              <div
                className="admin-topnav-dropdown-menu"
                style={{
                  position: "absolute",
                  top: 40,
                  right: 0,
                  width: 250,
                  maxWidth: "calc(100vw - 24px)",
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  boxShadow: "0 15px 35px -5px rgba(0,0,0,0.12)",
                  padding: 12,
                  zIndex: 99,
                }}
              >
                {/* User Info Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    paddingBottom: 10,
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      overflow: "hidden",
                      border: "2px solid color-mix(in srgb, var(--sn-accent, #772B91) 25%, white)",
                      background: "var(--sn-primary, #772B91)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: 14,
                      flexShrink: 0,
                    }}
                  >
                    {adminProfile.image ? (
                      <img
                        src={adminProfile.image}
                        alt={adminProfile.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      adminProfile.name.charAt(0) || "A"
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 truncate">
                      {adminProfile.name}
                    </h4>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      title="কপি করুন"
                      className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 hover:text-[#C8102E] font-mono truncate max-w-full cursor-pointer mt-0.5"
                    >
                      <span className="truncate">{adminProfile.email}</span>
                      {emailCopied ? (
                        <FiCheck
                          size={11}
                          className="text-emerald-600 shrink-0"
                        />
                      ) : (
                        <FiCopy size={11} className="text-slate-400 shrink-0" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Profile Links */}
                <div className="py-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab("settings");
                      setActiveDropdown(null);
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#C8102E] transition cursor-pointer text-left"
                  >
                    <FiSettings size={14} className="text-slate-500" />
                    <span>প্রোফাইল সেটিংস</span>
                  </button>

                  <Link
                    href="/"
                    target="_blank"
                    onClick={() => setActiveDropdown(null)}
                    className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#C8102E] transition text-left"
                  >
                    <FiExternalLink size={14} className="text-slate-500" />
                    <span>মেইন ওয়েবসাইট ভিজিট</span>
                  </Link>
                </div>

                {/* Sign Out Action */}
                <div className="pt-1.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDropdown(null);
                      confirmSignOut();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer text-left"
                  >
                    <FiLogOut size={14} />
                    <span>সাইন আউট (Logout)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Keyboard Shortcuts Modal (?) */}
      {shortcutsModalOpen && (
        <div
          onClick={() => setShortcutsModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4 animate-in zoom-in-95 duration-150 text-slate-800"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-nova-50 text-[#772B91] flex items-center justify-center font-bold">
                  <FiHelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 leading-tight">
                    Keyboard Shortcuts Guide
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Use these keys to navigate rapidly across admin features
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShortcutsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            {/* Global Actions */}
            <div className="space-y-1.5">
              <h4 className="text-[10px] font-black text-[#C8102E] uppercase tracking-wider">
                Global Keys
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 font-semibold text-[11.5px]">
                  <span>Command Search</span>
                  <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-[9.5px]">
                    Ctrl + K
                  </kbd>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 font-semibold text-[11.5px]">
                  <span>Help Cheat Sheet</span>
                  <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-[9.5px]">
                    ?
                  </kbd>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 font-semibold text-[11.5px]">
                  <span>Close Window</span>
                  <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-[9.5px]">
                    Esc
                  </kbd>
                </div>
              </div>
            </div>

            {/* Linear Rapid Navigation (G then Key) */}
            <div className="space-y-1.5">
              <h4 className="text-[10px] font-black text-[#C8102E] uppercase tracking-wider">
                Rapid Navigation (Press G then Key)
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: "Dashboard", key: "G then D" },
                  { label: "NCTB Books", key: "G then S" },
                  { label: "MCQ Quizzes", key: "G then Q" },
                  { label: "Sheet Purchases", key: "G then P" },
                  { label: "Coaching Fees", key: "G then F" },
                  { label: "Exam Results", key: "G then R" },
                  { label: "Notice Board", key: "G then N" },
                  { label: "Bulk SMS", key: "G then M" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 font-semibold text-[11.5px]"
                  >
                    <span>{item.label}</span>
                    <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-[9.5px] text-[#C8102E]">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 text-center text-[10px] text-slate-400">
              Nilphamari Cadet Academy ERP Console • Press Esc to close
            </div>
          </div>
        </div>
      )}
    </>
  );
}
