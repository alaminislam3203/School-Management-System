"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AdminTab } from "@/components/admin/AdminSidebar";
import {
  FaChartPie,
  FaUserCheck,
  FaUsers,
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

  // 4 high-frequency mobile admin actions + 1 menu drawer trigger
  const navItems = [
    {
      id: "dashboard" as AdminTab,
      label: "ড্যাশবোর্ড",
      icon: FaChartPie,
      badge: 0,
      badgeColor: "bg-red-500",
    },
    {
      id: "attendance" as AdminTab,
      label: "হাজিরা",
      icon: FaUserCheck,
      badge: 0,
      badgeColor: "bg-emerald-500",
    },
    {
      id: "purchases" as AdminTab,
      label: "পেমেন্ট",
      icon: TbCashBanknote,
      badge: totalPending,
      badgeColor: "bg-[#C8102E]",
      isCurrentActive: activeTab === "purchases" || activeTab === "coachingFees",
    },
    {
      id: "students" as AdminTab,
      label: "শিক্ষার্থী",
      icon: FaUsers,
      badge: 0,
      badgeColor: "bg-blue-500",
    },
  ];

  const navContent = (
    <nav
      aria-label="অ্যাডমিন বটম নেভিগেশন"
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
      <div className="relative max-w-lg mx-auto pointer-events-auto">
        <div className="bg-white/98 backdrop-blur-2xl border-t border-slate-200/95 rounded-t-[26px] shadow-[0_-10px_40px_rgba(0,0,0,0.16)] px-2 pt-2 pb-[calc(env(safe-area-inset-bottom)+8px)]">
          <div className="grid grid-cols-5 items-center gap-1 text-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.isCurrentActive !== undefined
                  ? item.isCurrentActive
                  : activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all active:scale-95 cursor-pointer ${
                    isActive
                      ? "text-[#C8102E] bg-red-50/90 font-black shadow-xs ring-1 ring-red-200"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold"
                  }`}
                >
                  <div className="relative">
                    <Icon
                      className={`w-5 h-5 transition-transform ${
                        isActive ? "scale-115 text-[#C8102E]" : ""
                      }`}
                    />
                    {item.badge > 0 && (
                      <span
                        className={`absolute -top-1.5 -right-2.5 min-w-[17px] h-4 px-1 rounded-full text-[9px] font-black text-white flex items-center justify-center shadow-xs animate-pulse ${item.badgeColor}`}
                      >
                        {item.badge > 99 ? "99+" : item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] mt-1.5 truncate max-w-full leading-none font-bold">
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E] mt-1" />
                  )}
                </button>
              );
            })}

            {/* All Menu Drawer Opener */}
            <button
              type="button"
              onClick={onOpenMenu}
              className="relative flex flex-col items-center justify-center py-2 px-1 rounded-2xl text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold transition-all active:scale-95 cursor-pointer"
            >
              <div className="relative">
                <FaBars className="w-5 h-5" />
                {totalPending > 0 &&
                  activeTab !== "purchases" &&
                  activeTab !== "coachingFees" && (
                    <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-[#C8102E] animate-pulse" />
                  )}
              </div>
              <span className="text-[10px] mt-1.5 truncate max-w-full leading-none font-bold">
                সব মেন্যু
              </span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );

  // During SSR or before mount, render in-place, then portal to document.body
  if (!mounted || typeof document === "undefined") {
    return navContent;
  }

  return createPortal(navContent, document.body);
}
