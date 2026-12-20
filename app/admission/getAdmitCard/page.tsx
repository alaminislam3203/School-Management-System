"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import AdmissionTopNav from "@/components/admission/AdmissionTopNav";
import { FaIdCard, FaPrint } from "react-icons/fa6";

export default function GetAdmitCardPage() {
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

        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6 print:hidden">
          <div className="w-full bg-slate-100 border-y border-slate-200 py-3 px-4 text-center text-lg sm:text-xl font-bold text-[#772B91] rounded-lg">
            Admit Card (Enter your Application ID)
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
                {loading ? "SEARCHING..." : "SUBMIT"}
              </button>
            </div>
          </form>
        </div>

        {app && (
          <div className="bg-white text-slate-900 p-8 rounded-2xl border-2 border-[#772B91] shadow-sm space-y-6">
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <h2 className="text-xl font-extrabold flex items-center gap-2 text-[#772B91]">
                  <FaIdCard /> নীলফামারী ক্যাডেট একাডেমি — ভর্তি পরীক্ষার প্রবেশপত্র
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Application ID: <strong>{app.applicationNo}</strong> | Exam Roll:{" "}
                  <strong className="text-[#772B91]">{app.examRoll || "—"}</strong>
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="print:hidden px-4 py-2 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold flex items-center gap-2"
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

            <div className="pt-8 flex justify-between text-xs font-bold text-slate-700 border-t">
              <span>শিক্ষার্থীর স্বাক্ষর</span>
              <span>অধ্যক্ষ / প্রধান শিক্ষক</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
