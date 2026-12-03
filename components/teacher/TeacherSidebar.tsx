"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  FaGraduationCap,
  FaArrowRightFromBracket,
} from "react-icons/fa6";
import { signOut, useSession } from "next-auth/react";

interface TeacherSidebarProps {
  institutionName?: string;
}

export default function TeacherSidebar({
  institutionName,
}: TeacherSidebarProps) {
  const pathname = usePathname();
  const { status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");

  useEffect(() => {
    const syncHash = () => {
      setActiveHash(typeof window !== "undefined" ? window.location.hash : "");
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  const menuSections = [
    {
      groupTitle: "সার্বিক চিত্র",
      items: [
        {
          name: "ড্যাশবোর্ড",
          href: "/teacher",
          icon: FaTableCellsLarge,
          exact: true,
        },
        {
          name: "১ ক্লিকে প্রশ্ন তৈরী",
          href: "/teacher/new-question",
          icon: FaPlus,
        },
        {
          name: "স্মার্টবোর্ড",
          href: "/teacher/smartboard",
          icon: FaTv,
        },
        {
          name: "টিউটোরিয়াল",
          href: "/teacher/tutorials",
          icon: FaVideo,
        },
        {
          name: "প্রশ্নব্যাংক",
          href: "/teacher/question-bank",
          icon: FaLayerGroup,
        },
      ],
    },
    {
      groupTitle: "ব্যবস্থাপনা",
      items: [
        {
          name: "পার্সোনাল ডেটাবেজ",
          href: "/teacher/personal-database",
          icon: FaDatabase,
          isSpecialGreen: true,
          badge: "NEW",
        },
        {
          name: "আমার তৈরী প্রশ্ন",
          href: "/teacher/my-questions",
          icon: FaListUl,
        },
        {
          name: "অনলাইন পরীক্ষা",
          href: "/teacher/exams",
          icon: FaPenToSquare,
        },
        {
          name: "শিক্ষার্থী",
          href: "/teacher/students",
          icon: FaUserGroup,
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
          name: "আমার সাবস্ক্রিপশন",
          href: "/teacher/subscription",
          icon: FaCalendarDays,
        },
      ],
    },
    {
      groupTitle: "OMR সংক্রান্ত",
      items: [
        {
          name: "OMR টিউটোরিয়াল",
          href: "/teacher/omr/tutorial",
          icon: FaCirclePlay,
        },
        {
          name: "OMR তৈরী",
          href: "/teacher/omr",
          icon: FaListUl,
          exact: true,
        },
        {
          name: "OMR টোকেন",
          href: "/teacher/omr/tokens",
          icon: FaKey,
        },
        {
          name: "OMR মূল্যায়ন",
          href: "/teacher/omr/evaluate",
          icon: FaSquareCheck,
        },
      ],
    },
    {
      groupTitle: "PDF টুলস",
      items: [
        {
          name: "PDF Protect",
          href: "/teacher/pdf-tools#protect",
          icon: FaFileShield,
        },
        {
          name: "PDF to Booklet",
          href: "/teacher/pdf-tools#booklet",
          icon: FaBookOpen,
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

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#051e36] text-white select-none font-sans group/sidebar">
      {/* Brand Header matching Admin Sidebar Logo Style */}
      <div className="p-3.5 sm:p-4 border-b border-[#0b2b4c] flex items-center justify-between">
        <Link
          href="/teacher"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 no-underline min-w-0 flex-1 overflow-hidden"
          title="শিক্ষা নোভা শিক্ষক প্যানেল"
        >
          {/* icon.png Brand Icon in white rounded box */}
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
            <span className="text-[9.5px] font-bold text-emerald-400 tracking-wider uppercase leading-none mt-0.5">
              শিক্ষক প্যানেল
            </span>
          </div>
        </Link>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
            title="মেন্যু বন্ধ করুন"
          >
            <FaXmark className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Sections matching screenshot 1 & 2 */}
      <div className="flex-1 px-3.5 py-4 space-y-5 teacher-sidebar-scroll">
        {menuSections.map((sec, sIdx) => (
          <div key={sIdx} className="space-y-1.5">
            {/* Category Title: Bold white Bengali text matching screenshot */}
            <h3 className="px-2 text-[13px] font-bold text-white tracking-wide">
              {sec.groupTitle}
            </h3>

            <div className="space-y-1">
              {sec.items.map((item, iIdx) => {
                const Icon = item.icon;
                const [itemBasePath, itemHash] = item.href.split("#");
                const isHashLink = Boolean(itemHash);
                const isActive = isHashLink
                  ? pathname === itemBasePath &&
                    (activeHash === `#${itemHash}` ||
                      (!activeHash && itemHash === "protect"))
                  : item.exact
                  ? pathname === item.href
                  : pathname === item.href ||
                    (item.href !== "/teacher" &&
                      pathname.startsWith(item.href));

                const handleItemClick = () => {
                  setMobileOpen(false);
                  if (itemHash) {
                    setActiveHash(`#${itemHash}`);
                    const targetEl = document.getElementById(itemHash);
                    if (targetEl) {
                      targetEl.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }
                  }
                };

                // Special Green style for 'পার্সোনাল ডেটাবেজ'
                if (item.isSpecialGreen) {
                  return (
                    <Link
                      key={iIdx}
                      href={item.href}
                      onClick={handleItemClick}
                      className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-bold border transition-all ${
                        isActive
                          ? "bg-[#cbd5e1] text-[#0f172a] border-white"
                          : "border-[#154673] bg-[#072545]/70 text-white hover:bg-[#0a2e54]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-[#16a34a] text-white flex items-center justify-center shadow-xs shrink-0">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="line-clamp-1">{item.name}</span>
                      </div>
                      <span className="text-[10px] font-black bg-[#eab308] text-slate-950 px-2 py-0.5 rounded-md shadow-2xs">
                        NEW
                      </span>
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
                      className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-bold bg-[#cbd5e1] text-[#0f172a] shadow-xs transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md border border-slate-700/60 bg-[#1e293b] text-white flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="line-clamp-1">{item.name}</span>
                      </div>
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
                    className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-medium text-white hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md border border-[#3b6088] flex items-center justify-center text-white shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="line-clamp-1">{item.name}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer / Switch View */}
      <div className="p-3 border-t border-[#0b2b4c] space-y-2 bg-[#04172a]">
        <Link
          href="/"
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-slate-200 font-bold transition-colors"
        >
          <FaGraduationCap className="w-3.5 h-3.5 text-sky-400" />
          <span>শিক্ষার্থী সাইটে ফিরে যান</span>
        </Link>
        {status === "authenticated" ? (
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg hover:bg-red-500/20 text-[11px] text-slate-400 hover:text-red-300 font-semibold transition-colors cursor-pointer"
          >
            <FaArrowRightFromBracket className="w-3 h-3" />
            <span>লগআউট</span>
          </button>
        ) : (
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(pathname || "/teacher")}`}
            onClick={() => setMobileOpen(false)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs text-white font-bold transition-colors"
          >
            <FaArrowRightFromBracket className="w-3 h-3" />
            <span>লগইন করুন</span>
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Toggle Button */}
      <div className="lg:hidden fixed top-3 left-3 z-40">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2.5 rounded-xl bg-[#051e36] text-white shadow-lg border border-slate-700"
          title="মেনু খুলুন"
        >
          <FaBars className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile Backdrop & Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full shadow-2xl z-10 animate-slideRight">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-r border-[#08223d] shadow-xl z-20">
        {sidebarContent}
      </aside>
    </>
  );
}
