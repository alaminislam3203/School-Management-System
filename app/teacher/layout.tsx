import React from "react";
import { redirect } from "next/navigation";
import TeacherSidebar, {
  TeacherMobileMenuButton,
} from "@/components/teacher/TeacherSidebar";
import TeacherActionGuard from "@/components/teacher/TeacherActionGuard";
import TeacherProfileDropdown from "@/components/teacher/TeacherProfileDropdown";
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
} from "react-icons/fa6";
import { buildRouteMetadata, TEACHER_GLOBAL_KEYWORDS } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title:
    "টিচার পোর্টাল — ১ ক্লিকে প্রশ্ন তৈরি, OMR স্ক্যানার, স্মার্টবোর্ড ও PDF টুলস (৩ মাস ফ্রি)",
  description:
    "বাংলাদেশের শিক্ষক, স্কুল ও কোচিং সেন্টারের জন্য ১ ক্লিকে NCTB প্রশ্নপত্র তৈরি (Question Studio), A4 OMR শিট মেকার ও মোবাইল ক্যামেরা OMR স্ক্যানার, ক্লাসরুম স্মার্টবোর্ড ও লোগো ওয়াটারমার্ক PDF টুলস। ৩ মাস (৯০ দিন) ফ্রি ট্রায়াল — হেল্পলাইন ০১৭২৩৪৬৪১৭৩।",
  path: "/teacher",
  keywords: TEACHER_GLOBAL_KEYWORDS,
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি স্মার্ট টিচার পোর্টাল ও OMR স্ক্যানার",
});

const teacherPortalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.ncasn.com/teacher#webpage",
      url: "https://www.ncasn.com/teacher",
      name: "নীলফামারী ক্যাডেট একাডেমি স্মার্ট টিচার পোর্টাল ও OMR মূল্যায়ন",
      inLanguage: "bn-BD",
      isPartOf: { "@id": "https://www.ncasn.com/#website" },
      about: { "@id": "https://www.ncasn.com/#teacher-software" },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "নীলফামারী ক্যাডেট একাডেমি টিচার পোর্টালে ১ ক্লিকে কীভাবে প্রশ্ন তৈরি করা যায়?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "৪র্থ থেকে ১২শ শ্রেণির NCTB অধ্যায়ভিত্তিক প্রশ্নব্যাংক বা নিজস্ব ডেটাবেজ থেকে প্রশ্ন সিলেক্ট করে এক ক্লিকেই প্রিন্ট-রেডি প্রশ্নপত্র, উত্তরপত্র ও QR কোড তৈরি করা যায়।",
          },
        },
        {
          "@type": "Question",
          name: "মোবাইল ক্যামেরা দিয়ে কীভাবে OMR খাতা চেক করা যায়?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "OMR তৈরি মেনু থেকে A4 OMR শিট প্রিন্ট করে পরীক্ষা নেওয়ার পর OMR মূল্যায়ন পেজে মোবাইল ক্যামেরা বা ছবি আপলোড করলেই নেগেটিভ মার্কিংসহ স্বয়ংক্রিয়ভাবে সঠিক ও ভুল উত্তর গণনা হয়।",
          },
        },
        {
          "@type": "Question",
          name: "শিক্ষক পোর্টাল ব্যবহারের জন্য কি কোনো সাবস্ক্রিপশন ফি লাগে?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "না, নীলফামারী ক্যাডেট একাডেমির নিবন্ধিত ও অনুমোদিত সকল শিক্ষক সম্পূর্ণ বিনামূল্যে প্রশ্ন তৈরি, OMR স্ক্যানার, স্মার্টবোর্ড ও PDF টুলস ব্যবহার করতে পারবেন।",
          },
        },
      ],
    },
  ],
};

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const role = String(
    (session?.user as { role?: string } | undefined)?.role || ""
  )
    .toUpperCase()
    .trim();
  const adminEmail = (process.env.ADMIN_EMAIL || "ncasn2019@gmail.com")
    .toLowerCase()
    .trim();
  const userEmail = String(session?.user?.email || "")
    .toLowerCase()
    .trim();
  const isAllowed =
    Boolean(session?.user) &&
    (role === "ADMIN" || role === "TEACHER" || userEmail === adminEmail);

  if (!isAllowed) {
    redirect("/login?callbackUrl=/teacher");
  }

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(teacherPortalJsonLd),
        }}
      />
      {/* Sidebar matching screenshot */}
      <TeacherSidebar institutionName={institution?.institutionName} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-3 shadow-2xs">
          {/* Left Title / Institution Status */}
          <div className="flex items-center gap-2.5">
            <TeacherMobileMenuButton />
            {institution?.institutionName ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-700 flex items-center justify-center">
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
            {/* School Teacher Portal Badge */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-nova-50 border border-nova-200 text-[#772B91] text-[11px] font-bold">
              <FaBuildingColumns className="w-3 h-3 text-[#772B91]" />
              <span>স্কুল শিক্ষক পোর্টাল</span>
            </div>

            {/* Quick Action: Create Question */}
            <Link
              href="/teacher/new-question"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-[#772B91] text-white text-xs font-bold transition-colors shadow-xs"
            >
              <FaSquarePlus className="w-3.5 h-3.5" />
              <span>প্রশ্ন তৈরি</span>
            </Link>

            {/* Quick Action: OMR Maker */}
            <Link
              href="/teacher/omr"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#772B91] hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <FaListUl className="w-3.5 h-3.5" />
              <span>OMR তৈরি</span>
            </Link>

            {/* Profile Pill or Login CTA */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <TeacherProfileDropdown
                isLoggedIn={isLoggedIn}
                name={session?.user?.name || "শিক্ষক"}
                email={session?.user?.email || null}
                avatar={teacherAvatar}
                institutionName={institution?.institutionName || null}
              />
            </div>
          </div>
        </header>

        {/* Page Content (Viewable by all, interactive actions require teacher role + institution) */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <TeacherActionGuard
            initialAuthenticated={isLoggedIn}
            initialRole={
              (session?.user as { role?: string } | undefined)?.role || null
            }
            initialHasInstitution={Boolean(institution?.institutionName)}
          >
            {children}
          </TeacherActionGuard>
        </main>
      </div>
    </div>
  );
}
