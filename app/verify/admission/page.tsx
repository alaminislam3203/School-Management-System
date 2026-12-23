"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  FaCircleCheck,
  FaMagnifyingGlass,
  FaCircleXmark,
  FaClock,
  FaCreditCard,
  FaIdCard,
  FaShieldHalved,
} from "react-icons/fa6";

export default function VerifyAdmissionPage() {
  const [appNo, setAppNo] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [app, setApp] = useState<any>(null);

  const verifyApp = useCallback(async (id: string) => {
    const clean = id.trim();
    if (!clean) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(
        `/api/school/admissions?applicationNo=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      setApp(data.applications?.[0] || null);
    } catch {
      setApp(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("appNo") || params.get("applicationNo");
    if (q) {
      setAppNo(q);
      verifyApp(q);
    }
  }, [verifyApp]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    verifyApp(appNo);
  };

  return (
    <div className="max-w-3xl mx-auto py-4 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="নীলফামারী ক্যাডেট একাডেমি"
            className="w-12 h-12 object-contain shrink-0"
          />
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#772B91] flex items-center gap-2">
              <FaShieldHalved /> অনলাইন ডকুমেন্ট ভেরিফিকেশন
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              নীলফামারী ক্যাডেট একাডেমি — ভর্তি আবেদন, মানি রিসিট ও প্রবেশপত্র যাচাই
            </p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <input
            required
            value={appNo}
            onChange={(e) => setAppNo(e.target.value)}
            placeholder="আবেদন নম্বর লিখুন (যেমন: ADM-2026-1234)"
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#772B91]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <FaMagnifyingGlass />
            {loading ? "যাচাই হচ্ছে..." : "যাচাই করুন"}
          </button>
        </form>
      </div>

      {searched && !loading && !app && (
        <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-6 text-center space-y-2">
          <FaCircleXmark className="text-4xl text-rose-600 mx-auto" />
          <h2 className="text-lg font-extrabold text-rose-900">
            ডকুমেন্টটি ভেরিফাই করা যায়নি!
          </h2>
          <p className="text-sm text-rose-700">
            এই আবেদন নম্বরটি আমাদের ডেটাবেসে পাওয়া যায়নি। অনুগ্রহ করে সঠিক আবেদন নম্বর যাচাই করুন।
          </p>
        </div>
      )}

      {app && (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="flex items-center gap-2.5 text-emerald-700">
              <FaCircleCheck className="text-2xl shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-extrabold">
                  ভেরিফায়েড অফিশিয়াল ডকুমেন্ট (Verified)
                </h2>
                <p className="text-xs text-slate-500">
                  আবেদন নম্বর: <strong>{app.applicationNo}</strong>
                </p>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                app.status === "APPROVED"
                  ? "bg-emerald-100 text-emerald-800"
                  : app.status === "WAITLIST"
                  ? "bg-amber-100 text-amber-800"
                  : app.status === "REJECTED"
                  ? "bg-rose-100 text-rose-800"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              আবেদন স্ট্যাটাস: {app.status}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {app.photoUrl && (
              <img
                src={app.photoUrl}
                alt={app.studentName}
                className="w-24 h-28 object-cover rounded-xl border border-slate-300 shrink-0"
              />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-800 flex-1">
              <div>
                <span className="text-slate-500">শিক্ষার্থীর নাম:</span>{" "}
                <strong>{app.studentName}</strong>
              </div>
              <div>
                <span className="text-slate-500">শ্রেণি:</span>{" "}
                <strong>শ্রেণি {app.applyingClass}</strong>
              </div>
              <div>
                <span className="text-slate-500">পিতার নাম:</span>{" "}
                <strong>{app.fatherName || "—"}</strong>
              </div>
              <div>
                <span className="text-slate-500">পরীক্ষার রোল:</span>{" "}
                <strong className="text-[#772B91]">{app.examRoll || "—"}</strong>
              </div>
              <div>
                <span className="text-slate-500">ভর্তি ফি:</span>{" "}
                {app.feePaid ? (
                  <strong className="text-emerald-700 inline-flex items-center gap-1">
                    <FaCircleCheck /> পরিশোধিত (রিসিট: {app.receiptNo || "—"})
                  </strong>
                ) : app.trxId ? (
                  <strong className="text-blue-700 inline-flex items-center gap-1">
                    <FaClock /> যাচাইয়ের অপেক্ষায় (TrxID: {app.trxId})
                  </strong>
                ) : (
                  <strong className="text-rose-600">বকেয়া (UNPAID)</strong>
                )}
              </div>
              <div>
                <span className="text-slate-500">ফলাফল:</span>{" "}
                <strong>
                  {app.admissionResult}
                  {app.meritPosition ? ` (মেধাক্রম: ${app.meritPosition})` : ""}
                </strong>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t">
            <Link
              href={`/admission/makePayment?appNo=${encodeURIComponent(app.applicationNo)}`}
              className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold inline-flex items-center gap-2"
            >
              <FaCreditCard /> পেমেন্ট / মানি রিসিট দেখুন
            </Link>
            <Link
              href={`/admission/getAdmitCard?appNo=${encodeURIComponent(app.applicationNo)}`}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2"
            >
              <FaIdCard /> প্রবেশপত্র দেখুন
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
