"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import AdmissionTopNav from "@/components/admission/AdmissionTopNav";
import SchoolPrintHeader, { SchoolPrintSignature } from "@/components/common/SchoolPrintHeader";
import { FaPrint, FaCircleCheck } from "react-icons/fa6";

export default function MakePaymentPage() {
  const [appId, setAppId] = useState("");
  const [loading, setLoading] = useState(false);
  const [app, setApp] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("BKASH");
  const [trxId, setTrxId] = useState("");
  const [paying, setPaying] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/school/admissions?applicationNo=${encodeURIComponent(appId.trim())}`
      );
      const data = await res.json();
      const found = data.applications?.[0];
      if (!found) {
        toast.error("এই Application ID দিয়ে কোনো আবেদন পাওয়া যায়নি।");
        setApp(null);
      } else {
        setApp(found);
      }
    } catch {
      toast.error("সার্ভার সমস্যা");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!app || !trxId.trim()) {
      toast.error("Transaction ID লিখুন");
      return;
    }
    setPaying(true);
    try {
      const res = await fetch("/api/school/admissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_payment",
          applicationNo: app.applicationNo,
          paymentMethod,
          trxId: trxId.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.application) {
        setApp(data.application);
        toast.success("পেমেন্ট সম্পন্ন ও মানি রিসিট তৈরি হয়েছে!");
      } else {
        toast.error(data.error || "পেমেন্ট ব্যর্থ");
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <AdmissionTopNav />

        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6 print:hidden">
          <div className="w-full bg-slate-100 border-y border-slate-200 py-3 px-4 text-center text-lg sm:text-xl font-bold text-[#772B91] rounded-lg">
            আপনার আবেদন নম্বর (Application ID) লিখুন
          </div>

          <form onSubmit={handleLookup} className="space-y-6">
            <div className="max-w-md">
              <label className="block text-sm font-bold text-slate-800">
                আবেদন নম্বর <span className="text-rose-600">*</span>
              </label>
              <input
                required
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="যেমন: ADM-2026-1234"
                className="w-full mt-2 px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#772B91]"
              />
            </div>

            <hr className="border-slate-300" />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm shadow-xs transition"
              >
                {loading ? "যাচাই হচ্ছে..." : "জমা দিন"}
              </button>
            </div>
          </form>
        </div>

        {app && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
            <div className="flex flex-wrap justify-between items-center border-b pb-4 gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#772B91]">
                  ভর্তি ফি পেমেন্ট ও মানি রিসিট
                </h2>
                <p className="text-sm text-slate-600">
                  আবেদনকারী: <strong>{app.studentName}</strong> | শ্রেণি:{" "}
                  <strong>{app.applyingClass}</strong> | আবেদন নং:{" "}
                  <strong>{app.applicationNo}</strong>
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  app.feePaid
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {app.feePaid ? "পরিশোধিত (PAID)" : `বকেয়া: ${app.feeAmount} টাকা`}
              </span>
            </div>

            {app.feePaid ? (
              <div className="p-6 rounded-xl bg-white border-2 border-[#772B91] space-y-4">
                <SchoolPrintHeader
                  documentTitle="ভর্তি ফি মানি রিসিট (ADMISSION MONEY RECEIPT)"
                  subtitle={`রিসিট নং: ${app.receiptNo || "—"}`}
                />
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                  <FaCircleCheck /> আপনার ভর্তি ফি পরিশোধিত হয়েছে!
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-slate-800">
                  <div>
                    আবেদনকারী: <strong>{app.studentName}</strong>
                  </div>
                  <div>
                    মাধ্যম: <strong>{app.paymentMethod || "BKASH"}</strong>
                  </div>
                  <div>
                    Transaction ID: <strong>{app.trxId || "—"}</strong>
                  </div>
                </div>
                <SchoolPrintSignature leftLabel="হিসাবরক্ষক" />
                <button
                  onClick={() => window.print()}
                  className="print:hidden mt-2 px-4 py-2 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold inline-flex items-center gap-2"
                >
                  <FaPrint /> মানি রিসিট প্রিন্ট / PDF
                </button>
              </div>
            ) : (
              <form onSubmit={handlePaymentSubmit} className="space-y-4 max-w-xl">
                <p className="text-sm text-slate-700">
                  নির্ধারিত ভর্তি ফি <strong>{app.feeAmount} টাকা</strong> বিকাশ বা নগদ-এ সেন্ড মানি করে নিচে Transaction ID দিন:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
                  >
                    <option value="BKASH">bKash (বিকাশ)</option>
                    <option value="NAGAD">Nagad (নগদ)</option>
                  </select>
                  <input
                    required
                    placeholder="Transaction ID (TrxID)"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
                  />
                </div>
                <button
                  disabled={paying}
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm"
                >
                  {paying ? "সাবমিট হচ্ছে..." : "পেমেন্ট নিশ্চিত করুন"}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
