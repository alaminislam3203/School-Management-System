"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { confirmSignOut } from "@/lib/logout";
import {
  FaHouse,
  FaMagnifyingGlass,
  FaAward,
  FaFilePdf,
  FaUser,
  FaUserShield,
  FaBars,
  FaXmark,
  FaShieldHalved,
  FaBookOpen,
  FaGraduationCap,
  FaHashtag,
  FaPhone,
  FaArrowRightFromBracket,
  FaBullhorn,
  FaImages,
  FaVideo,
  FaChevronRight,
  FaGear,
  FaUserCheck,
  FaGem,
  FaGift,
  FaTrophy,
  FaChalkboardUser,
  FaPlus,
  FaTableCellsLarge,
  FaListUl,
  FaUserGroup,
  FaBuildingColumns,
  FaTv,
  FaCalendarDays,
  FaCartShopping,
} from "react-icons/fa6";
import { HiSparkles } from "react-icons/hi2";

const SHOP_URL =
  process.env.NEXT_PUBLIC_SHOP_URL || "https://shop.shikkhanova.com";

interface LiveProfileState {
  name?: string;
  email?: string;
  image?: string;
  role?: string;
  classGrade?: number | null;
  rollNumber?: number | null;
  institutionName?: string;
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [liveProfile, setLiveProfile] = useState<LiveProfileState>({});
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync full user profile (role, name, avatar, institution) live from DB + upload events
  useEffect(() => {
    setImgError(false);
    if (!session?.user) {
      setLiveProfile({});
      return;
    }

    let cancelled = false;
    fetch("/api/user/profile", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (cancelled || !data?.user) return;
        const u = data.user;
        const nextState: LiveProfileState = {
          name: u.name || undefined,
          email: u.email || undefined,
          image: u.image || undefined,
          role: u.role ? String(u.role).toUpperCase().trim() : undefined,
          classGrade: u.classGrade ?? null,
          rollNumber: u.rollNumber ?? null,
        };

        if (nextState.role === "TEACHER") {
          try {
            const instRes = await fetch("/api/teacher/institution", {
              cache: "no-store",
            });
            const instData = await instRes.json();
            if (instData?.success && instData?.institution?.institutionName) {
              nextState.institutionName = instData.institution.institutionName;
            }
          } catch {}
        }

        if (!cancelled) {
          setLiveProfile(nextState);
          setImgError(false);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, session?.user?.email, session?.user?.image]);

  useEffect(() => {
    const handlePhotoUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ image?: string }>;
      if (customEvent.detail?.image) {
        setLiveProfile((prev) => ({
          ...prev,
          image: customEvent.detail.image,
        }));
        setImgError(false);
      }
    };
    window.addEventListener("profile-photo-updated", handlePhotoUpdate);
    return () => {
      window.removeEventListener("profile-photo-updated", handlePhotoUpdate);
    };
  }, []);

  const userAvatar = liveProfile.image || session?.user?.image || "";
  const effectiveRole = String(
    liveProfile.role || session?.user?.role || "STUDENT",
  )
    .toUpperCase()
    .trim();
  const displayName = liveProfile.name || session?.user?.name || "ব্যবহারকারী";
  const displayEmail = liveProfile.email || session?.user?.email || "";
  const displayClass = liveProfile.classGrade ?? session?.user?.classGrade;
  const displayRoll = liveProfile.rollNumber ?? session?.user?.rollNumber;

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when full-height menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  // If in admin panel, do not render public mobile nav
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isHomeActive = pathname === "/";
  const isTeacherActive = pathname.startsWith("/teacher");
  const isResultActive = pathname.startsWith("/results");
  const isQuizActive = pathname.startsWith("/quiz");
  const isProfileActive =
    pathname === "/account" ||
    pathname === "/login" ||
    pathname === "/profile" ||
    pathname === "/register" ||
    pathname.startsWith("/admin");

