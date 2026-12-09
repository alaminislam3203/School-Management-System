import React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import StudentSidebar, {
  StudentMobileMenuButton,
} from "@/components/student/StudentSidebar";
import { FaBookOpen, FaAward } from "react-icons/fa6";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  let studentAvatar = session?.user?.image || null;
  let classGrade: number | null =
    (session?.user as { classGrade?: number | null } | undefined)?.classGrade ||
    null;

  if (session?.user?.email && (!studentAvatar || !classGrade)) {
    try {
      const dbUser = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { image: true, classGrade: true },
      });
      if (!studentAvatar && dbUser?.image) studentAvatar = dbUser.image;
      if (!classGrade && dbUser?.classGrade) classGrade = dbUser.classGrade;
    } catch {}
  }

  return (
    <div className="min-h-screen bg-slate-100/70 flex flex-col lg:flex-row antialiased text-slate-800">
      <StudentSidebar
        studentName={session?.user?.name || "শিক্ষার্থী"}
        classGrade={classGrade}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <StudentMobileMenuButton />
            <div>
              <h2 className="text-xs sm:text-sm font-black text-slate-800 leading-tight">
                {session?.user?.name || "শিক্ষার্থী ড্যাশবোর্ড"}
              </h2>
              <span className="text-[10px] text-slate-500 font-medium">
                {classGrade ? `শ্রেণি ${classGrade}` : "শিক্ষানোভা একাডেমি"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/quiz"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A1E3C] hover:bg-[#0d6efd] text-white text-xs font-bold transition-colors shadow-xs"
            >
              <FaBookOpen className="w-3.5 h-3.5" />
              <span>কুইজ দিন</span>
            </Link>

            <Link
              href="/results"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d6efd] hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <FaAward className="w-3.5 h-3.5" />
              <span>ফলাফল</span>
            </Link>

            <Link
              href="/student/account?tab=profile"
              className="w-8 h-8 rounded-full overflow-hidden border border-slate-300 bg-[#0A1E3C] text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs shrink-0"
              title={session?.user?.name || "প্রোফাইল"}
            >
              {studentAvatar ? (
                <img
                  src={studentAvatar}
                  alt={session?.user?.name || "Student"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>
                  {session?.user?.name ? session.user.name.charAt(0) : "S"}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
