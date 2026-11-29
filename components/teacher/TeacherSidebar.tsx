"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaTableCellsLarge,
  FaSquarePlus,
  FaTv,
  FaVideo,
  FaLayerGroup,
  FaDatabase,
  FaListCheck,
  FaPenToSquare,
  FaUserGroup,
  FaBuildingColumns,
  FaCalendarDays,
  FaCirclePlay,
  FaListUl,
  FaKey,
  FaSquareCheck,
  FaAddressBook,
  FaEnvelopeOpenText,
  FaBars,
  FaXmark,
  FaGraduationCap,
  FaArrowRightFromBracket,
} from "react-icons/fa6";
import { signOut } from "next-auth/react";

interface TeacherSidebarProps {
  institutionName?: string;
}

export default function TeacherSidebar({ institutionName }: TeacherSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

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
          href: "/teacher/questions",
          icon: FaSquarePlus,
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
          badge: "NEW",
        },
        {
          name: "আমার তৈরী প্রশ্ন",
          href: "/teacher/my-questions",
          icon: FaListCheck,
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
          href: "/teacher/omr/tutorials",
          icon: FaCirclePlay,
        },
        {
          name: "OMR তৈরী",
          href: "/teacher/omr",
          icon: FaListUl,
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
    <div className="flex flex-col h-full bg-[#0a192f] text-slate-200 select-none">
      {/* Brand Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between">
        <Link href="/teacher" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#C8102E] to-rose-500 flex items-center justify-center text-white font-black shadow-md shadow-rose-900/40">
            SN
          </div>
          <div>
            <h1 className="font-black text-sm tracking-wide text-white leading-tight">
              Shikkha Nova
            </h1>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/40">
              শিক্ষক প্যানেল
            </span>
          </div>
        </Link>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <FaXmark className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Sections matching screenshot */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-700">
        {menuSections.map((sec, sIdx) => (
          <div key={sIdx} className="space-y-1">
            <h3 className="px-3 text-[11px] font-black uppercase tracking-wider text-slate-400">
              {sec.groupTitle}
            </h3>
            <div className="space-y-0.5 pt-1">
              {sec.items.map((item, iIdx) => {
                const Icon = item.icon;
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href || (item.href !== "/teacher" && pathname.startsWith(item.href));

                return (
                  <Link
                    key={iIdx}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? "bg-[#1e293b] text-white shadow-xs font-black border border-slate-700"
                        : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors ${
                          isActive
                            ? "bg-slate-700/80 border-slate-600 text-white"
                            : "bg-slate-800/40 border-slate-700/60 text-slate-300"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      <span className="line-clamp-1">{item.name}</span>
                    </div>

                    {item.badge && (
                      <span className="text-[9px] font-black bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded shadow-2xs">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer / Switch View */}
      <div className="p-3 border-t border-slate-800/80 space-y-2 bg-[#071322]">
        <Link
          href="/"
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs text-slate-300 font-bold border border-slate-700/60 transition-colors"
        >
          <FaGraduationCap className="w-3.5 h-3.5 text-sky-400" />
          <span>শিক্ষার্থী সাইটে ফিরে যান</span>
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg hover:bg-red-500/10 text-[11px] text-slate-400 hover:text-red-400 font-semibold transition-colors"
        >
          <FaArrowRightFromBracket className="w-3 h-3" />
          <span>লগআউট</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Toggle Button */}
      <div className="lg:hidden fixed top-3 left-3 z-40">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2.5 rounded-xl bg-[#0a192f] text-white shadow-lg border border-slate-700"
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
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-r border-slate-800 shadow-xl z-20">
        {sidebarContent}
      </aside>
    </>
  );
}
