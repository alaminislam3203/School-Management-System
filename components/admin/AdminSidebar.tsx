'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { confirmSignOut } from '@/lib/logout';
import Logo from '@/components/common/Logo';
import {
  FaAward,
  FaFilePdf,
  FaUsers,
  FaArrowUpRightFromSquare,
  FaGear,
  FaXmark,
  FaCamera,
  FaArrowRightFromBracket,
  FaAnglesLeft,
  FaAnglesRight,
  FaChartPie,
  FaBell,
  FaBookOpen,
  FaUserCheck,
  FaImages,
  FaCommentSms,
} from 'react-icons/fa6';
import { TbCashBanknote } from 'react-icons/tb';

export type AdminTab =
  | 'dashboard'
  | 'banners'
  | 'achievers'
  | 'purchases'
  | 'coachingFees'
  | 'addPdf'
  | 'mcqQuiz'
  | 'addResult'
  | 'gallery'
  | 'notices'
  | 'students'
  | 'subjects'
  | 'attendance'
  | 'sms'
  | 'settings';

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
  sublabel: string;
  icon: any;
  colorClass: string;
  badge?: string;
  isAlertBadge?: boolean;
}

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  pendingCount,
  feePendingCount,
  pdfCount,
  isOpen,
  onClose,
  collapsed: controlledCollapsed,
  onToggleCollapse,
  adminProfile,
  onTriggerPhotoUpload,
}: AdminSidebarProps) {
  const { data: session } = useSession();
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll when mobile drawer is open to prevent double scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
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

  const displayName = adminProfile?.name || session?.user?.name || 'রবিউল ইসলাম (পরিচালক)';
  const displayEmail = adminProfile?.email || session?.user?.email || 'robiulnil101@gmail.com';
  const displayImage = adminProfile?.image || session?.user?.image || '';

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'ড্যাশবোর্ড ওভারভিউ',
      shortLabel: 'ড্যাশবোর্ড',
      sublabel: 'লাইভ পরিসংখ্যান ও রিপোর্ট',
      icon: FaChartPie,
      colorClass: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    },
    {
      id: 'attendance',
      label: 'রোল উপস্থিতি (Attendance)',
      shortLabel: 'হাজিরা শিট',
      sublabel: 'শ্রেণি ৪-১২ প্রতিদিনের হাজিরা',
      icon: FaUserCheck,
      colorClass: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
    {
      id: 'students',
      label: 'শিক্ষার্থী ম্যানেজ ও ভর্তি',
      shortLabel: 'শিক্ষার্থী',
      sublabel: 'নতুন শিক্ষার্থী যোগ ও তালিকা',
      icon: FaUsers,
      colorClass: 'text-blue-600 bg-blue-50 border-blue-200',
    },
    {
      id: 'purchases',
      label: 'শিট পেমেন্ট (TrxID)',
      shortLabel: 'শিট পেমেন্ট',
      sublabel: 'PDF কেনার বিকাশ ও নগদ অনুমোদন',
      icon: TbCashBanknote,
      colorClass: 'text-rose-600 bg-rose-50 border-rose-200',
      badge: pendingCount > 0 ? `${pendingCount}` : undefined,
      isAlertBadge: true,
    },
    {
      id: 'coachingFees',
      label: 'কোচিং মাসিক ফি (৳১২০০)',
      shortLabel: 'কোচিং ফি',
      sublabel: 'অনলাইন ফি ভেরিফিকেশন ও রসিদ',
      icon: TbCashBanknote,
      colorClass: 'text-amber-600 bg-amber-50 border-amber-200',
      badge: feePendingCount && feePendingCount > 0 ? `${feePendingCount}` : undefined,
      isAlertBadge: feePendingCount !== undefined && feePendingCount > 0,
    },
    {
      id: 'addPdf',
      label: 'পিডিএফ শিট ও কার্ড ম্যানেজ',
      shortLabel: 'PDF শিট',
      sublabel: 'PDF আপলোড, এডিট ও ডিলিট',
      icon: FaFilePdf,
      colorClass: 'text-sky-600 bg-sky-50 border-sky-200',
      badge: pdfCount !== undefined && pdfCount > 0 ? `${pdfCount}` : undefined,
    },
    {
      id: 'mcqQuiz',
      label: 'অনলাইন কুইজ ও MCQ',
      shortLabel: 'কুইজ ও MCQ',
      sublabel: 'মডেল টেস্ট প্রশ্ন যোগ ও ম্যানেজ',
      icon: FaBookOpen,
      colorClass: 'text-purple-600 bg-purple-50 border-purple-200',
      badge: 'MCQ',
    },
    {
      id: 'addResult',
      label: 'কোচিং রেজাল্ট আপলোড',
      shortLabel: 'রেজাল্ট',
      sublabel: 'পরীক্ষার মার্কশিট তৈরি',
      icon: FaAward,
      colorClass: 'text-teal-600 bg-teal-50 border-teal-200',
    },
    {
      id: 'sms',
      label: 'এসএমএস সেন্টার (BulkSMS)',
      shortLabel: 'এসএমএস',
      sublabel: 'হাজিরা, রেজাল্ট ও ফি নোটিফিকেশন',
      icon: FaCommentSms,
      colorClass: 'text-orange-600 bg-orange-50 border-orange-200',
      badge: 'SMS',
    },
    {
      id: 'subjects',
      label: 'বিষয় ও NCTB বই (৪র্থ-১২শ)',
      shortLabel: 'বই ও বিষয়',
      sublabel: 'শ্রেণিভিত্তিক বিষয় ও বোর্ড বই',
      icon: FaBookOpen,
      colorClass: 'text-cyan-600 bg-cyan-50 border-cyan-200',
      badge: 'NCTB',
    },
    {
      id: 'notices',
      label: 'নোটিশ বোর্ড ম্যানেজ',
      shortLabel: 'নোটিশ বোর্ড',
      sublabel: 'নোটিশ প্রকাশ, এডিট ও ডিলিট',
      icon: FaBell,
      colorClass: 'text-amber-600 bg-amber-50 border-amber-200',
    },
    {
      id: 'gallery',
      label: 'ফটো গ্যালারি ম্যানেজ',
      shortLabel: 'গ্যালারি',
      sublabel: 'ছবি আপলোড, এডিট ও ডিলিট',
      icon: FaImages,
      colorClass: 'text-pink-600 bg-pink-50 border-pink-200',
    },
    {
      id: 'banners',
      label: 'হিরো ব্যানার স্লাইডার',
      shortLabel: 'ব্যানার',
      sublabel: 'হোমপেজ ব্যানার আপলোড ও ম্যানেজ',
      icon: FaImages,
      colorClass: 'text-violet-600 bg-violet-50 border-violet-200',
    },
    {
      id: 'achievers',
      label: 'আমাদের সাফল্য গাঁথা',
      shortLabel: 'সাফল্য গাঁথা',
      sublabel: '৪র্থ-১২শ কৃতী শিক্ষার্থী ম্যানেজ',
      icon: FaAward,
      colorClass: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    },
    {
      id: 'settings',
      label: 'প্রোফাইল ও সেন্টার সেটিংস',
      shortLabel: 'সেটিংস',
      sublabel: 'অ্যাডমিন ফটো ও তথ্য পরিবর্তন',
      icon: FaGear,
      colorClass: 'text-slate-600 bg-slate-100 border-slate-200',
    },
  ];

  // Mobile App-Style Grid Drawer Element
  const mobileDrawerContent = (
    <div
      aria-label="অ্যাডমিন মোবাইল মেন্যু ড্রয়ার"
      style={{
        zIndex: 10000,
      }}
      className={`fixed inset-0 lg:hidden pointer-events-none transition-all duration-300 ${
        isOpen ? 'pointer-events-auto' : ''
      }`}
    >
      {/* Mobile Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Slide-out Drawer */}
      <div
        suppressHydrationWarning
        style={{
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          WebkitTransform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        }}
        className="fixed inset-y-0 left-0 w-[88vw] max-w-sm bg-white text-slate-800 flex flex-col justify-between border-r border-slate-200 shadow-2xl transition-transform duration-300 ease-out"
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/80">
          <div className="flex items-center gap-2">
            <Logo size="xs" clickable={true} />
            <div>
              <p className="text-xs font-black text-slate-900 leading-tight">অ্যাডমিন কনসোল</p>
              <p className="text-[10px] text-slate-500 font-bold">শিক্ষা নোভা একাডেমি</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-200/70 transition cursor-pointer"
            title="মেন্যু বন্ধ করুন"
          >
            <FaXmark className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Center: Profile Summary + 3-Column App Grid */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-4 overscroll-contain">
          {/* Mini Admin Profile Card */}
          <div className="bg-gradient-to-r from-blue-50/80 via-slate-50 to-indigo-50/50 border border-slate-200/80 rounded-2xl p-2.5 flex items-center gap-2.5">
            <div className="relative shrink-0">
              <div
                onClick={() => {
                  setActiveTab('settings');
                  onClose();
                }}
                className="w-10 h-10 rounded-xl overflow-hidden border-2 border-brand-600 bg-brand-50 flex items-center justify-center cursor-pointer shadow-xs shrink-0"
                style={{ width: "40px", height: "40px", minWidth: "40px", minHeight: "40px", maxWidth: "40px", maxHeight: "40px" }}
              >
                {displayImage ? (
                  <img src={displayImage} alt={displayName} width={40} height={40} className="w-full h-full object-cover pointer-events-none" style={{ width: "40px", height: "40px", minWidth: "40px", minHeight: "40px", maxWidth: "40px", maxHeight: "40px", objectFit: "cover" }} />
                ) : (
                  <span className="font-black text-xs text-brand-700">
                    {displayName.charAt(0) || 'A'}
                  </span>
                )}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <p className="text-xs font-black text-slate-800 truncate">{displayName}</p>
              </div>
              <p className="text-[10px] text-slate-500 truncate">{displayEmail}</p>
            </div>
          </div>

          {/* Section Heading */}
          <div>
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[11px] uppercase font-black text-slate-400 tracking-wider">
                সব মেন্যু ও ফিচার
              </span>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                {menuItems.length}টি টুল
              </span>
            </div>

            {/* Modern 3-Column App Icon Grid */}
            <div className="grid grid-cols-3 gap-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      onClose();
                    }}
                    className={`relative flex flex-col items-center justify-center p-2.5 rounded-2xl transition-all active:scale-95 text-center cursor-pointer border ${
                      active
                        ? 'bg-gradient-to-b from-brand-700 to-brand-800 text-white shadow-md border-brand-600 ring-2 ring-brand-300'
                        : 'bg-slate-50/80 hover:bg-slate-100/90 text-slate-700 border-slate-200/70 hover:border-slate-300'
                    }`}
                  >
                    {/* Badge */}
                    {item.badge && (
                      <span
                        className={`absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center shadow-xs ${
                          item.isAlertBadge
                            ? 'bg-rose-500 text-white animate-pulse'
                            : active
                            ? 'bg-white/25 text-white'
                            : 'bg-brand-100 text-brand-800'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}

                    {/* Icon Container */}
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-base mb-1.5 transition ${
                        active
                          ? 'bg-white/20 text-white shadow-inner'
                          : 'bg-white text-slate-700 border border-slate-200 shadow-2xs'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    {/* Label */}
                    <span
                      className={`text-[11px] font-bold leading-tight max-w-full truncate ${
                        active ? 'text-white' : 'text-slate-800'
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70 grid grid-cols-2 gap-2 shrink-0">
          <Link
            href="/"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 font-bold py-2 px-3 rounded-xl text-xs transition border border-slate-200/80 shadow-2xs"
          >
            <span>ওয়েবসাইট</span>
            <FaArrowUpRightFromSquare className="w-3 h-3 text-slate-500" />
          </Link>

          <button
            type="button"
            onClick={() => confirmSignOut()}
            className="inline-flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-bold py-2 px-3 rounded-xl text-xs transition border border-rose-200/80 cursor-pointer shadow-2xs"
          >
            <FaArrowRightFromBracket className="w-3 h-3" />
            <span>লগআউট</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Portaled Mobile Drawer to document.body */}
      {mounted && typeof document !== 'undefined'
        ? createPortal(mobileDrawerContent, document.body)
        : null}

      {/* =========================================================================
          DESKTOP SIDEBAR (Collapsible Desktop Sidebar for lg: screens)
          ========================================================================= */}
      <aside
        suppressHydrationWarning
        className={`hidden lg:flex fixed top-0 bottom-0 left-0 z-50 w-72 ${
          isCollapsed ? 'lg:w-20 lg:px-3 lg:py-5' : 'lg:w-72 lg:p-5'
        } p-5 bg-white text-slate-800 flex-col justify-between border-r border-slate-200/90 shadow-xs transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:max-h-screen lg:overflow-y-auto lg:overflow-x-hidden lg:self-start lg:z-30 shrink-0`}
      >
        {/* Top Section: Brand Header & Navigation Menu */}
        <div className="space-y-5">
          {/* Header & Collapse Button */}
          <div
            className={`flex items-center pb-4 border-b border-slate-100 ${
              isCollapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            {/* Expanded Logo */}
            <div className={`flex items-center gap-2 ${isCollapsed ? 'hidden' : ''}`}>
              <Logo size="sm" clickable={true} />
              <span className="text-[10px] bg-brand-50 text-brand-700 border border-brand-200/80 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                Admin
              </span>
            </div>

            {/* Desktop Collapse / Expand Button */}
            <button
              type="button"
              onClick={handleCollapseToggle}
              title={isCollapsed ? 'সাইডবার বড় করুন (Expand)' : 'সাইডবার ছোট করুন (Collapse)'}
              className="flex w-9 h-9 rounded-xl bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-700 items-center justify-center transition border border-slate-200/80 shrink-0 shadow-2xs cursor-pointer"
            >
              {isCollapsed ? (
                <FaAnglesRight className="w-4 h-4" />
              ) : (
                <FaAnglesLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Side Navigation Menu */}
          <nav className="space-y-1.5">
            <span
              className={`text-[10px] uppercase font-black text-slate-400 tracking-wider px-3 block ${
                isCollapsed ? 'hidden' : ''
              }`}
            >
              অ্যাডমিন মেনু
            </span>

            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={isCollapsed ? `${item.label} — ${item.sublabel}` : undefined}
                  className={`w-full text-left rounded-2xl text-xs font-bold transition-all flex items-center relative group ${
                    isCollapsed ? 'justify-center p-2.5' : 'p-3 justify-between'
                  } ${
                    active
                      ? 'bg-gradient-to-r from-brand-700 to-brand-800 text-white shadow-brand border border-brand-600'
                      : 'text-slate-700 hover:text-brand-700 hover:bg-slate-100/90 border border-transparent'
                  }`}
                >
                  <div className={`flex items-center min-w-0 ${isCollapsed ? 'gap-0' : 'gap-3'}`}>
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm shrink-0 transition ${
                        active
                          ? 'bg-white/20 text-white shadow-inner'
                          : 'bg-slate-100 text-slate-500 group-hover:text-brand-700 group-hover:bg-brand-50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className={`min-w-0 ${isCollapsed ? 'hidden' : ''}`}>
                      <p className="font-bold leading-tight truncate">{item.label}</p>
                      <p
                        className={`text-[10px] font-normal leading-tight mt-0.5 truncate ${
                          active ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {item.sublabel}
                      </p>
                    </div>
                  </div>

                  {/* Badge when Expanded */}
                  {item.badge && (
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs shrink-0 ml-1 ${
                        isCollapsed ? 'hidden' : ''
                      } ${
                        item.isAlertBadge
                          ? 'bg-amber-500 text-white animate-pulse'
                          : active
                          ? 'bg-white/20 text-white'
                          : 'bg-brand-50 text-brand-700 border border-brand-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  {/* Small Dot Badge when Collapsed */}
                  {item.badge && isCollapsed && (
                    <span
                      className={`block absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        item.isAlertBadge ? 'bg-amber-500 animate-ping' : 'bg-brand-600'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Footer Section: Admin Profile & Email Card + Action Buttons */}
        <div className="pt-4 mt-4 border-t border-slate-100 space-y-2.5">
          {/* Admin Profile & Email Box at the Bottom */}
          <div
            className={`bg-gradient-to-br from-slate-50 via-blue-50/50 to-slate-50 border border-slate-200/90 rounded-2xl transition group ${
              isCollapsed
                ? 'p-2 flex justify-center'
                : 'p-3 flex items-center gap-3 shadow-xs'
            }`}
          >
            <div className="relative shrink-0" title={displayName}>
              <div
                onClick={() => setActiveTab('settings')}
                className={`${
                  isCollapsed ? 'w-10 h-10' : 'w-11 h-11'
                } rounded-2xl overflow-hidden border-2 border-brand-600 bg-brand-50 flex items-center justify-center shadow-sm cursor-pointer shrink-0`}
                style={{
                  width: isCollapsed ? '40px' : '44px',
                  height: isCollapsed ? '40px' : '44px',
                  minWidth: isCollapsed ? '40px' : '44px',
                  minHeight: isCollapsed ? '40px' : '44px',
                  maxWidth: isCollapsed ? '40px' : '44px',
                  maxHeight: isCollapsed ? '40px' : '44px',
                }}
              >
                {displayImage ? (
                  <img
                    src={displayImage}
                    alt={displayName}
                    width={44}
                    height={44}
                    className="w-full h-full object-cover pointer-events-none"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <span className="font-black text-sm text-brand-700">
                    {displayName.charAt(0) || 'A'}
                  </span>
                )}
              </div>

              {onTriggerPhotoUpload && (
                <button
                  type="button"
                  onClick={onTriggerPhotoUpload}
                  title="প্রোফাইল ছবি পরিবর্তন করুন"
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-lg bg-nova-500 hover:bg-nova-600 text-white flex items-center justify-center shadow border-2 border-white transition transform hover:scale-110 cursor-pointer"
                >
                  <FaCamera className="w-2.5 h-2.5" />
                </button>
              )}
            </div>

            <div className={`overflow-hidden flex-1 min-w-0 ${isCollapsed ? 'hidden' : ''}`}>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <p className="text-xs font-black text-slate-800 truncate">{displayName}</p>
              </div>
              <p className="text-[10px] text-slate-500 font-mono truncate mt-0.5">{displayEmail}</p>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="text-[10px] text-brand-700 hover:text-brand-800 font-bold mt-0.5 inline-block cursor-pointer"
              >
                প্রোফাইল সেটিংস →
              </button>
            </div>
          </div>

          {/* Website & Logout Buttons */}
          <div
            className={`grid gap-2 ${
              isCollapsed ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            <Link
              href="/"
              title="মূল ওয়েবসাইটে যান"
              className="inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-brand-50 text-slate-700 hover:text-brand-700 font-bold py-2.5 px-3 rounded-xl text-xs transition border border-slate-200/80"
            >
              <span className={isCollapsed ? 'hidden' : ''}>ওয়েবসাইট</span>
              <FaArrowUpRightFromSquare className="w-3.5 h-3.5 shrink-0" />
            </Link>

            <button
              type="button"
              onClick={() => confirmSignOut()}
              title="লগআউট করুন"
              className="inline-flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-bold py-2.5 px-3 rounded-xl text-xs transition border border-rose-200/70 cursor-pointer"
            >
              <FaArrowRightFromBracket className="w-3.5 h-3.5 shrink-0" />
              <span className={isCollapsed ? 'hidden' : ''}>লগআউট</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
