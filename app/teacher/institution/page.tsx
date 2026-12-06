"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaBuildingColumns,
  FaCheck,
  FaLocationDot,
  FaPhone,
  FaSchool,
  FaFloppyDisk,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import { TeacherInstitution } from "@/lib/teacherTypes";

const DIVISIONS = [
  "ঢাকা",
  "চট্টগ্রাম",
  "রাজশাহী",
  "রংপুর",
  "খুলনা",
  "বরিশাল",
  "সিলেট",
  "ময়মনসিংহ",
];

export default function TeacherInstitutionPage() {
  const router = useRouter();
  const [institution, setInstitution] = useState<TeacherInstitution | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form State
  const [institutionName, setInstitutionName] = useState("");
  const [institutionEnglishName, setInstitutionEnglishName] = useState("");
  const [division, setDivision] = useState("ঢাকা");
  const [district, setDistrict] = useState("ঢাকা");
  const [upazila, setUpazila] = useState("");
  const [address, setAddress] = useState("");
  const [officialPhone, setOfficialPhone] = useState("");
  const [helpline, setHelpline] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/teacher/institution");
        const data = await res.json();
        if (data.success && data.institution) {
          setInstitution(data.institution);
          setInstitutionName(data.institution.institutionName || "");
          setInstitutionEnglishName(
            data.institution.institutionEnglishName || "",
          );
          setDivision(data.institution.division || "ঢাকা");
          setDistrict(data.institution.district || "ঢাকা");
          setUpazila(data.institution.upazila || "");
          setAddress(data.institution.address || "");
          setOfficialPhone(data.institution.officialPhone || "");
          setHelpline(data.institution.helpline || "");
        }
      } catch {}
      setLoading(false);
    }
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institutionName.trim()) {
      toast.error("প্রতিষ্ঠানের নাম আবশ্যক");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/teacher/institution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institutionName: institutionName.trim(),
          institutionEnglishName: institutionEnglishName.trim(),
          division,
          district: district.trim(),
          upazila: upazila.trim(),
          address: address.trim(),
          officialPhone: officialPhone.trim(),
          helpline: helpline.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "সংরক্ষণ করা যায়নি");

      setInstitution(data.institution);
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("teacher-institution-updated", {
            detail: data.institution,
          })
        );
      }
      router.refresh();
      toast.success("প্রতিষ্ঠানের তথ্য সফলভাবে আপডেট হয়েছে!");
    } catch (err: any) {
      toast.error(err.message || "সংরক্ষণ ব্যর্থ হয়েছে");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn max-w-3xl">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
          <Link
            href="/teacher"
            className="hover:text-slate-800 transition-colors"
          >
            ড্যাশবোর্ড
          </Link>
          <span>/</span>
          <span className="text-slate-800">আমার প্রতিষ্ঠান</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
          প্রতিষ্ঠানের তথ্য ও সেটিংস
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          এখানে দেওয়া প্রতিষ্ঠানের নাম ও ঠিকানা আপনার তৈরি সকল প্রশ্নপত্র ও OMR
          শিটে স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।
        </p>
      </div>

      {/* Main Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <FaBuildingColumns className="text-emerald-600 w-5 h-5" />
          <h3 className="font-black text-base text-slate-800">
            প্রতিষ্ঠানের প্রোফাইল
          </h3>
        </div>

        {/* Institution Bangla Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            প্রতিষ্ঠানের নাম (বাংলা) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={institutionName}
            onChange={(e) => setInstitutionName(e.target.value)}
            placeholder="যেমন: আদর্শ উচ্চ বিদ্যালয়"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-hidden focus:border-emerald-600"
          />
        </div>

        {/* Institution English Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            English Name (Optional)
          </label>
          <input
            type="text"
            value={institutionEnglishName}
            onChange={(e) => setInstitutionEnglishName(e.target.value)}
            placeholder="e.g. Adarsha High School"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-hidden focus:border-emerald-600"
          />
        </div>

        {/* Division & District */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              বিভাগ
            </label>
            <select
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:outline-hidden focus:border-emerald-600"
            >
              {DIVISIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              জেলা
            </label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="যেমন: ঢাকা"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-hidden focus:border-emerald-600"
            />
          </div>
        </div>

        {/* Upazila / Thana */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            উপজেলা / থানা
          </label>
          <input
            type="text"
            value={upazila}
            onChange={(e) => setUpazila(e.target.value)}
            placeholder="যেমন: ধানমন্ডি"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-hidden focus:border-emerald-600"
          />
        </div>

        {/* Address */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            বিস্তারিত ঠিকানা
          </label>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="যেমন: বাড়ি নং ১২, রোড নং ৫, ধানমন্ডি, ঢাকা"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:outline-hidden focus:border-emerald-600"
          />
        </div>

        {/* Phone & Helpline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              অফিসিয়াল ফোন নম্বর
            </label>
            <input
              type="tel"
              value={officialPhone}
              onChange={(e) => setOfficialPhone(e.target.value)}
              placeholder="017xxxxxxxx"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-hidden focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              হেল্পলাইন বা ইমেইল
            </label>
            <input
              type="text"
              value={helpline}
              onChange={(e) => setHelpline(e.target.value)}
              placeholder="info@school.edu.bd"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-hidden focus:border-emerald-600"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="pt-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-[#0d6efd] hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 transition-colors shadow-md cursor-pointer"
          >
            <FaFloppyDisk className="w-3.5 h-3.5" />
            <span>{saving ? "আপডেট হচ্ছে..." : "তথ্য সংরক্ষণ করুন"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
