"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { confirmSignOut } from "@/lib/logout";
import {
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiExternalLink,
  FiLogOut,
  FiCamera,
  FiSearch,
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
} from "react-icons/fa6";
import { TbCashBanknote } from "react-icons/tb";

export type AdminTab =
  | "dashboard"
  | "banners"
  | "courses"
  | "achievers"
  | "purchases"
  | "coachingFees"
  | "addPdf"
  | "mcqQuiz"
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
  | "liveChat"
  | "inquiries"
  | "appearance"
  | "settings";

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
  id: AdminTab;
  label: string;
  shortLabel: string;
  icon: any;
  badge?: string | number;
  isAlertBadge?: boolean;
  keywords?: string;
}

interface MenuGroup {
  title: string;
  items: MenuItem[];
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
    adminProfile?.email || session?.user?.email || "robiulnil101@gmail.com";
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
        {
          id: "teachers",
          label: "শিক্ষক ও প্রতিষ্ঠান প্যানেল",
          shortLabel: "শিক্ষক প্যানেল",
          icon: FaBuildingColumns,
          keywords: "teachers portal institution plan",
        },
      ],
    },
    {
      title: "একাডেমিক ও মূল্যায়ন",
      items: [
        {
          id: "courses",
          label: "কোর্স ও অনলাইন ব্যাচ",
          shortLabel: "কোর্সসমূহ",
          icon: FaGraduationCap,
          keywords: "courses batch online",
        },
        {
          id: "students",
          label: "শিক্ষার্থী তালিকা ও ভর্তি",
          shortLabel: "শিক্ষার্থী",
          icon: FaUserGroup,
          keywords: "students admission roll",
        },
        {
          id: "attendance",
          label: "দৈনিক হাজিরা শিট",
          shortLabel: "হাজিরা",
          icon: FaSquareCheck,
          keywords: "attendance present absent",
        },
        {
          id: "subjects",
          label: "বিষয় ও NCTB বই (৪র্থ-১২শ)",
          shortLabel: "বই ও বিষয়",
          icon: FaBookOpen,
          badge: "NCTB",
          keywords: "subjects nctb books",
        },
        {
          id: "addResult",
          label: "রেজাল্ট আপলোড",
          shortLabel: "রেজাল্ট",
          icon: FaAward,
          keywords: "result marksheet gpa",
        },
        {
          id: "mcqQuiz",
          label: "অনলাইন কুইজ টেস্ট",
          shortLabel: "কুইজ ও MCQ",
          icon: FaBookOpen,
          badge: "MCQ",
          keywords: "quiz mcq exam",
        },
        {
          id: "addPdf",
          label: "পিডিএফ শিট ও কার্ড",
          shortLabel: "PDF শিট",
          icon: FaFilePdf,
          badge: pdfCount && pdfCount > 0 ? pdfCount : undefined,
          keywords: "pdf sheet notes",
        },
      ],
    },
    {
      title: "পেমেন্ট ও কমিউনিকেশন",
      items: [
        {
          id: "purchases",
          label: "শিট পেমেন্ট যাচাই",
          shortLabel: "শিট পেমেন্ট",
          icon: TbCashBanknote,
          badge: pendingCount > 0 ? pendingCount : undefined,
          isAlertBadge: true,
          keywords: "payments purchase orders",
        },
        {
          id: "coachingFees",
          label: "কোচিং মাসিক ফি (৳১২০০)",
          shortLabel: "কোচিং ফি",
          icon: TbCashBanknote,
          badge:
            feePendingCount && feePendingCount > 0 ? feePendingCount : undefined,
          isAlertBadge: feePendingCount !== undefined && feePendingCount > 0,
          keywords: "coaching fees receipt",
        },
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
          label: "লাইভ চ্যাট ও AI",
          shortLabel: "Live Chat & AI",
          icon: FaComments,
          badge: chatAlertCount && chatAlertCount > 0 ? chatAlertCount : "AI",
          isAlertBadge: chatAlertCount !== undefined && chatAlertCount > 0,
          keywords: "chat ai support",
        },
        {
          id: "inquiries",
          label: "ইনকোয়ারি ও যোগাযোগ",
          shortLabel: "ইনকোয়ারি",
          icon: FaInbox,
          badge: inquiriesCount && inquiriesCount > 0 ? inquiriesCount : undefined,
          isAlertBadge: inquiriesCount !== undefined && inquiriesCount > 0,
          keywords: "contact inquiry message",
        },
        {
          id: "visitors",
          label: "ভিজিটর ও IP ট্র্যাক",
          shortLabel: "Visitors & IP",
          icon: FaGlobe,
          badge:
            onlineVisitorsCount && onlineVisitorsCount > 0
              ? onlineVisitorsCount
              : undefined,
          keywords: "visitors ip analytics",
        },
      ],
    },
    {
      title: "ওয়েবসাইট, থিম ও সেটিংস",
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
        {
          id: "appearance",
          label: "থিম ও ফন্ট স্টুডিও",
          shortLabel: "থিম ও ফন্ট",
          icon: FaPalette,
          keywords: "theme font color appearance ador noirrit",
        },
        {
          id: "settings",
          label: "প্রোফাইল ও সেটিংস",
          shortLabel: "সেটিংস",
          icon: FaGear,
          keywords: "settings profile password",
        },
      ],
    },
  ];

  const normalizedQuery = menuQuery.trim().toLowerCase();
  const filteredGroups = menuGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          !normalizedQuery ||
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.shortLabel.toLowerCase().includes(normalizedQuery) ||
          (item.keywords || "").toLowerCase().includes(normalizedQuery),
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
              title="শিক্ষা নোভা অ্যাডমিন প্যানেল"
            >
              {/* icon.png Brand Icon */}
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center shrink-0 overflow-hidden p-1">
                <img
                  src="/icon.png"
                  alt="শিক্ষা নোভা"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex flex-col min-w-0">
                <span className="text-[13.5px] font-black text-white tracking-tight leading-tight truncate">
                  শিক্ষা নোভা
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
          {!isCollapsed && (
            <div className="mb-2 px-1">
              <div className="relative">
                <FiSearch className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={menuQuery}
                  onChange={(e) => setMenuQuery(e.target.value)}
                  placeholder="মেন্যু খুঁজুন..."
                  className="w-full bg-white/10 hover:bg-white/15 focus:bg-white/15 text-white placeholder:text-slate-400 text-[12px] pl-8 pr-7 py-1.5 rounded-lg border border-white/10 focus:border-blue-400/60 outline-none transition"
                />
                {menuQuery && (
                  <button
                    type="button"
                    onClick={() => setMenuQuery("")}
                    aria-label="Clear menu filter"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <FiX size={13} />
                  </button>
                )}
              </div>
            </div>
          )}

          {filteredGroups.length === 0 ? (
            <p className="text-[11px] text-slate-400 text-center py-6 px-2">
              কোনো মেন্যু পাওয়া যায়নি
            </p>
          ) : (
            filteredGroups.map((group, groupIdx) => (
              <div key={group.title} className="space-y-1">
                {!isCollapsed ? (
                  <p
                    className={`px-2.5 text-[10px] font-black uppercase tracking-wider text-blue-200/70 ${
                      groupIdx === 0 ? "pt-0.5 pb-1" : "pt-3 pb-1 border-t border-white/10 mt-2"
                    }`}
                  >
                    {group.title}
                  </p>
                ) : (
                  groupIdx > 0 && (
                    <div className="my-1.5 border-t border-white/15 mx-2" />
                  )
                )}

                {group.items.map((item) => {
                  const isActive = activeTab === item.id;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        onClose();
                      }}
                      title={isCollapsed ? item.label : ""}
                      className={
                        "admin-sidebar-item w-full" +
                        (isActive ? " admin-sidebar-item-active" : "") +
                        (isCollapsed ? " justify-center px-0" : "")
                      }
                    >
                      <span
                        className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? "border-slate-700/60 bg-[#1e293b] text-white"
                            : "border-[#3b6088] text-white"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>

                      {!isCollapsed && (
                        <span className="flex-1 text-left truncate text-[13px]">
                          {item.label}
                        </span>
                      )}

                      {/* Badge indicator (Hidden completely when sidebar is collapsed) */}
                      {!isCollapsed && item.badge !== undefined && (
                        <span
                          className={`inline-flex items-center justify-center text-[10px] font-black rounded-md transition ${
                            item.isAlertBadge
                              ? "bg-[#eab308] text-slate-950 px-1.5 py-0.5 min-w-[20px] shadow-2xs animate-pulse"
                              : isActive
                                ? "bg-[#051e36] text-white px-1.5 py-0.5 text-[9.5px]"
                                : "bg-white/15 text-slate-100 px-1.5 py-0.5 text-[9.5px]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}

                      {/* Active Dot when expanded */}
                      {!isCollapsed && isActive && (
                        <span className="admin-sidebar-active-dot" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </nav>

        {/* Bottom Profile & Footer Section - Animated Scroll Reveal */}
        <div
          className={`admin-sidebar-bottom overflow-hidden transition-all duration-300 ease-out ${
            showBottomBar
              ? "max-h-[160px] opacity-100 translate-y-0 p-2.5 pt-2.5 border-t border-[#0b2b4c] space-y-2"
              : "max-h-0 opacity-0 translate-y-3 !p-0 !border-t-0 pointer-events-none"
          }`}
          aria-hidden={!showBottomBar}
        >
          {/* Admin Profile Card */}
          <div
            className={`bg-[#072545]/85 border border-[#154673] rounded-lg transition ${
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
                className="w-7 h-7 rounded-lg overflow-hidden border border-emerald-400/50 bg-[#0d3b66] flex items-center justify-center shadow-2xs cursor-pointer shrink-0"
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
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-2xs border border-[#051e36] transition cursor-pointer"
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
              className="inline-flex items-center justify-center gap-1 bg-white/10 hover:bg-white/20 text-white border border-[#1e4e7c] font-semibold py-1.5 px-1.5 rounded-lg text-[11px] transition"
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
