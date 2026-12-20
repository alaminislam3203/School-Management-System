"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import AdmissionTopNav from "@/components/admission/AdmissionTopNav";
import { FaCircleCheck } from "react-icons/fa6";

export default function ConfirmApplicationPage() {
  const [appId, setAppId] = useState("");
  const [loading, setLoading] = useState(false);
  const [app, setApp] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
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

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <AdmissionTopNav />

        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
          <div className="w-full bg-slate-100 border-y border-slate-200 py-3 px-4 text-center text-lg sm:text-xl font-bold text-[#772B91] rounded-lg">
            Enter your Application ID
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="max-w-md">
              <label className="block text-sm font-bold text-slate-800">
                Application ID <span className="text-rose-600">*</span>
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
                className="px-6 py-2.5 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm uppercase tracking-wide shadow-xs transition"
              >
                {loading ? "CHECKING..." : "SUBMIT"}
              </button>
            </div>
          </form>
        </div>

        {app && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
              <h2 className="text-lg font-extrabold text-[#772B91] flex items-center gap-2">
                <FaCircleCheck className="text-emerald-600" /> আবেদন স্ট্যাটাস ও তথ্য
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  app.status === "APPROVED"
                    ? "bg-emerald-100 text-emerald-700"
                    : app.status === "WAITLIST"
                    ? "bg-amber-100 text-amber-700"
                    : app.status === "REJECTED"
                    ? "bg-rose-100 text-rose-700"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                স্ট্যাটাস: {app.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-slate-800">
              <div>
                আবেদন নম্বর: <strong>{app.applicationNo}</strong>
              </div>
              <div>
                শিক্ষার্থীর নাম: <strong>{app.studentName}</strong>
              </div>
              <div>
                ভর্তিচ্ছু শ্রেণি: <strong>শ্রেণি {app.applyingClass}</strong>
              </div>
              <div>
                পরীক্ষার রোল: <strong>{app.examRoll || "—"}</strong>
              </div>
              <div>
                ভর্তি ফি:{" "}
                <strong>{app.feePaid ? "পরিশোধিত" : `বকেয়া (${app.feeAmount}৳)`}</strong>
              </div>
              <div>
                ভর্তি পরীক্ষার ফলাফল: <strong>{app.admissionResult}</strong>{" "}
                {app.meritPosition ? `(মেধাক্রম: ${app.meritPosition})` : ""}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
