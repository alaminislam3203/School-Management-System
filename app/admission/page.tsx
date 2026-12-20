"use client";

import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  FaUserGraduate,
  FaPrint,
  FaMagnifyingGlass,
  FaCircleCheck,
  FaTrophy,
  FaIdCard,
} from "react-icons/fa6";

export default function OnlineAdmissionPage() {
  const [tab, setTab] = useState<"apply" | "lookup" | "merit">("apply");
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<any>(null);

  const [form, setForm] = useState({
    studentName: "",
    studentNameBn: "",
    gender: "Male",
    dateOfBirth: "",
    bloodGroup: "",
    religion: "Islam",
    applyingClass: "6",
    previousSchool: "",
    photoUrl: "",
    fatherName: "",
    motherName: "",
    guardianName: "",
    guardianPhone: "",
    guardianEmail: "",
    guardianNid: "",
    address: "",
    feeAmount: "500",
    paymentMethod: "BKASH",
    trxId: "",
  });

  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupResults, setLookupResults] = useState<any[]>([]);
  const [meritClass, setMeritClass] = useState("ALL");
  const [meritList, setMeritList] = useState<any[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lq = params.get("lookup");
    if (lq) {
      setTab("lookup");
      setLookupQuery(lq);
      handleLookup(lq);
    }
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const t = toast.loading("ছবি আপলোড হচ্ছে...");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((p) => ({ ...p, photoUrl: data.url }));
        toast.success("ছবি আপলোড সম্পন্ন", { id: t });
      } else {
        toast.error("ছবি আপলোড ব্যর্থ", { id: t });
      }
    } catch {
      toast.error("আপলোড ত্রুটি", { id: t });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/school/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmittedApp(data.application);
        toast.success("ভর্তি আবেদন সফলভাবে জমা হয়েছে!");
      } else {
        toast.error(data.error || "আবেদন জমা হয়নি");
      }
    } catch {
      toast.error("সার্ভার সমস্যা");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (q?: string) => {
    const val = (q ?? lookupQuery).trim();
    if (!val) return;
    const param = val.startsWith("ADM-") ? `applicationNo=${val}` : `phone=${val}`;
    const res = await fetch(`/api/school/admissions?${param}`);
    const data = await res.json();
    setLookupResults(data.applications || []);
  };

  const loadMerit = async (cls: string) => {
    setMeritClass(cls);
    const res = await fetch(`/api/school/admissions?meritList=1&classGrade=${cls}`);
    const data = await res.json();
    setMeritList(data.meritList || []);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white p-6 md:p-8 rounded-3xl shadow-lg">
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-3">
            <FaUserGraduate /> অনলাইন ভর্তি পোর্টাল (Online Admission)
          </h1>
          <p className="text-emerald-100 mt-1 text-sm">
            অনলাইন আবেদন, ভর্তি ফি পেমেন্ট, অটোমেটিক মানি রিসিট, অ্যাডমিট কার্ড ডাউনলোড ও মেধাতালিকা
          </p>
          <div className="flex flex-wrap gap-2 mt-5 print:hidden">
            <button
              onClick={() => setTab("apply")}
              className={`px-4 py-2 rounded-xl text-sm font-bold ${
                tab === "apply" ? "bg-white text-emerald-800" : "bg-emerald-800/60 text-white"
              }`}
            >
              নতুন ভর্তি আবেদন
            </button>
            <button
              onClick={() => setTab("lookup")}
              className={`px-4 py-2 rounded-xl text-sm font-bold ${
                tab === "lookup" ? "bg-white text-emerald-800" : "bg-emerald-800/60 text-white"
              }`}
            >
              অ্যাডমিট কার্ড ও মানি রিসিট
            </button>
            <button
              onClick={() => {
                setTab("merit");
                loadMerit("ALL");
              }}
              className={`px-4 py-2 rounded-xl text-sm font-bold ${
                tab === "merit" ? "bg-white text-emerald-800" : "bg-emerald-800/60 text-white"
              }`}
            >
              ফলাফল ও মেধাতালিকা
            </button>
          </div>
        </div>

        {/* Tab 1: Apply */}
        {tab === "apply" && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
            {submittedApp ? (
              <div className="space-y-4 text-center py-6">
                <FaCircleCheck className="text-5xl text-emerald-600 mx-auto" />
                <h2 className="text-2xl font-bold">ভর্তি আবেদন সফল হয়েছে!</h2>
                <p className="text-slate-600 dark:text-slate-300">
                  আবেদন নম্বর: <span className="font-bold text-emerald-700">{submittedApp.applicationNo}</span> |{" "}
                  ভর্তি পরীক্ষার রোল: <span className="font-bold">{submittedApp.examRoll}</span>
                </p>
                {submittedApp.receiptNo && (
                  <p className="text-sm text-indigo-600 font-semibold">
                    মানি রিসিট নম্বর: {submittedApp.receiptNo}
                  </p>
                )}
                <div className="flex justify-center gap-3 pt-4">
                  <button
                    onClick={() => {
                      setTab("lookup");
                      setLookupQuery(submittedApp.applicationNo);
                      handleLookup(submittedApp.applicationNo);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-2"
                  >
                    <FaPrint /> অ্যাডমিট কার্ড ও রিসিট প্রিন্ট করুন
                  </button>
                  <button
                    onClick={() => setSubmittedApp(null)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold"
                  >
                    আরেকটি আবেদন করুন
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600">শিক্ষার্থীর নাম (ইংরেজিতে) *</label>
                    <input
                      required
                      value={form.studentName}
                      onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">শিক্ষার্থীর নাম (বাংলায়)</label>
                    <input
                      value={form.studentNameBn}
                      onChange={(e) => setForm({ ...form, studentNameBn: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">ভর্তিচ্ছু শ্রেণি *</label>
                    <select
                      value={form.applyingClass}
                      onChange={(e) => setForm({ ...form, applyingClass: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
                        <option key={c} value={c}>শ্রেণি {c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">লিঙ্গ</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      <option value="Male">ছাত্র (Male)</option>
                      <option value="Female">ছাত্রী (Female)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">জন্ম তারিখ</label>
                    <input
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">রক্তের গ্রুপ</label>
                    <input
                      placeholder="A+, O+, B+..."
                      value={form.bloodGroup}
                      onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">পিতার নাম</label>
                    <input
                      value={form.fatherName}
                      onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">মাতার নাম</label>
                    <input
                      value={form.motherName}
                      onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">অভিভাবকের নাম *</label>
                    <input
                      required
                      value={form.guardianName}
                      onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">অভিভাবকের মোবাইল *</label>
                    <input
                      required
                      placeholder="01XXXXXXXXX"
                      value={form.guardianPhone}
                      onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">পূর্ববর্তী বিদ্যালয়</label>
                    <input
                      value={form.previousSchool}
                      onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600">শিক্ষার্থীর ছবি আপলোড</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="w-full mt-1 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600">বর্তমান ঠিকানা</label>
                  <input
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>

                {/* Online Fee Payment */}
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
                  <h3 className="font-bold text-emerald-900 dark:text-emerald-200">
                    অনলাইন ভর্তি ফি পরিশোধ (৫০০ টাকা)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <select
                      value={form.paymentMethod}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-emerald-200 bg-white dark:bg-slate-800 text-sm"
                    >
                      <option value="BKASH">bKash (বিকাশ)</option>
                      <option value="NAGAD">Nagad (নগদ)</option>
                      <option value="CASH">অফিসে নগদ পরিশোধ</option>
                    </select>
                    <input
                      placeholder="Transaction ID (TrxID) লিখুন"
                      value={form.trxId}
                      onChange={(e) => setForm({ ...form, trxId: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-emerald-200 bg-white dark:bg-slate-800 text-sm"
                    />
                  </div>
                </div>

                <button
                  disabled={submitting}
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-md"
                >
                  {submitting ? "জমা হচ্ছে..." : "আবেদন জমা দিন ও কনফার্মেশন SMS পান"}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab 2: Admit Card & Money Receipt */}
        {tab === "lookup" && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex gap-3 print:hidden">
              <input
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="আবেদন নম্বর (যেমন ADM-2026-1234) অথবা অভিভাবকের মোবাইল নম্বর লিখুন..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <button
                onClick={() => handleLookup()}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-2"
              >
                <FaMagnifyingGlass /> খুঁজুন
              </button>
            </div>

            {lookupResults.map((app) => (
              <div
                key={app.id}
                className="bg-white text-slate-900 p-8 rounded-2xl border-2 border-slate-300 shadow-sm space-y-6"
              >
                <div className="flex justify-between items-start border-b pb-4">
                  <div>
                    <h2 className="text-xl font-extrabold flex items-center gap-2">
                      <FaIdCard className="text-emerald-700" /> ভর্তি পরীক্ষার প্রবেশপত্র (Admit Card) & মানি রিসিট
                    </h2>
                    <p className="text-sm text-slate-500">
                      আবেদন নং: <strong>{app.applicationNo}</strong> | রোল: <strong>{app.examRoll}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="print:hidden px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold flex items-center gap-2"
                  >
                    <FaPrint /> প্রিন্ট / PDF
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div><span className="text-slate-500">নাম:</span> <strong>{app.studentName}</strong></div>
                  <div><span className="text-slate-500">ভর্তিচ্ছু শ্রেণি:</span> <strong>শ্রেণি {app.applyingClass}</strong></div>
                  <div><span className="text-slate-500">অভিভাবক:</span> <strong>{app.guardianName}</strong></div>
                  <div><span className="text-slate-500">মোবাইল:</span> <strong>{app.guardianPhone}</strong></div>
                  <div><span className="text-slate-500">পরীক্ষার তারিখ:</span> <strong>{app.examDate || "শীঘ্রই জানানো হবে"}</strong></div>
                  <div><span className="text-slate-500">পরীক্ষার কেন্দ্র:</span> <strong>{app.examVenue || "মূল ক্যাম্পাস"}</strong></div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center text-sm">
                  <div>
                    <strong>মানি রিসিট নং:</strong> {app.receiptNo || "অপেক্ষমাণ"} |{" "}
                    <strong>ভর্তি ফি:</strong> {app.feeAmount} টাকা ({app.feePaid ? "পরিশোধিত" : "বকেয়া"})
                  </div>
                  <div>
                    <strong>ফলাফল:</strong> {app.admissionResult}{" "}
                    {app.meritPosition ? `(মেধাক্রম: ${app.meritPosition})` : ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Merit List */}
        {tab === "merit" && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <FaTrophy className="text-amber-500" /> ভর্তি পরীক্ষার ফলাফল ও মেধাতালিকা
              </h2>
              <select
                value={meritClass}
                onChange={(e) => loadMerit(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value="ALL">সকল শ্রেণি</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
                  <option key={c} value={c}>শ্রেণি {c}</option>
                ))}
              </select>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="p-3">মেধাক্রম</th>
                  <th className="p-3">আবেদন নং</th>
                  <th className="p-3">রোল</th>
                  <th className="p-3">নাম</th>
                  <th className="p-3">শ্রেণি</th>
                  <th className="p-3">নম্বর</th>
                  <th className="p-3">ফলাফল</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {meritList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-400">
                      এখনও ফলাফল প্রকাশিত হয়নি
                    </td>
                  </tr>
                ) : (
                  meritList.map((m) => (
                    <tr key={m.id}>
                      <td className="p-3 font-bold">{m.meritPosition || "—"}</td>
                      <td className="p-3">{m.applicationNo}</td>
                      <td className="p-3">{m.examRoll}</td>
                      <td className="p-3 font-semibold">{m.studentName}</td>
                      <td className="p-3">শ্রেণি {m.applyingClass}</td>
                      <td className="p-3">{m.obtainedMarks}/{m.totalMarks || 100}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            m.admissionResult === "PASSED"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {m.admissionResult}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
