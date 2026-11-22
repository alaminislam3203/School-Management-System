"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AdminTab } from "@/components/admin/AdminSidebar";
import {
  FaChartPie,
  FaUsers,
  FaBookOpen,
  FaBars,
} from "react-icons/fa6";
import { TbCashBanknote } from "react-icons/tb";

interface AdminMobileBottomNavProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  onOpenMenu: () => void;
  pendingPurchasesCount: number;
  feePendingCount: number;
}

export default function AdminMobileBottomNav({
  activeTab,
  onTabChange,
  onOpenMenu,
  pendingPurchasesCount,
  feePendingCount,
}: AdminMobileBottomNavProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalPending = pendingPurchasesCount + feePendingCount;

  // 4 high-frequency mobile admin tabs + 1 menu drawer trigger (MerxoDev Style)
  const navItems = [
    {
      id: "dashboard" as AdminTab,
      label: "ড্যাশবোর্ড",
      icon: FaChartPie,
      badge: 0,
      isActive: activeTab === "dashboard",
    },
    {
      id: "students" as AdminTab,
      label: "শিক্ষার্থী",
      icon: FaUsers,
      badge: 0,
      isActive: activeTab === "students" || activeTab === "attendance",
    },
    {
      id: "purchases" as AdminTab,
      label: "পেমেন্ট ও ফি",
      icon: TbCashBanknote,
      badge: totalPending,
      badgeUrgent: totalPending > 0,
      isActive: activeTab === "purchases" || activeTab === "coachingFees",
    },
    {
      id: "subjects" as AdminTab,
      label: "বই ও কুইজ",
      icon: FaBookOpen,
      badge: 0,
      isActive:
        activeTab === "subjects" ||
        activeTab === "addPdf" ||
        activeTab === "mcqQuiz" ||
        activeTab === "addResult",
    },
  ];

  const navContent = (
    <nav
      aria-label="অ্যাডমিন বটম নেভিগেশন বার"
      suppressHydrationWarning
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        transform: "translateZ(0)",
        WebkitTransform: "translateZ(0)",
      }}
      className="fixed bottom-0 left-0 right-0 z-[9999] lg:hidden pointer-events-none transform-gpu"
    >
      <div className="relative max-w-md mx-auto pointer-events-auto px-2 pb-[calc(env(safe-area-inset-bottom,0px)+6px)]">
        {/* MerxoDev-Style Elevated Frosted Glass Dock */}
        <div className="bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-2xl shadow-[0_-8px_30px_rgba(0,0,0,0.12)] px-1.5 py-1 transition-all">
          <div className="grid grid-cols-5 items-center text-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.isActive;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all duration-150 active:scale-90 select-none cursor-pointer ${
                    active
                      ? "text-[#C8102E] font-black"
                      : "text-slate-500 hover:text-slate-800 font-semibold"
                  }`}
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  {/* Active Top Glow Line */}
                  {active && (
                    <span className="absolute -top-1 w-6 h-[3px] bg-[#C8102E] rounded-full shadow-[0_0_8px_rgba(200,16,46,0.6)] animate-in fade-in zoom-in-75 duration-150" />
                  )}

                  <div className="relative flex items-center justify-center">
                    <Icon
                      className={`w-5 h-5 transition-transform duration-150 ${
                        active ? "scale-110 text-[#C8102E]" : "text-slate-500"
                      }`}
                    />

                    {/* Notification Badge */}
                    {item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-4 px-1 rounded-full text-[9px] font-black text-white bg-[#C8102E] flex items-center justify-center shadow-xs animate-pulse ring-1 ring-white">
                        {item.badge > 99 ? "99+" : item.badge}
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] mt-1 truncate max-w-full leading-tight tracking-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}

            {/* Menu Drawer Trigger */}
            <button
              type="button"
              onClick={onOpenMenu}
              className="relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-slate-500 hover:text-slate-800 font-semibold transition-all duration-150 active:scale-90 select-none cursor-pointer"
              style={{ WebkitTapHighlightColor: "transparent" }}
              aria-label="সকল অ্যাডমিন মেন্যু খুলুন"
            >
              <div className="relative flex items-center justify-center">
                <FaBars className="w-5 h-5 text-slate-600" />
                {totalPending > 0 &&
                  activeTab !== "purchases" &&
                  activeTab !== "coachingFees" && (
                    <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#C8102E] animate-pulse ring-2 ring-white" />
                  )}
              </div>
              <span className="text-[10px] mt-1 truncate max-w-full leading-tight tracking-tight">
                সব মেন্যু
              </span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );

  if (!mounted || typeof document === "undefined") {
    return navContent;
  }

  return createPortal(navContent, document.body);
}
