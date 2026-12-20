"use client";

import React, { useState } from "react";
import {
  FaSchool,
  FaLocationDot,
  FaPhone,
  FaXmark,
  FaArrowRight,
  FaArrowLeft,
  FaCheck,
  FaBuildingColumns,
  FaBookmark,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import { TeacherInstitution } from "@/lib/teacherTypes";

interface InstitutionOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: TeacherInstitution) => void;
  initialData?: Partial<TeacherInstitution>;
}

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

export default function InstitutionOnboardingModal({
  isOpen,
  onClose,
  onComplete,
  initialData,
}: InstitutionOnboardingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);

  // Form State
  const [institutionName, setInstitutionName] = useState(
    initialData?.institutionName || "",
  );
  const [institutionEnglishName, setInstitutionEnglishName] = useState(
    initialData?.institutionEnglishName || "",
  );
  const [division, setDivision] = useState(initialData?.division || "ঢাকা");
  const [district, setDistrict] = useState(initialData?.district || "ঢাকা");
  const [upazila, setUpazila] = useState(initialData?.upazila || "");
  const [address, setAddress] = useState(initialData?.address || "");
  const [officialPhone, setOfficialPhone] = useState(
    initialData?.officialPhone || "",
  );
  const [helpline, setHelpline] = useState(initialData?.helpline || "");

  if (!isOpen) return null;

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!institutionName.trim()) {
      toast.error("অনুগ্রহ করে আপনার প্রতিষ্ঠানের নাম লিখুন");
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!district.trim()) {
      toast.error("অনুগ্রহ করে জেলা উল্লেখ করুন");
      return;
    }
    setStep(3);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: Partial<TeacherInstitution> = {
        institutionName: institutionName.trim(),
        institutionEnglishName: institutionEnglishName.trim(),
        division,
        district: district.trim(),
        upazila: upazila.trim(),
        address: address.trim(),
        officialPhone: officialPhone.trim(),
        helpline: helpline.trim(),
      };

      const res = await fetch("/api/teacher/institution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "প্রতিষ্ঠান সংরক্ষণ করা সম্ভব হয়নি");
      }

      toast.success(
        "প্রতিষ্ঠান রেজিস্ট্রেশন সফল হয়েছে! ৩ মাসের ফ্রি ট্রায়াল সক্রিয় হয়েছে।",
      );
      onComplete(data.institution);
      onClose();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "সংরক্ষণ করা সম্ভব হয়নি");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-scaleUp">
        {/* Top Header Banner matching Screenshot 4 */}
        <div className="bg-[#243347] text-white px-5 py-3 flex items-center justify-between">
          <h3 className="font-bold text-sm tracking-wide">
            এক ধাপ বাকি, প্রতিষ্ঠান রেজিস্ট্রেশন করুন
          </h3>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-md bg-white text-slate-800 hover:bg-slate-200 flex items-center justify-center transition-colors shadow-2xs"
          >
            <FaXmark className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          <div className="text-center mb-5">
            <h2 className="text-xl font-black text-slate-800">
              প্রতিষ্ঠান যুক্ত করুন
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">
              মাত্র ৩টি ছোট ধাপ
            </p>
          </div>

          {/* Stepper Wizard matching Screenshot 4 */}
          <div className="flex items-center justify-center gap-3 mb-6 select-none">
            {/* Step 1 */}
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  step === 1
                    ? "border-2 border-slate-700 bg-white text-slate-800 shadow-xs"
                    : step > 1
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-300 text-slate-400"
                }`}
              >
                {step > 1 ? (
                  <FaCheck className="w-3.5 h-3.5" />
                ) : (
                  <FaBookmark className="w-3.5 h-3.5 text-slate-700" />
                )}
              </div>
              <span
                className={`text-[11px] font-bold mt-1 ${
                  step === 1 ? "text-slate-800" : "text-slate-400"
                }`}
              >
                প্রতিষ্ঠান
              </span>
            </div>

            {/* Connecting line */}
            <div
              className={`w-12 h-0.5 mb-4 border-t-2 border-dotted transition-colors ${
                step >= 2 ? "border-emerald-500" : "border-slate-300"
              }`}
            />

            {/* Step 2 */}
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  step === 2
                    ? "border-2 border-slate-700 bg-white text-slate-800 shadow-xs"
                    : step > 2
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-300 text-slate-400"
                }`}
              >
                {step > 2 ? (
                  <FaCheck className="w-3.5 h-3.5" />
                ) : (
                  <FaLocationDot className="w-3.5 h-3.5" />
                )}
              </div>
              <span
                className={`text-[11px] font-bold mt-1 ${
                  step === 2 ? "text-slate-800" : "text-slate-400"
                }`}
              >
                ঠিকানা
              </span>
            </div>

            {/* Connecting line */}
            <div
              className={`w-12 h-0.5 mb-4 border-t-2 border-dotted transition-colors ${
                step >= 3 ? "border-emerald-500" : "border-slate-300"
              }`}
            />

            {/* Step 3 */}
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  step === 3
                    ? "border-2 border-slate-700 bg-white text-slate-800 shadow-xs"
                    : "border border-slate-300 text-slate-400"
                }`}
              >
                <FaPhone className="w-3 h-3" />
              </div>
              <span
                className={`text-[11px] font-bold mt-1 ${
                  step === 3 ? "text-slate-800" : "text-slate-400"
                }`}
              >
                যোগাযোগ
              </span>
            </div>
          </div>

          {/* Step 1: Institution Details matching Screenshot 4 */}
          {step === 1 && (
            <form onSubmit={handleNextStep1} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  প্রতিষ্ঠানের নাম
                </label>
                <input
                  type="text"
                  required
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="যেমন: আদর্শ উচ্চ বিদ্যালয়"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    English Name
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Optional
                  </span>
                </div>
                <input
                  type="text"
                  value={institutionEnglishName}
                  onChange={(e) => setInstitutionEnglishName(e.target.value)}
                  placeholder="e.g. Adarsha High School"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-hidden focus:border-emerald-600"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  English প্রশ্নপত্র তৈরি করলে English নাম দিন। অন্যথায় প্রয়োজন
                  নেই।
                </p>
              </div>

              {/* Informative Note Box matching Screenshot 4 */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex items-center gap-2">
                <span className="text-amber-500 text-base leading-none">
                  ✨
                </span>
                <p className="text-xs text-slate-600 font-medium">
                  প্রতিষ্ঠানের নাম প্রশ্নপত্রে স্বয়ংক্রিয়ভাবে ব্যবহার করা যাবে।
                </p>
              </div>

              {/* Action Button: Green "পরবর্তী >" matching Screenshot 4 */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2 bg-yellow-400 hover:bg-[#772B91] text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <span>পরবর্তী</span>
                  <span>&gt;</span>
                </button>
              </div>
            </form>
          )}

          {/* Step 2: Address Details */}
          {step === 2 && (
            <form onSubmit={handleNextStep2} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    বিভাগ
                  </label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white focus:outline-hidden focus:border-emerald-600"
                  >
                    {DIVISIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    জেলা
                  </label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="যেমন: ঢাকা"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-hidden focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  উপজেলা / থানা
                </label>
                <input
                  type="text"
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  placeholder="যেমন: ধানমন্ডি"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  বিস্তারিত ঠিকানা
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="যেমন: বাড়ি নং ১২, রোড নং ৫, ধানমন্ডি"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs flex items-center gap-1 transition-colors"
                >
                  <FaArrowLeft className="w-3 h-3" />
                  <span>পূর্ববর্তী</span>
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-yellow-400 hover:bg-[#772B91] text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <span>পরবর্তী</span>
                  <span>&gt;</span>
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Contact Details */}
          {step === 3 && (
            <form onSubmit={handleFinalSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  অফিসিয়াল ফোন নম্বর
                </label>
                <input
                  type="tel"
                  value={officialPhone}
                  onChange={(e) => setOfficialPhone(e.target.value)}
                  placeholder="017xxxxxxxx"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  হেল্পলাইন / ইমেইল (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={helpline}
                  onChange={(e) => setHelpline(e.target.value)}
                  placeholder="হেল্পলাইন বা ইমেইল"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 font-black text-xs">
                  ৩
                </div>
                <p className="text-xs text-emerald-800 font-bold">
                  ৩ মাস সম্পূর্ণ ফ্রি ট্রায়াল সক্রিয় হবে!
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs flex items-center gap-1 transition-colors"
                >
                  <FaArrowLeft className="w-3 h-3" />
                  <span>পূর্ববর্তী</span>
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-[#facc15] hover:bg-[#059669] disabled:opacity-50 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  {loading ? (
                    <span>সংরক্ষণ হচ্ছে...</span>
                  ) : (
                    <>
                      <span>সম্পন্ন করুন</span>
                      <FaCheck className="w-3 h-3" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
