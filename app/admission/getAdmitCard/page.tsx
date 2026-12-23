"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import AdmissionTopNav from "@/components/admission/AdmissionTopNav";
import SchoolPrintHeader, { SchoolPrintSignature } from "@/components/common/SchoolPrintHeader";
import { printPrintableArea } from "@/lib/printHelper";
import { FaPrint, FaLock, FaCircleExclamation, FaCreditCard } from "react-icons/fa6";

interface AdmissionSettings {
  admitCardDownloadEnabled: boolean;
  admitCardReleaseDate: string;
  admissionFeeAmount: number;
}

export default function GetAdmitCardPage() {
  const [appId, setAppId] = useState("");
  const [loading, setLoading] = useState(false);
  const [app, setApp] = useState<any>(null);
  const [settings, setSettings] = useState<AdmissionSettings | null>(null);

  const lookupAdmit = useCallback(async (id: string) => {
    const clean = id.trim();
    if (!clean) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/school/admissions?applicationNo=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
      const found = data.applications?.[0];
      if (!found) {
        toast.error("এই আবেদন নম্বরটি দিয়ে কোনো আবেদন পাওয়া যায়নি।");
        setApp(null);
      } else {
        setApp(found);
      }
    } catch {
      toast.error("সার্ভার সমস্যা");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qAppNo = params.get("appNo") || params.get("applicationNo");
    if (qAppNo) {
      setAppId(qAppNo);
      lookupAdmit(qAppNo);
    }
  }, [lookupAdmit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await lookupAdmit(appId);
  };

  const isReleaseDateReached = (() => {
    if (!settings?.admitCardReleaseDate) return true;
    const todayStr = new Date().toISOString().slice(0, 10);
    return todayStr >= settings.admitCardReleaseDate;
  })();

  const canDownloadAdmit =
    Boolean(app?.feePaid) &&
    Boolean(settings?.admitCardDownloadEnabled) &&
    isReleaseDateReached;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <AdmissionTopNav />

      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6 print:hidden">
        <div className="w-full bg-slate-100 border-y border-slate-200 py-3 px-4 text-center text-lg sm:text-xl font-bold text-[#772B91] rounded-lg">
          প্রবেশপত্র ডাউনলোড (আবেদন নম্বর লিখুন)
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 items-end max-w-2xl mx-auto">
          <div className="flex-1 w-full">
            <label className="block text-sm font-bold text-slate-800">
              আবেদন নম্বর <span className="text-rose-600">*</span>
            </label>
            <input
              required
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
              placeholder="যেমন: ADM-2026-1234"
              className="w-full mt-1.5 px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#772B91]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm shadow-xs transition"
          >
            {loading ? "খোঁজা হচ্ছে..." : "খুঁজুন"}
          </button>
        </form>
      </div>

      {app && !app.feePaid && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 md:p-8 text-center space-y-4 print:hidden">
          <FaCircleExclamation className="text-4xl text-amber-600 mx-auto" />
          <h3 className="text-lg font-extrabold text-amber-900">
            ভর্তি ফি এখনও পরিশোধিত/অনুমোদিত হয়নি
          </h3>
          <p className="text-sm text-amber-800 max-w-xl mx-auto">
            {app.trxId
              ? `আপনার পেমেন্ট তথ্য (TrxID: ${app.trxId}) জমা আছে এবং অ্যাডমিন অনুমোদনের অপেক্ষায় রয়েছে। অনুমোদনের পরই প্রবেশপত্র ডাউনলোড করতে পারবেন।`
              : "প্রবেশপত্র ডাউনলোড করার আগে অনুগ্রহ করে পেমেন্ট ট্যাব থেকে নির্ধারিত ভর্তি ফি পরিশোধ করুন।"}
          </p>
          <Link
            href={`/admission/makePayment?appNo=${encodeURIComponent(app.applicationNo)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-sm font-bold"
          >
            <FaCreditCard /> পেমেন্ট পেজে যান
          </Link>
        </div>
      )}

      {app && app.feePaid && !canDownloadAdmit && (
        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 md:p-8 text-center space-y-3 print:hidden">
          <FaLock className="text-4xl text-[#772B91] mx-auto" />
          <h3 className="text-lg font-extrabold text-slate-900">
            প্রবেশপত্র ডাউনলোড এখনও চালু করা হয়নি
          </h3>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            {!settings?.admitCardDownloadEnabled
              ? "অ্যাডমিন প্যানেল থেকে প্রবেশপত্র ডাউনলোডের অনুমতি প্রদান করা হলে আপনি এখান থেকেই আপনার প্রবেশপত্র প্রিন্ট করতে পারবেন।"
              : `প্রবেশপত্র ডাউনলোড শুরু হবে: ${settings?.admitCardReleaseDate} তারিখে।`}
          </p>
        </div>
      )}

      {app && canDownloadAdmit && (
        <div
          id="printableArea"
          className="bg-white text-slate-900 p-8 rounded-2xl border-2 border-[#772B91] shadow-sm space-y-6"
        >
          <SchoolPrintHeader
            documentTitle="ভর্তি পরীক্ষার প্রবেশপত্র (ADMISSION ADMIT CARD)"
            subtitle={`আবেদন নম্বর: ${app.applicationNo} | পরীক্ষার রোল: ${app.examRoll || "—"}`}
          />
          <div className="flex justify-end print:hidden -mt-4">
            <button
              type="button"
              onClick={() =>
                printPrintableArea(
                  "printableArea",
                  `প্রবেশপত্র - ${app.applicationNo}`
                )
              }
              className="px-4 py-2 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold flex items-center gap-2"
            >
              <FaPrint /> প্রিন্ট / PDF
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="w-28 h-32 rounded-xl border border-slate-300 bg-slate-100 overflow-hidden flex items-center justify-center text-xs text-slate-400 shrink-0">
              {app.photoUrl ? (
                <img
                  src={app.photoUrl}
                  alt={app.studentName}
                  className="w-full h-full object-cover"
                />
              ) : (
                "ছবি নেই"
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm flex-1">
              <div>
                <span className="text-slate-500">শিক্ষার্থীর নাম:</span>{" "}
                <strong>{app.studentName}</strong>
              </div>
              <div>
                <span className="text-slate-500">ভর্তিচ্ছু শ্রেণি:</span>{" "}
                <strong>শ্রেণি {app.applyingClass}</strong>
              </div>
              <div>
                <span className="text-slate-500">পিতার নাম:</span>{" "}
                <strong>{app.fatherName || "—"}</strong>
              </div>
              <div>
                <span className="text-slate-500">মাতার নাম:</span>{" "}
                <strong>{app.motherName || "—"}</strong>
              </div>
              <div>
                <span className="text-slate-500">অভিভাবকের মোবাইল:</span>{" "}
                <strong>{app.guardianPhone}</strong>
              </div>
              <div>
                <span className="text-slate-500">পরীক্ষার তারিখ:</span>{" "}
                <strong>{app.examDate || "শীঘ্রই জানানো হবে"}</strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500">পরীক্ষার কেন্দ্র:</span>{" "}
                <strong>{app.examVenue || "নীলফামারী ক্যাডেট একাডেমি মূল ক্যাম্পাস"}</strong>
              </div>
            </div>
          </div>

          <SchoolPrintSignature leftLabel="শিক্ষার্থীর স্বাক্ষর" />
        </div>
      )}
    </div>
  );
}
