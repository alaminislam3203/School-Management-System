"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaFileLines,
  FaCreditCard,
  FaFloppyDisk,
  FaHand,
  FaListCheck,
  FaCircleQuestion,
} from "react-icons/fa6";

const ADMISSION_NAV_ITEMS = [
  { href: "/admission", label: "আবেদন করুন", icon: FaFileLines },
  { href: "/admission/makePayment", label: "পেমেন্ট", icon: FaCreditCard },
  { href: "/admission/getAdmitCard", label: "প্রবেশপত্র", icon: FaFloppyDisk },
  { href: "/admission/confirm", label: "আবেদন নিশ্চিত করুন", icon: FaHand },
  { href: "/admission/instructions", label: "নির্দেশনা", icon: FaListCheck },
  {
    href: "/admission/how-to-apply",
    label: "কিভাবে আবেদন করবেন এবং টাকা জমা দিবেন ?",
    icon: FaCircleQuestion,
  },
];

export default function AdmissionTopNav() {
  const pathname = usePathname();

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden print:hidden">
      <nav
        aria-label="অনলাইন ভর্তি নেভিগেশন"
        className="flex flex-wrap items-stretch divide-y sm:divide-y-0 sm:divide-x divide-dashed divide-slate-200"
      >
        {ADMISSION_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 min-w-fit px-4 py-3.5 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                isActive
                  ? "bg-[#772B91]/10 text-[#772B91] font-bold"
                  : "text-slate-700 hover:bg-slate-50 hover:text-[#772B91]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
