"use client";

import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import PrintableAdmissionForm from "@/components/admission/PrintableAdmissionForm";
import PrintableAdmitCard2Up from "@/components/admission/PrintableAdmitCard2Up";
import PrintableApplicantsCopy from "@/components/admission/PrintableApplicantsCopy";
import PrintableDueListReport from "@/components/school/PrintableDueListReport";
import PrintableDualMoneyReceipt from "@/components/common/PrintableDualMoneyReceipt";
import { printPrintableArea } from "@/lib/printHelper";
import { showConfirmToast } from "@/lib/confirmToast";
import {
  FaUserPlus,
  FaCheck,
  FaClock,
  FaXmark,
  FaPrint,
  FaCommentSms,
  FaRankingStar,
  FaTrash,
  FaMagnifyingGlass,
} from "react-icons/fa6";

interface AdmissionApp {
  id: string;
  applicationNo: string;
  academicYear: string;
  studentName: string;
  studentNameBn?: string | null;
  gender: string;
  applyingClass: number;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string | null;
  status: "PENDING" | "WAITLIST" | "APPROVED" | "REJECTED";
  feeAmount: number;
  feePaid: boolean;
  paymentMethod?: string | null;
  trxId?: string | null;
  receiptNo?: string | null;
  examRoll?: string | null;
  examDate?: string | null;
  examVenue?: string | null;
  obtainedMarks?: number | null;
  totalMarks?: number | null;
  meritPosition?: number | null;
  admissionResult: string;
  createdAt: string;
}

