"use client";

import React from "react";
import Link from "next/link";
import {
  FaLaptopCode,
  FaChalkboardUser,
  FaBookBookmark,
  FaUsersViewfinder,
  FaFileSignature,
  FaCommentSms,
  FaChartPie,
  FaWindowMaximize,
  FaIdCard,
  FaMoneyBillWave,
  FaListCheck,
  FaTrophy,
  FaBell,
  FaImage,
  FaPhoneVolume,
  FaCreditCard,
} from "react-icons/fa6";

interface ServiceItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: any;
  href?: string;
}

const ALL_SERVICES: ServiceItem[] = [
  {
    id: "srv-1",
    title: "অনলাইন ভর্তি পোর্টাল",
    subtitle: "সহজ ডিজিটাল আবেদন ও প্রবেশপত্র সংগ্রহ",
    icon: FaLaptopCode,
    href: "/admission",
  },
  {
    id: "srv-2",
    title: "মেধাবী ও অভিজ্ঞ শিক্ষক",
    subtitle: "বিষয়ভিত্তিক অভিজ্ঞ শিক্ষকমণ্ডলী দ্বারা পাঠদান",
    icon: FaChalkboardUser,
    href: "/about",
  },
  {
    id: "srv-3",
    title: "ডিজিটাল পাঠ্যসূচি ও নোটস",
    subtitle: "অধ্যায়ভিত্তিক রঙিন হ্যান্ডনোট ও পাঠ্যসূচি",
    icon: FaBookBookmark,
    href: "/pdfs",
  },
  {
    id: "srv-4",
    title: "ডিজিটাল ক্লাসরুম ও পাঠদান",
    subtitle: "প্লে থেকে দশম শ্রেণির সৃজনশীল পাঠদান",
    icon: FaUsersViewfinder,
    href: "/about",
  },
  {
    id: "srv-5",
    title: "ইউনিক এক্সাম সিস্টেম",
    subtitle: "সাপ্তাহিক, মাসিক ও বার্ষিক মূল্যায়ন পরীক্ষা",
    icon: FaFileSignature,
    href: "/quiz",
  },
  {
    id: "srv-6",
    title: "AUTO SMS রেজাল্ট",
    subtitle: "পরীক্ষা শেষে অভিভাবকের ফোনে স্বয়ংক্রিয় রেজাল্ট SMS",
    icon: FaCommentSms,
    href: "/results",
  },
  {
    id: "srv-7",
    title: "এক্সাম এনালাইসিস রিপোর্ট",
    subtitle: "মার্কশিট, জিপিএ ও সাবজেক্টভিত্তিক দুর্বলতা বিশ্লেষণ",
    icon: FaChartPie,
    href: "/results",
  },
  {
    id: "srv-8",
    title: "স্মার্ট স্টুডেন্ট পোর্টাল",
    subtitle: "ডিজিটাল QR আইডি কার্ড, হাজিরা ও ফি লেজার",
    icon: FaWindowMaximize,
    href: "/student/school-card",
  },
  {
    id: "srv-9",
    title: "ভর্তি প্রবেশপত্র ডাউনলোড",
    subtitle: "অনলাইন ভর্তি পরীক্ষার রোল ও QR যুক্ত অ্যাডমিট কার্ড",
    icon: FaIdCard,
    href: "/admission/getAdmitCard",
  },
  {
    id: "srv-10",
    title: "ভর্তি ফি পেমেন্ট পোর্টাল",
    subtitle: "বিকাশ, নগদ, রকেট ও উপায় দিয়ে নিরাপদ পেমেন্ট",
    icon: FaCreditCard,
    href: "/admission/makePayment",
  },
  {
    id: "srv-11",
    title: "অনলাইন বেতন ও ফি পরিশোধ",
    subtitle: "মাসিক স্কুল বেতন পরিশোধ ও ডিজিটাল মানি রসিদ",
    icon: FaMoneyBillWave,
    href: "/pay-fee",
  },
  {
    id: "srv-12",
    title: "ফ্রি MCQ মডেল টেস্ট",
    subtitle: "প্লে–১০ম শ্রেণির সব বিষয়ের ফ্রি অনলাইন কুইজ",
    icon: FaListCheck,
    href: "/quiz",
  },
  {
    id: "srv-13",
    title: "মেধা তালিকা ও লিডারবোর্ড",
    subtitle: "প্রতিটি শ্রেণি ও পরীক্ষার শীর্ষ মেধাবীদের তালিকা",
    icon: FaTrophy,
    href: "/leaderboard",
  },
  {
    id: "srv-14",
    title: "অফিশিয়াল নোটিশ বোর্ড",
    subtitle: "পরীক্ষার রুটিন, ছুটির বিজ্ঞপ্তি ও PDF ডাউনলোড",
    icon: FaBell,
    href: "/notices",
  },
  {
    id: "srv-15",
    title: "ক্যাম্পাস ফটো গ্যালারি",
    subtitle: "বিদ্যালয়ের অনুষ্ঠান, ক্লাসরুম ও পুরস্কার বিতরণী",
    icon: FaImage,
    href: "/gallery",
  },
  {
    id: "srv-16",
    title: "অভিভাবক সহায়তা ও যোগাযোগ",
    subtitle: "যেকোনো প্রয়োজনে সরাসরি কল, বার্তা ও ক্যাম্পাস ঠিকানা",
    icon: FaPhoneVolume,
    href: "/contact-us",
  },
];

