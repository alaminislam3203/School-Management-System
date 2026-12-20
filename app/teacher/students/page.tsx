"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import {
  FaUserGroup,
  FaArrowsRotate,
  FaUserCheck,
  FaClock,
  FaUserPlus,
  FaQrcode,
  FaLink,
  FaCopy,
  FaCheck,
  FaShareNodes,
  FaDownload,
  FaMagnifyingGlass,
  FaClipboardCheck,
  FaPhone,
  FaEnvelope,
  FaGraduationCap,
  FaTrashCan,
  FaXmark,
  FaSpinner,
} from "react-icons/fa6";
import DynamicQRCode, {
  downloadQRCodeSvgAsPng,
} from "@/components/common/DynamicQRCode";

interface TeacherStudentRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  className: string;
  rollNumber: string;
  note?: string;
  status: "PENDING" | "APPROVED";
  appliedAt: string;
  approvedAt?: string;
}

function formatBanglaDate(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("bn-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function TeacherStudentsPage() {
  const { data: session } = useSession();

  const [students, setStudents] = useState<TeacherStudentRecord[]>([]);
  const [teacherId, setTeacherId] = useState<string>("preview");
  const [institutionName, setInstitutionName] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"approved" | "pending">(
    "approved",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [origin, setOrigin] = useState<string>("https://shikkhanova.com");

  useEffect(() => {
    if (typeof window !== "undefined" && window.location?.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  }, []);

  const fetchStudents = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/teacher/students", { cache: "no-store" });
      const data = await res.json();
      if (data?.success) {
        setStudents(Array.isArray(data.students) ? data.students : []);
        if (data.teacherId) setTeacherId(data.teacherId);
        if (data.institutionName) setInstitutionName(data.institutionName);
      }
    } catch (err) {
      console.error("Failed to fetch students:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents(false);
  }, [fetchStudents, session?.user?.id]);

  const effectiveTeacherId = session?.user?.id || teacherId || "preview";
  const inviteUrl = `${origin}/join-institute?id=${effectiveTeacherId}`;

  const approvedStudents = useMemo(
    () => students.filter((s) => s.status === "APPROVED"),
    [students],
  );

  const pendingStudents = useMemo(
    () => students.filter((s) => s.status === "PENDING"),
    [students],
  );

  const activeList =
    activeTab === "approved" ? approvedStudents : pendingStudents;

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeList;
    return activeList.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q),
    );
  }, [activeList, searchQuery]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      showToast("success", "ইনভাইট লিংক কপি হয়েছে!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("error", "লিংক কপি করা সম্ভব হয়নি।");
    }
  };

  const handleShareLink = async () => {
    const shareTitle = institutionName
      ? `${institutionName} - শিক্ষার্থী আমন্ত্রণ`
      : "নীলফামারী ক্যাডেট একাডেমি - প্রতিষ্ঠানে যোগদানের আমন্ত্রণ";
    const shareText = `${
      institutionName ? `"${institutionName}"` : "আমাদের প্রতিষ্ঠানে"
    } যুক্ত হতে নিচের লিংকে ক্লিক করে আবেদন করুন:`;

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: inviteUrl,
        });
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") return;
      }
    }

    // Fallback: copy to clipboard
    await handleCopyLink();
  };

  const handleDownloadQR = () => {
    const svgEl = document.getElementById(
      "teacher-invite-qr-svg",
    ) as unknown as SVGSVGElement | null;
    if (!svgEl) {
      showToast("error", "QR Code ডাউনলোড করা সম্ভব হয়নি।");
      return;
    }
    const slug = (institutionName || "shikkhanova-institute")
      .replace(/[^a-zA-Z0-9\u0980-\u09FF]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);
    downloadQRCodeSvgAsPng(svgEl, `${slug || "institute"}-invite-qr.png`, 720);
    showToast("success", "QR Code ডাউনলোড শুরু হয়েছে!");
  };

  const handleStudentAction = async (
    studentId: string,
    action: "approve" | "reject" | "remove",
  ) => {
    if (action === "remove") {
      const ok = window.confirm(
        "আপনি কি নিশ্চিত যে এই শিক্ষার্থীকে তালিকা থেকে সরাতে চান?",
      );
      if (!ok) return;
    }

    setBusyId(studentId);
    try {
      const res = await fetch("/api/teacher/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, studentId }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        showToast("error", data?.error || "অপারেশন ব্যর্থ হয়েছে।");
        return;
      }
      if (Array.isArray(data.students)) {
        setStudents(data.students);
      } else {
        await fetchStudents(true);
      }
      showToast("success", data.message || "সফলভাবে আপডেট হয়েছে!");
    } catch {
      showToast("error", "সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 font-sans">
      {/* Floating Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl border text-sm font-semibold flex items-center gap-2 transition-all ${
            toast.type === "success"
              ? "bg-[#051e36] text-white border-emerald-400/40"
              : "bg-rose-600 text-white border-rose-400/40"
          }`}
        >
          {toast.type === "success" ? (
            <FaCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <FaXmark className="w-4 h-4 text-white shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-400 mb-2 flex items-center gap-1.5">
            <span>প্রতিষ্ঠান ব্যবস্থাপনা</span>
            <span>/</span>
            <span className="text-slate-500">শিক্ষার্থী</span>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#051e36] text-white flex items-center justify-center shadow-sm shrink-0">
              <FaUserGroup className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#051e36] tracking-tight leading-tight">
              শিক্ষার্থী ব্যবস্থাপনা
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-2">
            শিক্ষার্থীদের যোগদানের আবেদন, অনুমোদন ও তালিকা পরিচালনা করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchStudents(true)}
          disabled={refreshing}
          className="self-start sm:mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
        >
          <FaArrowsRotate
            className={`w-3.5 h-3.5 text-slate-600 ${
              refreshing ? "animate-spin" : ""
            }`}
          />
          <span>রিফ্রেশ</span>
        </button>
      </div>

      {/* 2 Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
            <FaUserCheck className="w-4 h-4" />
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            অনুমোদিত শিক্ষার্থী
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#051e36] mt-1">
            {approvedStudents.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center mb-4">
            <FaClock className="w-4 h-4" />
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            অপেক্ষমাণ আবেদন
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#051e36] mt-1">
            {pendingStudents.length}
          </p>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 px-4 sm:px-5 shadow-2xs flex items-center gap-6 overflow-x-auto">
        <button
          type="button"
          data-allow-guest="true"
          onClick={() => setActiveTab("approved")}
          className={`relative py-4 inline-flex items-center gap-2 text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === "approved"
              ? "text-[#051e36]"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <FaUserCheck className="w-3.5 h-3.5" />
          <span>অনুমোদিত শিক্ষার্থী</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
              activeTab === "approved"
                ? "bg-[#051e36] text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {approvedStudents.length}
          </span>
          {activeTab === "approved" && (
            <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#051e36] rounded-t-full" />
          )}
        </button>

        <button
          type="button"
          data-allow-guest="true"
          onClick={() => setActiveTab("pending")}
          className={`relative py-4 inline-flex items-center gap-2 text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === "pending"
              ? "text-[#051e36]"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <FaUserPlus className="w-3.5 h-3.5" />
          <span>যোগদানের আবেদন</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
              activeTab === "pending"
                ? "bg-[#051e36] text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {pendingStudents.length}
          </span>
          {activeTab === "pending" && (
            <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#051e36] rounded-t-full" />
          )}
        </button>
      </div>

      {/* Dark Navy Student Invitation Banner with Dynamic Scannable QR Code */}
      <div className="bg-gradient-to-br from-[#062d52] via-[#073560] to-[#083e6e] rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-[#144c80]/50">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7">
          {/* Left: Invite Info, URL Box & Actions */}
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-sky-100 mb-3.5">
              <FaQrcode className="w-3.5 h-3.5" />
              <span>Student Invitation</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              শিক্ষার্থীদের আমন্ত্রণ জানান
            </h2>
            <p className="text-sm text-sky-100/80 mt-1.5 leading-relaxed">
              QR Code স্ক্যান অথবা নিচের লিংকের মাধ্যমে শিক্ষার্থীরা আপনার
              প্রতিষ্ঠানে যুক্ত হওয়ার আবেদন করতে পারবে।
            </p>

            {/* Invite URL Bar */}
            <div className="mt-5 flex items-center gap-3 bg-[#10426f]/75 border border-white/15 rounded-xl px-4 py-2.5">
              <FaLink className="w-4 h-4 text-sky-200/80 shrink-0" />
              <span className="text-xs sm:text-sm text-sky-50 font-mono truncate flex-1 select-all">
                {inviteUrl}
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                title="লিংক কপি করুন"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 transition-colors cursor-pointer"
              >
                {copied ? (
                  <FaCheck className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <FaCopy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#051e36] text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                {copied ? (
                  <FaCheck className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <FaCopy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? "কপি হয়েছে" : "লিংক কপি"}</span>
              </button>

              <button
                type="button"
                onClick={handleShareLink}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#042442]/70 hover:bg-[#042442] border border-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <FaShareNodes className="w-3.5 h-3.5" />
                <span>শেয়ার</span>
              </button>
            </div>
          </div>

          {/* Right (Desktop) / Bottom Center (Mobile): Dynamic Scannable QR Code */}
          <div className="flex flex-col items-center justify-center shrink-0">
            <div className="bg-white p-2.5 rounded-2xl shadow-xl border border-white/30">
              <DynamicQRCode
                value={inviteUrl}
                size={146}
                fgColor="#051e36"
                bgColor="#ffffff"
                includeMargin={true}
                svgId="teacher-invite-qr-svg"
                clickableDownload={false}
                title={`Scan to join: ${inviteUrl}`}
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadQR}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-sky-100/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <FaDownload className="w-3 h-3" />
              <span>QR Download</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom List Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {/* Card Header + Search */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#051e36]">
              {activeTab === "approved"
                ? "অনুমোদিত শিক্ষার্থীদের তালিকা"
                : "অপেক্ষমাণ যোগদানের আবেদন"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              নাম, ইমেইল অথবা মোবাইল নম্বর দিয়ে খুঁজুন
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="শিক্ষার্থী খুঁজুন..."
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#051e36]/15 focus:border-[#051e36] transition-all"
            />
          </div>
        </div>

        {/* List Body */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-3">
            <FaSpinner className="w-6 h-6 animate-spin text-[#051e36]" />
            <p className="text-sm font-medium">তথ্য লোড হচ্ছে...</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 px-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-[#051e36] flex items-center justify-center mx-auto mb-4">
              {activeTab === "approved" ? (
                <FaUserGroup className="w-7 h-7" />
              ) : (
                <FaClipboardCheck className="w-7 h-7" />
              )}
            </div>

            {searchQuery.trim() ? (
              <>
                <h4 className="text-lg font-bold text-[#051e36]">
                  কোনো শিক্ষার্থী পাওয়া যায়নি
                </h4>
                <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                  &ldquo;{searchQuery}&rdquo; দিয়ে কোনো মিল পাওয়া যায়নি। অন্য
                  নাম, ইমেইল বা মোবাইল নম্বর দিয়ে চেষ্টা করুন।
                </p>
              </>
            ) : activeTab === "approved" ? (
              <>
                <h4 className="text-lg font-bold text-[#051e36]">
                  এখনো কোনো শিক্ষার্থী যুক্ত হয়নি
                </h4>
                <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                  শিক্ষার্থীদের QR Code বা ইনভাইট লিংক শেয়ার করে প্রতিষ্ঠানে
                  যুক্ত হওয়ার আমন্ত্রণ জানান।
                </p>
              </>
            ) : (
              <>
                <h4 className="text-lg font-bold text-[#051e36]">
                  কোনো অপেক্ষমাণ আবেদন নেই
                </h4>
                <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                  নতুন কোনো শিক্ষার্থী আবেদন করলে এখানে দেখতে পাবেন।
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredList.map((student) => {
              const initials = student.name
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0])
                .join("")
                .toUpperCase();

              const isBusy = busyId === student.id;

              return (
                <div
                  key={student.id}
                  className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  {/* Student Info */}
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#051e36]/10 text-[#051e36] font-extrabold text-sm flex items-center justify-center shrink-0">
                      {initials || "ST"}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm sm:text-base font-bold text-[#051e36] truncate">
                          {student.name}
                        </h4>
                        {student.className && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 text-[11px] font-semibold border border-sky-100">
                            <FaGraduationCap className="w-3 h-3" />
                            {student.className}
                          </span>
                        )}
                        {student.rollNumber && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                            রোল: {student.rollNumber}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        {student.phone && (
                          <span className="inline-flex items-center gap-1.5">
                            <FaPhone className="w-3 h-3 text-slate-400" />
                            {student.phone}
                          </span>
                        )}
                        {student.email && (
                          <span className="inline-flex items-center gap-1.5">
                            <FaEnvelope className="w-3 h-3 text-slate-400" />
                            {student.email}
                          </span>
                        )}
                        <span className="text-slate-400">
                          {student.status === "APPROVED"
                            ? `যুক্ত: ${formatBanglaDate(
                                student.approvedAt || student.appliedAt,
                              )}`
                            : `আবেদন: ${formatBanglaDate(student.appliedAt)}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    {activeTab === "pending" ? (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStudentAction(student.id, "approve")
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isBusy ? (
                            <FaSpinner className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <FaCheck className="w-3.5 h-3.5" />
                          )}
                          <span>অনুমোদন</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStudentAction(student.id, "reject")
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <FaXmark className="w-3.5 h-3.5" />
                          <span>বাতিল</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200/70">
                          <FaUserCheck className="w-3 h-3" />
                          অনুমোদিত
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStudentAction(student.id, "remove")
                          }
                          title="তালিকা থেকে সরান"
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isBusy ? (
                            <FaSpinner className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <FaTrashCan className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