  return (
    <>
      <nav
        aria-label="মোবাইল নেভিগেশন"
        suppressHydrationWarning
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          transform: "translateZ(0)",
          WebkitTransform: "translateZ(0)",
        }}
        className="fixed bottom-0 left-0 right-0 z-40 lg:hidden pointer-events-none transform-gpu"
      >
        <div className="relative max-w-md mx-auto pointer-events-auto">
          {/* Subtle curved white halo behind center elevated button */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-5 w-16 h-16 rounded-full bg-white shadow-[0_-4px_15px_rgba(0,0,0,0.06)] -z-10" />

          {/* Center Elevated Floating Shop Button */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-6 z-20">
            <a
              href={SHOP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="নীলফামারী ক্যাডেট একাডেমি শপ — বই ও শিক্ষা সামগ্রী"
              className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#9B0D23] via-[#C8102E] to-[#E5254A] text-white flex items-center justify-center border-4 border-white shadow-[0_8px_20px_rgba(200,16,46,0.38)] active:scale-95 hover:scale-105 transition-all duration-200"
            >
              <FaCartShopping className="w-6 h-6 drop-shadow-xs" />
            </a>
          </div>

          {/* Nav Container with rounded-t-3xl and 5 Slots in Bangla */}
          <div className="bg-white/95 backdrop-blur-xl border-t border-slate-200/90 rounded-t-[26px] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] px-2 pt-2.5 pb-[calc(env(safe-area-inset-bottom)+8px)]">
            <div className="grid grid-cols-5 items-end text-center">
              {/* 1. হোম (Home) Slot */}
              <Link
                href="/"
                aria-label="হোম পেইজ"
                className={`flex flex-col items-center justify-center py-1 group transition-all duration-150 ${
                  isHomeActive
                    ? "text-[#C8102E]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <div
                  className={`w-9 h-7 flex items-center justify-center transition-transform ${
                    isHomeActive ? "scale-110" : "group-hover:scale-105"
                  }`}
                >
                  <FaHouse
                    className={`w-5 h-5 ${isHomeActive ? "text-[#C8102E]" : "text-slate-600"}`}
                  />
                </div>
                <span
                  className={`text-[11px] tracking-tight mt-0.5 leading-tight ${
                    isHomeActive
                      ? "font-black text-[#C8102E]"
                      : "font-semibold text-slate-600"
                  }`}
                >
                  হোম
                </span>
              </Link>

              {/* 2. টিচার (Teacher Portal) Slot */}
              <Link
                href="/teacher"
                aria-label="শিক্ষক প্যানেল"
                className={`flex flex-col items-center justify-center py-1 group transition-all duration-150 ${
                  isTeacherActive
                    ? "text-[#C8102E]"
                    : "text-slate-600 hover:text-[#C8102E]"
                }`}
              >
                <div
                  className={`w-9 h-7 flex items-center justify-center transition-transform ${
                    isTeacherActive ? "scale-110" : "group-hover:scale-105"
                  }`}
                >
                  <FaChalkboardUser
                    className={`w-5 h-5 transition-colors ${
                      isTeacherActive
                        ? "text-[#C8102E]"
                        : "text-slate-600 group-hover:text-[#C8102E]"
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] tracking-tight mt-0.5 leading-tight ${
                    isTeacherActive
                      ? "font-black text-[#C8102E]"
                      : "font-semibold text-slate-600 group-hover:text-[#C8102E]"
                  }`}
                >
                  টিচার
                </span>
              </Link>

              {/* 3. শপ (Shop) Slot - Elevated in Center */}
              <a
                href={SHOP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-end group transition-all duration-150 text-slate-600 hover:text-[#C8102E]"
              >
                <div className="h-7 w-full pointer-events-none" />
                <span className="text-[11px] tracking-tight mt-0.5 leading-tight font-bold text-slate-600 group-hover:text-[#C8102E]">
                  শপ
                </span>
              </a>

              {/* 4. মডেল টেস্ট (Model Test / Quiz) Slot */}
              <Link
                href="/quiz"
                aria-label="অনলাইন কুইজ ও মডেল টেস্ট"
                className={`flex flex-col items-center justify-center py-1 group transition-all duration-150 ${
                  isQuizActive
                    ? "text-[#C8102E]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <div
                  className={`w-9 h-7 flex items-center justify-center transition-transform ${
                    isQuizActive ? "scale-110" : "group-hover:scale-105"
                  }`}
                >
                  <FaBookOpen
                    className={`w-5 h-5 ${
                      isQuizActive
                        ? "text-[#C8102E]"
                        : "text-slate-600 group-hover:text-[#C8102E]"
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] tracking-tight mt-0.5 leading-tight ${
                    isQuizActive
                      ? "font-black text-[#C8102E]"
                      : "font-semibold text-slate-600"
                  }`}
                >
                  মডেল টেস্ট
                </span>
              </Link>

              {/* 5. মেনু / প্রোফাইল (Menu / Profile) Slot */}
              {mounted && session?.user ? (
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(true)}
                  aria-label="অ্যাকাউন্ট মেনু খুলুন"
                  className={`flex flex-col items-center justify-center py-1 group transition-all duration-150 ${
                    isMenuOpen || isProfileActive
                      ? "text-[#C8102E]"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <div
                    className={`w-9 h-7 flex items-center justify-center transition-transform ${
                      isMenuOpen || isProfileActive
                        ? "scale-110"
                        : "group-hover:scale-105"
                    }`}
                  >
                    {/* User Avatar with Bottom-Right Menu Hamburger Badge */}
                    <div className="relative">
                      <div className="w-7 h-7 rounded-full overflow-hidden ring-[2.5px] ring-slate-400/90 bg-slate-800 flex items-center justify-center shadow-xs">
                        {userAvatar && !imgError ? (
                          <img
                            src={userAvatar}
                            alt={session?.user?.name || "User"}
                            onError={() => setImgError(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[11px] font-black text-white">
                            {session?.user?.name
                              ? session.user.name.charAt(0)
                              : "U"}
                          </span>
                        )}
                      </div>
                      {/* Dark Circular Badge with Hamburger Menu Icon */}
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#475569] text-white flex items-center justify-center ring-2 ring-white shadow-xs">
                        <FaBars className="w-2.5 h-2.5" />
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] tracking-tight mt-0.5 leading-tight ${
                      isMenuOpen || isProfileActive
                        ? "font-black text-[#C8102E]"
                        : "font-medium text-slate-600"
                    }`}
                  >
                    মেনু
                  </span>
                </button>
              ) : (
                <Link
                  href="/login"
                  aria-label="লগইন বা একাউন্ট পেইজ"
                  className={`flex flex-col items-center justify-center py-1 group transition-all duration-150 ${
                    isProfileActive
                      ? "text-[#C8102E]"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <div
                    className={`w-9 h-7 flex items-center justify-center transition-transform ${
                      isProfileActive ? "scale-110" : "group-hover:scale-105"
                    }`}
                  >
                    <FaUser
                      className={`w-5 h-5 ${
                        isProfileActive ? "text-[#C8102E]" : "text-slate-500"
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[11px] tracking-tight mt-0.5 leading-tight ${
                      isProfileActive
                        ? "font-black text-[#C8102E]"
                        : "font-medium text-slate-500"
                    }`}
                  >
                    লগইন
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ─────────────────────────────────────────────────────────────
          SIDE DRAWER USER ACCOUNT MENU (Mobile Only)
      ───────────────────────────────────────────────────────────── */}
      {session?.user && (
        <div
          className={`fixed inset-0 z-50 lg:hidden transition-visibility duration-300 ${
            isMenuOpen ? "visible" : "invisible pointer-events-none delay-300"
          }`}
          aria-hidden={!isMenuOpen}
        >
          {/* Backdrop Overlay with blur */}
          <div
            onClick={() => setIsMenuOpen(false)}
            className={`fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity duration-300 ease-out ${
              isMenuOpen
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none"
            }`}
          />

          {/* Side Menu Drawer (Smooth Slide-In From Right) */}
          <aside
            className={`fixed top-0 right-0 bottom-0 w-full max-w-[325px] sm:max-w-[365px] bg-[#f4f7fb] shadow-2xl flex flex-col z-[51] transition-transform duration-300 ease-out transform border-l border-slate-200/90 ${
              isMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
            role="dialog"
            aria-label="অ্যাকাউন্ট মেনু"
          >
            {/* 1. Header Bar with Title & Close Button */}
            <div className="bg-white/95 backdrop-blur-md px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between shrink-0 shadow-[0_1px_4px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#051e36] text-white flex items-center justify-center shadow-xs">
                  <FaBars className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h2 className="text-[15px] font-black text-[#051e36] leading-tight">
                    অ্যাকাউন্ট মেনু
                  </h2>
                  <p className="text-[10px] text-slate-500 font-semibold">
                    {effectiveRole === "ADMIN"
                      ? "অ্যাডমিন কন্ট্রোল পোর্টাল"
                      : effectiveRole === "TEACHER"
                        ? "নীলফামারী ক্যাডেট একাডেমি শিক্ষক পোর্টাল"
                        : "নীলফামারী ক্যাডেট একাডেমি শিক্ষার্থী পোর্টাল"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-90 text-slate-700 flex items-center justify-center transition cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* 2. Scrollable Body Content */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 pb-12">
              {/* Role-Dynamic Executive Profile Card */}
              <div className="bg-gradient-to-br from-[#051e36] via-[#092d50] to-[#0f3f6c] rounded-2xl p-4 text-white shadow-[0_12px_28px_rgba(5,30,54,0.22)] border border-white/15 relative overflow-hidden">
                {/* Subtle Ambient Decorative Glow */}
                <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-sky-400/15 blur-xl pointer-events-none" />
                <div className="absolute -bottom-10 -left-8 w-24 h-24 rounded-full bg-emerald-400/10 blur-xl pointer-events-none" />

                <div className="relative z-10 flex items-center gap-3.5">
                  {/* Avatar with Clean Light Backing */}
                  <div className="w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-white/30 bg-white p-0.5 flex items-center justify-center shrink-0 shadow-md">
                    {userAvatar && !imgError ? (
                      <img
                        src={userAvatar}
                        alt={displayName}
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover rounded-[13px]"
                      />
                    ) : (
                      <div className="w-full h-full rounded-[13px] bg-[#051e36] flex items-center justify-center">
                        <span className="text-xl font-black text-white">
                          {displayName.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Role-Dynamic User Info */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-[15px] font-black text-white truncate max-w-[165px]">
                        {displayName}
                      </h3>
                      <span
                        className={`text-[9px] font-black px-2 py-0.5 rounded-full tracking-wide border shrink-0 ${
                          effectiveRole === "ADMIN"
                            ? "bg-amber-400/20 text-amber-200 border-amber-300/35"
                            : effectiveRole === "TEACHER"
                              ? "bg-emerald-400/20 text-emerald-200 border-emerald-300/35"
                              : "bg-sky-400/20 text-sky-100 border-sky-300/35"
                        }`}
                      >
                        {effectiveRole === "ADMIN"
                          ? "অ্যাডমিন"
                          : effectiveRole === "TEACHER"
                            ? "শিক্ষক"
                            : "শিক্ষার্থী"}
                      </span>
                    </div>
                    <p className="text-[11px] text-sky-100/80 truncate">
                      {displayEmail}
                    </p>

                    <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-sky-100/90 pt-0.5">
                      {effectiveRole === "TEACHER" ? (
                        <span className="inline-flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-md font-semibold border border-white/15 truncate max-w-[200px]">
                          <FaBuildingColumns className="w-2.5 h-2.5 text-emerald-300 shrink-0" />
                          <span className="truncate">
                            {liveProfile.institutionName || "শিক্ষক অ্যাকাউন্ট"}
                          </span>
                        </span>
                      ) : effectiveRole === "ADMIN" ? (
                        <span className="inline-flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-md font-semibold border border-white/15">
                          <FaUserShield className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                          <span>মাস্টার অ্যাডমিন কন্ট্রোল</span>
                        </span>
                      ) : (
                        <>
                          {displayClass && (
                            <span className="bg-white/10 px-2 py-0.5 rounded-md font-bold border border-white/15">
                              শ্রেণি {displayClass}
                            </span>
                          )}
                          {displayRoll && (
                            <span className="bg-white/10 px-2 py-0.5 rounded-md font-bold border border-white/15">
                              রোল {displayRoll}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Role-Dynamic Action Row inside Card */}
                <div className="relative z-10 mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between gap-2">
                  <Link
                    href="/account"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 active:scale-98 text-xs font-bold text-white border border-white/15 flex items-center justify-center gap-1.5 transition"
                  >
                    <FaGear className="w-3.5 h-3.5 text-sky-300" />
                    <span>প্রোফাইল সেটিংস</span>
                  </Link>

                  {effectiveRole === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setIsMenuOpen(false)}
                      className="py-2 px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-bold text-white shadow-sm flex items-center gap-1.5 transition active:scale-98"
                    >
                      <FaUserShield className="w-3.5 h-3.5" />
                      <span>অ্যাডমিন</span>
                    </Link>
                  )}

                  {effectiveRole === "TEACHER" && (
                    <Link
                      href="/teacher"
                      onClick={() => setIsMenuOpen(false)}
                      className="py-2 px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-bold text-white shadow-sm flex items-center gap-1.5 transition active:scale-98"
                    >
                      <FaChalkboardUser className="w-3.5 h-3.5" />
                      <span>শিক্ষক প্যানেল</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* Group 1: Role-Dynamic Primary Section */}
              {effectiveRole === "TEACHER" ? (
                <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-2.5">
                  <div className="px-1 text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <FaChalkboardUser className="text-[#051e36]" />
                    <span>শিক্ষক পোর্টাল ও শর্টকাট</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/teacher"
                      onClick={() => setIsMenuOpen(false)}
                      className="p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200/70 hover:border-sky-200 transition flex items-center gap-2.5"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#051e36] text-white flex items-center justify-center shrink-0">
                        <FaTableCellsLarge className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 leading-tight">
                        ড্যাশবোর্ড
                      </span>
                    </Link>

                    <Link
                      href="/teacher/new-question"
                      onClick={() => setIsMenuOpen(false)}
                      className="p-2.5 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200/80 transition flex items-center gap-2.5"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <FaPlus className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-emerald-950 leading-tight">
                        ১ ক্লিকে প্রশ্ন
                      </span>
                    </Link>

                    <Link
                      href="/teacher/my-questions"
                      onClick={() => setIsMenuOpen(false)}
                      className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition flex items-center gap-2.5"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                        <FaListUl className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 leading-tight">
                        তৈরী প্রশ্ন
                      </span>
                    </Link>

                    <Link
                      href="/teacher/students"
                      onClick={() => setIsMenuOpen(false)}
                      className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition flex items-center gap-2.5"
                    >
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                        <FaUserGroup className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 leading-tight">
                        শিক্ষার্থী
                      </span>
                    </Link>

                    <Link
                      href="/teacher/smartboard"
                      onClick={() => setIsMenuOpen(false)}
                      className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition flex items-center gap-2.5"
                    >
                      <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                        <FaTv className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 leading-tight">
                        স্মার্টবোর্ড
                      </span>
                    </Link>

                    <Link
                      href="/teacher/omr"
                      onClick={() => setIsMenuOpen(false)}
                      className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition flex items-center gap-2.5"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                        <FaFilePdf className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 leading-tight">
                        OMR মেকার
                      </span>
                    </Link>
                  </div>

                  <div className="pt-1 border-t border-slate-100 space-y-0.5">
                    <Link
                      href="/results"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition group"
                    >
                      <div className="flex items-center gap-2.5">
                        <FaAward className="w-3.5 h-3.5 text-amber-600" />
                        <span className="text-xs font-bold text-slate-700">
                          রেজাল্ট ও মার্কশিট
                        </span>
                      </div>
                      <FaChevronRight className="w-3 h-3 text-slate-400" />
                    </Link>
                    <Link
                      href="/teacher/institution"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition group"
                    >
                      <div className="flex items-center gap-2.5">
                        <FaBuildingColumns className="w-3.5 h-3.5 text-[#051e36]" />
                        <span className="text-xs font-bold text-slate-700">
                          আমার প্রতিষ্ঠান সেটিংস
                        </span>
                      </div>
                      <FaChevronRight className="w-3 h-3 text-slate-400" />
                    </Link>
                    <Link
                      href="/teacher/subscription"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition group"
                    >
                      <div className="flex items-center gap-2.5">
                        <FaCalendarDays className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-xs font-bold text-slate-700">
                          আমার সাবস্ক্রিপশন
                        </span>
                      </div>
                      <FaChevronRight className="w-3 h-3 text-slate-400" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-1">
                  <div className="px-2 py-1 text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FaBookOpen className="text-[#051e36]" />
                    <span>
                      {effectiveRole === "ADMIN"
                        ? "অ্যাডমিন ও একাডেমিক শর্টকাট"
                        : "একাডেমিক কার্যক্রম ও শিটসমূহ"}
                    </span>
                  </div>

                  {effectiveRole === "ADMIN" && (
                    <>
                      <Link
                        href="/admin"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-[#051e36] text-white flex items-center justify-center shrink-0">
                            <FaUserShield className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800 group-hover:text-[#051e36] transition">
                              অ্যাডমিন ড্যাশবোর্ড
                            </p>
                            <p className="text-[10px] text-slate-400">
                              সিস্টেম, পেমেন্ট ও শিক্ষার্থী পরিচালনা
                            </p>
                          </div>
                        </div>
                        <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </Link>

                      <Link
                        href="/attendance"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                            <FaUserCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800 group-hover:text-[#051e36] transition">
                              দৈনিক রোল হাজিরা (অ্যাডমিন)
                            </p>
                            <p className="text-[10px] text-slate-400">
                              তারিখ অনুযায়ী ক্লাসে উপস্থিতি গ্রহণ
                            </p>
                          </div>
                        </div>
                        <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </>
                  )}

                  <Link
                    href="/student/my-notes"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#C8102E] flex items-center justify-center shrink-0">
                        <FaFilePdf className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-[#051e36] transition">
                          সংগৃহীত পিডিএফ শিট ও নোট
                        </p>
                        <p className="text-[10px] text-slate-400">
                          অনুমোদিত শিট ও ডাউনলোড লিঙ্ক
                        </p>
                      </div>
                    </div>
                    <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <Link
                    href="/results"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <FaAward className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-[#051e36] transition">
                          রেজাল্ট ও মার্কশিট
                        </p>
                        <p className="text-[10px] text-slate-400">
                          রোল নম্বর দিয়ে গ্রেড ও নম্বরপত্র
                        </p>
                      </div>
                    </div>
                    <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <Link
                    href="/quiz"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <FaGem className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-[#051e36] transition">
                          কুইজ ও মডেল টেস্ট
                        </p>
                        <p className="text-[10px] text-slate-400">
                          ফ্রি ও পেইড স্পেশাল মডেল টেস্ট
                        </p>
                      </div>
                    </div>
                    <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <Link
                    href="/student/leaderboard"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <FaTrophy className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-[#051e36] transition">
                          কুইজ লিডারবোর্ড (মেধাতালিকা)
                        </p>
                        <p className="text-[10px] text-slate-400">
                          সেরা ফলাফল ও মেডেল তালিকা
                        </p>
                      </div>
                    </div>
                    <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <Link
                    href="/pdfs"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#051e36] flex items-center justify-center shrink-0">
                        <HiSparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-[#051e36] transition">
                          নতুন হ্যান্ডনোট ও সাজেশন শপ
                        </p>
                        <p className="text-[10px] text-slate-400">
                          বিকাশ/নগদ পেমেন্টে নোট কিনুন
                        </p>
                      </div>
                    </div>
                    <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              )}

              {/* Group 2: Account Settings */}
              <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-1">
                <div className="px-2 py-1 text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <FaGear className="text-[#051e36]" />
                  <span>অ্যাকাউন্ট ও প্রোফাইল</span>
                </div>

                {effectiveRole === "STUDENT" && (
                  <Link
                    href="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#051e36] flex items-center justify-center shrink-0">
                        <FaUser className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-[#051e36] transition">
                          আমার শিক্ষার্থী প্রোফাইল
                        </p>
                        <p className="text-[10px] text-slate-400">
                          ব্যক্তিগত ও একাডেমিক পরিচিতি
                        </p>
                      </div>
                    </div>
                    <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                )}

                <Link
                  href="/account"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                      <FaGear className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 group-hover:text-[#051e36] transition">
                        ছবি ও তথ্য পরিবর্তন
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {effectiveRole === "TEACHER"
                          ? "নাম, প্রোফাইল ছবি ও মোবাইল নম্বর এডিট"
                          : effectiveRole === "ADMIN"
                            ? "অ্যাডমিন নাম, ছবি ও যোগাযোগ এডিট"
                            : "নাম, মোবাইল নম্বর, শ্রেণি ও রোল এডিট"}
                      </p>
                    </div>
                  </div>
                  <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href="/password"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                      <FaShieldHalved className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 group-hover:text-[#C8102E] transition">
                        পাসওয়ার্ড ও নিরাপত্তা
                      </p>
                      <p className="text-[10px] text-slate-400">
                        অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করুন
                      </p>
                    </div>
                  </div>
                  <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>

              {/* Group 3: Coaching Notices & Media */}
              <div className="bg-white rounded-2xl p-3 border border-slate-200/90 shadow-xs space-y-1">
                <div className="px-2 py-1 text-[11px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <FaBullhorn className="text-brand-600" />
                  <span>অন্যান্য পেজ ও তথ্য</span>
                </div>

                <Link
                  href="/notices"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                      <FaBullhorn className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 group-hover:text-[#C8102E] transition">
                      জরুরি নোটিশবোর্ড
                    </span>
                  </div>
                  <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href="/gallery"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                      <FaImages className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 group-hover:text-[#C8102E] transition">
                      ফটো গ্যালারি
                    </span>
                  </div>
                  <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href="/videos"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                      <FaVideo className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 group-hover:text-[#C8102E] transition">
                      ভিডিও ক্লাস ও গাইডলাইন
                    </span>
                  </div>
                  <FaChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>

              {/* Helpline Box */}
              <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <FaPhone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-emerald-950">
                      কোচিং হেল্পলাইন
                    </p>
                    <p className="text-[11px] font-bold text-emerald-700">
                      ০১৭২৩৪৬৪১৭৩
                    </p>
                  </div>
                </div>
                <a
                  href="tel:01723464173"
                  className="bg-[#facc15] hover:bg-[#772B91] text-slate-950 hover:text-white text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-xs transition"
                >
                  কল করুন
                </a>
              </div>

              {/* Logout Button */}
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  confirmSignOut();
                }}
                className="w-full p-3.5 rounded-2xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 active:scale-98 border border-rose-200 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaArrowRightFromBracket className="w-4 h-4" />
                <span>লগআউট করুন</span>
              </button>

              {/* Develop By Image */}
              <div className="pt-1 pb-2 flex items-center justify-center">
                <a
                  href="https://merxodevsolutions.pro.bd/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Visit Merxo Dev Solutions"
                  className="inline-flex items-center"
                >
                  <img
                    src="/assets/development.gif"
                    alt="Developed by Merxo Dev Solutions"
                    className="h-9 w-auto object-contain"
                  />
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