export default function FeaturesGrid() {
  return (
    <section
      suppressHydrationWarning
      className="w-screen relative left-1/2 -translate-x-1/2 py-12 sm:py-16 lg:py-20 overflow-hidden bg-gradient-to-b from-nova-50/40 via-white to-slate-50/60 border-y border-slate-200/70 select-none"
    >
      {/* Background Decorative Faint Shapes */}
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-nova-100/40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-nova-100/30 blur-3xl pointer-events-none" />

      <div className="max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            অন্যান্য সব{" "}
            <span style={{ color: "var(--sn-primary, #772B91)" }}>
              সেবা পরিক্রমা
            </span>
          </h2>

          {/* Center Accent Line */}
          <div className="flex items-center justify-center gap-1.5 pt-1">
            <div
              className="w-9 h-[3px] rounded-full"
              style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
            />
            <div
              className="w-3 h-[6px] rounded-xs"
              style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
            />
            <div
              className="w-9 h-[3px] rounded-full"
              style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
            />
          </div>

          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto pt-1 font-medium">
            শিক্ষার্থী ও অভিভাবকদের জন্য নীলফামারী ক্যাডেট একাডেমির আধুনিক ও
            প্রযুক্তিনির্ভর সকল স্কুল ম্যানেজমেন্ট সেবাসমূহ
          </p>
        </div>

        {/* 16-Card Unified Grid (4 Rows x 4 Columns on Desktop, 2 Columns on Mobile) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
          {ALL_SERVICES.map((item) => {
            const Icon = item.icon;
            const content = (
              <div className="group h-full bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center text-center space-y-3 cursor-pointer border border-slate-200/90 shadow-xs hover:border-[var(--sn-primary,#772B91)] hover:shadow-lg">
                {/* Center Squircle Icon Container */}
                <div
                  className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl text-white flex items-center justify-center text-xl sm:text-2xl shadow-md group-hover:scale-110 group-hover:rotate-2 transition-transform duration-300"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--sn-primary, #772B91), var(--sn-accent, #EC4899))",
                  }}
                >
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>

                {/* Title & Subtitle */}
                <div className="space-y-1">
                  <h3
                    className="text-xs sm:text-sm md:text-base font-bold transition-colors leading-snug"
                    style={{ color: "var(--sn-primary, #772B91)" }}
                  >
                    {item.title}
                  </h3>
                  {item.subtitle && (
                    <p className="hidden sm:block text-[11px] text-slate-500 leading-snug">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </div>
            );

            if (item.href) {
              return (
                <Link key={item.id} href={item.href} className="block h-full">
                  {content}
                </Link>
              );
            }

            return (
              <div key={item.id} className="h-full">
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
