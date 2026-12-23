"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_LANDING_CONTENT,
  getStoredLandingContent,
} from "@/lib/defaultLandingContent";
import {
  FaBuildingColumns,
  FaBookOpenReader,
  FaCoins,
  FaFutbol,
  FaAward,
  FaUserPlus,
  FaCircleCheck,
  FaFacebook,
  FaArrowUpRightFromSquare,
} from "react-icons/fa6";

interface PortalCardLink {
  label: string;
  href: string;
}

interface PortalCard {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  links: PortalCardLink[];
}

const SCHOOL_PORTAL_CARDS: PortalCard[] = [
  {
    title: "প্রতিষ্ঠান সংক্রান্ত তথ্য",
    icon: FaBuildingColumns,
    links: [
      { label: "প্রতিষ্ঠান পরিচিতি", href: "/about" },
      { label: "প্রধান শিক্ষক ও পরিচালকের বাণী", href: "/chairman-message" },
      { label: "ক্যাম্পাস ফটো গ্যালারি", href: "/gallery" },
      { label: "গোপনীয়তা ও নীতিমালা", href: "/privacy-policy" },
      { label: "শর্তাবলি ও বিধিমালা", href: "/terms-and-conditions" },
      { label: "যোগাযোগ ও ঠিকানা", href: "/contact-us" },
    ],
  },
  {
    title: "পাঠদান সংক্রান্ত তথ্য",
    icon: FaBookOpenReader,
    links: [
      { label: "শিক্ষক মণ্ডলী ও টিচার পোর্টাল", href: "/teacher" },
      { label: "পাঠ্যসূচি ও হ্যান্ডনোট (PDF)", href: "/pdfs" },
      { label: "অনলাইন ক্লাস ও ভিডিও লেকচার", href: "/videos" },
      { label: "নোটিশ ও পরীক্ষার রুটিন", href: "/notices" },
      { label: "অনলাইন MCQ মডেল টেস্ট", href: "/quiz" },
    ],
  },
  {
    title: "বেতন, ফি ও বাজেট",
    icon: FaCoins,
    links: [
      { label: "অনলাইন বেতন ও ফি পরিশোধ", href: "/pay-fee" },
      { label: "ভর্তি ফি পেমেন্ট পোর্টাল", href: "/admission/makePayment" },
      { label: "আবেদন ও পেমেন্ট নিশ্চিতকরণ", href: "/admission/confirm" },
      { label: "শিক্ষার্থী আইডি ও ফি লেজার", href: "/student/school-card" },
    ],
  },
  {
    title: "কো-কারিকুলার ও স্মার্ট টুলস",
    icon: FaFutbol,
    links: [
      { label: "GPA ক্যালকুলেটর ও গ্রেড হিসাব", href: "/tools/gpa-calculator" },
      { label: "মেধা তালিকা ও র‍্যাঙ্ক সর্টার", href: "/tools/rank-sorter" },
      { label: "স্টাডি প্ল্যানার ও রুটিন", href: "/tools/study-planner" },
      { label: "AI স্টাডি অ্যাসিস্ট্যান্ট", href: "/tools/ai-study-assistant" },
      { label: "কৃতি শিক্ষার্থী ও লিডারবোর্ড", href: "/leaderboard" },
    ],
  },
  {
    title: "পরীক্ষা ও ফলাফল সংক্রান্ত",
    icon: FaAward,
    links: [
      { label: "পরীক্ষার ফলাফল ও মার্কশিট", href: "/results" },
      { label: "ভর্তি পরীক্ষার প্রবেশপত্র ডাউনলোড", href: "/admission/getAdmitCard" },
      { label: "অ্যাডমিট কার্ড জেনারেটর", href: "/tools/admit-card" },
      { label: "প্রত্যয়নপত্র ও সার্টিফিকেট মেকার", href: "/tools/certificate-maker" },
      { label: "অনলাইন কুইজ ও মূল্যায়ন", href: "/quiz" },
    ],
  },
  {
    title: "ভর্তি সংক্রান্ত তথ্য",
    icon: FaUserPlus,
    links: [
      { label: "অনলাইন ভর্তি আবেদন ২০২৬", href: "/admission" },
      { label: "ভর্তি নির্দেশিকা ও শর্তাবলি", href: "/admission" },
      { label: "ভর্তি ফি পেমেন্ট ও রসিদ", href: "/admission/makePayment" },
      { label: "প্রবেশপত্র ও আবেদন স্ট্যাটাস", href: "/admission/getAdmitCard" },
    ],
  },
];

