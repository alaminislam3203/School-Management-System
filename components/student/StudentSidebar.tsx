"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  FaHouse,
  FaRightFromBracket,
} from "react-icons/fa6";
import { FiChevronDown, FiExternalLink } from "react-icons/fi";
import { confirmSignOut } from "@/lib/logout";

export function StudentMobileMenuButton() {
  return (
    <button
      type="button"
      onClick={() => {
        try {
          window.dispatchEvent(new CustomEvent("toggle-student-sidebar"));
        } catch {}
      }}
      className="lg:hidden p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
      aria-label="Open student menu"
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");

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

  const navigateTab = (tab: string) => {
    setActiveTab(tab);
    setMobileOpen(false);
    try {
      window.dispatchEvent(
        new CustomEvent("student-account-tab", { detail: tab })
      );
    } catch {}
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#021226] text-white select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#0f2c59] flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0d6efd] to-sky-500 flex items-center justify-center font-black text-white shadow-sm">
            SN
          </div>
          <div>
            <div className="text-sm font-black tracking-tight text-white">
              শিক্ষার্থী পোর্টাল
            </div>
            <div className="text-[10px] text-sky-300 font-semibold truncate max-w-[140px]">
              {studentName || "শিক্ষানোভা একাডেমি"}
              {classGrade ? ` • শ্রেণি ${classGrade}` : ""}
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg bg-white/10 text-white"
        >
          <FaXmark className="w-4 h-4" />
        </button>
      </div>

      {/* Nav Items */}
      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        {/* Main Portal Tabs */}
        <div className="space-y-1.5">
          <h3 className="px-2 text-[12px] font-bold text-sky-300 uppercase tracking-wider">
            আমার ড্যাশবোর্ড
          </h3>
          {[
            {
              tab: "profile",
              label: "প্রোফাইল ও ছবি",
              icon: FaUser,
            },
            {
              tab: "institutions",
              label: "প্রতিষ্ঠান ও ফলাফল",
              icon: FaBuildingColumns,
            },
            {
              tab: "become-teacher",
              label: "শিক্ষক হওয়ার আবেদন",
              icon: FaChalkboardUser,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active =
              pathname.startsWith("/student/account") && activeTab === item.tab;
            return (
              <Link
                key={item.tab}
                href={`/student/account?tab=${item.tab}`}
                onClick={() => navigateTab(item.tab)}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-bold transition-all ${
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
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Collapsible Account & Settings Dropdown */}
        <div className="space-y-1.5">
          <h3 className="px-2 text-[12px] font-bold text-sky-300 uppercase tracking-wider">
            সেটিংস
          </h3>
          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            aria-expanded={settingsOpen}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-bold text-slate-200 hover:bg-[#072545] hover:text-white transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md border border-[#154673] bg-[#04172e] text-slate-300 flex items-center justify-center shrink-0">
                <FaGear className="w-3.5 h-3.5" />
              </div>
              <span className="truncate">অ্যাকাউন্ট ও সেটিংস</span>
            </div>
            <FiChevronDown
              size={14}
              className={`transition-transform duration-150 ${
                settingsOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {settingsOpen && (
            <div className="ml-3 pl-3 border-l border-[#154673] space-y-1">
              {[
                { tab: "profile", label: "অ্যাকাউন্ট ও ছবি", icon: FaUser },
                { tab: "password", label: "পাসওয়ার্ড পরিবর্তন", icon: FaLock },
                { tab: "2fa", label: "২FA নিরাপত্তা", icon: FaShieldHalved },
                {
                  tab: "institutions",
                  label: "প্রতিষ্ঠান ও ফলাফল",
                  icon: FaBuildingColumns,
                },
              ].map((sub) => {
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
          )}
        </div>

        {/* Learning Quick Links */}
        <div className="space-y-1.5">
          <h3 className="px-2 text-[12px] font-bold text-sky-300 uppercase tracking-wider">
            পড়াশোনা ও পরীক্ষা
          </h3>
          {[
            { href: "/quiz", label: "অনলাইন কুইজ ও মডেল টেস্ট", icon: FaBookOpen },
            { href: "/courses", label: "আমার কোর্সসমূহ", icon: FaGraduationCap },
            { href: "/pdfs", label: "শিট ও হ্যান্ডনোট", icon: FaFilePdf },
            { href: "/results", label: "পরীক্ষার ফলাফল", icon: FaAward },
            { href: "/", label: "হোমপেজ", icon: FaHouse },
          ].map((lnk) => {
            const Icon = lnk.icon;
            return (
              <Link
                key={lnk.href}
                href={lnk.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[12.5px] font-bold text-slate-300 hover:bg-[#072545] hover:text-white transition-all"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span className="truncate">{lnk.label}</span>
                </span>
                <FiExternalLink className="w-3 h-3 text-slate-500 shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Sign Out */}
      <div className="p-3 border-t border-[#0f2c59]">
        <button
          type="button"
          onClick={() => confirmSignOut()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/25 text-xs font-extrabold transition cursor-pointer"
        >
          <FaRightFromBracket className="w-3.5 h-3.5" />
          <span>সাইন আউট</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-r border-[#0f2c59]">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/60 backdrop-blur-xs flex"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
