"use client";

import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  Users,
  ShieldCheck,
  UserPlus,
  Search,
  RefreshCw,
  Download,
  Crown,
  Lock,
  Shield,
  ShieldOff,
  Edit3,
  KeyRound,
  Trash2,
  Ban,
  CheckCircle2,
  X,
  Copy,
  GraduationCap,
  BookOpen,
} from "lucide-react";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  role: "ADMIN" | "TEACHER" | "STUDENT";
  classGrade?: number | null;
  rollNumber?: number | null;
  twoFactorEnabled: boolean;
  isActive: boolean;
  isMainAdmin?: boolean;
  purchasesCount?: number;
  resultsCount?: number;
  createdAt: string;
}

interface TeacherRequestRow {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone?: string | null;
  institutionName: string;
  designation?: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  note?: string | null;
  createdAt: string;
}

interface UserStats {
  total: number;
  admins: number;
  teachers: number;
  students: number;
  twoFactorCount: number;
  activeCount: number;
  suspendedCount: number;
}

export default function AdminUsersManager() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [stats, setStats] = useState<UserStats>({
    total: 0,
    admins: 0,
    teachers: 0,
    students: 0,
    twoFactorCount: 0,
    activeCount: 0,
    suspendedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [teacherRequests, setTeacherRequests] = useState<TeacherRequestRow[]>([]);
  const [reviewingReqId, setReviewingReqId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<
    "ALL" | "ADMIN" | "TEACHER" | "STUDENT"
  >("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "SUSPENDED"
  >("ALL");

  // Add User Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "STUDENT" as "ADMIN" | "TEACHER" | "STUDENT",
    classGrade: "",
    rollNumber: "",
    twoFactorEnabled: false,
  });
  const [savingAdd, setSavingAdd] = useState(false);

  // Edit User Modal
  const [editUser, setEditUser] = useState<AdminUserRow | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    role: "STUDENT" as "ADMIN" | "TEACHER" | "STUDENT",
    classGrade: "",
    rollNumber: "",
    twoFactorEnabled: false,
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Reset Password Modal
  const [resetTarget, setResetTarget] = useState<AdminUserRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resettingPwd, setResettingPwd] = useState(false);

  // Delete Confirm Modal
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Generic Styled Confirmation Modal (replaces native window.confirm)
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [processingConfirm, setProcessingConfirm] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const loadTeacherRequests = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/teacher-requests", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setTeacherRequests(data.requests || []);
    } catch {
      // Non-fatal
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/admin/users?search=${encodeURIComponent(
          debouncedSearch
        )}&role=${roleFilter}&status=${statusFilter}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      setUsers(data.users || []);
      if (data.stats) setStats(data.stats);
    } catch {
      // Non-fatal
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
    loadTeacherRequests();
  }, [loadUsers, loadTeacherRequests]);

  const handleReviewTeacherRequest = async (
    id: string,
    action: "APPROVE" | "REJECT"
  ) => {
    setReviewingReqId(id);
    try {
      const res = await fetch("/api/admin/teacher-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "আপডেট করা যায়নি");
        return;
      }
      toast.success(
        data.message ||
          (action === "APPROVE"
            ? "শিক্ষক অনুমোদিত হয়েছে এবং রোল Teacher-এ আপডেট হয়েছে!"
            : "আবেদন বাতিল করা হয়েছে")
      );
      await Promise.all([loadTeacherRequests(), loadUsers()]);
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setReviewingReqId(null);
    }
  };

  const handleCopyEmail = (email: string) => {
    navigator.clipboard?.writeText(email);
    toast.success(`কপি করা হয়েছে: ${email}`);
  };

  const handleExportCsv = () => {
    if (users.length === 0) return;
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Role",
      "Class",
      "Roll",
      "2FA",
      "Status",
      "Joined",
    ];
    const rows = users.map((u) => [
      `"${(u.name || "").replace(/"/g, '""')}"`,
      `"${u.email}"`,
      `"${u.phone || ""}"`,
      u.role,
      u.classGrade ?? "",
      u.rollNumber ?? "",
      u.twoFactorEnabled ? "Enabled" : "Off",
      u.isActive ? "Active" : "Suspended",
      new Date(u.createdAt).toISOString().slice(0, 10),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shikkhanova_users_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV ফাইল ডাউনলোড হয়েছে");
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAdd(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...addForm,
          classGrade: addForm.classGrade ? Number(addForm.classGrade) : null,
          rollNumber: addForm.rollNumber ? Number(addForm.rollNumber) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "তৈরি করা যায়নি");
        return;
      }
      toast.success("নতুন ইউজার তৈরি হয়েছে!");
      setAddModalOpen(false);
      setAddForm({
        name: "",
        email: "",
        password: "",
        phone: "",
        role: "STUDENT",
        classGrade: "",
        rollNumber: "",
        twoFactorEnabled: false,
      });
      loadUsers();
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setSavingAdd(false);
    }
  };

  const handleQuickUpdate = async (
    user: AdminUserRow,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(user.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "আপডেট ব্যর্থ হয়েছে");
        return;
      }
      toast.success(successMsg);
      loadUsers();
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    setSavingEdit(true);
    try {
      const res = await fetch(
        `/api/admin/users/${encodeURIComponent(editUser.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: editForm.name,
            phone: editForm.phone || null,
            role: editForm.role,
            classGrade: editForm.classGrade ? Number(editForm.classGrade) : null,
            rollNumber: editForm.rollNumber ? Number(editForm.rollNumber) : null,
            twoFactorEnabled: editForm.twoFactorEnabled,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "আপডেট করা যায়নি");
        return;
      }
      toast.success("ইউজারের তথ্য আপডেট হয়েছে!");
      setEditUser(null);
      loadUsers();
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || newPassword.length < 6) {
      toast.error("কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড লিখুন");
      return;
    }
    setResettingPwd(true);
    try {
      const res = await fetch(
        `/api/admin/users/${encodeURIComponent(resetTarget.id)}/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ newPassword }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "রিসেট ব্যর্থ হয়েছে");
        return;
      }
      toast.success("পাসওয়ার্ড রিসেট সম্পন্ন হয়েছে");
      setResetTarget(null);
      setNewPassword("");
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setResettingPwd(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/users/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "ডিলিট করা যায়নি");
        return;
      }
      toast.success("ইউজার সফলভাবে ডিলিট করা হয়েছে");
      setDeleteTarget(null);
      loadUsers();
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setDeleting(false);
    }
  };

  const roleBadge = (u: AdminUserRow) => {
    if (u.isMainAdmin) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-black bg-amber-100 text-amber-800 border border-amber-300">
          <Crown size={11} /> Owner Admin
        </span>
      );
    }
    if (u.role === "ADMIN") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-red-50 text-[#C8102E] border border-red-200">
          <ShieldCheck size={11} /> Admin
        </span>
      );
    }
    if (u.role === "TEACHER") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <BookOpen size={11} /> Teacher
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-blue-50 text-[#0F2C59] border border-blue-200">
        <GraduationCap size={11} /> Student
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Executive Header Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#051e36]/10 text-[#051e36]">
              <Users size={12} /> Access Control & 2FA Governance
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#051e36] mt-1.5">
            ইউজার ম্যানেজমেন্ট ও নিরাপত্তা নিয়ন্ত্রণ
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            সকল শিক্ষার্থী, শিক্ষক ও অ্যাডমিন অ্যাকাউন্টের রোল, স্ট্যাটাস, পাসওয়ার্ড রিসেট এবং ২FA নিরাপত্তা পরিচালনা করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadUsers}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition cursor-pointer"
          >
            <RefreshCw size={14} /> রিফ্রেশ
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-[#051e36] text-xs font-bold border border-slate-200 shadow-2xs transition cursor-pointer"
          >
            <Download size={14} /> CSV এক্সপোর্ট
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#051e36] to-[#C8102E] text-white text-xs font-bold shadow-xs hover:opacity-95 transition cursor-pointer"
          >
            <UserPlus size={14} /> নতুন ইউজার যোগ করুন
          </button>
        </div>
      </div>

      {/* Pending Teacher Approval Requests Queue */}
      {teacherRequests.some((r) => r.status === "PENDING") && (
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center text-xs font-black">
                {teacherRequests.filter((r) => r.status === "PENDING").length}
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-black text-amber-950">
                  শিক্ষক অনুমোদন আবেদন (Pending Teacher Requests)
                </h3>
                <p className="text-[11px] text-amber-800">
                  অনুমোদন করলে ইউজারের রোল স্বয়ংক্রিয়ভাবে Teacher হয়ে যাবে এবং প্রতিষ্ঠান সক্রিয় হবে।
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {teacherRequests
              .filter((r) => r.status === "PENDING")
              .map((reqItem) => (
                <div
                  key={reqItem.id}
                  className="bg-white border border-amber-200/80 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
                        {reqItem.name}
                      </p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        PENDING
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 truncate">
                      {reqItem.email} {reqItem.phone ? `• ${reqItem.phone}` : ""}
                    </p>
                    <p className="text-[11px] font-bold text-[#0F2C59] truncate">
                      প্রতিষ্ঠান: {reqItem.institutionName}
                      {reqItem.designation ? ` (${reqItem.designation})` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={reviewingReqId === reqItem.id}
                      onClick={() =>
                        handleReviewTeacherRequest(reqItem.id, "APPROVE")
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 size={13} />
                      <span>অনুমোদন</span>
                    </button>
                    <button
                      type="button"
                      disabled={reviewingReqId === reqItem.id}
                      onClick={() =>
                        handleReviewTeacherRequest(reqItem.id, "REJECT")
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                    >
                      <X size={13} />
                      <span>বাতিল</span>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 6 KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500">মোট অ্যাকাউন্ট</span>
          <div className="text-2xl font-black text-[#051e36] mt-1">
            {stats.total}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500">অ্যাডমিন</span>
          <div className="text-2xl font-black text-[#C8102E] mt-1">
            {stats.admins}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500">শিক্ষক</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {stats.teachers}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500">শিক্ষার্থী</span>
          <div className="text-2xl font-black text-[#772B91] mt-1">
            {stats.students}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500">২FA সুরক্ষিত</span>
          <div className="text-2xl font-black text-indigo-600 mt-1">
            {stats.twoFactorCount}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500">সাসপেন্ডেড</span>
          <div className="text-2xl font-black text-amber-600 mt-1">
            {stats.suspendedCount}
          </div>
        </div>
      </div>

      {/* Search & Multi-Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
            {[
              { id: "ALL", label: "সব রোল" },
              { id: "ADMIN", label: "Admin" },
              { id: "TEACHER", label: "Teacher" },
              { id: "STUDENT", label: "Student" },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRoleFilter(r.id as typeof roleFilter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  roleFilter === r.id
                    ? "bg-[#051e36] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
            {[
              { id: "ALL", label: "সব স্ট্যাটাস" },
              { id: "ACTIVE", label: "Active" },
              { id: "SUSPENDED", label: "Suspended" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id as typeof statusFilter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === s.id
                    ? "bg-[#C8102E] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full xl:w-80">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম, ইমেইল, ফোন বা রোল নম্বর খুঁজুন..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#051e36]/20"
          />
        </div>
      </div>

      {/* Users Data Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            ইউজার তালিকা লোড হচ্ছে...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            এই ফিল্টারে কোনো ইউজার পাওয়া যায়নি।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase">
                  <th className="py-3.5 px-4">ইউজার ও পরিচিতি</th>
                  <th className="py-3.5 px-4">রোল (Role)</th>
                  <th className="py-3.5 px-4">২FA নিরাপত্তা</th>
                  <th className="py-3.5 px-4">অবস্থা (Status)</th>
                  <th className="py-3.5 px-4">যোগদান ও অ্যাক্টিভিটি</th>
                  <th className="py-3.5 px-4 text-right">নিয়ন্ত্রণ (Actions)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/75 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#051e36]/10 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                          {u.image ? (
                            <img
                              src={u.image}
                              alt={u.name}
                              className="w-full h-full object-cover"
                            />
                          ) : u.isMainAdmin ? (
                            <Crown size={18} className="text-amber-600" />
                          ) : (
                            <span className="font-black text-sm text-[#051e36]">
                              {(u.name || "U").charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold text-[#051e36] truncate max-w-[190px]">
                              {u.name}
                            </span>
                            {u.classGrade && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">
                                শ্রেণি {u.classGrade}
                                {u.rollNumber ? ` • রোল ${u.rollNumber}` : ""}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyEmail(u.email)}
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 hover:text-[#772B91] mt-0.5 cursor-pointer"
                            title="কপি করতে ক্লিক করুন"
                          >
                            <span>{u.email}</span>
                            <Copy size={10} />
                          </button>
                          {u.phone && (
                            <div className="text-[11px] text-slate-400">
                              {u.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1.5">
                        <div>{roleBadge(u)}</div>
                        {!u.isMainAdmin && (
                          <select
                            value={u.role}
                            onChange={(e) => {
                              const nextRole = e.target.value as
                                | "ADMIN"
                                | "TEACHER"
                                | "STUDENT";
                              if (nextRole === u.role) return;
                              setConfirmAction({
                                title: "ইউজারের রোল পরিবর্তন নিশ্চিত করুন",
                                description: `${u.name}-এর রোল পরিবর্তন করে ${nextRole} করতে চান? ইমেইলেও আপডেট নোটিফিকেশন পাঠানো হবে।`,
                                confirmLabel: `হ্যাঁ, ${nextRole} করুন`,
                                onConfirm: () =>
                                  handleQuickUpdate(
                                    u,
                                    { role: nextRole },
                                    `রোল ${nextRole} হিসেবে আপডেট হয়েছে`
                                  ),
                              });
                            }}
                            className="block text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 cursor-pointer"
                          >
                            <option value="STUDENT">Student</option>
                            <option value="TEACHER">Teacher</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {u.isMainAdmin ? (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold ${
                            u.twoFactorEnabled
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-500 border border-slate-200"
                          }`}
                        >
                          {u.twoFactorEnabled ? (
                            <>
                              <Shield size={11} /> 2FA চালু
                            </>
                          ) : (
                            <>
                              <ShieldOff size={11} /> 2FA বন্ধ
                            </>
                          )}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickUpdate(
                              u,
                              { twoFactorEnabled: !u.twoFactorEnabled },
                              !u.twoFactorEnabled
                                ? `${u.name}-এর জন্য 2FA চালু করা হয়েছে`
                                : `${u.name}-এর জন্য 2FA বন্ধ করা হয়েছে`
                            )
                          }
                          title="ক্লিক করে 2FA চালু বা বন্ধ করুন"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold cursor-pointer transition border ${
                            u.twoFactorEnabled
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                              : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                          }`}
                        >
                          {u.twoFactorEnabled ? (
                            <>
                              <Shield size={11} /> 2FA চালু
                            </>
                          ) : (
                            <>
                              <ShieldOff size={11} /> 2FA বন্ধ
                            </>
                          )}
                        </button>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {u.isMainAdmin ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Lock size={10} /> Permanent
                        </span>
                      ) : u.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 size={11} /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          <Ban size={11} /> Suspended
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-700">
                        {new Date(u.createdAt).toLocaleDateString("bn-BD")}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        শিট: {u.purchasesCount || 0} • রেজাল্ট: {u.resultsCount || 0}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {u.isMainAdmin ? (
                        <div className="flex justify-end">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                            <Lock size={11} /> Protected Account
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditUser(u);
                              setEditForm({
                                name: u.name,
                                phone: u.phone || "",
                                role: u.role,
                                classGrade: u.classGrade
                                  ? String(u.classGrade)
                                  : "",
                                rollNumber: u.rollNumber
                                  ? String(u.rollNumber)
                                  : "",
                                twoFactorEnabled: u.twoFactorEnabled,
                              });
                            }}
                            title="তথ্য এডিট করুন"
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#051e36] hover:text-white text-slate-600 transition cursor-pointer"
                          >
                            <Edit3 size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setConfirmAction({
                                title: u.isActive
                                  ? "ইউজার সাসপেন্ড করতে চান?"
                                  : "ইউজার সক্রিয় করতে চান?",
                                description: u.isActive
                                  ? `${u.name}-কে সাসপেন্ড করলে তিনি লগইন করতে পারবেন না।`
                                  : `${u.name}-কে পুনরায় সক্রিয় (Active) করলে তিনি স্বাভাবিকভাবে লগইন করতে পারবেন।`,
                                confirmLabel: u.isActive
                                  ? "হ্যাঁ, সাসপেন্ড করুন"
                                  : "হ্যাঁ, অ্যাক্টিভ করুন",
                                onConfirm: () =>
                                  handleQuickUpdate(
                                    u,
                                    { isActive: !u.isActive },
                                    u.isActive
                                      ? "ইউজার সাসপেন্ড করা হয়েছে"
                                      : "ইউজার সক্রিয় করা হয়েছে"
                                  ),
                              });
                            }}
                            title={
                              u.isActive ? "সাসপেন্ড করুন" : "অ্যাক্টিভ করুন"
                            }
                            className={`p-1.5 rounded-lg transition cursor-pointer ${
                              u.isActive
                                ? "bg-amber-50 hover:bg-amber-600 hover:text-white text-amber-700"
                                : "bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700"
                            }`}
                          >
                            {u.isActive ? (
                              <Ban size={14} />
                            ) : (
                              <CheckCircle2 size={14} />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(u);
                              setNewPassword("");
                            }}
                            title="পাসওয়ার্ড রিসেট করুন"
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-[#772B91] hover:text-white text-[#772B91] transition cursor-pointer"
                          >
                            <KeyRound size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(u)}
                            title="ইউজার ডিলিট করুন"
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-[#C8102E] hover:text-white text-[#C8102E] transition cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateUser}
            className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#051e36] flex items-center gap-2">
                <UserPlus size={18} className="text-[#C8102E]" /> নতুন ইউজার তৈরি
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <input
                type="text"
                required
                placeholder="সম্পূর্ণ নাম *"
                value={addForm.name}
                onChange={(e) =>
                  setAddForm({ ...addForm, name: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
              />
              <input
                type="email"
                required
                placeholder="ইমেইল ঠিকানা *"
                value={addForm.email}
                onChange={(e) =>
                  setAddForm({ ...addForm, email: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *"
                value={addForm.password}
                onChange={(e) =>
                  setAddForm({ ...addForm, password: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="ফোন নম্বর"
                  value={addForm.phone}
                  onChange={(e) =>
                    setAddForm({ ...addForm, phone: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                />
                <select
                  value={addForm.role}
                  onChange={(e) =>
                    setAddForm({
                      ...addForm,
                      role: e.target.value as typeof addForm.role,
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                >
                  <option value="STUDENT">Student</option>
                  <option value="TEACHER">Teacher</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              {addForm.role === "STUDENT" && (
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    placeholder="শ্রেণি (যেমন: 8)"
                    value={addForm.classGrade}
                    onChange={(e) =>
                      setAddForm({ ...addForm, classGrade: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  />
                  <input
                    type="number"
                    placeholder="রোল নম্বর"
                    value={addForm.rollNumber}
                    onChange={(e) =>
                      setAddForm({ ...addForm, rollNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
              )}
              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={addForm.twoFactorEnabled}
                  onChange={(e) =>
                    setAddForm({
                      ...addForm,
                      twoFactorEnabled: e.target.checked,
                    })
                  }
                  className="accent-[#051e36]"
                />
                <span>অ্যাকাউন্টে ইমেইল ২FA নিরাপত্তা চালু রাখুন</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={savingAdd}
                className="px-5 py-2 rounded-xl bg-[#051e36] text-white text-xs font-bold hover:bg-[#0F2C59] cursor-pointer"
              >
                {savingAdd ? "তৈরি হচ্ছে..." : "ইউজার তৈরি করুন"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit User Modal */}
      {editUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#051e36]">
                ইউজারের তথ্য সম্পাদনা
              </h3>
              <button
                type="button"
                onClick={() => setEditUser(null)}
                className="p-1.5 rounded-lg bg-slate-100 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-600 block mb-1">নাম</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    ফোন
                  </label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    রোল
                  </label>
                  <select
                    value={editForm.role}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        role: e.target.value as typeof editForm.role,
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="TEACHER">Teacher</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    শ্রেণি
                  </label>
                  <input
                    type="number"
                    value={editForm.classGrade}
                    onChange={(e) =>
                      setEditForm({ ...editForm, classGrade: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    রোল নম্বর
                  </label>
                  <input
                    type="number"
                    value={editForm.rollNumber}
                    onChange={(e) =>
                      setEditForm({ ...editForm, rollNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editForm.twoFactorEnabled}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      twoFactorEnabled: e.target.checked,
                    })
                  }
                  className="accent-[#051e36]"
                />
                <span>ইমেইল ২FA ভেরিফিকেশন চালু (2FA Enabled)</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditUser(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2 rounded-xl bg-[#051e36] text-white text-xs font-bold cursor-pointer"
              >
                {savingEdit ? "আপডেট হচ্ছে..." : "সংরক্ষণ করুন"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleResetPassword}
            className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-black text-[#051e36] flex items-center gap-2">
              <KeyRound size={17} className="text-[#772B91]" /> পাসওয়ার্ড রিসেট
            </h3>
            <p className="text-xs text-slate-500">
              <strong>{resetTarget.name}</strong> ({resetTarget.email})-এর জন্য
              নতুন পাসওয়ার্ড সেট করুন:
            </p>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
              className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={resettingPwd}
                className="px-4 py-2 rounded-xl bg-[#772B91] text-white text-xs font-bold cursor-pointer"
              >
                {resettingPwd ? "রিসেট হচ্ছে..." : "রিসেট করুন"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-[#C8102E] flex items-center gap-2">
              <Trash2 size={17} /> ইউজার ডিলিট নিশ্চিত করুন
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              আপনি কি নিশ্চিতভাবে <strong>{deleteTarget.name}</strong> (
              {deleteTarget.email})-কে স্থায়ীভাবে ডিলিট করতে চান?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteUser}
                className="px-4 py-2 rounded-xl bg-[#C8102E] text-white text-xs font-bold cursor-pointer"
              >
                {deleting ? "ডিলিট হচ্ছে..." : "হ্যাঁ, ডিলিট করুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Styled Role / Status Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl">
            <div className="h-1.5 bg-gradient-to-r from-[#051e36] via-[#0F2C59] to-[#C8102E]" />
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#051e36]/10 border border-[#0F2C59]/20 text-[#051e36] flex items-center justify-center shrink-0">
                  <ShieldCheck size={19} />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#051e36]">
                    {confirmAction.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">
                    {confirmAction.description}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={processingConfirm}
                  onClick={() => setConfirmAction(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  disabled={processingConfirm}
                  onClick={async () => {
                    setProcessingConfirm(true);
                    try {
                      await confirmAction.onConfirm();
                      setConfirmAction(null);
                    } finally {
                      setProcessingConfirm(false);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#051e36] to-[#C8102E] text-white text-xs font-bold shadow-xs hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  {processingConfirm ? "সম্পন্ন হচ্ছে..." : confirmAction.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
