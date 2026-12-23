"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import TeacherTabRenderer from "@/components/teacher/TeacherTabRenderer";
import {
  FaChalkboardUser,
  FaFileLines,
  FaListUl,
  FaQrcode,
  FaTv,
  FaFilePdf,
  FaChair,
  FaUserGroup,
  FaBookOpen,
  FaArrowRight,
  FaUserShield,
} from "react-icons/fa6";

const TEACHER_CARDS = [
  {
    title: "আমার হাজিরা, ছুটি ও বেতন",
    desc: "দৈনিক হাজিরা, ছুটির আবেদন ও বেতন স্লিপ দেখুন",
    href: "/dashboard/teacher?tab=my-hr",
    icon: FaChalkboardUser,
    color: "bg-emerald-600",
  },
  {
    title: "১ ক্লিকে প্রশ্ন তৈরি (Studio)",
    desc: "শ্রেণি ও অধ্যায়ভিত্তিক প্রিন্ট-রেডি প্রশ্নপত্র তৈরি করুন",
    href: "/dashboard/teacher?tab=new-question",
    icon: FaBookOpen,
    color: "bg-[#772B91]",
  },
  {
    title: "আমার তৈরি প্রশ্ন ও অনলাইন পরীক্ষা",
    desc: "তৈরি করা প্রশ্নপত্র, ব্যক্তিগত ডেটাবেজ ও পরীক্ষা ম্যানেজ করুন",
    href: "/dashboard/teacher?tab=my-questions",
    icon: FaFileLines,
    color: "bg-indigo-600",
  },
  {
    title: "A4 OMR শিট তৈরি",
    desc: "পরীক্ষার জন্য কাস্টম A4 OMR উত্তরপত্র তৈরি ও প্রিন্ট করুন",
    href: "/dashboard/teacher?tab=omr",
    icon: FaListUl,
    color: "bg-blue-600",
  },
  {
    title: "OMR ক্যামেরা মূল্যায়ন",
    desc: "মোবাইল ক্যামেরা বা ছবি দিয়ে OMR খাতা মূল্যায়ন করুন",
    href: "/dashboard/teacher?tab=omr-evaluate",
    icon: FaQrcode,
    color: "bg-teal-600",
  },
  {
    title: "ক্লাসরুম স্মার্টবোর্ড",
    desc: "ডিজিটাল হোয়াইটবোর্ডে সরাসরি ক্লাস নিন",
    href: "/dashboard/teacher?tab=smartboard",
    icon: FaTv,
    color: "bg-amber-600",
  },
  {
    title: "PDF টুলস ও বুকলেট",
    desc: "PDF প্রটেক্ট, বুকলেট ও প্রিন্ট ইউটিলিটি",
    href: "/dashboard/teacher?tab=pdf-protect",
    icon: FaFilePdf,
    color: "bg-rose-600",
  },
  {
    title: "শিক্ষার্থী তালিকা",
    desc: "ক্লাস ও রোলভিত্তিক শিক্ষার্থী পরিচালনা",
    href: "/dashboard/teacher?tab=students",
    icon: FaUserGroup,
    color: "bg-slate-700",
  },
  {
    title: "সিট প্ল্যান ও ID কার্ড",
    desc: "পরীক্ষার আসন বিন্যাস ও স্টুডেন্ট ID কার্ড মেকার",
    href: "/tools/seat-plan",
    icon: FaChair,
    color: "bg-purple-700",
  },
];

function DashboardTeacherContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const role = String(session?.user?.role || "").toUpperCase();
  const isAdmin =
    role === "ADMIN" ||
    String(session?.user?.email || "").toLowerCase() === "ncasn2019@gmail.com";

  if (activeTab !== "overview") {
    return <TeacherTabRenderer tab={activeTab} />;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#772B91]">
            টিচার স্টুডিও ও পোর্টাল — নীলফামারী ক্যাডেট একাডেমি
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            স্বাগতম, <strong>{session?.user?.name || "শিক্ষক"}</strong>! এখান থেকে প্রশ্ন তৈরি, OMR স্ক্যানার, স্মার্টবোর্ড ও আপনার হাজিরা-ছুটি পরিচালনা করুন।
          </p>
        </div>
        {isAdmin && (
          <Link
            href="/dashboard"
            className="px-4 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs"
          >
            <FaUserShield /> অ্যাডমিন ড্যাশবোর্ডে ফিরে যান
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEACHER_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#772B91] hover:shadow-md transition flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-xl ${card.color} text-white flex items-center justify-center shrink-0 shadow-xs`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#772B91] transition">
                    {card.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end text-xs font-bold text-[#772B91] gap-1">
                <span>ওপেন করুন</span>
                <FaArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardTeacherPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[45vh] flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-[#772B91] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <DashboardTeacherContent />
    </Suspense>
  );
}
