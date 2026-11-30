"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  FaSchool,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaUser,
  FaArrowRight,
  FaBuildingColumns,
  FaCheck,
} from "react-icons/fa6";
import toast from "react-hot-toast";

export default function TeacherRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [institutionName, setInstitutionName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      toast.error("সবগুলো আবশ্যক তথ্য পূরণ করুন");
      return;
    }

    if (password.length < 6) {
      toast.error("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("পাসওয়ার্ড দুটি মেলেনি!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          phone: phone.trim(),
          role: "TEACHER",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "রেজিস্ট্রেশন সম্পন্ন করা যায়নি");
      }

      // Automatically sign in
      const signInRes = await signIn("credentials", {
        redirect: false,
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInRes?.ok) {
        // Save initial institution if entered
        if (institutionName.trim()) {
          try {
            await fetch("/api/teacher/institution", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                institutionName: institutionName.trim(),
              }),
            });
          } catch {}
        }

        toast.success(
          "শিক্ষক একাউন্ট সফলভাবে তৈরি হয়েছে! ৩ মাস ফ্রি ট্রায়াল সক্রিয় হয়েছে।",
        );
        router.push("/teacher");
      } else {
        toast.success("রেজিস্ট্রেশন সফল হয়েছে! অনুগ্রহ করে লগইন করুন।");
        router.push("/login");
      }
    } catch (err: any) {
      toast.error(err.message || "রেজিস্ট্রেশন ব্যর্থ হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#C8102E] to-rose-500 flex items-center justify-center text-white font-black text-lg shadow-md shadow-rose-900/40">
            SN
          </div>
          <span className="font-black text-2xl tracking-tight text-slate-800">
            Shikkha Nova
          </span>
        </Link>
        <div className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black mb-2">
          🎉 শিক্ষক রেজিস্ট্রেশন • ৩ মাস সম্পূর্ণ ফ্রি ট্রায়াল
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          শিক্ষক ও প্রতিষ্ঠান একাউন্ট তৈরি করুন
        </h2>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          প্রশ্নপত্র তৈরি, OMR শিট মেকার ও স্মার্টবোর্ড ব্যবহারের জন্য একাউন্ট
          খুলুন
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-7 px-5 sm:px-8 shadow-xl rounded-2xl border border-slate-200">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                আপনার পূর্ণ নাম <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <FaUser className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="যেমন: মোঃ কামরুল হাসান"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ইমেইল এড্রেস <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <FaEnvelope className="w-3.5 h-3.5" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teacher@example.com"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                মোবাইল নম্বর
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <FaPhone className="w-3.5 h-3.5" />
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017xxxxxxxx"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Institution Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রতিষ্ঠানের নাম
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <FaBuildingColumns className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="যেমন: আদর্শ উচ্চ বিদ্যালয়"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                পাসওয়ার্ড <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <FaLock className="w-3.5 h-3.5" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                পাসওয়ার্ড নিশ্চিত করুন <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <FaLock className="w-3.5 h-3.5" />
                </div>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="একই পাসওয়ার্ড পুনরায় দিন"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-emerald-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#0d6efd] hover:bg-slate-800 disabled:opacity-50 text-white font-black text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 cursor-pointer mt-2"
            >
              {loading ? (
                <span>অ্যাকাউন্ট তৈরি হচ্ছে...</span>
              ) : (
                <>
                  <span>শিক্ষক একাউন্ট তৈরি করুন</span>
                  <FaArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center space-y-2">
            <p className="text-xs text-slate-500">
              ইতিমধ্যে অ্যাকাউন্ট রয়েছে?{" "}
              <Link
                href="/login"
                className="text-emerald-700 font-bold hover:underline"
              >
                লগইন করুন
              </Link>
            </p>
            <p className="text-xs text-slate-400">
              শিক্ষার্থী অ্যাকাউন্ট করতে চান?{" "}
              <Link
                href="/register"
                className="text-[#C8102E] font-bold hover:underline"
              >
                শিক্ষার্থী রেজিস্ট্রেশন
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
