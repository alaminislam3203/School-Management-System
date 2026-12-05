import React from "react";
import TeacherSidebar from "@/components/teacher/TeacherSidebar";
import TeacherActionGuard from "@/components/teacher/TeacherActionGuard";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  getTeacherInstitution,
  getRemainingTrialDays,
} from "@/lib/teacherStorage";
import {
  FaSquarePlus,
  FaListUl,
  FaBuildingColumns,
  FaClock,
  FaRightToBracket,
} from "react-icons/fa6";

export const metadata = {
  title: "শিক্ষক ড্যাশবোর্ড | Shikkha Nova",
  description:
    "শিক্ষকদের প্রশ্নপত্র তৈরি, OMR শিট মেকার ও অনলাইন পরীক্ষা পরিচালনা প্ল্যাটফর্ম",
};

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const isLoggedIn = Boolean(session?.user);
  const userId = session?.user?.id || "";
  const institution = userId ? await getTeacherInstitution(userId) : null;
  const remainingDays = getRemainingTrialDays(institution?.trialEndDate);

  let teacherAvatar = session?.user?.image || null;
  if (!teacherAvatar && session?.user?.email) {
    try {
      const dbUser = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { image: true },
      });
      if (dbUser?.image) teacherAvatar = dbUser.image;
    } catch {}
  }

  return (
    <div className="min-h-screen bg-slate-100/70 flex flex-col lg:flex-row antialiased text-slate-800">
      {/* Sidebar matching screenshot */}
      <TeacherSidebar institutionName={institution?.institutionName} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-3 shadow-2xs">
          {/* Left Title / Institution Status */}
          <div className="flex items-center gap-2.5 pl-10 lg:pl-0">
            {institution?.institutionName ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                  <FaBuildingColumns className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-black text-slate-800 leading-tight line-clamp-1">
                    {institution.institutionName}
                  </h2>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {institution.district || "বাংলাদেশ"}
                  </span>
                </div>
              </div>
            ) : (
              <Link
                href="/teacher/institution"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-colors"
              >
                <FaBuildingColumns className="w-3.5 h-3.5 text-amber-600" />
                <span>প্রতিষ্ঠান যুক্ত করুন</span>
              </Link>
            )}
          </div>

          {/* Right Status Badges & Quick Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Free Trial Countdown Badge */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[11px] font-bold">
              <FaClock className="w-3 h-3 text-emerald-600" />
              <span>ফ্রি ট্রায়াল: {remainingDays} দিন বাকি</span>
            </div>

            {/* Quick Action: Create Question */}
            <Link
              href="/teacher/new-question"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-[#0d6efd] text-white text-xs font-bold transition-colors shadow-xs"
            >
              <FaSquarePlus className="w-3.5 h-3.5" />
              <span>প্রশ্ন তৈরি</span>
            </Link>

            {/* Quick Action: OMR Maker */}
            <Link
              href="/teacher/omr"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d6efd] hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <FaListUl className="w-3.5 h-3.5" />
              <span>OMR তৈরি</span>
            </Link>

            {/* Profile Pill or Login CTA */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              {isLoggedIn ? (
                <Link
                  href="/account"
                  title={session?.user?.name || "আমার অ্যাকাউন্ট"}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-slate-300 bg-slate-800 text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs hover:ring-2 hover:ring-blue-500/40 transition"
                >
                  {teacherAvatar ? (
                    <img
                      src={teacherAvatar}
                      alt={session?.user?.name || "Teacher"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>
                      {session?.user?.name ? session.user.name.charAt(0) : "T"}
                    </span>
                  )}
                </Link>
              ) : (
                <Link
                  href="/login?callbackUrl=/teacher"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white text-xs font-bold transition-colors shadow-xs"
                >
                  <FaRightToBracket className="w-3 h-3" />
                  <span>লগইন</span>
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Page Content (Viewable by all, interactive actions require login) */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <TeacherActionGuard initialAuthenticated={isLoggedIn}>
            {children}
          </TeacherActionGuard>
        </main>
      </div>
    </div>
  );
}
