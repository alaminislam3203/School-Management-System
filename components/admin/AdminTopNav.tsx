'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { confirmSignOut } from '@/lib/logout';
import { AdminTab, AdminProfileInfo } from '@/components/admin/AdminSidebar';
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
  FiActivity,
  FiLayers,
  FiUsers,
  FiShield,
  FiUser,
  FiLogOut,
  FiChevronRight,
  FiCopy,
  FiBook,
  FiFileText,
  FiAward,
  FiMessageSquare,
  FiSettings,
} from 'react-icons/fi';
import { FaBars, FaVolumeHigh, FaVolumeXmark } from 'react-icons/fa6';
import { TbCashBanknote } from 'react-icons/tb';

export interface RouteMeta {
  title: string;
  category: string;
}

export const ADMIN_TAB_META: Record<AdminTab, RouteMeta> = {
  dashboard: { title: 'ড্যাশবোর্ড ওভারভিউ', category: 'মেইন' },
  banners: { title: 'ব্যানার স্লাইডার', category: 'হোমপেজ' },
  achievers: { title: 'আমাদের সাফল্য গাঁথা', category: 'হোমপেজ' },
  purchases: { title: 'শিট পেমেন্ট যাচাই', category: 'অ্যাকাউন্টিং' },
  coachingFees: { title: 'কোচিং মাসিক ফি (৳১২০০)', category: 'অ্যাকাউন্টিং' },
  addPdf: { title: 'পিডিএফ শিট ও কার্ড', category: 'শিক্ষা উপকরণ' },
  mcqQuiz: { title: 'অনলাইন কুইজ টেস্ট', category: 'পরীক্ষা' },
  addResult: { title: 'রেজাল্ট আপলোড', category: 'পরীক্ষা' },
  gallery: { title: 'ফটো গ্যালারি', category: 'মিডিয়া' },
  notices: { title: 'নোটিশ বোর্ড', category: 'যোগাযোগ' },
  students: { title: 'শিক্ষার্থী তালিকা ও ভর্তি', category: 'ডাটাবেস' },
  subjects: { title: 'বিষয় ও NCTB পাঠ্যবই', category: 'শিক্ষা উপকরণ' },
  attendance: { title: 'দৈনিক হাজিরা শিট', category: 'একাডেমিক' },
  sms: { title: 'বাল্ক এসএমএস সেন্টার', category: 'যোগাযোগ' },
  settings: { title: 'অ্যাডমিন প্রোফাইল সেটিংস', category: 'কনফিগ' },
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
    'grid' | 'notifications' | 'plus' | 'profile' | null
  >(null);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState<boolean>(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'purchases' | 'fees'>('all');
  const [dismissedNotifs, setDismissedNotifs] = useState<boolean>(false);
  const [emailCopied, setEmailCopied] = useState<boolean>(false);

  const navRef = useRef<HTMLElement>(null);
  const gKeyTimerRef = useRef<NodeJS.Timeout | null>(null);
  const gKeyPressedRef = useRef<boolean>(false);

  const currentTabMeta = ADMIN_TAB_META[activeTab] || {
    title: 'অ্যাডমিন কনসোল',
    category: 'মেইন',
  };

  const totalAlerts = dismissedNotifs ? 0 : pendingCount + feePendingCount;

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard Shortcuts Handler (? for shortcuts, G+Key navigation)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      const isInput =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        (document.activeElement as HTMLElement)?.isContentEditable;

      if (e.key === 'Escape') {
        setActiveDropdown(null);
        setShortcutsModalOpen(false);
        return;
      }

      if (isInput) return;

      // '?' opens shortcuts cheat sheet
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setShortcutsModalOpen((prev) => !prev);
        return;
      }

      // 'G' then [Key] rapid linear navigation
      if (e.key.toLowerCase() === 'g') {
        gKeyPressedRef.current = true;
        if (gKeyTimerRef.current) clearTimeout(gKeyTimerRef.current);
        gKeyTimerRef.current = setTimeout(() => {
          gKeyPressedRef.current = false;
        }, 1200);
        return;
      }

      if (gKeyPressedRef.current) {
        gKeyPressedRef.current = false;
        if (gKeyTimerRef.current) clearTimeout(gKeyTimerRef.current);
        const k = e.key.toLowerCase();
        if (k === 'd') onSelectTab('dashboard');
        else if (k === 's') onSelectTab('subjects');
        else if (k === 'q') onSelectTab('mcqQuiz');
        else if (k === 'p') onSelectTab('purchases');
        else if (k === 'f') onSelectTab('coachingFees');
        else if (k === 'r') onSelectTab('addResult');
        else if (k === 'n') onSelectTab('notices');
        else if (k === 'u') onSelectTab('students');
        else if (k === 'm') onSelectTab('sms');
        else if (k === 'b') onSelectTab('banners');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (gKeyTimerRef.current) clearTimeout(gKeyTimerRef.current);
    };
  }, [onSelectTab]);

  const toggleDropdown = (name: 'grid' | 'notifications' | 'plus' | 'profile') => {
    setActiveDropdown((prev) => (prev === name ? null : name));
  };

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!adminProfile.email) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(adminProfile.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    }
  };

  return (
    <>
      {/* Mobile Drawer & Dropdown Backdrop */}
      {activeDropdown && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 sm:hidden animate-in fade-in duration-150"
          onClick={() => setActiveDropdown(null)}
        />
      )}

      <header
        ref={navRef}
        style={{ minHeight: "56px", maxHeight: "56px", height: "56px" }}
        className="sticky top-0 z-30 h-14 max-h-14 bg-white/95 backdrop-blur-md px-3 sm:px-6 border-b border-slate-200/90 shadow-xs flex items-center justify-between gap-2 sm:gap-3 transition-all w-full max-w-full overflow-hidden"
      >
        {/* =========================================================================
            LEFT SECTION: Mobile Drawer Trigger, Breadcrumb & Mobile Title
            ========================================================================= */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Mobile Hamburger Drawer Trigger */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 sm:p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer active:scale-95 shrink-0"
            title="মেন্যু ড্রয়ার খুলুন"
            aria-label="Open Navigation Drawer"
          >
            <FaBars className="w-4 h-4 text-slate-700" />
          </button>

          {/* Dynamic Breadcrumb (Hidden on mobile, clean on tablet/desktop) */}
          <div className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-slate-500 pr-3 border-r border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              className="hover:text-[#C8102E] transition cursor-pointer"
            >
              অ্যাডমিন
            </button>
            <FiChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-bold text-slate-800 truncate max-w-[170px] lg:max-w-[220px]">
              {currentTabMeta.title}
            </span>
          </div>

          {/* Mobile Page Title display (Compact & Clean) */}
          <div className="md:hidden min-w-0">
            <h1 className="text-xs sm:text-sm font-black text-slate-800 truncate leading-tight max-w-[125px] sm:max-w-[180px]">
              {currentTabMeta.title}
            </h1>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block leading-none mt-0.5">
              শিক্ষানোভা
            </span>
          </div>

          {/* Spotlight Search Trigger Button (Desktop & Tablet) */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden sm:flex items-center justify-between gap-3 h-9 px-3.5 rounded-xl bg-slate-100/80 hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 hover:border-[#C8102E]/60 transition text-xs font-medium cursor-pointer w-44 lg:w-72 shrink-0 group shadow-2xs"
            title="স্পটলাইট কমান্ড ও সার্চ (Ctrl + K)"
          >
            <div className="flex items-center gap-2 min-w-0 truncate">
              <FiSearch className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#C8102E] shrink-0 transition" />
              <span className="truncate">কমান্ড বা সার্চ...</span>
            </div>
            <kbd className="text-[10px] font-bold text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded-md shadow-2xs shrink-0 font-mono">
              Ctrl + K
            </kbd>
          </button>
        </div>

        {/* =========================================================================
            RIGHT SECTION: Revenue, Shortcuts, Apps Grid, Bell, Quick Plus, Profile
            ========================================================================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Revenue Pill (Desktop) */}
          {totalRevenue > 0 && (
            <div
              title="শিট বিক্রয় বাবদ মোট সংগৃহীত আয়"
              className="hidden xl:flex items-center gap-1.5 bg-emerald-50 border border-emerald-200/90 text-emerald-800 text-xs font-black px-2.5 py-1 rounded-xl shadow-2xs shrink-0"
            >
              <TbCashBanknote className="w-4 h-4 text-emerald-600" />
              <span>৳{totalRevenue.toLocaleString('bn-BD')}</span>
            </div>
          )}

          {/* Quick Search Button on Mobile */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="sm:hidden p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition cursor-pointer active:scale-95 shrink-0"
            title="সার্চ ও কমান্ড প্যালেট"
          >
            <FiSearch className="w-4 h-4 text-slate-600" />
          </button>

          {/* Sound Alerts Chime Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'সাউন্ড অ্যালার্ট চালু (ক্লিক করে মিউট করুন)' : 'সাউন্ড অ্যালার্ট মিউট করা'}
            className={`hidden sm:flex p-2 sm:p-2.5 rounded-xl border transition cursor-pointer active:scale-95 shrink-0 ${
              soundEnabled
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-700'
            }`}
          >
            {soundEnabled ? (
              <FaVolumeHigh className="w-3.5 h-3.5 text-slate-600" />
            ) : (
              <FaVolumeXmark className="w-3.5 h-3.5 text-amber-600" />
            )}
          </button>

          {/* Quick Apps Grid Dropdown (Hidden on Mobile, Available in Drawer & Bottom Nav) */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => toggleDropdown('grid')}
              title="কুইক মডিউল শর্টকাট"
              className={`p-2 sm:p-2.5 rounded-xl border transition cursor-pointer active:scale-95 shrink-0 ${
                activeDropdown === 'grid'
                  ? 'bg-red-50 border-red-300 text-[#C8102E]'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <FiGrid className="w-4 h-4" />
            </button>

            {activeDropdown === 'grid' && (
              <div className="fixed inset-x-3 top-16 sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-72 bg-white rounded-2xl border border-slate-200 shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150 grid grid-cols-2 gap-2 text-slate-700">
                <Link
                  href="/"
                  target="_blank"
                  onClick={() => setActiveDropdown(null)}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-50 hover:bg-red-50/50 hover:text-[#C8102E] border border-slate-100 hover:border-red-200 text-xs font-bold transition text-center gap-1.5 group"
                >
                  <FiExternalLink className="w-4 h-4 text-[#C8102E] group-hover:scale-110 transition" />
                  <span>লাইভ ওয়েবসাইট</span>
                </Link>

                <Link
                  href="/admin/migrate"
                  onClick={() => setActiveDropdown(null)}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100/80 hover:text-amber-900 border border-amber-200 text-xs font-bold transition text-center gap-1.5 group"
                >
                  <FiActivity className="w-4 h-4 text-amber-600 group-hover:scale-110 transition" />
                  <span>ডাটা মাইগ্রেশন</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('subjects');
                    setActiveDropdown(null);
                  }}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-50 hover:bg-red-50/50 hover:text-[#C8102E] border border-slate-100 hover:border-red-200 text-xs font-bold transition text-center gap-1.5 group cursor-pointer"
                >
                  <FiBook className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition" />
                  <span>NCTB বিষয় ও বই</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('mcqQuiz');
                    setActiveDropdown(null);
                  }}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-50 hover:bg-red-50/50 hover:text-[#C8102E] border border-slate-100 hover:border-red-200 text-xs font-bold transition text-center gap-1.5 group cursor-pointer"
                >
                  <FiLayers className="w-4 h-4 text-sky-600 group-hover:scale-110 transition" />
                  <span>অনলাইন কুইজ</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('purchases');
                    setActiveDropdown(null);
                  }}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-50 hover:bg-red-50/50 hover:text-[#C8102E] border border-slate-100 hover:border-red-200 text-xs font-bold transition text-center gap-1.5 group cursor-pointer"
                >
                  <TbCashBanknote className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition" />
                  <span>শিট পেমেন্ট</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('coachingFees');
                    setActiveDropdown(null);
                  }}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-50 hover:bg-red-50/50 hover:text-[#C8102E] border border-slate-100 hover:border-red-200 text-xs font-bold transition text-center gap-1.5 group cursor-pointer"
                >
                  <FiAward className="w-4 h-4 text-amber-600 group-hover:scale-110 transition" />
                  <span>কোচিং ফি</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('sms');
                    setActiveDropdown(null);
                  }}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-50 hover:bg-red-50/50 hover:text-[#C8102E] border border-slate-100 hover:border-red-200 text-xs font-bold transition text-center gap-1.5 group cursor-pointer"
                >
                  <FiMessageSquare className="w-4 h-4 text-purple-600 group-hover:scale-110 transition" />
                  <span>এসএমএস সেন্টার</span>
                </button>
              </div>
            )}
          </div>

          {/* Fullscreen Toggle (Hidden on small mobile) */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'ফুলস্ক্রিন বন্ধ করুন (Esc)' : 'ফুলস্ক্রিন মোড চালু করুন'}
            className="hidden sm:flex p-2 sm:p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition cursor-pointer active:scale-95 shrink-0"
          >
            {isFullscreen ? (
              <FiMinimize className="w-4 h-4 text-sky-600" />
            ) : (
              <FiMaximize className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Keyboard Shortcuts Help Button */}
          <button
            type="button"
            onClick={() => setShortcutsModalOpen(true)}
            title="কীবোর্ড শর্টকাট গাইড (?)"
            className="hidden lg:flex p-2 sm:p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition cursor-pointer active:scale-95 shrink-0"
          >
            <FiHelpCircle className="w-4 h-4 text-slate-600" />
          </button>

          {/* Notifications Center Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                toggleDropdown('notifications');
                setDismissedNotifs(false);
              }}
              title="নোটিফিকেশন সেন্টার"
              className={`relative p-2 sm:p-2.5 rounded-xl border transition cursor-pointer active:scale-95 shrink-0 ${
                activeDropdown === 'notifications'
                  ? 'bg-red-50 border-red-300 text-[#C8102E]'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <FiBell className="w-4 h-4 text-slate-700" />
              {totalAlerts > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-4.5 bg-[#C8102E] text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 shadow-xs animate-pulse">
                  {totalAlerts}
                </span>
              )}
            </button>

            {/* Notifications Popover */}
            {activeDropdown === 'notifications' && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-800">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      নোটিফিকেশন ও অ্যালার্ট
                    </span>
                    {totalAlerts > 0 && (
                      <span className="text-[10px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                        {totalAlerts} টি নতুন
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDismissedNotifs(true)}
                    className="text-xs font-semibold text-[#C8102E] hover:underline cursor-pointer"
                  >
                    সব পঠিত করুন
                  </button>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-1.5 my-3 p-1 bg-slate-100 rounded-xl text-xs font-bold text-slate-600">
                  {(['all', 'purchases', 'fees'] as const).map((filterKey) => (
                    <button
                      key={filterKey}
                      type="button"
                      onClick={() => setNotifFilter(filterKey)}
                      className={`flex-1 py-1 rounded-lg transition capitalize cursor-pointer ${
                        notifFilter === filterKey
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'hover:text-slate-900'
                      }`}
                    >
                      {filterKey === 'all' && 'সবগুলো'}
                      {filterKey === 'purchases' && `শিট (${pendingCount})`}
                      {filterKey === 'fees' && `কোচিং ফি (${feePendingCount})`}
                    </button>
                  ))}
                </div>

                {/* Notifications list */}
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {(notifFilter === 'all' || notifFilter === 'purchases') && pendingCount > 0 && (
                    <div
                      onClick={() => {
                        onSelectTab('purchases');
                        setActiveDropdown(null);
                      }}
                      className="p-3 rounded-xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200/80 transition cursor-pointer flex items-start gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-200/80 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                        <TbCashBanknote className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 leading-snug">
                          {pendingCount}টি শিট ক্রয় অনুরোধ অপেক্ষমাণ!
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          শিক্ষার্থীদের ট্রানজেকশন আইডি যাচাই করে অনুমোদন দিন।
                        </p>
                      </div>
                    </div>
                  )}

                  {(notifFilter === 'all' || notifFilter === 'fees') && feePendingCount > 0 && (
                    <div
                      onClick={() => {
                        onSelectTab('coachingFees');
                        setActiveDropdown(null);
                      }}
                      className="p-3 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200/80 transition cursor-pointer flex items-start gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-200/80 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
                        <FiAward className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 leading-snug">
                          {feePendingCount}টি কোচিং মাসিক ফি যাচাইয়ের জন্য জমা পড়েছে!
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          বিকাশ/নগদ পেমেন্ট রিসিট ভেরিফাই করে অনুমোদন করুন।
                        </p>
                      </div>
                    </div>
                  )}

                  {pendingCount === 0 && feePendingCount === 0 && (
                    <div className="py-8 text-center text-slate-400 space-y-1">
                      <FiCheck className="w-7 h-7 mx-auto text-emerald-500" />
                      <p className="text-xs font-bold text-slate-600">সবকিছু আপ-টু-ডেট আছে!</p>
                      <p className="text-[11px] text-slate-400">এই মুহূর্তে কোনো অপেক্ষমাণ পেমেন্ট নেই।</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Plus Action Button (Crimson Gradient Circle, Desktop/Tablet) */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => toggleDropdown('plus')}
              title="নতুন কিছু যোগ বা তৈরি করুন..."
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-[#C8102E] to-rose-600 hover:from-[#a00c24] hover:to-rose-700 text-white flex items-center justify-center transition shadow-md shadow-red-600/25 active:scale-95 cursor-pointer shrink-0"
            >
              <FiPlus className="w-4.5 h-4.5 stroke-[2.5]" />
            </button>

            {activeDropdown === 'plus' && (
              <div className="fixed inset-x-3 top-16 sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-56 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-700">
                <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  কুইক অ্যাকশন
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('subjects');
                    setActiveDropdown(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiBook className="w-3.5 h-3.5 text-emerald-600" />
                  <span>নতুন NCTB বিষয়/বই যোগ</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('addResult');
                    setActiveDropdown(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiAward className="w-3.5 h-3.5 text-amber-600" />
                  <span>রেজাল্ট আপলোড করুন</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('addPdf');
                    setActiveDropdown(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiFileText className="w-3.5 h-3.5 text-sky-600" />
                  <span>নতুন পিডিএফ শিট যুক্ত</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('mcqQuiz');
                    setActiveDropdown(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiLayers className="w-3.5 h-3.5 text-indigo-600" />
                  <span>কুইজ টেস্ট তৈরি করুন</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('sms');
                    setActiveDropdown(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-[#C8102E] transition text-left cursor-pointer"
                >
                  <FiMessageSquare className="w-3.5 h-3.5 text-purple-600" />
                  <span>এসএমএস পাঠান</span>
                </button>
              </div>
            )}
          </div>

          <div className="w-[1px] h-5 bg-slate-200 mx-0.5 hidden sm:block" />

          {/* Admin Avatar & Profile Dropdown */}
          <div className="relative shrink-0 w-8 h-8 sm:w-9 sm:h-9" style={{ width: "32px", height: "32px", minWidth: "32px", minHeight: "32px", maxWidth: "36px", maxHeight: "36px" }}>
            <button
              type="button"
              onClick={() => toggleDropdown('profile')}
              title="অ্যাডমিন প্রোফাইল মেন্যু"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border-2 border-[#C8102E]/60 bg-red-50 flex items-center justify-center shrink-0 cursor-pointer shadow-2xs relative"
              style={{ width: "32px", height: "32px", minWidth: "32px", minHeight: "32px", maxWidth: "36px", maxHeight: "36px", overflow: "hidden" }}
            >
              {adminProfile.image ? (
                <img
                  src={adminProfile.image}
                  alt={adminProfile.name}
                  width={36}
                  height={36}
                  className="w-full h-full object-cover object-top rounded-full aspect-square block pointer-events-none"
                  style={{ width: "32px", height: "32px", minWidth: "32px", minHeight: "32px", maxWidth: "36px", maxHeight: "36px", objectFit: "cover" }}
                />
              ) : (
                <span className="text-xs font-black text-[#C8102E]">
                  {adminProfile.name.charAt(0) || 'A'}
                </span>
              )}
              {/* Online Green Pulsing Status Dot */}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white pointer-events-none" />
            </button>

            {activeDropdown === 'profile' && (
              <div className="fixed inset-x-3 top-16 sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-64 bg-white rounded-2xl border border-slate-200 shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-800">
                {/* User Info Header */}
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#C8102E]/40 bg-red-50 flex items-center justify-center shrink-0" style={{ width: "40px", height: "40px", minWidth: "40px", minHeight: "40px", maxWidth: "40px", maxHeight: "40px", overflow: "hidden" }}>
                    {adminProfile.image ? (
                      <img
                        src={adminProfile.image}
                        alt={adminProfile.name}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover rounded-full"
                        style={{ width: "40px", height: "40px", minWidth: "40px", minHeight: "40px", maxWidth: "40px", maxHeight: "40px", objectFit: "cover" }}
                      />
                    ) : (
                      <span className="text-sm font-black text-[#C8102E]">
                        {adminProfile.name.charAt(0) || 'A'}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-black text-slate-900 truncate">
                      {adminProfile.name || 'অ্যাডমিনিস্ট্রেটর'}
                    </h4>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      title="ক্লিক করে ইমেইল কপি করুন"
                      className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-[#C8102E] transition font-mono truncate max-w-full cursor-pointer"
                    >
                      <span className="truncate">{adminProfile.email}</span>
                      {emailCopied ? (
                        <FiCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                      ) : (
                        <FiCopy className="w-3 h-3 text-slate-400 shrink-0" />
                      )}
                    </button>
                    <div className="mt-1">
                      <span className="inline-flex items-center gap-1 text-[9px] font-black bg-red-100 text-[#C8102E] px-2 py-0.5 rounded-full uppercase tracking-wider">
                        SUPER ADMIN
                      </span>
                    </div>
                  </div>
                </div>

                {/* Profile Links */}
                <div className="py-2 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('settings');
                      setActiveDropdown(null);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#C8102E] transition cursor-pointer text-left"
                  >
                    <FiSettings className="w-3.5 h-3.5 text-slate-500" />
                    <span>প্রোফাইল ও সাইট সেটিংস</span>
                  </button>

                  <Link
                    href="/"
                    target="_blank"
                    onClick={() => setActiveDropdown(null)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#C8102E] transition text-left"
                  >
                    <FiExternalLink className="w-3.5 h-3.5 text-slate-500" />
                    <span>মেইন ওয়েবসাইট ভিজিট</span>
                  </Link>
                </div>

                {/* Sign Out Action */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDropdown(null);
                      confirmSignOut();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer text-left"
                  >
                    <FiLogOut className="w-3.5 h-3.5" />
                    <span>সাইন আউট (Logout)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* =========================================================================
          POWER-USER KEYBOARD SHORTCUTS MODAL (?)
          ========================================================================= */}
      {shortcutsModalOpen && (
        <div
          onClick={() => setShortcutsModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-150 text-slate-800"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-100 text-[#C8102E] flex items-center justify-center font-bold">
                  <FiHelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 leading-tight">
                    কীবোর্ড শর্টকাট গাইড
                  </h3>
                  <p className="text-xs text-slate-500">
                    দ্রুত কাজের জন্য কীবোর্ডের নিচের বাটনগুলো ব্যবহার করুন
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShortcutsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Global Actions */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-black text-[#C8102E] uppercase tracking-wider">
                গ্লোবাল কমান্ড
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 font-semibold">
                  <span>স্পটলাইট কমান্ড প্যালেট</span>
                  <kbd className="px-2 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-[10px]">
                    Ctrl + K
                  </kbd>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 font-semibold">
                  <span>শর্টকাট হেল্প উইন্ডো</span>
                  <kbd className="px-2 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-[10px]">
                    ?
                  </kbd>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 font-semibold">
                  <span>উইন্ডো বা ড্রপডাউন বন্ধ</span>
                  <kbd className="px-2 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-[10px]">
                    Esc
                  </kbd>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 font-semibold">
                  <span>ছবি পেস্ট (বই কভার)</span>
                  <kbd className="px-2 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-[10px]">
                    Ctrl + V
                  </kbd>
                </div>
              </div>
            </div>

            {/* Linear-style Rapid Navigation (G then Key) */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-black text-[#C8102E] uppercase tracking-wider">
                দ্রুত নেভিগেশন (কীবোর্ডের G চেপে তারপর বাটন চাপুন)
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: 'ড্যাশবোর্ড', key: 'G then D' },
                  { label: 'NCTB বিষয় ও বই', key: 'G then S' },
                  { label: 'অনলাইন কুইজ', key: 'G then Q' },
                  { label: 'শিট পেমেন্ট যাচাই', key: 'G then P' },
                  { label: 'কোচিং মাসিক ফি', key: 'G then F' },
                  { label: 'রেজাল্ট আপলোড', key: 'G then R' },
                  { label: 'নোটিশ বোর্ড', key: 'G then N' },
                  { label: 'এসএমএস সেন্টার', key: 'G then M' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 font-semibold"
                  >
                    <span>{item.label}</span>
                    <kbd className="px-2 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-[10px] text-[#C8102E]">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 text-center text-[11px] text-slate-400">
              শিক্ষানোভা অ্যাডমিন এক্সিকিউটিভ কনসোল • Press Esc to close
            </div>
          </div>
        </div>
      )}
    </>
  );
}