export default function AdminAdmissionManager() {
  const [apps, setApps] = useState<AdmissionApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [classFilter, setClassFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [smsModal, setSmsModal] = useState(false);
  const [smsMessage, setSmsMessage] = useState(
    "প্রিয় অভিভাবক, আপনার সন্তানের ভর্তি সংক্রান্ত আপডেট ও পরীক্ষার তারিখ জানতে আমাদের ওয়েবসাইট ভিজিট করুন।"
  );
  const [editingMarks, setEditingMarks] = useState<{
    id: string;
    marks: string;
    examDate: string;
    examVenue: string;
  } | null>(null);
  const [admitEnabled, setAdmitEnabled] = useState(false);
  const [admitReleaseDate, setAdmitReleaseDate] = useState("");
  const [admissionFeeAmount, setAdmissionFeeAmount] = useState(500);
  const [savingSettings, setSavingSettings] = useState(false);
  const [printPreview, setPrintPreview] = useState<{
    mode: "blank_form" | "bulk_admit" | "due_list" | "applicant" | "filled_form" | "receipt";
    app?: AdmissionApp;
  } | null>(null);

  const fetchApps = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (classFilter !== "ALL") params.set("classGrade", classFilter);
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/school/admissions?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setApps(data.applications || []);
        if (data.settings) {
          setAdmitEnabled(Boolean(data.settings.admitCardDownloadEnabled));
          setAdmitReleaseDate(data.settings.admitCardReleaseDate || "");
          setAdmissionFeeAmount(Number(data.settings.admissionFeeAmount || 500));
        }
      } else toast.error(data.error || "ডেটা লোড করা যায়নি");
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, classFilter, search]);

  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  const updateStatus = async (
    id: string,
    status: AdmissionApp["status"],
    autoEnroll = false
  ) => {
    const t = toast.loading("আপডেট হচ্ছে...");
    try {
      const res = await fetch("/api/school/admissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, autoEnroll, sendSms: true }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(
          data.enrolledStudent
            ? `অনুমোদিত ও শিক্ষার্থী হিসেবে যুক্ত (ID: ${data.enrolledStudent.studentId})`
            : `স্ট্যাটাস ${status} করা হয়েছে ও SMS পাঠানো হয়েছে`,
          { id: t }
        );
        fetchApps();
      } else {
        toast.error(data.error || "আপডেট ব্যর্থ", { id: t });
      }
    } catch {
      toast.error("সার্ভার ত্রুটি", { id: t });
    }
  };

  const toggleFeePaid = async (app: AdmissionApp) => {
    const nextPaid = !app.feePaid;
    const t = toast.loading(nextPaid ? "পেমেন্ট অনুমোদন হচ্ছে..." : "আপডেট হচ্ছে...");
    try {
      const res = await fetch("/api/school/admissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: app.id, feePaid: nextPaid, sendSms: nextPaid }),
      });
      if (res.ok) {
        toast.success(
          nextPaid ? "পেমেন্ট অনুমোদিত ও মানি রিসিট তৈরি হয়েছে!" : "পেমেন্ট স্ট্যাটাস আপডেট হয়েছে",
          { id: t }
        );
        fetchApps();
      } else {
        toast.error("আপডেট ব্যর্থ", { id: t });
      }
    } catch {
      toast.error("আপডেট ব্যর্থ", { id: t });
    }
  };

  const saveAdmissionSettings = async (nextEnabled?: boolean) => {
    setSavingSettings(true);
    const t = toast.loading("সেটিংস সংরক্ষণ হচ্ছে...");
    try {
      const res = await fetch("/api/school/admissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          admitCardDownloadEnabled:
            typeof nextEnabled === "boolean" ? nextEnabled : admitEnabled,
          admitCardReleaseDate: admitReleaseDate,
          admissionFeeAmount,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.settings) {
          setAdmitEnabled(Boolean(data.settings.admitCardDownloadEnabled));
          setAdmitReleaseDate(data.settings.admitCardReleaseDate || "");
          setAdmissionFeeAmount(Number(data.settings.admissionFeeAmount || 500));
        }
        toast.success("ভর্তি ও প্রবেশপত্র সেটিংস সংরক্ষিত হয়েছে!", { id: t });
      } else {
        toast.error(data.error || "সংরক্ষণ ব্যর্থ", { id: t });
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি", { id: t });
    } finally {
      setSavingSettings(false);
    }
  };

  const saveMarksAndSchedule = async () => {
    if (!editingMarks) return;
    try {
      const res = await fetch("/api/school/admissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingMarks.id,
          obtainedMarks: editingMarks.marks,
          examDate: editingMarks.examDate,
          examVenue: editingMarks.examVenue,
        }),
      });
      if (res.ok) {
        toast.success("নম্বর ও পরীক্ষার তথ্য সংরক্ষিত হয়েছে");
        setEditingMarks(null);
        fetchApps();
      }
    } catch {
      toast.error("সংরক্ষণ ব্যর্থ");
    }
  };

  const generateMeritList = async () => {
    if (classFilter === "ALL") {
      toast.error("মেধাতালিকা তৈরি করতে নির্দিষ্ট একটি শ্রেণি সিলেক্ট করুন");
      return;
    }
    const t = toast.loading("মেধাতালিকা তৈরি হচ্ছে...");
    try {
      const res = await fetch("/api/school/admissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_merit",
          applyingClass: Number(classFilter),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`${data.count} জন আবেদনকারীর মেধাতালিকা প্রকাশিত হয়েছে`, {
          id: t,
        });
        fetchApps();
      } else {
        toast.error(data.error || "ব্যর্থ হয়েছে", { id: t });
      }
    } catch {
      toast.error("ত্রুটি হয়েছে", { id: t });
    }
  };

  const sendBulkNotification = async () => {
    const phones = apps.map((a) => a.guardianPhone).filter(Boolean);
    if (phones.length === 0) {
      toast.error("কোনো প্রাপক নম্বর পাওয়া যায়নি");
      return;
    }
    const t = toast.loading(`${phones.length} জনে SMS পাঠানো হচ্ছে...`);
    try {
      const res = await fetch("/api/school/admissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bulk_sms",
          phones,
          message: smsMessage,
        }),
      });
      if (res.ok) {
        toast.success("বাল্ক SMS পাঠানো হয়েছে!", { id: t });
        setSmsModal(false);
      } else {
        toast.error("SMS পাঠানো যায়নি", { id: t });
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি", { id: t });
    }
  };

  const deleteApp = (id: string) => {
    showConfirmToast({
      title: "ভর্তি আবেদন মুছে ফেলুন",
      message: "আপনি কি নিশ্চিত যে এই ভর্তি আবেদনটি স্থায়ীভাবে মুছে ফেলতে চান?",
      confirmText: "হ্যাঁ, মুছে ফেলুন",
      confirmButtonClass: "bg-rose-600 hover:bg-rose-700",
      onConfirm: async () => {
        const res = await fetch(`/api/school/admissions?id=${id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          toast.success("আবেদন মুছে ফেলা হয়েছে");
          fetchApps();
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FaUserPlus className="text-emerald-600" /> অনলাইন ভর্তি ব্যবস্থাপনা (Admission)
          </h2>
          <p className="text-sm text-slate-500">
            আবেদন যাচাই, অনুমোদন, ওয়েটিং লিস্ট, ভর্তি পরীক্ষা, মেধাতালিকা ও বাল্ক SMS
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/admission"
            target="_blank"
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-200 hover:text-slate-900"
          >
            পাবলিক ভর্তি পোর্টাল ↗
          </a>
          <button
            onClick={() => setPrintPreview({ mode: "blank_form" })}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold flex items-center gap-2"
          >
            <FaPrint /> খালি ভর্তি ফরম
          </button>
          <button
            onClick={() => setPrintPreview({ mode: "bulk_admit" })}
            className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-sm font-semibold flex items-center gap-2"
          >
            <FaPrint /> ২-আপ প্রবেশপত্র ({apps.filter((a) => a.feePaid).length})
          </button>
          <button
            onClick={() => setPrintPreview({ mode: "due_list" })}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center gap-2"
          >
            <FaPrint /> বকেয়ার তালিকা ({apps.filter((a) => !a.feePaid).length})
          </button>
          <button
            onClick={generateMeritList}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center gap-2 hover:bg-indigo-700"
          >
            <FaRankingStar /> মেধাতালিকা তৈরি
          </button>
          <button
            onClick={() => setSmsModal(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold flex items-center gap-2 hover:bg-emerald-700"
          >
            <FaCommentSms /> বাল্ক SMS ({apps.length})
          </button>
        </div>
      </div>

      {/* Admission & Admit Card Control Panel */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={admitEnabled}
              onChange={(e) => {
                const val = e.target.checked;
                setAdmitEnabled(val);
                saveAdmissionSettings(val);
              }}
              className="w-4 h-4 accent-emerald-600 rounded"
            />
            <span className="text-sm font-bold text-slate-800">
              প্রবেশপত্র ডাউনলোড অনুমতি ({admitEnabled ? "চালু আছে" : "বন্ধ আছে"})
            </span>
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">প্রকাশের তারিখ (ঐচ্ছিক):</span>
            <input
              type="date"
              value={admitReleaseDate}
              onChange={(e) => setAdmitReleaseDate(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">ভর্তি ফি (৳):</span>
            <input
              type="number"
              value={admissionFeeAmount}
              onChange={(e) => setAdmissionFeeAmount(Number(e.target.value) || 500)}
              className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs"
            />
          </div>
        </div>
        <button
          disabled={savingSettings}
          onClick={() => saveAdmissionSettings()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
        >
          {savingSettings ? "সংরক্ষণ হচ্ছে..." : "সেটিংস সেভ করুন"}
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="relative">
          <FaMagnifyingGlass className="absolute left-3 top-3.5 text-slate-400 text-sm" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম, আবেদন নং বা মোবাইল..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
        </div>
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
        >
          <option value="ALL">সকল শ্রেণি</option>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
            <option key={c} value={c}>
              শ্রেণি {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
        >
          <option value="ALL">সকল স্ট্যাটাস</option>
          <option value="PENDING">অপেক্ষমাণ (Pending)</option>
          <option value="WAITLIST">ওয়েটিং লিস্ট</option>
          <option value="APPROVED">অনুমোদিত (Approved)</option>
          <option value="REJECTED">বাতিল (Rejected)</option>
        </select>
        <button
          onClick={fetchApps}
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold"
        >
          রিফ্রেশ করুন
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-800">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3">আবেদন নং / রোল</th>
              <th className="p-3">শিক্ষার্থীর নাম</th>
              <th className="p-3">শ্রেণি</th>
              <th className="p-3">অভিভাবক ও মোবাইল</th>
              <th className="p-3">ভর্তি ফি</th>
              <th className="p-3">পরীক্ষার নম্বর / মেধা</th>
              <th className="p-3">স্ট্যাটাস</th>
              <th className="p-3 text-right">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-400">
                  লোড হচ্ছে...
                </td>
              </tr>
            ) : apps.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-400">
                  কোনো আবেদন পাওয়া যায়নি
                </td>
              </tr>
            ) : (
              apps.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50">
                  <td className="p-3">
                    <div className="font-bold text-slate-900">
                      {app.applicationNo}
                    </div>
                    <div className="text-xs text-slate-500">
                      রোল: {app.examRoll || "—"}
                    </div>
                  </td>
                  <td className="p-3 font-medium">
                    {app.studentName}
                    {app.studentNameBn && (
                      <div className="text-xs text-slate-500">{app.studentNameBn}</div>
                    )}
                  </td>
                  <td className="p-3">শ্রেণি {app.applyingClass}</td>
                  <td className="p-3">
                    <div>{app.guardianName}</div>
                    <div className="text-xs text-slate-500">{app.guardianPhone}</div>
                  </td>
                  <td className="p-3">
                    {app.feePaid ? (
                      <div className="space-y-1">
                        <button
                          onClick={() => toggleFeePaid(app)}
                          className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700"
                        >
                          পরিশোধিত ({app.feeAmount}৳)
                        </button>
                        {app.receiptNo && (
                          <div className="text-[11px] text-slate-500">
                            রিসিট: {app.receiptNo}
                          </div>
                        )}
                      </div>
                    ) : app.trxId ? (
                      <div className="space-y-1">
                        <div className="text-[11px] font-semibold text-blue-700">
                          {app.paymentMethod || "BKASH"}: {app.trxId}
                        </div>
                        <button
                          onClick={() => toggleFeePaid(app)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          পেমেন্ট অনুমোদন ✓
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => toggleFeePaid(app)}
                        className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700"
                      >
                        বকেয়া ({app.feeAmount}৳)
                      </button>
                    )}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() =>
                        setEditingMarks({
                          id: app.id,
                          marks: app.obtainedMarks?.toString() || "",
                          examDate: app.examDate || "",
                          examVenue: app.examVenue || "",
                        })
                      }
                      className="text-left hover:underline"
                    >
                      <div className="font-semibold">
                        {app.obtainedMarks !== null && app.obtainedMarks !== undefined
                          ? `${app.obtainedMarks}/${app.totalMarks || 100}`
                          : "নম্বর দিন"}
                      </div>
                      <div className="text-xs text-indigo-600">
                        {app.meritPosition
                          ? `মেধাক্রম: ${app.meritPosition} (${app.admissionResult})`
                          : app.admissionResult}
                      </div>
                    </button>
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        app.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-700"
                          : app.status === "WAITLIST"
                          ? "bg-amber-100 text-amber-700"
                          : app.status === "REJECTED"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        title="অনুমোদন ও শিক্ষার্থী হিসেবে ভর্তি করুন"
                        onClick={() => updateStatus(app.id, "APPROVED", true)}
                        className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                      >
                        <FaCheck />
                      </button>
                      <button
                        title="ওয়েটিং লিস্ট"
                        onClick={() => updateStatus(app.id, "WAITLIST", false)}
                        className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"
                      >
                        <FaClock />
                      </button>
                      <button
                        title="বাতিল করুন"
                        onClick={() => updateStatus(app.id, "REJECTED", false)}
                        className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                      >
                        <FaXmark />
                      </button>
                      <button
                        type="button"
                        title="Applicant Copy / ভর্তি ফরম প্রিন্ট"
                        onClick={() => setPrintPreview({ mode: "applicant", app })}
                        className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                      >
                        <FaPrint />
                      </button>
                      <button
                        title="মুছে ফেলুন"
                        onClick={() => deleteApp(app.id)}
                        className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Marks & Exam Modal */}
      {editingMarks && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">ভর্তি পরীক্ষার তথ্য ও নম্বর</h3>
            <div>
              <label className="text-xs font-semibold text-slate-500">প্রাপ্ত নম্বর</label>
              <input
                type="number"
                value={editingMarks.marks}
                onChange={(e) =>
                  setEditingMarks({ ...editingMarks, marks: e.target.value })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">পরীক্ষার তারিখ</label>
              <input
                type="date"
                value={editingMarks.examDate}
                onChange={(e) =>
                  setEditingMarks({ ...editingMarks, examDate: e.target.value })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">পরীক্ষার কেন্দ্র/রুম</label>
              <input
                type="text"
                value={editingMarks.examVenue}
                onChange={(e) =>
                  setEditingMarks({ ...editingMarks, examVenue: e.target.value })
                }
                placeholder="যেমন: মূল ভবন, রুম ১০১"
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingMarks(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold"
              >
                বাতিল
              </button>
              <button
                onClick={saveMarksAndSchedule}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk SMS Modal */}
      {smsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">আবেদনকারীদের বাল্ক SMS পাঠান</h3>
            <p className="text-xs text-slate-500">
              বর্তমান ফিল্টার অনুযায়ী {apps.length} জন অভিভাবকের নম্বরে SMS যাবে।
            </p>
            <textarea
              rows={4}
              value={smsMessage}
              onChange={(e) => setSmsMessage(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setSmsModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold"
              >
                বন্ধ করুন
              </button>
              <button
                onClick={sendBulkNotification}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
              >
                SMS পাঠান
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Preview Modal (Blank Form / 2-Up Admit Cards / Applicant Copy / Filled Form) */}
      {printPreview && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-extrabold text-[#772B91]">
                  {printPreview.mode === "blank_form"
                    ? "অফিশিয়াল খালি ভর্তি ফরম"
                    : printPreview.mode === "bulk_admit"
                    ? "২-আপ A4 প্রবেশপত্র (PAID আবেদনকারী)"
                    : printPreview.mode === "due_list"
                    ? "ভর্তি ফি বকেয়ার তালিকা (UNPAID)"
                    : printPreview.mode === "receipt"
                    ? `টাকার রসিদ — ${printPreview.app?.receiptNo || printPreview.app?.applicationNo}`
                    : printPreview.mode === "filled_form"
                    ? `ভর্তি ফরম — ${printPreview.app?.applicationNo}`
                    : `Applicant's Copy — ${printPreview.app?.applicationNo}`}
                </h3>
                {printPreview.app && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setPrintPreview({ mode: "applicant", app: printPreview.app })
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        printPreview.mode === "applicant"
                          ? "bg-[#772B91] text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      Applicant&apos;s Copy
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPrintPreview({ mode: "filled_form", app: printPreview.app })
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        printPreview.mode === "filled_form"
                          ? "bg-[#772B91] text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      ভর্তি ফরম
                    </button>
                    {printPreview.app.feePaid && (
                      <button
                        type="button"
                        onClick={() =>
                          setPrintPreview({ mode: "receipt", app: printPreview.app })
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                          printPreview.mode === "receipt"
                            ? "bg-[#772B91] text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        মানি রিসিট (২ কপি)
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    printPrintableArea(
                      "adminPrintArea",
                      "নীলফামারী ক্যাডেট একাডেমি - ডকুমেন্ট"
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <FaPrint /> প্রিন্ট / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPrintPreview(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>

            {printPreview.mode === "blank_form" && (
              <PrintableAdmissionForm id="adminPrintArea" />
            )}
            {printPreview.mode === "filled_form" && printPreview.app && (
              <PrintableAdmissionForm app={printPreview.app} id="adminPrintArea" />
            )}
            {printPreview.mode === "applicant" && printPreview.app && (
              <PrintableApplicantsCopy app={printPreview.app} id="adminPrintArea" />
            )}
            {printPreview.mode === "bulk_admit" && (
              <PrintableAdmitCard2Up
                id="adminPrintArea"
                students={apps.filter((a) => a.feePaid)}
              />
            )}
            {printPreview.mode === "due_list" && (
              <PrintableDueListReport
                id="adminPrintArea"
                title="ভর্তি ফি বকেয়ার তালিকা"
                subtitle={
                  classFilter === "ALL" ? "সকল শ্রেণি" : `শ্রেণি ${classFilter}`
                }
                rows={apps
                  .filter((a) => !a.feePaid)
                  .map((a) => ({
                    roll: a.examRoll || "—",
                    name: a.studentName,
                    studentId: a.applicationNo,
                    phone: a.guardianPhone,
                    billCount: 1,
                    fromMonth: new Date(a.createdAt).toLocaleDateString("bn-BD"),
                    dueAmount: Number(a.feeAmount || 500),
                  }))}
              />
            )}
            {printPreview.mode === "receipt" && printPreview.app && (
              <PrintableDualMoneyReceipt
                id="adminPrintArea"
                data={{
                  receiptNo: printPreview.app.receiptNo || printPreview.app.applicationNo,
                  date: new Date(printPreview.app.createdAt).toLocaleDateString("bn-BD"),
                  studentName: printPreview.app.studentName,
                  studentId: printPreview.app.applicationNo,
                  className: `শ্রেণি ${printPreview.app.applyingClass} · রোল ${printPreview.app.examRoll || "—"}`,
                  purposeAndMethod: `ভর্তি ফি · ${printPreview.app.paymentMethod || "BKASH"}`,
                  items: [
                    {
                      description: `অনলাইন ভর্তি আবেদন ফি (শ্রেণি ${printPreview.app.applyingClass})`,
                      amount: Number(printPreview.app.feeAmount || 500),
                      discount: 0,
                      paid: Number(printPreview.app.feeAmount || 500),
                    },
                  ],
                  totalPaid: Number(printPreview.app.feeAmount || 500),
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
