"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaMoneyBillWave,
  FaUsers,
  FaCircleCheck,
  FaTriangleExclamation,
  FaPlus,
  FaPrint,
  FaWhatsapp,
  FaReceipt,
  FaMagnifyingGlass,
  FaTrashCan,
  FaXmark,
  FaDownload,
  FaFileImport,
  FaCheck,
} from "react-icons/fa6";
import type { TeacherBatchStudent, TeacherBatchFee } from "@/lib/teacherFeeStore";
import type { TeacherInstitution } from "@/lib/teacherTypes";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBn(val: string | number): string {
  return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)] || d);
}

const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-");
  const mIdx = parseInt(m || "1", 10) - 1;
  const mName = BN_MONTHS[mIdx] || monthKey;
  return `${mName} ${toBn(y || "")}`.trim();
}

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function buildWhatsAppUrl(rawPhone: string | null | undefined, text: string): string | null {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (!digits || digits.length < 10) return null;
  const normalized = digits.startsWith("880")
    ? digits
    : digits.startsWith("0")
      ? `88${digits}`
      : `880${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

const METHOD_LABELS: Record<string, string> = {
  CASH: "নগদ (Cash)",
  BKASH: "বিকাশ (bKash)",
  NAGAD: "নগদ (Nagad)",
  ROCKET: "রকেট (Rocket)",
};

export default function TeacherBatchFeesPage() {
  const [monthKey, setMonthKey] = useState<string>(getCurrentMonthKey);
  const [students, setStudents] = useState<TeacherBatchStudent[]>([]);
  const [payments, setPayments] = useState<TeacherBatchFee[]>([]);
  const [institution, setInstitution] = useState<TeacherInstitution | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedBatch, setSelectedBatch] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "DUE" | "PAID">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Add Student Modal
  const [isAddStudentOpen, setIsAddStudentOpen] = useState<boolean>(false);
  const [newStuName, setNewStuName] = useState("");
  const [newStuPhone, setNewStuPhone] = useState("");
  const [newStuGuardianPhone, setNewStuGuardianPhone] = useState("");
  const [newStuBatch, setNewStuBatch] = useState("সকাল ৭টা ব্যাচ");
  const [newStuClass, setNewStuClass] = useState("");
  const [newStuRoll, setNewStuRoll] = useState("");
  const [newStuFee, setNewStuFee] = useState("1000");
  const [savingStudent, setSavingStudent] = useState(false);

  // Collect Fee Modal
  const [collectTarget, setCollectTarget] = useState<TeacherBatchStudent | null>(null);
  const [collectAmount, setCollectAmount] = useState("");
  const [collectMethod, setCollectMethod] = useState("CASH");
  const [collectNote, setCollectNote] = useState("");
  const [collectingFee, setCollectingFee] = useState(false);

  // Active Digital Receipt Modal
  const [activeReceipt, setActiveReceipt] = useState<TeacherBatchFee | null>(null);
  const [printMode, setPrintMode] = useState<"receipt" | "due-list">("receipt");

  const monthLabel = useMemo(() => formatMonthLabel(monthKey), [monthKey]);

  const loadFeeData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/teacher/fees?monthKey=${encodeURIComponent(monthKey)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (data.success) {
        setStudents(Array.isArray(data.students) ? data.students : []);
        setPayments(Array.isArray(data.payments) ? data.payments : []);
        if (data.institution) setInstitution(data.institution);
      }
    } catch {
      toast.error("বেতনের তথ্য লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  }, [monthKey]);

  useEffect(() => {
    void loadFeeData();
  }, [loadFeeData]);

  // Map studentId -> latest payment in selected month
  const paymentByStudent = useMemo(() => {
    const map = new Map<string, TeacherBatchFee>();
    for (const p of payments) {
      if (!map.has(p.studentId)) {
        map.set(p.studentId, p);
      }
    }
    return map;
  }, [payments]);

  const batches = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.batchName) set.add(s.batchName);
    });
    return Array.from(set);
  }, [students]);

  const batchScopedStudents = useMemo(() => {
    if (selectedBatch === "ALL") return students;
    return students.filter((s) => s.batchName === selectedBatch);
  }, [students, selectedBatch]);

  const stats = useMemo(() => {
    let paidCount = 0;
    let dueCount = 0;
    let totalCollected = 0;
    let totalDue = 0;

    for (const s of batchScopedStudents) {
      const pay = paymentByStudent.get(s.id);
      if (pay) {
        paidCount++;
        totalCollected += Number(pay.amount) || 0;
      } else {
        dueCount++;
        totalDue += Number(s.monthlyFee) || 0;
      }
    }

    const totalStudents = batchScopedStudents.length;
    const rate =
      totalStudents > 0 ? Math.round((paidCount / totalStudents) * 100) : 0;

    return {
      totalStudents,
      paidCount,
      dueCount,
      totalCollected,
      totalDue,
      rate,
    };
  }, [batchScopedStudents, paymentByStudent]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return batchScopedStudents.filter((s) => {
      const isPaid = paymentByStudent.has(s.id);
      if (statusFilter === "PAID" && !isPaid) return false;
      if (statusFilter === "DUE" && isPaid) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.phone || "").toLowerCase().includes(q) ||
        (s.guardianPhone || "").toLowerCase().includes(q) ||
        (s.batchName || "").toLowerCase().includes(q) ||
        (s.className || "").toLowerCase().includes(q) ||
        (s.rollNumber || "").toLowerCase().includes(q)
      );
    });
  }, [batchScopedStudents, paymentByStudent, statusFilter, searchQuery]);

  const dueStudentsOnly = useMemo(
    () => batchScopedStudents.filter((s) => !paymentByStudent.has(s.id)),
    [batchScopedStudents, paymentByStudent]
  );

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStuName.trim()) {
      toast.error("শিক্ষার্থীর নাম লিখুন");
      return;
    }
    setSavingStudent(true);
    try {
      const res = await fetch("/api/teacher/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_student",
          name: newStuName.trim(),
          phone: newStuPhone.trim(),
          guardianPhone: newStuGuardianPhone.trim(),
          batchName: newStuBatch.trim() || "সাধারণ ব্যাচ",
          className: newStuClass.trim(),
          rollNumber: newStuRoll.trim(),
          monthlyFee: Number(newStuFee) || 1000,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "সংরক্ষণ ব্যর্থ হয়েছে");
      toast.success("শিক্ষার্থী ব্যাচে যুক্ত হয়েছে!");
      setIsAddStudentOpen(false);
      setNewStuName("");
      setNewStuPhone("");
      setNewStuGuardianPhone("");
      setNewStuRoll("");
      await loadFeeData();
    } catch (err: any) {
      toast.error(err.message || "সমস্যা হয়েছে");
    } finally {
      setSavingStudent(false);
    }
  };

  const handleImportPortalStudents = async () => {
    const tId = toast.loading("শিক্ষার্থী তালিকা থেকে ইমপোর্ট হচ্ছে...");
    try {
      const res = await fetch("/api/teacher/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import_students", monthlyFee: 1000 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "ইমপোর্ট করা যায়নি");
      toast.success(data.message || "ইমপোর্ট সম্পন্ন!", { id: tId });
      await loadFeeData();
    } catch (err: any) {
      toast.error(err.message || "সমস্যা হয়েছে", { id: tId });
    }
  };

  const handleCollectFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectTarget) return;
    setCollectingFee(true);
    try {
      const res = await fetch("/api/teacher/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "collect_fee",
          studentId: collectTarget.id,
          monthKey,
          monthLabel,
          amount: Number(collectAmount) || collectTarget.monthlyFee || 0,
          method: collectMethod,
          note: collectNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "বেতন এন্ট্রি ব্যর্থ হয়েছে");
      toast.success(data.message || "বেতন গ্রহণ সম্পন্ন!");
      setCollectTarget(null);
      setCollectNote("");
      await loadFeeData();
      if (data.payment) {
        setPrintMode("receipt");
        setActiveReceipt(data.payment);
      }
    } catch (err: any) {
      toast.error(err.message || "সমস্যা হয়েছে");
    } finally {
      setCollectingFee(false);
    }
  };

  const handleVoidPayment = async (payment: TeacherBatchFee) => {
    try {
      const res = await fetch(
        `/api/teacher/fees?type=payment&id=${encodeURIComponent(payment.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("বাতিল করা যায়নি");
      toast.success("বেতন এন্ট্রি বাতিল করা হয়েছে");
      await loadFeeData();
    } catch {
      toast.error("বাতিল করতে সমস্যা হয়েছে");
    }
  };

  const handleDeleteStudent = async (stu: TeacherBatchStudent) => {
    try {
      const res = await fetch(
        `/api/teacher/fees?type=student&id=${encodeURIComponent(stu.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("মুছে ফেলা যায়নি");
      toast.success(`${stu.name}-কে তালিকা থেকে সরানো হয়েছে`);
      await loadFeeData();
    } catch {
      toast.error("মুছে ফেলতে সমস্যা হয়েছে");
    }
  };

  const handleSendWhatsAppReceipt = (payment: TeacherBatchFee) => {
    const targetPhone = payment.guardianPhone || payment.phone;
    const instTitle = institution?.institutionName || "নীলফামারী ক্যাডেট একাডেমি";
    const paidDate = new Date(payment.paidAt).toLocaleDateString("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const msg = [
      `🧾 *ডিজিটাল মানি রিসিট — ${instTitle}*`,
      `রিসিট নং: #${payment.receiptNo}`,
      `শিক্ষার্থী: ${payment.studentName}`,
      `ব্যাচ: ${payment.batchName}${payment.className ? ` (${payment.className})` : ""}`,
      `মাস: ${payment.monthLabel}`,
      `পরিমাণ: ৳${toBn(payment.amount)} (${METHOD_LABELS[payment.method] || payment.method})`,
      `তারিখ: ${paidDate}`,
      `স্ট্যাটাস: পরিশোধিত ✅`,
      ``,
      `ধন্যবাদান্তে, ${instTitle}`,
    ].join("\n");

    const url = buildWhatsAppUrl(targetPhone, msg);
    if (!url) {
      toast.error("এই শিক্ষার্থীর সঠিক মোবাইল/হোয়াটসঅ্যাপ নম্বর দেওয়া নেই");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleSendWhatsAppDueReminder = (stu: TeacherBatchStudent) => {
    const targetPhone = stu.guardianPhone || stu.phone;
    const instTitle = institution?.institutionName || "নীলফামারী ক্যাডেট একাডেমি";
    const msg = [
      `আসসালামু আলাইকুম,`,
      `*${instTitle}* থেকে জানানো যাচ্ছে যে, আপনার সন্তান/শিক্ষার্থী *${stu.name}* (${stu.batchName})-এর *${monthLabel}* মাসের বেতন *৳${toBn(stu.monthlyFee)}* বকেয়া রয়েছে।`,
      `অনুগ্রহ করে দ্রুত বেতন পরিশোধ করার জন্য অনুরোধ করা হলো। ধন্যবাদ!`,
    ].join("\n");

    const url = buildWhatsAppUrl(targetPhone, msg);
    if (!url) {
      toast.error("এই শিক্ষার্থীর সঠিক মোবাইল/হোয়াটসঅ্যাপ নম্বর দেওয়া নেই");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handlePrintReceipt = () => {
    setPrintMode("receipt");
    setTimeout(() => window.print(), 100);
  };

  const handlePrintDueList = () => {
    setPrintMode("due-list");
    setTimeout(() => window.print(), 100);
  };

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      {/* Print Isolation Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          ${printMode === "receipt"
            ? `#money-receipt-print, #money-receipt-print * { visibility: visible !important; }
               #money-receipt-print { position: fixed !important; inset: 0 !important; width: 100% !important; max-width: 480px !important; margin: 20px auto !important; background: #fff !important; box-shadow: none !important; }`
            : `#due-list-print, #due-list-print * { visibility: visible !important; }
               #due-list-print { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; background: #fff !important; }`}
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/teacher" className="hover:text-slate-800">
              ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <span className="text-slate-800">ব্যাচ বেতন ও রিসিট</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <FaMoneyBillWave className="text-emerald-600" />
            <span>ব্যাচভিত্তিক মাসিক বেতন ও রিসিট মেকার</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            বকেয়া তালিকা দেখুন এবং ১ ক্লিকে প্রিন্ট বা হোয়াটসঅ্যাপে ডিজিটাল মানি-রিসিট পাঠান।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={monthKey}
            onChange={(e) => setMonthKey(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:border-emerald-600"
          />

          <button
            type="button"
            onClick={handleImportPortalStudents}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold transition cursor-pointer"
          >
            <FaFileImport className="w-3.5 h-3.5 text-blue-600" />
            <span>শিক্ষার্থী ইমপোর্ট</span>
          </button>

          <button
            type="button"
            onClick={handlePrintDueList}
            disabled={dueStudentsOnly.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition cursor-pointer disabled:opacity-45"
          >
            <FaPrint className="w-3.5 h-3.5" />
            <span>বকেয়া প্রিন্ট ({toBn(dueStudentsOnly.length)})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddStudentOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#051e36] hover:bg-[#772B91] text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <FaPlus className="w-3.5 h-3.5" />
            <span>নতুন শিক্ষার্থী</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 no-print">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>মোট শিক্ষার্থী</span>
            <FaUsers className="text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {toBn(stats.totalStudents)} জন
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{monthLabel}</div>
        </div>

        <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
            <span>পরিশোধিত (Paid)</span>
            <FaCircleCheck className="text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-900 mt-1">
            ৳{toBn(stats.totalCollected)}
          </div>
          <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">
            {toBn(stats.paidCount)} জন পরিশোধ করেছে
          </div>
        </div>

        <div className="bg-rose-50/70 rounded-2xl p-4 border border-rose-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-rose-800">
            <span>বকেয়া (Due)</span>
            <FaTriangleExclamation className="text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-900 mt-1">
            ৳{toBn(stats.totalDue)}
          </div>
          <div className="text-[11px] font-semibold text-rose-700 mt-0.5">
            {toBn(stats.dueCount)} জনের বেতন বাকি
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>আদায়ের হার</span>
            <FaReceipt className="text-amber-600" />
          </div>
          <div className="text-2xl font-black text-[#0F2C59] mt-1">
            {toBn(stats.rate)}%
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${stats.rate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
            {(
              [
                { id: "ALL", label: `সবাই (${toBn(stats.totalStudents)})` },
                { id: "DUE", label: `বকেয়া (${toBn(stats.dueCount)})` },
                { id: "PAID", label: `পরিশোধিত (${toBn(stats.paidCount)})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === tab.id
                    ? tab.id === "DUE"
                      ? "bg-rose-600 text-white shadow-2xs"
                      : "bg-[#051e36] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Batch Filter Dropdown */}
          <select
            value={selectedBatch}
            onChange={(e) => setSelectedBatch(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
          >
            <option value="ALL">সকল ব্যাচ</option>
            {batches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72">
          <FaMagnifyingGlass className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="নাম, মোবাইল, ব্যাচ বা রোল খুঁজুন..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Students & Fee Status List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden no-print">
        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500">
            বেতনের তালিকা লোড হচ্ছে...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-bold text-slate-700">
              {students.length === 0
                ? "এখনও কোনো ব্যাচ শিক্ষার্থী যুক্ত করা হয়নি"
                : "এই ফিল্টারে কোনো শিক্ষার্থী পাওয়া যায়নি"}
            </p>
            {students.length === 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddStudentOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#051e36] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FaPlus className="w-3 h-3" />
                  <span>প্রথম শিক্ষার্থী যোগ করুন</span>
                </button>
                <button
                  type="button"
                  onClick={handleImportPortalStudents}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FaFileImport className="w-3 h-3" />
                  <span>পোর্টাল থেকে ইমপোর্ট করুন</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-black text-slate-500 uppercase">
                  <th className="py-3 px-4">শিক্ষার্থী</th>
                  <th className="py-3 px-4">ব্যাচ ও শ্রেণি</th>
                  <th className="py-3 px-4">মাসিক বেতন</th>
                  <th className="py-3 px-4">{monthLabel} স্ট্যাটাস</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন (রিসিট / WhatsApp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredStudents.map((stu) => {
                  const payment = paymentByStudent.get(stu.id);
                  return (
                    <tr key={stu.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{stu.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {stu.guardianPhone || stu.phone || "নম্বর নেই"}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 text-[#0F2C59] font-bold text-[11px] border border-blue-100">
                          {stu.batchName}
                        </span>
                        {(stu.className || stu.rollNumber) && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {stu.className || ""} {stu.rollNumber ? `• রোল ${stu.rollNumber}` : ""}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-black text-slate-800">
                        ৳{toBn(payment ? payment.amount : stu.monthlyFee)}
                      </td>
                      <td className="py-3 px-4">
                        {payment ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                              <FaCheck className="w-2.5 h-2.5" /> পরিশোধিত
                            </span>
                            <div className="text-[10px] text-slate-500 font-mono">
                              #{payment.receiptNo} • {METHOD_LABELS[payment.method] || payment.method}
                            </div>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[11px]">
                            বকেয়া (Due)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {payment ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setPrintMode("receipt");
                                  setActiveReceipt(payment);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#051e36] hover:bg-[#772B91] text-white text-[11px] font-bold transition cursor-pointer"
                              >
                                <FaReceipt className="w-3 h-3" />
                                <span>রিসিট প্রিন্ট</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSendWhatsAppReceipt(payment)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white text-[11px] font-bold transition cursor-pointer"
                                title="WhatsApp-এ মানি রিসিট পাঠান"
                              >
                                <FaWhatsapp className="w-3.5 h-3.5" />
                                <span>রিসিট</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleVoidPayment(payment)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                title="বেতন এন্ট্রি বাতিল করুন"
                              >
                                <FaXmark className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setCollectTarget(stu);
                                  setCollectAmount(String(stu.monthlyFee || 1000));
                                  setCollectMethod("CASH");
                                  setCollectNote("");
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition cursor-pointer shadow-2xs"
                              >
                                <FaMoneyBillWave className="w-3 h-3" />
                                <span>বেতন নিন</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSendWhatsAppDueReminder(stu)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition cursor-pointer"
                                title="WhatsApp-এ বকেয়া রিমাইন্ডার পাঠান"
                              >
                                <FaWhatsapp className="w-3.5 h-3.5" />
                                <span>তাগাদা</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteStudent(stu)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                title="শিক্ষার্থী মুছুন"
                              >
                                <FaTrashCan className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Hidden Printable Due List */}
      <div id="due-list-print" className="hidden print:block p-6 bg-white text-slate-900">
        <div className="text-center border-b-2 border-slate-800 pb-3 mb-4">
          <h2 className="text-xl font-black">
            {institution?.institutionName || "নীলফামারী ক্যাডেট একাডেমি"}
          </h2>
          <p className="text-xs text-slate-600">
            {institution?.address || ""} • বকেয়া বেতন তালিকা ({monthLabel})
          </p>
        </div>
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-400 p-2 text-left">ক্রমিক</th>
              <th className="border border-slate-400 p-2 text-left">নাম</th>
              <th className="border border-slate-400 p-2 text-left">ব্যাচ</th>
              <th className="border border-slate-400 p-2 text-left">মোবাইল</th>
              <th className="border border-slate-400 p-2 text-right">বকেয়া (৳)</th>
            </tr>
          </thead>
          <tbody>
            {dueStudentsOnly.map((s, idx) => (
              <tr key={s.id}>
                <td className="border border-slate-400 p-2">{toBn(idx + 1)}</td>
                <td className="border border-slate-400 p-2 font-bold">{s.name}</td>
                <td className="border border-slate-400 p-2">{s.batchName}</td>
                <td className="border border-slate-400 p-2 font-mono">
                  {s.guardianPhone || s.phone || "-"}
                </td>
                <td className="border border-slate-400 p-2 text-right font-bold">
                  ৳{toBn(s.monthlyFee)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 text-right font-black text-sm">
          মোট বকেয়া: ৳{toBn(stats.totalDue)} ({toBn(dueStudentsOnly.length)} জন)
        </div>
      </div>

      {/* Add Student Modal */}
      {isAddStudentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs no-print">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            <div className="bg-[#051e36] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-sm">ব্যাচে নতুন শিক্ষার্থী যোগ করুন</h3>
              <button
                type="button"
                onClick={() => setIsAddStudentOpen(false)}
                className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            </div>
            <form onSubmit={handleAddStudent} className="p-5 space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  শিক্ষার্থীর নাম *
                </label>
                <input
                  type="text"
                  required
                  value={newStuName}
                  onChange={(e) => setNewStuName(e.target.value)}
                  placeholder="যেমন: তানভীর আহমেদ"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    ব্যাচের নাম *
                  </label>
                  <input
                    type="text"
                    list="teacher-batch-list"
                    value={newStuBatch}
                    onChange={(e) => setNewStuBatch(e.target.value)}
                    placeholder="সকাল ৭টা (SSC)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600"
                  />
                  <datalist id="teacher-batch-list">
                    {batches.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    মাসিক বেতন (৳) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newStuFee}
                    onChange={(e) => setNewStuFee(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    শিক্ষার্থীর মোবাইল / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={newStuPhone}
                    onChange={(e) => setNewStuPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    অভিভাবকের WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={newStuGuardianPhone}
                    onChange={(e) => setNewStuGuardianPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    শ্রেণি
                  </label>
                  <input
                    type="text"
                    value={newStuClass}
                    onChange={(e) => setNewStuClass(e.target.value)}
                    placeholder="যেমন: ৯ম শ্রেণি"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    রোল নম্বর
                  </label>
                  <input
                    type="text"
                    value={newStuRoll}
                    onChange={(e) => setNewStuRoll(e.target.value)}
                    placeholder="যেমন: ০৫"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddStudentOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={savingStudent}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {savingStudent ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Collect Fee Modal */}
      {collectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs no-print">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            <div className="bg-emerald-700 text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-sm">বেতন গ্রহণ ও মানি রিসিট তৈরি</h3>
              <button
                type="button"
                onClick={() => setCollectTarget(null)}
                className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            </div>
            <form onSubmit={handleCollectFee} className="p-5 space-y-3.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-black text-slate-900 text-sm">
                  {collectTarget.name}
                </div>
                <div className="text-slate-600 mt-0.5">
                  {collectTarget.batchName} • মাস: <strong>{monthLabel}</strong>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    পরিমাণ (৳) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={collectAmount}
                    onChange={(e) => setCollectAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-black text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    পেমেন্ট মাধ্যম
                  </label>
                  <select
                    value={collectMethod}
                    onChange={(e) => setCollectMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold bg-white focus:outline-none focus:border-emerald-600"
                  >
                    <option value="CASH">নগদ (Cash)</option>
                    <option value="BKASH">বিকাশ (bKash)</option>
                    <option value="NAGAD">নগদ (Nagad)</option>
                    <option value="ROCKET">রকেট (Rocket)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  নোট / মন্তব্য (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={collectNote}
                  onChange={(e) => setCollectNote(e.target.value)}
                  placeholder="যেমন: পূর্ণ বেতন পরিশোধ"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCollectTarget(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={collectingFee}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {collectingFee ? "তৈরি হচ্ছে..." : "বেতন গ্রহণ ও রিসিট দেখুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Digital Money Receipt Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Printable Receipt Card */}
            <div id="money-receipt-print" className="p-6 bg-white text-slate-900 space-y-4">
              <div className="text-center border-b-2 border-dashed border-slate-300 pb-3">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider mb-1">
                  ডিজিটাল মানি রিসিট
                </span>
                <h3 className="text-lg font-black text-[#051e36]">
                  {institution?.institutionName || "নীলফামারী ক্যাডেট একাডেমি"}
                </h3>
                {institution?.address && (
                  <p className="text-[11px] text-slate-500">{institution.address}</p>
                )}
                <p className="text-[11px] font-mono font-bold text-slate-600 mt-1">
                  রিসিট নং: #{activeReceipt.receiptNo}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">শিক্ষার্থীর নাম</span>
                  <span className="font-bold">{activeReceipt.studentName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">ব্যাচ ও শ্রেণি</span>
                  <span className="font-bold">
                    {activeReceipt.batchName}
                    {activeReceipt.className ? ` (${activeReceipt.className})` : ""}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">বেতনের মাস</span>
                  <span className="font-bold">{activeReceipt.monthLabel}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">পেমেন্ট মাধ্যম</span>
                  <span className="font-bold">
                    {METHOD_LABELS[activeReceipt.method] || activeReceipt.method}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">তারিখ</span>
                  <span className="font-semibold">
                    {new Date(activeReceipt.paidAt).toLocaleDateString("bn-BD", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {activeReceipt.note && (
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">মন্তব্য</span>
                    <span>{activeReceipt.note}</span>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">
                  মোট পরিশোধিত (PAID ✅)
                </span>
                <span className="text-xl font-black text-emerald-700 font-mono">
                  ৳{toBn(activeReceipt.amount)}
                </span>
              </div>

              <div className="pt-4 flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-100">
                <span>ডিজিটাল রসিদ (স্বাক্ষর ছাড়াই বৈধ)</span>
                <span className="border-t border-slate-400 pt-0.5 px-2 font-bold text-slate-700">
                  আদায়কারীর স্বাক্ষর
                </span>
              </div>
            </div>

            {/* Modal Action Buttons */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 no-print">
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSendWhatsAppReceipt(activeReceipt)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold cursor-pointer"
                >
                  <FaWhatsapp className="w-4 h-4" />
                  <span>WhatsApp পাঠান</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#051e36] hover:bg-[#772B91] text-white text-xs font-bold cursor-pointer"
                >
                  <FaPrint className="w-3.5 h-3.5" />
                  <span>প্রিন্ট / PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
