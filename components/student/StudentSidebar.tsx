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
import { FiChevronDown, FiExternalLink, FiSearch, FiX } from "react-icons/fi";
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [menuQuery, setMenuQuery] = useState("");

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
    { href: "/", label: "হোমপেজ", icon: FaHouse },
  ];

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
      <div className="p-3.5 sm:p-4 border-b border-[#0b2b4c] flex items-center justify-between">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 no-underline min-w-0 flex-1 overflow-hidden"
          title="শিক্ষা নোভা শিক্ষার্থী প্যানেল"
        >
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
            <span className="text-[9.5px] font-bold text-yellow-400 tracking-wider uppercase leading-none mt-0.5 truncate">
              {studentName || "শিক্ষার্থী প্যানেল"}
              {classGrade ? ` • শ্রেণি ${classGrade}` : ""}
            </span>
          </div>
        </Link>
        {mobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
            title="মেন্যু বন্ধ করুন"
          >
            <FaXmark className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Scrollable Navigation Sections with teacher-sidebar-scroll */}
      <div className="flex-1 px-3.5 py-4 space-y-5 teacher-sidebar-scroll">
        {/* Search Box matching TeacherSidebar */}
        <div className="relative">
          <FiSearch className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={menuQuery}
            onChange={(e) => setMenuQuery(e.target.value)}
            placeholder="মেন্যু খুঁজুন..."
            className="w-full bg-white/10 hover:bg-white/15 focus:bg-white/15 text-white placeholder:text-slate-400 text-[12px] pl-8 pr-8 py-1.5 rounded-lg border border-white/10 focus:border-blue-400/60 outline-none transition"
          />
          {menuQuery && (
            <button
              type="button"
              onClick={() => setMenuQuery("")}
              aria-label="Clear menu filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-300 hover:text-white cursor-pointer"
            >
              <FiX size={13} />
            </button>
          )}
        </div>

        {/* Main Portal Tabs */}
        {filteredMain.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
              আমার ড্যাশবোর্ড
            </h3>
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
                    <span className="line-clamp-1">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Collapsible Account & Settings Dropdown */}
        {filteredSettings.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
              সেটিংস
            </h3>
            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              aria-expanded={settingsOpen || Boolean(q)}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-bold text-slate-200 hover:bg-[#072545] hover:text-white transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md border border-[#154673] bg-[#04172e] text-slate-300 flex items-center justify-center shrink-0">
                  <FaGear className="w-3.5 h-3.5" />
                </div>
                <span className="line-clamp-1">অ্যাকাউন্ট ও সেটিংস</span>
              </div>
              <FiChevronDown
                size={14}
                className={`transition-transform duration-150 ${
                  settingsOpen || q ? "rotate-180" : ""
                }`}
              />
            </button>

            {(settingsOpen || Boolean(q)) && (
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
            )}
          </div>
        )}

        {/* Learning Quick Links */}
        {filteredStudy.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
              পড়াশোনা ও পরীক্ষা
            </h3>
            <div className="space-y-1">
              {filteredStudy.map((lnk) => {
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
        )}

        {filteredMain.length === 0 &&
          filteredSettings.length === 0 &&
          filteredStudy.length === 0 && (
            <p className="text-[11px] text-slate-400 text-center py-6 px-2">
              কোনো মেন্যু পাওয়া যায়নি
            </p>
          )}
      </div>

      {/* Bottom Sign Out */}
      <div className="p-3 border-t border-[#0b2b4c]">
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
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-r border-[#08223d] shadow-xl z-20">
        {sidebarContent}
      </aside>
    </>
  );
}
