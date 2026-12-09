"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { confirmSignOut } from "@/lib/logout";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaUser,
  FaCamera,
  FaEnvelope,
  FaPhone,
  FaGraduationCap,
  FaHashtag,
  FaCheck,
  FaCircleCheck,
  FaCircleExclamation,
  FaClock,
  FaShieldHalved,
  FaArrowRightFromBracket,
  FaUserShield,
  FaCloudArrowUp,
  FaFilePdf,
  FaArrowRight,
  FaLock,
  FaAward,
  FaBookOpen,
  FaChevronRight,
  FaGear,
  FaTrophy,
  FaCopy,
  FaXmark,
  FaBuildingColumns,
  FaTableCellsLarge,
  FaSquarePlus,
  FaListUl,
  FaTv,
  FaCalendarDays,
  FaChalkboardUser,
} from "react-icons/fa6";
import { TbCashBanknote } from "react-icons/tb";
import { HiSparkles } from "react-icons/hi2";
import TwoFactorSettingsCard from "@/components/common/TwoFactorSettingsCard";
import StudentInstitutionsCard from "@/components/account/StudentInstitutionsCard";

export default function AccountPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [teacherInstitution, setTeacherInstitution] = useState<{
    institutionName?: string;
    institutionEnglishName?: string;
    division?: string;
    district?: string;
    upazila?: string;
    address?: string;
    officialPhone?: string;
    subscriptionPlan?: string;
  } | null>(null);
  const [msg, setMsg] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  // Profile Form State
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    classGrade: "7",
    rollNumber: "",
    fatherName: "",
    motherName: "",
    schoolName: "",
    dateOfBirth: "",
    religion: "ইসলাম",
    fourthSubject: "উচ্চতর গণিত",
    image: "",
    role: "STUDENT",
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      const role = String(
        (session?.user as { role?: string } | undefined)?.role || ""
      ).toUpperCase();
      if (role === "TEACHER") {
        router.replace("/teacher/account");
      } else if (role === "ADMIN") {
        router.replace("/admin?tab=settings");
      } else if (role === "STUDENT") {
        router.replace("/student/account");
      }
    }
  }, [status, session, router]);

  useEffect(() => {
    if (session?.user) {
      fetchUserProfile();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [session, status]);

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile");
      const data = await res.json();
      if (data.user) {
        const userRole = data.user.role || "STUDENT";
        setProfile({
          name: data.user.name || "",
          email: data.user.email || "",
          phone: data.user.phone || "",
          classGrade: data.user.classGrade
            ? data.user.classGrade.toString()
            : userRole === "STUDENT"
              ? "7"
              : "",
          rollNumber: data.user.rollNumber
            ? data.user.rollNumber.toString()
            : "",
          fatherName: data.user.fatherName || "",
          motherName: data.user.motherName || "",
          schoolName: data.user.schoolName || "",
          dateOfBirth: data.user.dateOfBirth || "",
          religion: data.user.religion || "ইসলাম",
          fourthSubject: data.user.fourthSubject || "উচ্চতর গণিত",
          image: data.user.image || session?.user?.image || "",
          role: userRole,
        });

        if (userRole === "TEACHER") {
          try {
            const instRes = await fetch("/api/teacher/institution");
            const instData = await instRes.json();
            if (instData.success && instData.institution) {
              setTeacherInstitution(instData.institution);
            }
          } catch {}
        }
      }
    } catch {
      if (session?.user) {
        const fallbackRole = session.user.role || "STUDENT";
        setProfile({
          name: session.user.name || "",
          email: session.user.email || "",
          phone: session.user.phone || "",
          classGrade: session.user.classGrade
            ? session.user.classGrade.toString()
            : fallbackRole === "STUDENT"
              ? "7"
              : "",
          rollNumber: session.user.rollNumber
            ? session.user.rollNumber.toString()
            : "",
          fatherName: "",
          motherName: "",
          schoolName: "",
          dateOfBirth: "",
          religion: "ইসলাম",
          fourthSubject: "উচ্চতর গণিত",
          image: session.user.image || "",
          role: fallbackRole,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Photo Upload (Cloudinary with Local Fallback)
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMsg({
        text: "অনুগ্রহ করে শুধুমাত্র ছবি ফাইল (JPG, PNG, WebP) নির্বাচন করুন",
        type: "error",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMsg({ text: "ছবি সর্বোচ্চ ৫ মেগাবাইট হতে পারবে", type: "error" });
      return;
    }

    setUploading(true);
    setMsg(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/user/upload-photo", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "ছবি আপলোড করা যায়নি");
      }

      const uploadedUrl = data.imageUrl || data.url || "";
      if (!uploadedUrl) {
        throw new Error("আপলোড করা ছবির লিংক পাওয়া যায়নি");
      }

      setProfile((prev) => ({ ...prev, image: uploadedUrl }));

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("profile-photo-updated", {
            detail: { image: uploadedUrl },
          }),
        );
      }

      if (update) {
        await update({
          user: {
            image: uploadedUrl,
          },
        });
      }

      setMsg({ text: "প্রোফাইল ছবি সফলভাবে আপডেট হয়েছে!", type: "success" });
    } catch (err: any) {
      setMsg({ text: err.message || "ছবি আপলোডে সমস্যা হয়েছে", type: "error" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Handle Profile Details Update
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setMsg(null);

    try {
      const isStudentRole = profile.role === "STUDENT";
      const payload = isStudentRole
        ? {
            name: profile.name,
            phone: profile.phone,
            classGrade: profile.classGrade
              ? parseInt(profile.classGrade)
              : null,
            rollNumber: profile.rollNumber
              ? parseInt(profile.rollNumber)
              : null,
            fatherName: profile.fatherName,
            motherName: profile.motherName,
            schoolName: profile.schoolName,
            dateOfBirth: profile.dateOfBirth,
            religion: profile.religion,
            fourthSubject: profile.fourthSubject,
          }
        : {
            name: profile.name,
            phone: profile.phone,
          };

      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "তথ্য সংরক্ষণ করা যায়নি");
      }

      setMsg({ text: "প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!", type: "success" });

      if (update) {
        await update({
          user: isStudentRole
            ? {
                name: profile.name,
                phone: profile.phone,
                classGrade: profile.classGrade
                  ? parseInt(profile.classGrade)
                  : null,
                rollNumber: profile.rollNumber
                  ? parseInt(profile.rollNumber)
                  : null,
              }
            : {
                name: profile.name,
                phone: profile.phone,
              },
        });
      }
    } catch (err: any) {
      setMsg({ text: err.message || "সমস্যা হয়েছে", type: "error" });
    } finally {
      setSavingProfile(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <FaClock className="w-8 h-8 text-brand-600 animate-spin mx-auto" />
        <p className="text-sm font-bold text-slate-600">
          অ্যাকাউন্ট তথ্য লোড হচ্ছে...
        </p>
      </div>
    );
  }

  if (!session?.user) return null;

  const isAdmin = profile.role === "ADMIN";
  const isTeacher = profile.role === "TEACHER";
  const isStudent = !isAdmin && !isTeacher;

  const sideMenuItems = isTeacher
    ? [
        {
          id: "profile",
          label: "প্রোফাইল ও ব্যক্তিগত তথ্য",
          sublabel: "নাম, মোবাইল নম্বর ও ছবি আপডেট",
          href: "/account",
          icon: FaUser,
          active: true,
        },
        {
          id: "security",
          label: "নিরাপত্তা ও পাসওয়ার্ড",
          sublabel: "পাসওয়ার্ড পরিবর্তন করুন",
          href: "/password",
          icon: FaShieldHalved,
          active: false,
        },
        {
          id: "teacher-dashboard",
          label: "শিক্ষক ড্যাশবোর্ড",
          sublabel: "প্রশ্ন, OMR ও পরীক্ষা পরিচালনা",
          href: "/teacher",
          icon: FaTableCellsLarge,
          active: false,
        },
        {
          id: "institution",
          label: "আমার প্রতিষ্ঠান",
          sublabel: "প্রতিষ্ঠানের নাম, লোগো ও ঠিকানা",
          href: "/teacher/institution",
          icon: FaBuildingColumns,
          active: false,
        },
        {
          id: "new-question",
          label: "১ ক্লিকে প্রশ্ন তৈরী",
          sublabel: "ডায়নামিক প্রশ্ন স্টুডিও",
          href: "/teacher/new-question",
          icon: FaSquarePlus,
          active: false,
        },
        {
          id: "my-questions",
          label: "আমার তৈরী প্রশ্ন",
          sublabel: "সংরক্ষিত প্রশ্নপত্রের তালিকা",
          href: "/teacher/my-questions",
          icon: FaListUl,
          active: false,
        },
        {
          id: "smartboard",
          label: "স্মার্টবোর্ড",
          sublabel: "ইন্টারঅ্যাক্টিভ ক্লাস বোর্ড",
          href: "/teacher/smartboard",
          icon: FaTv,
          active: false,
        },
        {
          id: "subscription",
          label: "আমার সাবস্ক্রিপশন",
          sublabel: "প্ল্যান ও মেয়াদ বিস্তারিত",
          href: "/teacher/subscription",
          icon: FaCalendarDays,
          active: false,
        },
      ]
    : isAdmin
      ? [
          {
            id: "profile",
            label: "অ্যাডমিন প্রোফাইল তথ্য",
            sublabel: "নাম, মোবাইল নম্বর ও ছবি আপডেট",
            href: "/account",
            icon: FaUser,
            active: true,
          },
          {
            id: "security",
            label: "নিরাপত্তা ও পাসওয়ার্ড",
            sublabel: "পাসওয়ার্ড পরিবর্তন করুন",
            href: "/password",
            icon: FaShieldHalved,
            active: false,
          },
          {
            id: "teacher-dashboard",
            label: "শিক্ষক ড্যাশবোর্ড",
            sublabel: "প্রশ্ন, OMR ও স্মার্টবোর্ড",
            href: "/teacher",
            icon: FaChalkboardUser,
            active: false,
          },
          {
            id: "results",
            label: "পরীক্ষার রেজাল্ট অনুসন্ধান",
            sublabel: "রোল ও শ্রেণি অনুযায়ী গ্রেডশিট",
            href: "/results",
            icon: FaAward,
            active: false,
          },
          {
            id: "leaderboard",
            label: "কুইজ লিডারবোর্ড",
            sublabel: "মেধাতালিকা ও সেরা র‍্যাঙ্কিং স্কোর",
            href: "/leaderboard",
            icon: FaTrophy,
            active: false,
          },
        ]
      : [
          {
            id: "profile",
            label: "প্রোফাইল ও একাডেমিক তথ্য",
            sublabel: "নাম, শ্রেণি, রোল ও মোবাইল আপডেট",
            href: "/account",
            icon: FaUser,
            active: true,
          },
          {
            id: "security",
            label: "নিরাপত্তা ও পাসওয়ার্ড",
            sublabel: "পাসওয়ার্ড পরিবর্তন করুন",
            href: "/password",
            icon: FaShieldHalved,
            active: false,
          },
          {
            id: "notes",
            label: "আমার শিট ও ফলাফল",
            sublabel: "সংগৃহীত শিট ও মার্কশিট",
            href: "/my-notes",
            icon: FaBookOpen,
            active: false,
          },
          {
            id: "fee",
            label: "কোচিং মাসিক ফি (৳১২০০)",
            sublabel: "অনলাইন ফি জমা ও রসিদ ডাউনলোড",
            href: "/pay-fee",
            icon: TbCashBanknote,
            active: false,
          },
          {
            id: "card",
            label: "শিক্ষার্থী প্রোফাইল কার্ড",
            sublabel: "অফিশিয়াল পরিচিতিপত্র দেখুন",
            href: "/profile",
            icon: FaGraduationCap,
            active: false,
          },
          {
            id: "results",
            label: "পরীক্ষার রেজাল্ট অনুসন্ধান",
            sublabel: "রোল ও শ্রেণি অনুযায়ী গ্রেডশিট",
            href: "/results",
            icon: FaAward,
            active: false,
          },
          {
            id: "leaderboard",
            label: "কুইজ লিডারবোর্ড",
            sublabel: "মেধাতালিকা ও সেরা র‍্যাঙ্কিং স্কোর",
            href: "/leaderboard",
            icon: FaTrophy,
            active: false,
          },
        ];

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-6 sm:-mt-8 -mb-24 lg:-mb-8 px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-24 lg:pb-12 min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#eef3f9] via-[#f5f8fc] to-[#f8fafc] relative overflow-hidden">
      {/* Subtle Ambient Background Accents */}
      <div className="pointer-events-none absolute -top-28 left-1/4 w-[420px] h-[420px] bg-sky-400/[0.06] rounded-full blur-3xl" />
      <div className="pointer-events-none absolute top-44 -right-24 w-[360px] h-[360px] bg-emerald-400/[0.05] rounded-full blur-3xl" />

      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6 relative z-10">
        {/* Main Layout: Desktop 2-Column Side Menu System (lg:grid-cols-12) */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start space-y-6 lg:space-y-0">
          {/* ========================================================= */}
          {/* DESKTOP SIDE MENU (Hidden on Mobile, Visible on Desktop) */}
          {/* ========================================================= */}
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-4 space-y-4 lg:sticky lg:top-24">
            {/* User Profile Summary Card */}
            <div className="rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-white bg-gradient-to-br from-[#051e36] via-[#092d50] to-[#0f3f6c] shadow-[0_14px_34px_rgba(5,30,54,0.22)] border border-white/15 relative overflow-hidden">
              <div className="absolute -right-10 -top-10 w-44 h-44 bg-sky-400/15 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -left-10 -bottom-10 w-36 h-36 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 flex flex-col items-center text-center space-y-3">
                {/* Avatar with Camera Icon */}
                <div className="relative group">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white p-1 shadow-[0_8px_22px_rgba(0,0,0,0.24)] ring-2 ring-white/25">
                    <div className="w-full h-full rounded-[12px] overflow-hidden bg-slate-50 flex items-center justify-center relative">
                      {profile.image ? (
                        <img
                          src={profile.image}
                          alt={profile.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-3xl font-black text-[#051e36]">
                          {profile.name ? profile.name.charAt(0) : "S"}
                        </span>
                      )}

                      {uploading && (
                        <div className="absolute inset-0 bg-[#051e36]/70 flex items-center justify-center text-white">
                          <FaClock className="w-5 h-5 animate-spin text-sky-300" />
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-lg border-2 border-white transition transform hover:scale-110 active:scale-95 cursor-pointer"
                    title="নতুন ছবি আপলোড করুন"
                  >
                    <FaCamera className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* User Info */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    <h2 className="text-lg font-black text-white truncate max-w-[220px]">
                      {profile.name}
                    </h2>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 border ${
                        profile.role === "ADMIN"
                          ? "bg-amber-400/20 text-amber-200 border-amber-300/30"
                          : profile.role === "TEACHER"
                            ? "bg-emerald-400/20 text-emerald-200 border-emerald-300/30"
                            : "bg-sky-400/20 text-sky-200 border-sky-300/30"
                      }`}
                    >
                      {profile.role === "ADMIN"
                        ? "অ্যাডমিন"
                        : profile.role === "TEACHER"
                          ? "শিক্ষক"
                          : "শিক্ষার্থী"}
                    </span>
                  </div>

                  <p className="text-xs text-sky-100/80 font-mono truncate max-w-[240px] mx-auto">
                    {profile.email}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 text-[11px] text-slate-200">
                    {profile.role === "ADMIN" ? (
                      <>
                        <span className="bg-amber-400/15 text-amber-100 px-2.5 py-0.5 rounded-lg font-bold border border-amber-300/25">
                          সুপার অ্যাডমিন
                        </span>
                        <span className="bg-white/10 px-2.5 py-0.5 rounded-lg font-bold border border-white/10">
                          সকল অ্যাক্সেস
                        </span>
                      </>
                    ) : profile.role === "TEACHER" ? (
                      <>
                        <span className="bg-emerald-400/15 text-emerald-100 px-2.5 py-0.5 rounded-lg font-bold border border-emerald-300/25 max-w-[210px] truncate">
                          {teacherInstitution?.institutionName ||
                            profile.schoolName ||
                            "শিক্ষক প্যানেল"}
                        </span>
                        {(teacherInstitution?.district || profile.phone) && (
                          <span className="bg-white/10 px-2.5 py-0.5 rounded-lg font-bold border border-white/10">
                            {teacherInstitution?.district || profile.phone}
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        {profile.classGrade && (
                          <span className="bg-white/10 px-2.5 py-0.5 rounded-lg font-bold border border-white/10">
                            শ্রেণি {profile.classGrade}
                          </span>
                        )}
                        {profile.rollNumber && (
                          <span className="bg-white/10 px-2.5 py-0.5 rounded-lg font-bold border border-white/10">
                            রোল {profile.rollNumber}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Side Menu Navigation Links */}
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-3 sm:p-3.5 border border-slate-200/80 shadow-[0_4px_20px_rgba(15,23,42,0.04)] space-y-1">
              <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider px-3 py-1.5 block">
                অ্যাকাউন্ট মেনু
              </span>

              {sideMenuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`flex items-center justify-between p-3 rounded-xl transition-all duration-150 group ${
                      item.active
                        ? "bg-gradient-to-r from-[#051e36] to-[#0c355d] text-white font-bold shadow-sm"
                        : "text-slate-700 hover:bg-slate-50/90 hover:text-[#051e36]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                          item.active
                            ? "bg-white/15 text-white"
                            : "bg-slate-100 text-slate-500 group-hover:bg-sky-50 group-hover:text-[#092d50]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold truncate ${item.active ? "text-white" : "text-slate-800"}`}
                        >
                          {item.label}
                        </p>
                        <p
                          className={`text-[10px] truncate ${item.active ? "text-sky-200" : "text-slate-400"}`}
                        >
                          {item.sublabel}
                        </p>
                      </div>
                    </div>

                    <FaChevronRight
                      className={`w-3 h-3 shrink-0 transition-transform ${
                        item.active
                          ? "text-white/75"
                          : "text-slate-300 group-hover:text-[#092d50] group-hover:translate-x-0.5"
                      }`}
                    />
                  </Link>
                );
              })}

              {/* Admin Link if role === 'ADMIN' */}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50/70 border border-amber-200/80 hover:border-amber-300 text-amber-900 transition group mt-2"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#051e36] text-amber-300 flex items-center justify-center shrink-0 shadow-xs">
                      <FaUserShield className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        অ্যাডমিন প্যানেল
                      </p>
                      <p className="text-[10px] text-amber-800">
                        সকল মডিউল ও ডাটা ম্যানেজ
                      </p>
                    </div>
                  </div>
                  <FaArrowRight className="w-3.5 h-3.5 text-amber-700 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              )}

              {/* Teacher Dashboard Link if role === 'TEACHER' */}
              {isTeacher && (
                <Link
                  href="/teacher"
                  className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50/80 border border-emerald-200/80 hover:border-emerald-300 text-emerald-800 transition group mt-2"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <FaChalkboardUser className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-emerald-950">
                        শিক্ষক ড্যাশবোর্ড
                      </p>
                      <p className="text-[10px] text-emerald-700">
                        প্রশ্ন, OMR ও স্মার্টবোর্ড
                      </p>
                    </div>
                  </div>
                  <FaArrowRight className="w-3.5 h-3.5 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              )}

              {/* Logout Button */}
              <div className="pt-2 mt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => confirmSignOut()}
                  className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-rose-50/80 hover:bg-rose-100/90 text-rose-600 border border-rose-200/60 text-xs font-bold transition active:scale-98 cursor-pointer"
                >
                  <FaArrowRightFromBracket className="w-3.5 h-3.5" />
                  <span>লগআউট করুন</span>
                </button>
              </div>
            </div>

            {/* Helpline Card in Side Menu */}
            <div className="bg-gradient-to-br from-[#051e36] via-[#092d50] to-[#0f3f6c] rounded-2xl p-4 text-white shadow-[0_10px_24px_rgba(5,30,54,0.16)] border border-white/15 hidden lg:block">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300 shrink-0 border border-white/15">
                  <FaPhone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-sky-100/80">
                    সাহায্য বা অনুসন্ধানের জন্য:
                  </p>
                  <a
                    href="tel:01712592519"
                    onClick={() => {
                      navigator.clipboard?.writeText("01712592519");
                      toast.success("হেল্পলাইন নম্বর (01712592519) কপি হয়েছে!");
                    }}
                    className="text-xs font-bold text-white hover:text-emerald-300 font-mono transition cursor-pointer flex items-center gap-1.5"
                    title="কল করতে ও নম্বর কপি করতে ক্লিক করুন"
                  >
                    <span>০১৭১২৫৯২৫১৯</span>
                    <FaCopy className="w-2.5 h-2.5 opacity-60 hover:opacity-100" />
                  </a>
                </div>
              </div>
            </div>
          </aside>

          {/* ========================================================= */}
          {/* MAIN CONTENT AREA (Col 5-12)                               */}
          {/* ========================================================= */}
          <main className="lg:col-span-8 xl:col-span-8 space-y-5 sm:space-y-6">
            {/* Header Banner */}
            <div className="rounded-2xl sm:rounded-3xl p-5 sm:p-7 text-white bg-gradient-to-br from-[#051e36] via-[#092d50] to-[#0f3f6c] shadow-[0_14px_34px_rgba(5,30,54,0.18)] border border-white/15 relative overflow-hidden">
              <div className="absolute -right-12 -top-12 w-72 h-72 bg-sky-400/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -left-10 -bottom-12 w-56 h-56 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 border ${
                      isAdmin
                        ? "bg-amber-400/20 text-amber-200 border-amber-300/30"
                        : isTeacher
                          ? "bg-emerald-400/20 text-emerald-200 border-emerald-300/30"
                          : "bg-sky-400/20 text-sky-200 border-sky-300/30"
                    }`}
                  >
                    <FaGear className="w-3 h-3" />
                    {isAdmin
                      ? "অ্যাডমিন অ্যাকাউন্ট সেটিংস"
                      : isTeacher
                        ? "শিক্ষক অ্যাকাউন্ট সেটিংস"
                        : "একাউন্ট সেটিংস"}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    {isAdmin
                      ? "অ্যাডমিন প্রোফাইল ও অ্যাকাউন্ট তথ্য"
                      : isTeacher
                        ? "শিক্ষকের ব্যক্তিগত প্রোফাইল ও তথ্য"
                        : "ব্যক্তিগত ও একাডেমিক তথ্য পরিবর্তন"}
                  </h1>
                  <p className="text-xs text-sky-100/80 mt-1.5 max-w-xl leading-relaxed">
                    {isAdmin
                      ? "আপনার অ্যাডমিন নাম, প্রোফাইল ছবি এবং যোগাযোগের নম্বর এখান থেকে আপডেট করুন।"
                      : isTeacher
                        ? "আপনার নাম, প্রোফাইল ছবি, মোবাইল নম্বর এবং প্রতিষ্ঠানের তথ্য সবসময় হালনাগাদ রাখুন।"
                        : "আপনার ছবি, মোবাইল নম্বর এবং শ্রেণি-রোল আপডেট করে সবসময় হালনাগাদ রাখুন।"}
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-2 flex-wrap">
                  {isTeacher ? (
                    <>
                      <Link
                        href="/teacher"
                        className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition shadow-sm"
                      >
                        <FaTableCellsLarge className="w-3.5 h-3.5 text-emerald-50" />
                        <span>শিক্ষক ড্যাশবোর্ড</span>
                      </Link>
                      <Link
                        href="/teacher/institution"
                        className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 active:scale-98 text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/15 transition"
                      >
                        <FaBuildingColumns className="w-3 h-3 text-emerald-300" />
                        <span>আমার প্রতিষ্ঠান</span>
                      </Link>
                    </>
                  ) : isAdmin ? (
                    <>
                      <Link
                        href="/admin"
                        className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 active:scale-98 text-slate-950 text-xs font-bold px-3.5 py-2 rounded-xl transition shadow-sm"
                      >
                        <FaUserShield className="w-3.5 h-3.5" />
                        <span>অ্যাডমিন প্যানেল</span>
                      </Link>
                      <Link
                        href="/password"
                        className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 active:scale-98 text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/15 transition"
                      >
                        <FaLock className="w-3 h-3 text-sky-300" />
                        <span>পাসওয়ার্ড পরিবর্তন</span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/pay-fee"
                        className="inline-flex items-center gap-1.5 bg-sky-500 hover:bg-sky-600 active:scale-98 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition shadow-sm"
                      >
                        <TbCashBanknote className="w-3.5 h-3.5 text-amber-200" />
                        <span>কোচিং ফি জমা (৳১২০০)</span>
                      </Link>
                      <Link
                        href="/profile"
                        className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 active:scale-98 text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/15 transition"
                      >
                        <FaUser className="w-3 h-3 text-sky-300" />
                        <span>প্রোফাইল কার্ড</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Alert Message */}
            {msg && (
              <div
                className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center justify-between shadow-sm animate-in fade-in duration-200 ${
                  msg.type === "success"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-rose-50 text-rose-800 border border-rose-200"
                }`}
              >
                <div className="flex items-center gap-2">
                  {msg.type === "success" ? (
                    <FaCircleCheck className="text-emerald-600 shrink-0 w-4 h-4" />
                  ) : (
                    <FaCircleExclamation className="text-rose-600 shrink-0 w-4 h-4" />
                  )}
                  <span>{msg.text}</span>
                </div>
                <button
                  onClick={() => setMsg(null)}
                  className="text-xs opacity-70 hover:opacity-100 p-1 cursor-pointer"
                >
                  <FaXmark className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Main Profile Edit Form Card */}
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200/80 shadow-[0_4px_24px_rgba(15,23,42,0.04)] space-y-6">
              {/* Photo Upload Box inside Form */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-[#f8fafc] via-[#f3f7fc] to-[#eef4fb] rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 w-full sm:w-auto">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border border-slate-200 bg-white p-0.5 flex items-center justify-center shadow-sm shrink-0">
                    {profile.image ? (
                      <img
                        src={profile.image}
                        alt={profile.name}
                        className="w-full h-full rounded-[13px] object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-black text-[#051e36]">
                        {profile.name?.charAt(0) || "U"}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-800">
                      প্রোফাইল ছবি পরিবর্তন
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      JPG, PNG বা WebP ফরম্যাট (সর্বোচ্চ ৫ মেগাবাইট)
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full sm:w-auto bg-[#051e36] hover:bg-[#092d50] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition flex items-center justify-center gap-2 shrink-0 active:scale-98 disabled:opacity-60 cursor-pointer"
                >
                  {uploading ? (
                    <>
                      <FaClock className="w-3.5 h-3.5 animate-spin text-sky-300" />
                      <span>আপলোড হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <FaCloudArrowUp className="w-3.5 h-3.5 text-emerald-300" />
                      <span>নতুন ছবি আপলোড</span>
                    </>
                  )}
                </button>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoSelect}
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                />
              </div>

              {/* Profile Fields Form */}
              <form
                onSubmit={handleProfileSubmit}
                className="space-y-4 text-xs sm:text-sm"
              >
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    {isTeacher
                      ? "শিক্ষকের পূর্ণ নাম"
                      : isAdmin
                        ? "অ্যাডমিনের পূর্ণ নাম"
                        : "শিক্ষার্থীর পূর্ণ নাম"}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                    placeholder="আপনার পূর্ণ নাম লিখুন"
                    className="w-full bg-slate-50/70 border border-slate-200/90 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#092d50] focus:ring-2 focus:ring-[#092d50]/10 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    নিবন্ধিত ইমেইল ঠিকানা{" "}
                    <span className="text-slate-400 font-normal">
                      (অপরিবর্তনযোগ্য)
                    </span>
                  </label>
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full bg-slate-100/90 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-500 font-mono cursor-not-allowed"
                  />
                </div>

                {/* Teacher Institution Info Card (Only for TEACHER) */}
                {isTeacher && (
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50/80 to-teal-50/50 border border-emerald-200/90 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                          <FaBuildingColumns className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs sm:text-sm font-black text-emerald-950">
                            {teacherInstitution?.institutionName ||
                              "প্রতিষ্ঠান এখনো যুক্ত করা হয়নি"}
                          </h4>
                          <p className="text-[11px] text-emerald-700">
                            {teacherInstitution?.institutionName
                              ? [
                                  teacherInstitution.address,
                                  teacherInstitution.upazila,
                                  teacherInstitution.district,
                                  teacherInstitution.division,
                                ]
                                  .filter(Boolean)
                                  .join(", ") || "প্রতিষ্ঠানের তথ্য সংযুক্ত আছে"
                              : "প্রশ্নপত্র ও OMR-এ আপনার প্রতিষ্ঠানের নাম দেখাতে যুক্ত করুন"}
                          </p>
                        </div>
                      </div>

                      <Link
                        href="/teacher/institution"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white hover:text-white text-xs font-bold transition shadow-xs shrink-0"
                      >
                        <span>
                          {teacherInstitution?.institutionName
                            ? "প্রতিষ্ঠান এডিট করুন"
                            : "প্রতিষ্ঠান যুক্ত করুন"}
                        </span>
                        <FaArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                )}

                {/* Student-Only Academic & Family Fields */}
                {isStudent && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                          শ্রেণি (Class 4 - 12)
                        </label>
                        <select
                          value={profile.classGrade}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              classGrade: e.target.value,
                            })
                          }
                          className="w-full bg-slate-50/70 border border-slate-200/90 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#092d50] focus:ring-2 focus:ring-[#092d50]/10 focus:bg-white transition text-xs sm:text-sm"
                        >
                          <option value="4">৪র্থ শ্রেণি</option>
                          <option value="5">৫ম শ্রেণি</option>
                          <option value="6">৬ষ্ঠ শ্রেণি</option>
                          <option value="7">৭ম শ্রেণি</option>
                          <option value="8">৮ম শ্রেণি</option>
                          <option value="9">৯ম শ্রেণি</option>
                          <option value="10">১০ম শ্রেণি</option>
                          <option value="11">একাদশ শ্রেণি</option>
                          <option value="12">দ্বাদশ শ্রেণি</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                          শ্রেণির রোল নম্বর
                        </label>
                        <input
                          type="number"
                          value={profile.rollNumber}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              rollNumber: e.target.value,
                            })
                          }
                          placeholder="যেমন: 1, 5, 12"
                          className="w-full bg-slate-50/70 border border-slate-200/90 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#092d50] focus:ring-2 focus:ring-[#092d50]/10 focus:bg-white transition text-xs sm:text-sm"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                          ধর্ম (ধর্মীয় বই নির্ধারণ)
                        </label>
                        <select
                          value={profile.religion || "ইসলাম"}
                          onChange={(e) =>
                            setProfile({ ...profile, religion: e.target.value })
                          }
                          className="w-full bg-slate-50/70 border border-slate-200/90 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#092d50] focus:ring-2 focus:ring-[#092d50]/10 focus:bg-white transition text-xs sm:text-sm"
                        >
                          <option value="ইসলাম">ইসলাম</option>
                          <option value="হিন্দু">হিন্দু</option>
                        </select>
                      </div>
                    </div>

                    {/* 4th Subject (ঐচ্ছিক বিষয়) for Class 9 & 10 */}
                    {(profile.classGrade === "9" ||
                      profile.classGrade === "10") && (
                      <div className="p-3.5 bg-gradient-to-r from-purple-50 to-indigo-50/60 rounded-2xl border border-purple-200/90 shadow-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="block font-black text-purple-900 text-xs sm:text-sm">
                            ৪র্থ বিষয় / ঐচ্ছিক বিষয় (Optional Subject)
                          </label>
                          <span className="text-[10px] font-black text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full border border-purple-200">
                            এসএসসি কারিকুলাম
                          </span>
                        </div>
                        <select
                          value={profile.fourthSubject || "উচ্চতর গণিত"}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              fourthSubject: e.target.value,
                            })
                          }
                          className="w-full bg-white border border-purple-300 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-purple-600 transition text-xs sm:text-sm cursor-pointer shadow-xs"
                        >
                          <option value="উচ্চতর গণিত">
                            উচ্চতর গণিত (Higher Mathematics) — কোড: ১২৬
                          </option>
                          <option value="কৃষিশিক্ষা">
                            কৃষিশিক্ষা (Agricultural Studies) — কোড: ১৩৪
                          </option>
                          <option value="গার্হস্থ্য বিজ্ঞান">
                            গার্হস্থ্য বিজ্ঞান (Home Science) — কোড: ১৫১
                          </option>
                        </select>
                      </div>
                    )}

                    {/* Parents Names */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                          পিতার নাম (Father&apos;s Name)
                        </label>
                        <input
                          type="text"
                          value={profile.fatherName}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              fatherName: e.target.value,
                            })
                          }
                          placeholder="যেমন: মো: রফিকুল ইসলাম"
                          className="w-full bg-slate-50/70 border border-slate-200/90 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#092d50] focus:ring-2 focus:ring-[#092d50]/10 focus:bg-white transition text-xs sm:text-sm"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                          মাতার নাম (Mother&apos;s Name)
                        </label>
                        <input
                          type="text"
                          value={profile.motherName}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              motherName: e.target.value,
                            })
                          }
                          placeholder="যেমন: মোসা: রোকেয়া বেগম"
                          className="w-full bg-slate-50/70 border border-slate-200/90 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#092d50] focus:ring-2 focus:ring-[#092d50]/10 focus:bg-white transition text-xs sm:text-sm"
                        />
                      </div>
                    </div>

                    {/* School & Date of Birth */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                          বিদ্যালয়ের নাম (School Name)
                        </label>
                        <input
                          type="text"
                          value={profile.schoolName}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              schoolName: e.target.value,
                            })
                          }
                          placeholder="যেমন: নীলফামারী সরকারি উচ্চ বিদ্যালয়"
                          className="w-full bg-slate-50/70 border border-slate-200/90 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#092d50] focus:ring-2 focus:ring-[#092d50]/10 focus:bg-white transition text-xs sm:text-sm"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                          জন্ম তারিখ (Date of Birth)
                        </label>
                        <input
                          type="text"
                          value={profile.dateOfBirth}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              dateOfBirth: e.target.value,
                            })
                          }
                          placeholder="DD/MM/YYYY"
                          className="w-full bg-slate-50/70 border border-slate-200/90 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-[#092d50] focus:ring-2 focus:ring-[#092d50]/10 focus:bg-white transition text-xs sm:text-sm"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    {isTeacher
                      ? "মোবাইল নম্বর (শিক্ষক)"
                      : isAdmin
                        ? "মোবাইল নম্বর (অ্যাডমিন)"
                        : "মোবাইল নম্বর (অভিভাবক / শিক্ষার্থী)"}
                  </label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                    placeholder="01XXXXXXXXX"
                    className="w-full bg-slate-50/70 border border-slate-200/90 rounded-xl px-3.5 py-2.5 font-mono font-bold text-slate-800 focus:outline-none focus:border-[#092d50] focus:ring-2 focus:ring-[#092d50]/10 focus:bg-white transition"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="w-full sm:w-auto bg-gradient-to-r from-[#051e36] to-[#0f3f6c] hover:from-[#092d50] hover:to-[#134e84] text-white font-bold px-8 py-2.5 sm:py-3 rounded-xl shadow-[0_6px_18px_rgba(5,30,54,0.2)] transition active:scale-98 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {savingProfile ? (
                      <>
                        <FaClock className="w-4 h-4 animate-spin" />
                        <span>সংরক্ষণ করা হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <FaCheck className="w-4 h-4 text-emerald-300" />
                        <span>তথ্য সংরক্ষণ করুন</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Student Connected Institutions & Exam Results Panel */}
            {!isTeacher && !isAdmin && <StudentInstitutionsCard />}

            {/* Two-Factor Authentication (2FA) Security Toggle */}
            <TwoFactorSettingsCard compact />

            {/* Quick Shortcuts Cards Grid (Role-based Dynamic) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Link
                href="/password"
                className="p-4 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/80 hover:border-[#092d50] shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_24px_rgba(5,30,54,0.08)] transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#051e36] flex items-center justify-center shrink-0 group-hover:bg-[#051e36] group-hover:text-white transition">
                    <FaLock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-[#051e36] transition">
                      পাসওয়ার্ড ও নিরাপত্তা
                    </p>
                    <p className="text-[10px] text-slate-500">
                      পাসওয়ার্ড পরিবর্তন করুন
                    </p>
                  </div>
                </div>
                <FaArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#092d50] group-hover:translate-x-1 transition-all" />
              </Link>

              {isTeacher ? (
                <>
                  <Link
                    href="/teacher/institution"
                    className="p-4 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/80 hover:border-emerald-500 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_24px_rgba(16,185,129,0.1)] transition flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition">
                        <FaBuildingColumns className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-emerald-700 transition">
                          আমার প্রতিষ্ঠান
                        </p>
                        <p className="text-[10px] text-slate-500">
                          নাম, লোগো ও ঠিকানা সেটআপ
                        </p>
                      </div>
                    </div>
                    <FaArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
                  </Link>

                  <Link
                    href="/teacher/new-question"
                    className="p-4 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/80 hover:border-sky-500 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_24px_rgba(14,165,233,0.1)] transition flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 group-hover:bg-sky-600 group-hover:text-white transition">
                        <FaSquarePlus className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-sky-700 transition">
                          ১ ক্লিকে প্রশ্ন তৈরী
                        </p>
                        <p className="text-[10px] text-slate-500">
                          প্রশ্ন স্টুডিও ও OMR মেকার
                        </p>
                      </div>
                    </div>
                    <FaArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-1 transition-all" />
                  </Link>
                </>
              ) : isAdmin ? (
                <>
                  <Link
                    href="/admin"
                    className="p-4 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/80 hover:border-amber-500 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_24px_rgba(245,158,11,0.1)] transition flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-white transition">
                        <FaUserShield className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-amber-700 transition">
                          অ্যাডমিন প্যানেল
                        </p>
                        <p className="text-[10px] text-slate-500">
                          সকল মডিউল নিয়ন্ত্রণ করুন
                        </p>
                      </div>
                    </div>
                    <FaArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
                  </Link>

                  <Link
                    href="/teacher"
                    className="p-4 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/80 hover:border-emerald-500 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_24px_rgba(16,185,129,0.1)] transition flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition">
                        <FaChalkboardUser className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-emerald-700 transition">
                          শিক্ষক ড্যাশবোর্ড
                        </p>
                        <p className="text-[10px] text-slate-500">
                          প্রশ্ন, OMR ও স্মার্টবোর্ড
                        </p>
                      </div>
                    </div>
                    <FaArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/my-notes"
                    className="p-4 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/80 hover:border-sky-500 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_24px_rgba(14,165,233,0.1)] transition flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 group-hover:bg-sky-600 group-hover:text-white transition">
                        <FaFilePdf className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-sky-700 transition">
                          সংগৃহীত শিট ও নোট
                        </p>
                        <p className="text-[10px] text-slate-500">
                          ক্রয়কৃত শিট ডাউনলোড
                        </p>
                      </div>
                    </div>
                    <FaArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-1 transition-all" />
                  </Link>

                  <Link
                    href="/leaderboard"
                    className="p-4 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/80 hover:border-amber-500 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_24px_rgba(245,158,11,0.1)] transition flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-white transition">
                        <FaTrophy className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-amber-700 transition">
                          কুইজ লিডারবোর্ড
                        </p>
                        <p className="text-[10px] text-slate-500">
                          মেধাতালিকা ও র‍্যাঙ্কিং
                        </p>
                      </div>
                    </div>
                    <FaArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
                  </Link>
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
