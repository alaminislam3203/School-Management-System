"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  FaBuildingColumns,
  FaUserGraduate,
  FaPhone,
  FaEnvelope,
  FaIdCard,
  FaGraduationCap,
  FaCircleCheck,
  FaTriangleExclamation,
  FaPaperPlane,
  FaSpinner,
  FaHouse,
  FaLocationDot,
  FaChalkboardUser,
} from "react-icons/fa6";

interface PublicInstitutionInfo {
  id: string;
  institutionName: string;
  institutionEnglishName?: string;
  teacherName?: string;
  district?: string;
  upazila?: string;
  address?: string;
  institutionLogo?: string;
}

const CLASS_OPTIONS = [
  "৪র্থ শ্রেণি",
  "৫ম শ্রেণি",
  "৬ষ্ঠ শ্রেণি",
  "৭ম শ্রেণি",
  "৮ম শ্রেণি",
  "৯ম শ্রেণি",
  "১০ম শ্রেণি (SSC)",
  "একাদশ-দ্বাদশ শ্রেণি (HSC)",
  "বিশ্ববিদ্যালয় ভর্তি",
  "অন্যান্য",
];

function JoinInstituteContent() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const instituteId = (searchParams.get("id") || "").trim();

  const [institution, setInstitution] = useState<PublicInstitutionInfo | null>(
    null
  );
  const [loadingInfo, setLoadingInfo] = useState(true);
  const [infoError, setInfoError] = useState<string>("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [className, setClassName] = useState("");
  const [rollNumber, setRollNumber] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Auto-fill from logged-in student session if available
  useEffect(() => {
    if (session?.user) {
      setName((prev) => prev || session.user?.name || "");
      setEmail((prev) => prev || session.user?.email || "");
      const sessionPhone = (session.user as any)?.phone || "";
      if (sessionPhone) setPhone((prev) => prev || sessionPhone);
    }
  }, [session]);

  useEffect(() => {
    let cancelled = false;

    async function loadInstitution() {
      if (!instituteId) {
        setInfoError("প্রতিষ্ঠানের ইনভাইট লিংকটি সম্পূর্ণ নয়।");
        setLoadingInfo(false);
        return;
      }

      setLoadingInfo(true);
      setInfoError("");
      try {
        const res = await fetch(
          `/api/teacher/students?publicInfo=true&instituteId=${encodeURIComponent(
            instituteId
          )}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!cancelled) {
          if (!res.ok || !data?.success || !data?.institution) {
            setInfoError(
              data?.error || "এই লিংকটির কোনো প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।"
            );
          } else {
            setInstitution(data.institution);
          }
        }
      } catch {
        if (!cancelled) {
          setInfoError("প্রতিষ্ঠানের তথ্য লোড করা যায়নি। আবার চেষ্টা করুন।");
        }
      } finally {
        if (!cancelled) setLoadingInfo(false);
      }
    }

    loadInstitution();
    return () => {
      cancelled = true;
    };
  }, [instituteId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!name.trim()) {
      setSubmitError("অনুগ্রহ করে শিক্ষার্থীর পূর্ণ নাম লিখুন।");
      return;
    }
    if (!phone.trim() || phone.replace(/[^0-9]/g, "").length < 8) {
      setSubmitError("অনুগ্রহ করে সঠিক মোবাইল নম্বর লিখুন।");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/teacher/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "apply",
          instituteId,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          className: className.trim(),
          rollNumber: rollNumber.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setSubmitError(data?.error || "আবেদন জমা দেওয়া সম্ভব হয়নি।");
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError("সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInfo) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
        <FaSpinner className="w-8 h-8 animate-spin text-[#051e36] mb-3" />
        <p className="text-sm font-semibold text-slate-600">
          প্রতিষ্ঠানের তথ্য লোড হচ্ছে...
        </p>
      </div>
    );
  }

  if (infoError || !institution) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg max-w-md w-full p-7 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <FaTriangleExclamation className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#051e36]">
            লিংকটি সঠিক নয়
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            {infoError || "প্রতিষ্ঠানটি খুঁজে পাওয়া যায়নি।"}
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#051e36] hover:bg-[#0a2f52] text-white text-sm font-bold transition-colors"
          >
            <FaHouse className="w-3.5 h-3.5" />
            <span>হোম পেজে ফিরে যান</span>
          </Link>
        </div>
      </div>
    );
  }

  const locationText = [
    institution.address,
    institution.upazila,
    institution.district,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-white py-8 px-4 font-sans flex items-center justify-center">
      <div className="max-w-lg w-full space-y-5">
        {/* Institution Header Banner */}
        <div className="bg-gradient-to-br from-[#062d52] via-[#073560] to-[#083e6e] rounded-2xl p-6 text-white shadow-xl border border-[#144c80]/50">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0 overflow-hidden">
              {institution.institutionLogo ? (
                <img
                  src={institution.institutionLogo}
                  alt={institution.institutionName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <FaBuildingColumns className="w-6 h-6 text-sky-200" />
              )}
            </div>
            <div className="min-w-0">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-sky-200/90 mb-0.5">
                প্রতিষ্ঠানে যোগদানের আবেদন
              </span>
              <h1 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                {institution.institutionName}
              </h1>
              {institution.institutionEnglishName && (
                <p className="text-xs text-sky-200/80 mt-0.5">
                  {institution.institutionEnglishName}
                </p>
              )}
            </div>
          </div>

          {(institution.teacherName || locationText) && (
            <div className="mt-4 pt-3.5 border-t border-white/15 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-sky-100/90">
              {institution.teacherName && (
                <span className="inline-flex items-center gap-1.5">
                  <FaChalkboardUser className="w-3.5 h-3.5 text-sky-300" />
                  শিক্ষক: {institution.teacherName}
                </span>
              )}
              {locationText && (
                <span className="inline-flex items-center gap-1.5">
                  <FaLocationDot className="w-3.5 h-3.5 text-sky-300" />
                  {locationText}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Main Card: Success OR Form */}
        {submitted ? (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg p-7 sm:p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <FaCircleCheck className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-extrabold text-[#051e36]">
              আবেদন সফলভাবে জমা হয়েছে!
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong className="text-[#051e36]">
                {institution.institutionName}
              </strong>{" "}
              প্রতিষ্ঠানে আপনার যোগদানের আবেদন পাঠানো হয়েছে। শিক্ষক অনুমোদন
              করলেই আপনি অনুমোদিত শিক্ষার্থীদের তালিকায় যুক্ত হয়ে যাবেন।
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#051e36] hover:bg-[#0a2f52] text-white text-sm font-bold transition-colors"
              >
                <FaHouse className="w-3.5 h-3.5" />
                <span>হোম পেজে যান</span>
              </Link>
              <Link
                href="/quiz"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-colors"
              >
                <span>কুইজ অনুশীলন করুন</span>
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-200/90 shadow-lg p-6 sm:p-7 space-y-4"
          >
            <div>
              <h2 className="text-lg font-extrabold text-[#051e36]">
                শিক্ষার্থীর তথ্য দিন
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                নিচের ফর্মটি পূরণ করে প্রতিষ্ঠানে যুক্ত হওয়ার আবেদন পাঠান।
              </p>
            </div>

            {submitError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold flex items-start gap-2">
                <FaTriangleExclamation className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                শিক্ষার্থীর পূর্ণ নাম <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaUserGraduate className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="যেমন: তানভীর আহমেদ"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#051e36]/15 focus:border-[#051e36]"
                />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                মোবাইল নম্বর <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaPhone className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#051e36]/15 focus:border-[#051e36]"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                ইমেইল (ঐচ্ছিক)
              </label>
              <div className="relative">
                <FaEnvelope className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#051e36]/15 focus:border-[#051e36]"
                />
              </div>
            </div>

            {/* Class + Roll Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  শ্রেণি
                </label>
                <div className="relative">
                  <FaGraduationCap className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#051e36]/15 focus:border-[#051e36]"
                  >
                    <option value="">শ্রেণি নির্বাচন করুন</option>
                    {CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  রোল নম্বর (ঐচ্ছিক)
                </label>
                <div className="relative">
                  <FaIdCard className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="যেমন: ১০১"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#051e36]/15 focus:border-[#051e36]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 px-5 rounded-xl bg-[#051e36] hover:bg-[#0a3054] text-white font-bold text-sm shadow-md inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <FaSpinner className="w-4 h-4 animate-spin" />
                  <span>আবেদন পাঠানো হচ্ছে...</span>
                </>
              ) : (
                <>
                  <FaPaperPlane className="w-3.5 h-3.5" />
                  <span>যোগদানের আবেদন পাঠান</span>
                </>
              )}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-slate-400">
          Powered by{" "}
          <Link href="/" className="font-bold text-[#051e36] hover:underline">
            নীলফামারী ক্যাডেট একাডেমি
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function JoinInstitutePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
          <FaSpinner className="w-8 h-8 animate-spin text-[#051e36] mb-3" />
          <p className="text-sm font-semibold text-slate-600">লোড হচ্ছে...</p>
        </div>
      }
    >
      <JoinInstituteContent />
    </Suspense>
  );
}
