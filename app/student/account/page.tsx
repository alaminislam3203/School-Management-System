"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { confirmSignOut } from "@/lib/logout";
import toast from "react-hot-toast";
import {
  FaUser,
  FaCamera,
  FaEnvelope,
  FaPhone,
  FaCheck,
  FaLock,
  FaShieldHalved,
  FaArrowRightFromBracket,
  FaBuildingColumns,
  FaChalkboardUser,
  FaSpinner,
  FaPaperPlane,
} from "react-icons/fa6";
import TwoFactorSettingsCard from "@/components/common/TwoFactorSettingsCard";
import StudentInstitutionsCard from "@/components/account/StudentInstitutionsCard";
import { NCTB_CLASSES } from "@/lib/nctbSubjects";

type StudentTab =
  | "profile"
  | "password"
  | "2fa"
  | "institutions"
  | "become-teacher";

export default function StudentAccountPage() {
  const { data: session, update } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<StudentTab>("profile");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [submittingTeacherReq, setSubmittingTeacherReq] = useState(false);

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
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [teacherReqForm, setTeacherReqForm] = useState({
    institutionName: "",
    designation: "",
    division: "ঢাকা",
    district: "ঢাকা",
  });
  const [existingTeacherReq, setExistingTeacherReq] = useState<{
    status: string;
    institutionName?: string;
  } | null>(null);

  const syncTabFromUrl = useCallback(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const t = sp.get("tab");
      if (
        t === "profile" ||
        t === "password" ||
        t === "2fa" ||
        t === "institutions" ||
        t === "become-teacher"
      ) {
        setActiveTab(t);
      }
    } catch {}
  }, []);

  useEffect(() => {
    syncTabFromUrl();
    const onTabEv = (e: Event) => {
      const t = (e as CustomEvent<string>).detail;
      if (
        t === "profile" ||
        t === "password" ||
        t === "2fa" ||
        t === "institutions" ||
        t === "become-teacher"
      ) {
        setActiveTab(t);
      }
    };
    window.addEventListener("popstate", syncTabFromUrl);
    window.addEventListener("student-account-tab", onTabEv);
    return () => {
      window.removeEventListener("popstate", syncTabFromUrl);
      window.removeEventListener("student-account-tab", onTabEv);
    };
  }, [syncTabFromUrl]);

  const switchTab = (tab: StudentTab) => {
    setActiveTab(tab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState({}, "", url.toString());
      window.dispatchEvent(
        new CustomEvent("student-account-tab", { detail: tab })
      );
    } catch {}
  };

  useEffect(() => {
    async function load() {
      try {
        const [profRes, reqRes] = await Promise.all([
          fetch("/api/user/profile", { cache: "no-store" }),
          fetch("/api/teacher/request", { cache: "no-store" }),
        ]);
        const profData = await profRes.json();
        if (profData?.user) {
          setProfile({
            name: profData.user.name || "",
            email: profData.user.email || "",
            phone: profData.user.phone || "",
            classGrade: profData.user.classGrade
              ? String(profData.user.classGrade)
              : "7",
            rollNumber: profData.user.rollNumber
              ? String(profData.user.rollNumber)
              : "",
            fatherName: profData.user.fatherName || "",
            motherName: profData.user.motherName || "",
            schoolName: profData.user.schoolName || "",
            dateOfBirth: profData.user.dateOfBirth || "",
            religion: profData.user.religion || "ইসলাম",
            fourthSubject: profData.user.fourthSubject || "উচ্চতর গণিত",
            image: profData.user.image || "",
          });
        }
        const reqData = await reqRes.json();
        if (reqData?.request) {
          setExistingTeacherReq(reqData.request);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("ছবির সাইজ ৫ এমবি-এর কম হতে হবে");
      return;
    }
    setUploading(true);
    const tId = toast.loading("প্রোফাইল ছবি আপলোড হচ্ছে...");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const upRes = await fetch("/api/upload", { method: "POST", body: fd });
      const upData = await upRes.json();
      if (!upRes.ok || !upData?.url) {
        throw new Error(upData?.error || "ছবি আপলোড করা যায়নি");
      }

      const saveRes = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: upData.url }),
      });
      if (!saveRes.ok) throw new Error("প্রোফাইল ছবি সংরক্ষণ করা যায়নি");

      setProfile((prev) => ({ ...prev, image: upData.url }));
      await update({ image: upData.url });
      toast.success("প্রোফাইল ছবি আপডেট হয়েছে!", { id: tId });
    } catch (err: any) {
      toast.error(err?.message || "আপলোড ব্যর্থ হয়েছে", { id: tId });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      toast.error("আপনার নাম লিখুন");
      return;
    }
    setSavingProfile(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name.trim(),
          phone: profile.phone.trim(),
          classGrade: profile.classGrade,
          rollNumber: profile.rollNumber,
          fatherName: profile.fatherName,
          motherName: profile.motherName,
          schoolName: profile.schoolName,
          dateOfBirth: profile.dateOfBirth,
          religion: profile.religion,
          fourthSubject: profile.fourthSubject,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "আপডেট করা যায়নি");
      await update({ name: profile.name.trim(), phone: profile.phone.trim() });
      toast.success("প্রোফাইল তথ্য সফলভাবে সংরক্ষিত হয়েছে!");
    } catch (err: any) {
      toast.error(err?.message || "সংরক্ষণ ব্যর্থ হয়েছে");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      toast.error("বর্তমান ও নতুন পাসওয়ার্ড দিন");
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error("নতুন পাসওয়ার্ড দুটি মেলেনি");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "পাসওয়ার্ড পরিবর্তন করা যায়নি");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!");
    } catch (err: any) {
      toast.error(err?.message || "পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleTeacherRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherReqForm.institutionName.trim()) {
      toast.error("প্রতিষ্ঠানের নাম লিখুন");
      return;
    }
    setSubmittingTeacherReq(true);
    try {
      const res = await fetch("/api/teacher/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name || session?.user?.name,
          phone: profile.phone,
          ...teacherReqForm,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "আবেদন পাঠানো যায়নি");
      setExistingTeacherReq(data.request);
      toast.success(data.message || "আবেদন অ্যাডমিনের কাছে পাঠানো হয়েছে!");
    } catch (err: any) {
      toast.error(err?.message || "আবেদন পাঠাতে সমস্যা হয়েছে");
    } finally {
      setSubmittingTeacherReq(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center gap-3">
        <FaSpinner className="w-7 h-7 text-[#0d6efd] animate-spin" />
        <p className="text-xs font-bold text-slate-500">
          আপনার অ্যাকাউন্ট তথ্য লোড হচ্ছে...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-16 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">
              হোম
            </Link>
            <span>/</span>
            <span className="text-slate-800">শিক্ষার্থী অ্যাকাউন্ট</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800">
            শিক্ষার্থী অ্যাকাউন্ট ও ড্যাশবোর্ড
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            আলাদা আলাদা ট্যাবে আপনার প্রোফাইল, পাসওয়ার্ড, ২FA এবং পরীক্ষার ফলাফল নিয়ন্ত্রণ করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => confirmSignOut()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-black transition cursor-pointer self-start sm:self-auto"
        >
          <FaArrowRightFromBracket className="w-3.5 h-3.5" />
          <span>সাইন আউট</span>
        </button>
      </div>

      {/* Separate Tab Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap items-center gap-2 shadow-2xs">
        {[
          { id: "profile" as const, label: "অ্যাকাউন্ট ও ছবি", icon: FaUser },
          {
            id: "institutions" as const,
            label: "প্রতিষ্ঠান ও ফলাফল",
            icon: FaBuildingColumns,
          },
          { id: "password" as const, label: "পাসওয়ার্ড পরিবর্তন", icon: FaLock },
          { id: "2fa" as const, label: "২FA নিরাপত্তা", icon: FaShieldHalved },
          {
            id: "become-teacher" as const,
            label: "শিক্ষক হওয়ার আবেদন",
            icon: FaChalkboardUser,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                active
                  ? "bg-[#0A1E3C] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROFILE */}
      {activeTab === "profile" && (
        <div className="w-full bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          {/* Avatar Box */}
          <div className="p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#0d6efd] bg-[#0A1E3C] text-white flex items-center justify-center text-2xl font-black shadow-sm">
                  {profile.image ? (
                    <img
                      src={profile.image}
                      alt={profile.name || "Student"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>
                      {(profile.name || session?.user?.name || "S").charAt(0)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-[#0d6efd] hover:bg-slate-800 text-white flex items-center justify-center shadow border-2 border-white cursor-pointer"
                  title="ছবি পরিবর্তন করুন"
                >
                  <FaCamera className="w-3 h-3" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </div>

              <div className="space-y-1 text-center sm:text-left">
                <h2 className="text-base font-black text-slate-800">
                  {profile.name || "শিক্ষার্থী"}
                </h2>
                <p className="text-xs font-mono text-slate-500">
                  {profile.email}
                </p>
                <span className="inline-block px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-black">
                  STUDENT PORTAL
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-4 py-2 rounded-xl bg-[#0A1E3C] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {uploading ? "আপলোড হচ্ছে..." : "ছবি পরিবর্তন"}
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  পূর্ণ নাম *
                </label>
                <div className="relative">
                  <FaUser className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-[#0d6efd]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  মোবাইল নম্বর
                </label>
                <div className="relative">
                  <FaPhone className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                    placeholder="017xxxxxxxx"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-[#0d6efd]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  শ্রেণি
                </label>
                <select
                  value={profile.classGrade}
                  onChange={(e) =>
                    setProfile({ ...profile, classGrade: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
                >
                  {NCTB_CLASSES.map((c) => (
                    <option key={c.id} value={String(c.grade)}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  রোল নম্বর
                </label>
                <input
                  type="text"
                  value={profile.rollNumber}
                  onChange={(e) =>
                    setProfile({ ...profile, rollNumber: e.target.value })
                  }
                  placeholder="যেমন: ১"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  ইমেইল (পরিবর্তনযোগ্য নয়)
                </label>
                <div className="relative">
                  <FaEnvelope className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-xs font-mono text-slate-600"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  পিতার নাম
                </label>
                <input
                  type="text"
                  value={profile.fatherName}
                  onChange={(e) =>
                    setProfile({ ...profile, fatherName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  মাতার নাম
                </label>
                <input
                  type="text"
                  value={profile.motherName}
                  onChange={(e) =>
                    setProfile({ ...profile, motherName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  বিদ্যালয়ের নাম
                </label>
                <input
                  type="text"
                  value={profile.schoolName}
                  onChange={(e) =>
                    setProfile({ ...profile, schoolName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-slate-800 text-white text-xs sm:text-sm font-black shadow-xs cursor-pointer disabled:opacity-50"
            >
              <FaCheck className="w-3.5 h-3.5" />
              <span>
                {savingProfile ? "সংরক্ষণ হচ্ছে..." : "প্রোফাইল সেভ করুন"}
              </span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: INSTITUTIONS & RESULTS */}
      {activeTab === "institutions" && (
        <div className="w-full">
          <StudentInstitutionsCard />
        </div>
      )}

      {/* TAB 3: PASSWORD */}
      {activeTab === "password" && (
        <form
          onSubmit={handleChangePassword}
          className="w-full bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <FaLock className="w-4 h-4 text-amber-600" />
            <div>
              <h2 className="text-base font-black text-slate-800">
                পাসওয়ার্ড পরিবর্তন
              </h2>
              <p className="text-xs text-slate-500">
                অ্যাকাউন্টের নিরাপত্তার জন্য শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                বর্তমান পাসওয়ার্ড
              </label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, currentPassword: e.target.value })
                }
                placeholder="বর্তমান পাসওয়ার্ড দিন"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                নতুন পাসওয়ার্ড
              </label>
              <input
                type="password"
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, newPassword: e.target.value })
                }
                placeholder="কমপক্ষে ৬ অক্ষর"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                নতুন পাসওয়ার্ড নিশ্চিত করুন
              </label>
              <input
                type="password"
                value={pwForm.confirmPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, confirmPassword: e.target.value })
                }
                placeholder="আবার নতুন পাসওয়ার্ড দিন"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black cursor-pointer disabled:opacity-50"
          >
            {savingPassword ? "পরিবর্তন হচ্ছে..." : "পাসওয়ার্ড আপডেট করুন"}
          </button>
        </form>
      )}

      {/* TAB 4: 2FA SECURITY */}
      {activeTab === "2fa" && (
        <div className="w-full bg-white rounded-2xl border border-slate-200 p-1 shadow-xs">
          <TwoFactorSettingsCard />
        </div>
      )}

      {/* TAB 5: BECOME A TEACHER REQUEST (Student -> Teacher requires Admin Approval) */}
      {activeTab === "become-teacher" && (
        <div className="w-full bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
              <FaChalkboardUser className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-800">
                শিক্ষক পোর্টালে রূপান্তর আবেদন
              </h2>
              <p className="text-xs text-slate-500">
                শিক্ষার্থী অ্যাকাউন্ট থেকে শিক্ষক হতে চাইলে অ্যাডমিনের অনুমোদনের জন্য আবেদন পাঠান।
              </p>
            </div>
          </div>

          {existingTeacherReq && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs font-bold text-blue-900">
              আপনার আবেদনের বর্তমান অবস্থা:{" "}
              <span className="uppercase px-2 py-0.5 rounded bg-white border border-blue-200 ml-1">
                {existingTeacherReq.status}
              </span>{" "}
              {existingTeacherReq.institutionName
                ? `(${existingTeacherReq.institutionName})`
                : ""}
            </div>
          )}

          <form onSubmit={handleTeacherRequest} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  প্রতিষ্ঠান / কোচিংয়ের নাম *
                </label>
                <input
                  type="text"
                  required
                  value={teacherReqForm.institutionName}
                  onChange={(e) =>
                    setTeacherReqForm({
                      ...teacherReqForm,
                      institutionName: e.target.value,
                    })
                  }
                  placeholder="যেমন: শিক্ষানোভা কোচিং সেন্টার"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  পদবি (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={teacherReqForm.designation}
                  onChange={(e) =>
                    setTeacherReqForm({
                      ...teacherReqForm,
                      designation: e.target.value,
                    })
                  }
                  placeholder="যেমন: সহকারী শিক্ষক / পরিচালক"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingTeacherReq}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-xs cursor-pointer disabled:opacity-50"
            >
              <FaPaperPlane className="w-3.5 h-3.5" />
              <span>
                {submittingTeacherReq
                  ? "আবেদন পাঠানো হচ্ছে..."
                  : "অ্যাডমিনের কাছে আবেদন পাঠান"}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
