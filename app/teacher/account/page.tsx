"use client";

import React, { useState, useEffect, useRef } from "react";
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
  FaCreditCard,
  FaArrowRight,
  FaSpinner,
} from "react-icons/fa6";
import TwoFactorSettingsCard from "@/components/common/TwoFactorSettingsCard";

export default function TeacherAccountPage() {
  const { data: session, update } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    image: "",
    role: "TEACHER",
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/user/profile", { cache: "no-store" });
        const data = await res.json();
        if (data?.user) {
          setProfile({
            name: data.user.name || "",
            email: data.user.email || "",
            phone: data.user.phone || "",
            image: data.user.image || "",
            role: data.user.role || "TEACHER",
          });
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
            <Link href="/teacher" className="hover:text-slate-800">
              ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <span className="text-slate-800">আমার অ্যাকাউন্ট</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800">
            শিক্ষক অ্যাকাউন্ট ও নিরাপত্তা সেটিংস
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            টিচার পোর্টালের ভেতর থেকেই আপনার প্রোফাইল, ছবি, পাসওয়ার্ড ও ২FA নিয়ন্ত্রণ করুন।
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Profile & Photo (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-6">
          {/* Avatar Box */}
          <div className="p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#0d6efd] bg-[#0A1E3C] text-white flex items-center justify-center text-2xl font-black shadow-sm">
                  {profile.image ? (
                    <img
                      src={profile.image}
                      alt={profile.name || "Teacher"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>
                      {(profile.name || session?.user?.name || "T").charAt(0)}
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
                  {profile.name || "শিক্ষক"}
                </h2>
                <p className="text-xs font-mono text-slate-500">
                  {profile.email}
                </p>
                <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-black">
                  TEACHER PORTAL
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

          {/* Profile Info Form */}
          <form onSubmit={handleSaveProfile} className="space-y-4">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  ইমেইল ঠিকানা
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

        {/* Right: Password Change + Quick Portal Links (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Password Change Card */}
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <FaLock className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-black text-slate-800">
                পাসওয়ার্ড পরিবর্তন
              </h3>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                বর্তমান পাসওয়ার্ড
              </label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, currentPassword: e.target.value })
                }
                placeholder="বর্তমান পাসওয়ার্ড দিন"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                নতুন পাসওয়ার্ড
              </label>
              <input
                type="password"
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, newPassword: e.target.value })
                }
                placeholder="কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                নতুন পাসওয়ার্ড নিশ্চিত করুন
              </label>
              <input
                type="password"
                value={pwForm.confirmPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, confirmPassword: e.target.value })
                }
                placeholder="আবার নতুন পাসওয়ার্ড দিন"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black cursor-pointer disabled:opacity-50"
            >
              {savingPassword ? "পরিবর্তন হচ্ছে..." : "পাসওয়ার্ড আপডেট করুন"}
            </button>
          </form>

          {/* Quick Teacher Shortcuts */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2.5">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider">
              টিচার পোর্টাল শর্টকাট
            </h3>
            <Link
              href="/teacher/institution"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 transition"
            >
              <span className="inline-flex items-center gap-2">
                <FaBuildingColumns className="text-emerald-600" />
                <span>প্রতিষ্ঠানের তথ্য ও সেটিংস</span>
              </span>
              <FaArrowRight className="w-3 h-3 text-slate-400" />
            </Link>
            <Link
              href="/teacher/subscription"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 transition"
            >
              <span className="inline-flex items-center gap-2">
                <FaCreditCard className="text-[#0d6efd]" />
                <span>সাবস্ক্রিপশন ও প্ল্যান</span>
              </span>
              <FaArrowRight className="w-3 h-3 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* 2FA Security Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-1 shadow-xs">
        <TwoFactorSettingsCard />
      </div>
    </div>
  );
}
