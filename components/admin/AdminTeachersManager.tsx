"use client";

import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import {
  FaBuildingColumns,
  FaMagnifyingGlass,
  FaRotateRight,
  FaCircleCheck,
  FaBan,
  FaClock,
  FaUserGroup,
  FaFileLines,
  FaCopy,
  FaPhone,
  FaEnvelope,
  FaLocationDot,
  FaCalendarPlus,
  FaCrown,
  FaShieldHalved,
} from "react-icons/fa6";
import { getRemainingTrialDays, TeacherInstitution } from "@/lib/teacherTypes";

interface EnrichedInstitution extends TeacherInstitution {
  totalStudents?: number;
  approvedStudents?: number;
  pendingStudents?: number;
  savedPaperCount?: number;
  hasProfileSetup?: boolean;
}

const PLAN_LABELS: Record<string, { label: string; cls: string }> = {
  FREE_TRIAL: {
    label: "ফ্রি ট্রায়াল",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  MONTHLY: {
    label: "মাসিক প্রো (৳৪৯)",
    cls: "bg-blue-50 text-blue-700 border-blue-200",
  },
  YEARLY: {
    label: "বাৎসরিক প্রো (৳২৯৯)",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  EXPIRED: {
    label: "মেয়াদোত্তীর্ণ",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export default function AdminTeachersManager() {
  const [institutions, setInstitutions] = useState<EnrichedInstitution[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [planFilter, setPlanFilter] = useState<string>("ALL");
  const [confirmSuspendInst, setConfirmSuspendInst] =
    useState<EnrichedInstitution | null>(null);

  const fetchInstitutions = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/teachers", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.institutions)) {
        setInstitutions(data.institutions);
      } else {
        toast.error(data.error || "প্রতিষ্ঠান তালিকা লোড করা যায়নি");
      }
    } catch {
      toast.error("সার্ভার থেকে প্রতিষ্ঠান তথ্য আনা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const handleAction = async (
    userId: string,
    action: "approve" | "suspend" | "set_plan" | "extend_trial",
    extra?: { subscriptionPlan?: string; extraDays?: number },
  ) => {
    setBusyId(userId);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action, ...extra }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "আপডেট করা যায়নি");
        return;
      }

      toast.success(data.message || "সফলভাবে হালনাগাদ হয়েছে");
      if (data.institution) {
        setInstitutions((prev) =>
          prev.map((item) =>
            item.userId === userId ? { ...item, ...data.institution } : item,
          ),
        );
      } else {
        fetchInstitutions();
      }
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setBusyId(null);
      setConfirmSuspendInst(null);
    }
  };

  const handleCopyInviteLink = async (userId: string) => {
    const url = `${window.location.origin}/join-institute?id=${userId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("শিক্ষার্থী ইনভাইট লিংক কপি হয়েছে!");
    } catch {
      toast.error("কপি করা যায়নি");
    }
  };

  const stats = useMemo(() => {
    const total = institutions.length;
    const approved = institutions.filter((i) => i.isApproved).length;
    const suspended = total - approved;
    const trial = institutions.filter(
      (i) => i.subscriptionPlan === "FREE_TRIAL",
    ).length;
    const paid = institutions.filter(
      (i) =>
        i.subscriptionPlan === "MONTHLY" || i.subscriptionPlan === "YEARLY",
    ).length;
    return { total, approved, suspended, trial, paid };
  }, [institutions]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return institutions.filter((inst) => {
      if (planFilter === "SUSPENDED" && inst.isApproved) return false;
      if (
        planFilter !== "ALL" &&
        planFilter !== "SUSPENDED" &&
        inst.subscriptionPlan !== planFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        inst.institutionName?.toLowerCase().includes(q) ||
        inst.institutionEnglishName?.toLowerCase().includes(q) ||
        inst.teacherName?.toLowerCase().includes(q) ||
        inst.email?.toLowerCase().includes(q) ||
        inst.district?.toLowerCase().includes(q) ||
        inst.officialPhone?.toLowerCase().includes(q)
      );
    });
  }, [institutions, searchQuery, planFilter]);

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500">মোট প্রতিষ্ঠান</p>
          <p className="text-2xl font-black text-[#0A1E3C] mt-1">
            {stats.total}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-200/80 p-4 shadow-2xs">
          <p className="text-[11px] font-bold text-emerald-700">
            অনুমোদিত সক্রিয়
          </p>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {stats.approved}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-amber-200/80 p-4 shadow-2xs">
          <p className="text-[11px] font-bold text-amber-700">ফ্রি ট্রায়াল</p>
          <p className="text-2xl font-black text-amber-700 mt-1">
            {stats.trial}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-200/80 p-4 shadow-2xs">
          <p className="text-[11px] font-bold text-[#772B91]">
            পেইড সাবস্ক্রাইবার
          </p>
          <p className="text-2xl font-black text-[#772B91] mt-1">
            {stats.paid}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-rose-200/80 p-4 shadow-2xs col-span-2 sm:col-span-1">
          <p className="text-[11px] font-bold text-rose-700">
            স্থগিত / পেন্ডিং
          </p>
          <p className="text-2xl font-black text-rose-700 mt-1">
            {stats.suspended}
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="প্রতিষ্ঠানের নাম, শিক্ষক, ইমেইল বা জেলা খুঁজুন..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL", label: "সবগুলো" },
            { id: "FREE_TRIAL", label: "ট্রায়াল" },
            { id: "MONTHLY", label: "মাসিক" },
            { id: "YEARLY", label: "বাৎসরিক" },
            { id: "EXPIRED", label: "মেয়াদোত্তীর্ণ" },
            { id: "SUSPENDED", label: "স্থগিত" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPlanFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                planFilter === tab.id
                  ? "bg-[#0A1E3C] text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={fetchInstitutions}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            <FaRotateRight
              className={`w-3 h-3 ${loading ? "animate-spin" : ""}`}
            />
            <span>রিফ্রেশ</span>
          </button>
        </div>
      </div>

      {/* Institutions List */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
          <FaClock className="w-7 h-7 text-[#772B91] animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500">
            টিচার প্রতিষ্ঠানসমূহ লোড হচ্ছে...
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
          <FaBuildingColumns className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-black text-slate-700">
            কোনো শিক্ষক বা প্রতিষ্ঠান পাওয়া যায়নি
          </p>
          <p className="text-xs text-slate-500">
            নতুন শিক্ষক `/teacher/register` থেকে রেজিস্ট্রেশন করলে এখানে দেখা
            যাবে।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((inst) => {
            const daysLeft = getRemainingTrialDays(inst.trialEndDate);
            const planInfo =
              PLAN_LABELS[inst.subscriptionPlan] || PLAN_LABELS.FREE_TRIAL;
            const isBusy = busyId === inst.userId;

            return (
              <div
                key={inst.userId}
                className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-2xs transition ${
                  inst.isApproved
                    ? "border-slate-200"
                    : "border-rose-200 bg-rose-50/20"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Identity & Meta */}
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                          inst.isApproved
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-100 text-rose-700 border-rose-200"
                        }`}
                      >
                        {inst.isApproved ? (
                          <>
                            <FaCircleCheck className="w-3 h-3" /> অনুমোদিত
                          </>
                        ) : (
                          <>
                            <FaBan className="w-3 h-3" /> স্থগিত / অপেক্ষমান
                          </>
                        )}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black border ${planInfo.cls}`}
                      >
                        <FaCrown className="w-2.5 h-2.5" />
                        {planInfo.label}
                      </span>

                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        <FaClock className="w-2.5 h-2.5 text-[#772B91]" />
                        বাকি: {daysLeft} দিন
                      </span>

                      {inst.hasProfileSetup === false && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                          প্রোফাইল অসম্পূর্ণ
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-black text-[#0A1E3C] leading-snug">
                        {inst.institutionName}
                      </h3>
                      {inst.institutionEnglishName && (
                        <p className="text-xs font-semibold text-slate-500">
                          {inst.institutionEnglishName}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                      <span className="font-bold text-slate-800">
                        শিক্ষক: {inst.teacherName}
                      </span>
                      {inst.email && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                          <FaEnvelope className="w-3 h-3 text-slate-400" />
                          {inst.email}
                        </span>
                      )}
                      {(inst.officialPhone || inst.phone) && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                          <FaPhone className="w-3 h-3 text-emerald-600" />
                          {inst.officialPhone || inst.phone}
                        </span>
                      )}
                      {(inst.district || inst.upazila) && (
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <FaLocationDot className="w-3 h-3 text-[#C8102E]" />
                          {[inst.upazila, inst.district, inst.division]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-bold text-slate-700">
                        <FaUserGroup className="w-3 h-3 text-[#772B91]" />
                        শিক্ষার্থী: {inst.approvedStudents || 0} অনুমোদিত
                        {inst.pendingStudents
                          ? ` (${inst.pendingStudents} পেন্ডিং)`
                          : ""}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-bold text-slate-700">
                        <FaFileLines className="w-3 h-3 text-[#C8102E]" />
                        সেভড প্রশ্ন: {inst.savedPaperCount || 0}টি
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyInviteLink(inst.userId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 font-bold text-blue-700 transition cursor-pointer"
                      >
                        <FaCopy className="w-3 h-3" />
                        <span>জয়েন লিংক কপি</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Admin Controls */}
                  <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={inst.subscriptionPlan}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleAction(inst.userId, "set_plan", {
                            subscriptionPlan: e.target.value,
                          })
                        }
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#772B91] cursor-pointer"
                      >
                        <option value="FREE_TRIAL">ফ্রি ট্রায়াল</option>
                        <option value="MONTHLY">মাসিক প্ল্যান (৳৪৯)</option>
                        <option value="YEARLY">বাৎসরিক প্ল্যান (৳২৯৯)</option>
                        <option value="EXPIRED">মেয়াদোত্তীর্ণ</option>
                      </select>

                      {inst.isApproved ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmSuspendInst(inst)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-bold transition cursor-pointer disabled:opacity-60"
                        >
                          <FaBan className="w-3 h-3" />
                          <span>স্থগিত করুন</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleAction(inst.userId, "approve")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
                        >
                          <FaCircleCheck className="w-3 h-3" />
                          <span>অনুমোদন দিন</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(inst.userId, "extend_trial", {
                            extraDays: 30,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer disabled:opacity-60"
                      >
                        <FaCalendarPlus className="w-3 h-3 text-emerald-600" />
                        <span>+৩০ দিন</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(inst.userId, "extend_trial", {
                            extraDays: 90,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer disabled:opacity-60"
                      >
                        <FaCalendarPlus className="w-3 h-3 text-[#772B91]" />
                        <span>+৯০ দিন</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Custom Nilphamari Cadet Academy Confirm Modal for Suspend */}
      {confirmSuspendInst && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmSuspendInst(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <FaShieldHalved className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-black text-[#0A1E3C]">
                  প্রতিষ্ঠান স্থগিত করবেন?
                </h4>
                <p className="text-xs text-slate-500">
                  {confirmSuspendInst.institutionName}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              স্থগিত করলে সংশ্লিষ্ট শিক্ষক পুনরায় অনুমোদন না পাওয়া পর্যন্ত
              পোর্টাল ব্যবহারে সীমাবদ্ধতা পেতে পারেন।
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSuspendInst(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={busyId === confirmSuspendInst.userId}
                onClick={() =>
                  handleAction(confirmSuspendInst.userId, "suspend")
                }
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                হ্যাঁ, স্থগিত করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