const IMPORTANT_GOVT_LINKS = [
  { label: "মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর", href: "https://dshe.gov.bd" },
  { label: "শিক্ষা মন্ত্রণালয়", href: "https://moedu.gov.bd" },
  { label: "জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)", href: "https://nctb.gov.bd" },
  { label: "দিনাজপুর শিক্ষা বোর্ড", href: "https://dinajpureducationboard.gov.bd" },
  { label: "এসএসসি/এইচএসসি ফলাফল ওয়েবসাইট", href: "https://www.educationboardresults.gov.bd" },
  { label: "প্রাথমিক শিক্ষা অধিদপ্তর", href: "https://dpe.gov.bd" },
  { label: "বাংলাদেশ কারিগরি শিক্ষা বোর্ড", href: "https://bteb.gov.bd" },
  { label: "প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট", href: "https://pmeat.gov.bd" },
  { label: "শিক্ষক বাতায়ন", href: "https://www.teachers.gov.bd" },
  { label: "জাতীয় বিশ্ববিদ্যালয়", href: "https://www.nu.ac.bd" },
];

export default function SchoolPortalInfoSection() {
  const [facebookPageUrl, setFacebookPageUrl] = useState<string>(
    DEFAULT_LANDING_CONTENT.contact.facebookPageUrl ||
      "https://www.facebook.com/ncasn2019",
  );
  const fbBoxRef = useRef<HTMLDivElement | null>(null);
  const [fbWidth, setFbWidth] = useState<number>(320);

  useEffect(() => {
    const el = fbBoxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const updateWidth = () => {
      const w = Math.floor(el.clientWidth);
      if (w > 0) {
        setFbWidth(Math.min(500, Math.max(180, w)));
      }
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    try {
      const stored = getStoredLandingContent();
      if (stored?.contact?.facebookPageUrl) {
        setFacebookPageUrl(stored.contact.facebookPageUrl);
      }
    } catch {}

    fetch("/api/landing", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.content?.contact?.facebookPageUrl) {
          setFacebookPageUrl(data.content.contact.facebookPageUrl);
        }
      })
      .catch(() => {});

    const onLandingUpdated = (e: Event) => {
      const detail = (e as CustomEvent<any>)?.detail;
      if (detail?.contact?.facebookPageUrl) {
        setFacebookPageUrl(detail.contact.facebookPageUrl);
      }
    };
    window.addEventListener("sn-landing-updated", onLandingUpdated);
    return () =>
      window.removeEventListener("sn-landing-updated", onLandingUpdated);
  }, []);

  const cleanFbUrl =
    facebookPageUrl?.trim() || "https://www.facebook.com/ncasn2019";
  const fbHeight = 420;
  const fbEmbedSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    cleanFbUrl,
  )}&tabs=timeline&width=${fbWidth}&height=${fbHeight}&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left 8 Columns: 6-Card School Information Portal Grid */}
      <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {SCHOOL_PORTAL_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-slate-50 rounded-xl border-2 border-slate-300 shadow-xs hover:shadow-md hover:border-[#772B91] transition-all p-4 sm:p-5 flex flex-col gap-3"
            >
              <h3 className="text-base sm:text-lg font-black text-slate-900 border-b-2 border-slate-200 pb-2">
                {card.title}
              </h3>

              <div className="flex items-start gap-4 pt-1">
                <div className="w-14 h-14 sm:w-16 sm:h-16 text-[#772B91] flex items-center justify-center shrink-0 mt-1">
                  <Icon className="w-12 h-12 sm:w-14 sm:h-14" />
                </div>

                <ul className="flex-1 min-w-0 space-y-2">
                  {card.links.map((item) => (
                    <li key={`${card.title}-${item.label}`}>
                      <Link
                        href={item.href}
                        className="inline-flex items-start gap-2 text-sm sm:text-[15px] font-semibold text-slate-700 hover:text-[#772B91] transition-colors group/link leading-snug"
                      >
                        <span className="text-[#772B91] text-base sm:text-lg leading-none mt-0.5 shrink-0 group-hover/link:translate-x-0.5 transition-transform">
                          ▸
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right 4 Columns: Facebook Page Live Scrollable Preview + Important Links */}
      <div className="lg:col-span-4 space-y-5">
        {/* 1. Facebook Page Preview Box ("আমাদের সাথে থাকুন") */}
        <div className="bg-white rounded-xl border-2 border-slate-300 shadow-sm overflow-hidden">
          <div className="bg-[#772B91] text-white px-4 py-2.5 text-sm font-black text-center tracking-wide flex items-center justify-center gap-2">
            <FaFacebook className="w-4 h-4" />
            <span>আমাদের সাথে থাকুন</span>
          </div>

          <div
            ref={fbBoxRef}
            className="relative w-full bg-slate-50 flex justify-center overflow-hidden"
            style={{ height: fbHeight }}
          >
            {/* Fallback Preview Behind Iframe (visible if browser/adblocker blocks Facebook embed) */}
            <div className="absolute inset-0 z-0 flex flex-col justify-between p-3 bg-white text-center">
              <div className="rounded-lg overflow-hidden border border-slate-200 relative h-28 bg-slate-100">
                <img
                  src="/banners/banner1.webp"
                  alt="নীলফামারী ক্যাডেট একাডেমি"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="-mt-10 relative z-10 flex flex-col items-center gap-1.5">
                <div className="w-16 h-16 rounded-full bg-white p-1 border-2 border-[#772B91] shadow-md overflow-hidden">
                  <img
                    src="/logo.png"
                    alt="নীলফামারী ক্যাডেট একাডেমি"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h4 className="text-sm font-black text-slate-900">
                  নীলফামারী ক্যাডেট একাডেমি
                </h4>
                <p className="text-xs text-slate-500 font-medium">
                  আনন্দবাবুর পুল, নীলফামারী সদর • @ncasn2019
                </p>
              </div>
              <div className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-2.5 leading-relaxed">
                সরাসরি Facebook টাইমলাইন দেখতে আপনার ব্রাউজারের অ্যাড-ব্লকার (যদি থাকে) বন্ধ করুন অথবা নিচের বাটনে ক্লিক করে পেজটি ভিজিট করুন।
              </div>
            </div>

            {/* Live Scrollable Facebook Page Plugin Iframe */}
            <iframe
              key={cleanFbUrl}
              src={fbEmbedSrc}
              title="Facebook Page Timeline Preview"
              width={fbWidth}
              height={fbHeight}
              style={{
                border: "none",
                overflow: "hidden",
                width: `${fbWidth}px`,
                height: `${fbHeight}px`,
              }}
              scrolling="yes"
              allowFullScreen
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              loading="lazy"
              className="relative z-10"
            />
          </div>

          <div className="p-2.5 bg-slate-50 border-t-2 border-slate-200">
            <a
              href={cleanFbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white text-xs sm:text-sm font-extrabold transition"
            >
              <FaFacebook className="w-4 h-4" />
              <span>Facebook পেজ ভিজিট করুন</span>
              <FaArrowUpRightFromSquare className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* 2. Important Govt / Education Links ("গুরুত্বপূর্ণ লিংক") */}
        <div className="bg-white rounded-xl border-2 border-slate-300 shadow-sm overflow-hidden">
          <div className="bg-[#772B91] text-white px-4 py-2.5 text-sm font-black text-center tracking-wide">
            গুরুত্বপূর্ণ লিংক
          </div>

          <ul className="p-4 space-y-2.5">
            {IMPORTANT_GOVT_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 text-sm font-semibold text-slate-700 hover:text-[#772B91] transition-colors leading-snug"
                >
                  <FaCircleCheck className="w-4 h-4 text-[#772B91] shrink-0 mt-0.5" />
                  <span>{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
