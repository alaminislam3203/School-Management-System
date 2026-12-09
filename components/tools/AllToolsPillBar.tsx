"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaImage,
  FaSignature,
  FaImages,
  FaLayerGroup,
  FaCompress,
  FaCalculator,
  FaFileShield,
  FaBookOpen,
  FaScissors,
  FaCalendarDays,
  FaFont,
  FaWandMagicSparkles,
  FaChair,
  FaListOl,
  FaQrcode,
} from "react-icons/fa6";

const ALL_TOOL_PILLS = [
  {
    href: "/tools/photo-resizer",
    matchPath: "/tools/photo-resizer",
    label: "ছবি রিসাইজার (300×300)",
    icon: FaImage,
    iconBg: "bg-blue-50 text-[#0d6efd]",
  },
  {
    href: "/tools/photo-resizer?preset=signature",
    matchPath: "/tools/photo-resizer?preset=signature",
    label: "স্বাক্ষর রিসাইজার (300×80)",
    icon: FaSignature,
    iconBg: "bg-indigo-50 text-indigo-600",
  },
  {
    href: "/tools/pdf-utility?tab=img2pdf",
    matchPath: "/tools/pdf-utility?tab=img2pdf",
    label: "Image to PDF",
    icon: FaImages,
    iconBg: "bg-rose-50 text-[#C8102E]",
  },
  {
    href: "/tools/pdf-utility?tab=merge",
    matchPath: "/tools/pdf-utility?tab=merge",
    label: "Merge PDF",
    icon: FaLayerGroup,
    iconBg: "bg-pink-50 text-pink-600",
  },
  {
    href: "/tools/pdf-utility?tab=compress",
    matchPath: "/tools/pdf-utility?tab=compress",
    label: "Compress PDF",
    icon: FaCompress,
    iconBg: "bg-amber-50 text-amber-600",
  },
  {
    href: "/tools/pdf-split",
    matchPath: "/tools/pdf-split",
    label: "Split PDF",
    icon: FaScissors,
    iconBg: "bg-orange-50 text-orange-600",
  },
  {
    href: "/tools/pdf-to-image",
    matchPath: "/tools/pdf-to-image",
    label: "PDF to JPG",
    icon: FaImages,
    iconBg: "bg-red-50 text-red-600",
  },
  {
    href: "/tools/gpa-calculator",
    matchPath: "/tools/gpa-calculator",
    label: "SSC / HSC GPA ক্যালকুলেটর",
    icon: FaCalculator,
    iconBg: "bg-emerald-50 text-emerald-600",
  },
  {
    href: "/tools/age-calculator",
    matchPath: "/tools/age-calculator",
    label: "বয়স ক্যালকুলেটর",
    icon: FaCalendarDays,
    iconBg: "bg-teal-50 text-teal-600",
  },
  {
    href: "/tools/word-counter",
    matchPath: "/tools/word-counter",
    label: "Word Counter",
    icon: FaFont,
    iconBg: "bg-cyan-50 text-cyan-600",
  },
  {
    href: "/tools/document-scanner",
    matchPath: "/tools/document-scanner",
    label: "ডকুমেন্ট স্ক্যানার",
    icon: FaWandMagicSparkles,
    iconBg: "bg-violet-50 text-violet-600",
  },
  {
    href: "/tools/seat-plan",
    matchPath: "/tools/seat-plan",
    label: "সিট প্ল্যান মেকার",
    icon: FaChair,
    iconBg: "bg-lime-50 text-lime-700",
  },
  {
    href: "/tools/rank-sorter",
    matchPath: "/tools/rank-sorter",
    label: "মেধাক্রম / Rank Sorter",
    icon: FaListOl,
    iconBg: "bg-fuchsia-50 text-fuchsia-600",
  },
  {
    href: "/tools/qr-generator",
    matchPath: "/tools/qr-generator",
    label: "QR Code জেনারেটর",
    icon: FaQrcode,
    iconBg: "bg-slate-100 text-slate-700",
  },
  {
    href: "/tools/pdf-protect",
    matchPath: "/tools/pdf-protect",
    label: "PDF Protect",
    icon: FaFileShield,
    iconBg: "bg-sky-50 text-sky-600",
  },
  {
    href: "/tools/pdf-booklet",
    matchPath: "/tools/pdf-booklet",
    label: "Booklet PDF",
    icon: FaBookOpen,
    iconBg: "bg-purple-50 text-purple-600",
  },
];

export default function AllToolsPillBar() {
  const pathname = usePathname();

  return (
    <section className="pt-4 pb-2 space-y-4">
      <div className="text-center space-y-1">
        <h2 className="text-sm sm:text-base font-black text-slate-800">
          সকল স্মার্ট ইউটিলিটি টুলস
        </h2>
        <p className="text-xs text-slate-500">
          যেকোনো টুলে ক্লিক করে সরাসরি ব্যবহার করুন
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {ALL_TOOL_PILLS.map((tool) => {
          const Icon = tool.icon;
          const isCurrent = pathname === tool.matchPath;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs sm:text-[13px] font-bold transition-all shadow-2xs hover:shadow-md hover:-translate-y-0.5 ${
                isCurrent
                  ? "bg-[#0A1E3C] border-[#0A1E3C] text-white"
                  : "bg-white border-slate-200/90 text-slate-700 hover:border-[#0d6efd] hover:text-[#0d6efd]"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  isCurrent ? "bg-white/15 text-[#facc15]" : tool.iconBg
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </span>
              <span>{tool.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
