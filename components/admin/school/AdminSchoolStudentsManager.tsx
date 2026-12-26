"use client";

import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import QRCode from "qrcode";
import SchoolPrintHeader, { SchoolPrintSignature } from "@/components/common/SchoolPrintHeader";
import { printPrintableArea } from "@/lib/printHelper";
import { showConfirmToast } from "@/lib/confirmToast";
import {
  IdCardFront,
  IdCardBack,
  loadSavedIdCardSettings,
  mapStudentToPerson,
} from "@/components/admin/school/AdminIdCardStudio";
import {
  TcTestimonialSheet,
  loadSavedTcSettings,
  buildDocForStudent,
} from "@/components/admin/school/AdminTcTestimonialStudio";
import {
  FaUserGraduate,
  FaPlus,
  FaIdCard,
  FaCertificate,
  FaArrowUpRightDots,
  FaFileCsv,
  FaPrint,
  FaTrash,
  FaMagnifyingGlass,
} from "react-icons/fa6";

interface SchoolStudent {
  id: string;
  studentId: string;
  academicYear: string;
  classGrade: number;
  section: string;
  shift: string;
  group: string;
  rollNumber: number;
  name: string;
  nameBn?: string | null;
  photoUrl?: string | null;
  gender: string;
  bloodGroup?: string | null;
  fatherName?: string | null;
  motherName?: string | null;
  guardianName?: string | null;
  guardianPhone: string;
  address?: string | null;
  status: "ACTIVE" | "INACTIVE" | "TC_ISSUED" | "GRADUATED";
  scholarship: number;
}

export default function AdminSchoolStudentsManager({
  initialPromote = false,
}: {
  initialPromote?: boolean;
} = {}) {
  const [students, setStudents] = useState<SchoolStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState("ALL");
  const [sectionFilter, setSectionFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ACTIVE");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [showAdd, setShowAdd] = useState(false);
  const [newForm, setNewForm] = useState({
    name: "",
    nameBn: "",
    classGrade: "6",
    section: "A",
    shift: "Morning",
    group: "General",
    rollNumber: "1",
    academicYear: String(new Date().getFullYear()),
    fatherName: "",
    motherName: "",
    guardianPhone: "",
    bloodGroup: "",
    address: "",
    scholarship: "0",
  });

  const [promoteModal, setPromoteModal] = useState(false);
  const [promoteMode, setPromoteMode] = useState(initialPromote);
  useEffect(() => {
    setPromoteMode(initialPromote);
  }, [initialPromote]);
  const [promoteTarget, setPromoteTarget] = useState({
    targetClass: "7",
    targetAcademicYear: String(new Date().getFullYear() + 1),
    targetSection: "A",
  });

  const [idCardStudent, setIdCardStudent] = useState<SchoolStudent | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [certModal, setCertModal] = useState<{
    student: SchoolStudent;
    type: "TESTIMONIAL" | "TC";
    reason: string;
    issued?: any;
  } | null>(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (classFilter !== "ALL") p.set("classGrade", classFilter);
      if (sectionFilter !== "ALL") p.set("section", sectionFilter);
      if (statusFilter !== "ALL") p.set("status", statusFilter);
      if (yearFilter !== "ALL") p.set("academicYear", yearFilter);
      if (search.trim()) p.set("q", search.trim());
      const res = await fetch(`/api/school/students?${p.toString()}`);
      const data = await res.json();
      if (res.ok) setStudents(data.students || []);
    } catch {
      toast.error("শিক্ষার্থী তালিকা লোড হয়নি");
    } finally {
      setLoading(false);
    }
  }, [classFilter, sectionFilter, statusFilter, yearFilter, search]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = toast.loading("নিবন্ধন হচ্ছে...");
    try {
      const res = await fetch("/api/school/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newForm),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`শিক্ষার্থী যুক্ত হয়েছে (${data.student.studentId})`, { id: t });
        setShowAdd(false);
        fetchStudents();
      } else {
        toast.error(data.error || "ব্যর্থ", { id: t });
      }
    } catch {
      toast.error("ত্রুটি", { id: t });
    }
  };

  const handlePromote = async () => {
    if (selectedIds.length === 0) {
      toast.error("প্রমোশনের জন্য শিক্ষার্থী সিলেক্ট করুন");
      return;
    }
    const res = await fetch("/api/school/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "promote",
        studentIds: selectedIds,
        ...promoteTarget,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(`${data.count} জন শিক্ষার্থী প্রমোশন পেয়েছে!`);
      setPromoteModal(false);
      setSelectedIds([]);
      fetchStudents();
    }
  };

  const toggleStatus = async (s: SchoolStudent) => {
    const next = s.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const res = await fetch("/api/school/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: s.id, status: next }),
    });
    if (res.ok) {
      toast.success(`স্ট্যাটাস ${next} করা হয়েছে`);
      fetchStudents();
    }
  };

  const openIdCard = (s: SchoolStudent) => {
    setIdCardStudent(s);
    setTimeout(() => {
      printPrintableArea(
        "printableStudentIdCard",
        `ID Card - ${s.name} (${s.studentId})`,
        "portrait"
      );
    }, 180);
  };

  const openConfiguredDoc = async (s: SchoolStudent, type: "TESTIMONIAL" | "TC") => {
    const t = toast.loading(type === "TC" ? "ছাড়পত্র প্রস্তুত হচ্ছে..." : "প্রশংসাপত্র প্রস্তুত হচ্ছে...");
    try {
      const res = await fetch("/api/school/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: s.id,
          type,
          leavingReason: type === "TC" ? "অভিভাবকের আবেদনের প্রেক্ষিতে" : "",
          markTcIssued: false,
        }),
      });
      const data = await res.json();
      toast.dismiss(t);
      const issued = res.ok && data?.certificate ? data.certificate : {
        certificateNo: `${type === "TC" ? "TC" : "TST"}-${new Date().getFullYear()}-0001`,
        issueDate: new Date().toLocaleDateString("bn-BD"),
      };
      setCertModal({ student: s, type, reason: "অভিভাবকের আবেদনের প্রেক্ষিতে", issued });
      setTimeout(() => {
        printPrintableArea(
          "printableStudentCertModal",
          `${type} - ${s.name} (${issued.certificateNo})`,
          "portrait"
        );
      }, 200);
    } catch {
      toast.dismiss(t);
      setCertModal({
        student: s,
        type,
        reason: "অভিভাবকের আবেদনের প্রেক্ষিতে",
        issued: {
          certificateNo: `${type === "TC" ? "TC" : "TST"}-${new Date().getFullYear()}-0001`,
          issueDate: new Date().toLocaleDateString("bn-BD"),
        },
      });
      setTimeout(() => {
        printPrintableArea("printableStudentCertModal", `${type} - ${s.name}`, "portrait");
      }, 200);
    }
  };

  const issueCertificate = async () => {
    if (!certModal) return;
    const res = await fetch("/api/school/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: certModal.student.id,
        type: certModal.type,
        leavingReason: certModal.reason,
        markTcIssued: certModal.type === "TC",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("সনদ তৈরি হয়েছে!");
      setCertModal({ ...certModal, issued: data.certificate });
      fetchStudents();
    } else {
      toast.error(data.error || "ত্রুটি");
    }
  };

  const exportCsv = () => {
    const headers = [
      "StudentID",
      "Name",
      "Class",
      "Section",
      "Roll",
      "AcademicYear",
      "FatherName",
      "GuardianPhone",
      "Status",
    ];
    const rows = students.map((s) => [
      s.studentId,
      `"${s.name}"`,
      s.classGrade,
      s.section,
      s.rollNumber,
      s.academicYear,
      `"${s.fatherName || ""}"`,
      s.guardianPhone,
      s.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `students-${yearFilter}.csv`;
    a.click();
  };

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) {
      toast.error("ফাইলে কোনো ডেটা নেই");
      return;
    }
    const rows = lines.slice(1).map((line) => {
      const cols = line.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
      return {
        name: cols[0],
        classGrade: cols[1] || 6,
        section: cols[2] || "A",
        rollNumber: cols[3] || 1,
        guardianPhone: cols[4] || "",
        fatherName: cols[5] || "",
      };
    });
    const res = await fetch("/api/school/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "bulk_import", rows }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(`${data.imported} জন শিক্ষার্থী ইম্পোর্ট হয়েছে`);
      fetchStudents();
    }
  };

  const deleteStudent = (id: string) => {
    showConfirmToast({
      title: "শিক্ষার্থী মুছে ফেলুন",
      message: "আপনি কি নিশ্চিত যে এই শিক্ষার্থীকে তালিকা থেকে স্থায়ীভাবে মুছে ফেলতে চান?",
      confirmText: "হ্যাঁ, মুছে ফেলুন",
      confirmButtonClass: "bg-rose-600 hover:bg-rose-700",
      onConfirm: async () => {
        const res = await fetch(`/api/school/students?id=${id}`, { method: "DELETE" });
        if (res.ok) {
          toast.success("শিক্ষার্থী মুছে ফেলা হয়েছে");
          fetchStudents();
        } else {
          toast.error("মুছে ফেলা যায়নি");
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <FaUserGraduate className="text-emerald-600" /> শিক্ষার্থী, QR আইডি কার্ড ও সনদ ব্যবস্থাপনা
          </h2>
          <p className="text-sm text-slate-500">
            শিক্ষার্থী রেজিস্ট্রেশন, প্রমোশন, প্রশংসাপত্র, ছাড়পত্র (TC), এবং Excel/CSV ইম্পোর্ট-এক্সপোর্ট
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              const res = await fetch("/api/school/students", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "seed_demo" }),
              });
              const data = await res.json();
              if (res.ok) {
                toast.success(`প্লে–১০ম শ্রেণির ${data.count} জন নমুনা শিক্ষার্থী যুক্ত/আপডেট হয়েছে!`);
                fetchStudents();
              } else {
                toast.error(data.error || "ত্রুটি হয়েছে");
              }
            }}
            className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            নমুনা ডাটা (Play–10)
          </button>
          <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1.5">
            <FaFileCsv /> CSV Import
            <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
          </label>
          <button
            onClick={exportCsv}
            className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1.5"
          >
            <FaFileCsv /> Excel/CSV Export
          </button>
          <button
            onClick={() => setPromoteModal(true)}
            className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <FaArrowUpRightDots /> প্রমোশন ({selectedIds.length})
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold flex items-center gap-1.5"
          >
            <FaPlus /> নতুন শিক্ষার্থী
          </button>
        </div>
      </div>

      {/* Inline Promotion Mode Banner */}
      {promoteMode && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-black text-indigo-900 flex items-center gap-2">
              <FaArrowUpRightDots /> ক্লাস প্রমোশন ও অটো রোল মোড ({selectedIds.length} জন নির্বাচিত)
            </div>
            <p className="text-xs text-indigo-700 mt-0.5">
              নিচের তালিকা থেকে যেসব শিক্ষার্থীকে পরবর্তী শ্রেণিতে উত্তীর্ণ করতে চান তাদের টিক চিহ্ন দিন, তারপর &ldquo;প্রমোশন দিন&rdquo; বাটনে ক্লিক করুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(students.map((s) => s.id))}
              className="px-3 py-1.5 rounded-xl bg-white border border-indigo-300 text-indigo-800 text-xs font-bold hover:bg-indigo-100 cursor-pointer"
            >
              সবাইকে সিলেক্ট ({students.length})
            </button>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                সিলেকশন মুছুন
              </button>
            )}
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => setPromoteModal(true)}
              className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              প্রমোশন দিন ({selectedIds.length} জন)
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="relative">
          <FaMagnifyingGlass className="absolute left-3 top-3 text-slate-400 text-sm" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="আইডি, নাম বা মোবাইল..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
        </div>
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
        >
          <option value="ALL">সকল শিক্ষাবর্ষ</option>
          <option value="2025">২০২৫</option>
          <option value="2026">২০২৬</option>
          <option value="2027">২০২৭</option>
        </select>
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
        >
          <option value="ALL">সকল শ্রেণি</option>
          {[
            { g: -2, l: "প্লে (Play)" },
            { g: -1, l: "নার্সারি (Nursery)" },
            { g: 0, l: "কেজি (KG)" },
            ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => ({ g: c, l: `শ্রেণি ${c}` })),
          ].map((c) => (
            <option key={c.g} value={c.g}>{c.l}</option>
          ))}
        </select>
        <select
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
        >
          <option value="ALL">সকল শাখা</option>
          <option value="A">শাখা A</option>
          <option value="B">শাখা B</option>
          <option value="C">শাখা C</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
        >
          <option value="ALL">সকল স্ট্যাটাস</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="TC_ISSUED">TC Issued</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-800">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-3">
                <input
                  type="checkbox"
                  checked={students.length > 0 && selectedIds.length === students.length}
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? students.map((s) => s.id) : [])
                  }
                />
              </th>
              <th className="p-3">Student ID</th>
              <th className="p-3">নাম</th>
              <th className="p-3">শ্রেণি / শাখা / রোল</th>
              <th className="p-3">অভিভাবক</th>
              <th className="p-3">স্ট্যাটাস</th>
              <th className="p-3 text-right">আইডি কার্ড ও সনদ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">লোড হচ্ছে...</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">কোনো শিক্ষার্থী নেই</td></tr>
            ) : (
              students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(s.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, s.id] : prev.filter((x) => x !== s.id)
                        )
                      }
                    />
                  </td>
                  <td className="p-3 font-bold text-emerald-700">{s.studentId}</td>
                  <td className="p-3">
                    <div className="font-semibold">{s.name}</div>
                    {s.nameBn && <div className="text-xs text-slate-500">{s.nameBn}</div>}
                  </td>
                  <td className="p-3">
                    শ্রেণি {s.classGrade} ({s.section}) — রোল: <strong>{s.rollNumber}</strong>
                  </td>
                  <td className="p-3">
                    <div>{s.fatherName || s.guardianName || "—"}</div>
                    <div className="text-xs text-slate-500">{s.guardianPhone}</div>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => toggleStatus(s)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        s.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {s.status}
                    </button>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        title="QR ID Card"
                        onClick={() => openIdCard(s)}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center gap-1"
                      >
                        <FaIdCard /> ID
                      </button>
                      <button
                        title="প্রশংসাপত্র (Testimonial)"
                        onClick={() => openConfiguredDoc(s, "TESTIMONIAL")}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <FaCertificate /> প্রশংসাপত্র
                      </button>
                      <button
                        title="ছাড়পত্র (TC)"
                        onClick={() => openConfiguredDoc(s, "TC")}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold cursor-pointer"
                      >
                        TC
                      </button>
                      <button
                        onClick={() => deleteStudent(s.id)}
                        className="p-2 rounded-lg bg-rose-50 text-rose-600"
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

      {/* Add Student Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleRegister}
            className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4"
          >
            <h3 className="text-lg font-bold">নতুন শিক্ষার্থী নিবন্ধন</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <input
                required
                placeholder="শিক্ষার্থীর নাম (ইংরেজি) *"
                value={newForm.name}
                onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <input
                placeholder="শিক্ষার্থীর নাম (বাংলা)"
                value={newForm.nameBn}
                onChange={(e) => setNewForm({ ...newForm, nameBn: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <select
                value={newForm.classGrade}
                onChange={(e) => setNewForm({ ...newForm, classGrade: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              >
                {[
                  { g: -2, l: "প্লে (Play)" },
                  { g: -1, l: "নার্সারি (Nursery)" },
                  { g: 0, l: "কেজি (KG)" },
                  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => ({ g: c, l: `শ্রেণি ${c}` })),
                ].map((c) => (
                  <option key={c.g} value={c.g}>{c.l}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="শাখা (A/B)"
                  value={newForm.section}
                  onChange={(e) => setNewForm({ ...newForm, section: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200"
                />
                <input
                  type="number"
                  placeholder="রোল *"
                  value={newForm.rollNumber}
                  onChange={(e) => setNewForm({ ...newForm, rollNumber: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <input
                placeholder="পিতার নাম"
                value={newForm.fatherName}
                onChange={(e) => setNewForm({ ...newForm, fatherName: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <input
                required
                placeholder="অভিভাবকের মোবাইল *"
                value={newForm.guardianPhone}
                onChange={(e) => setNewForm({ ...newForm, guardianPhone: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <input
                placeholder="রক্তের গ্রুপ"
                value={newForm.bloodGroup}
                onChange={(e) => setNewForm({ ...newForm, bloodGroup: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <input
                type="number"
                placeholder="স্কলারশিপ/ছাড় (টাকা)"
                value={newForm.scholarship}
                onChange={(e) => setNewForm({ ...newForm, scholarship: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Promote Modal */}
      {promoteModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">শিক্ষার্থী প্রমোশন ({selectedIds.length} জন)</h3>
            <select
              value={promoteTarget.targetClass}
              onChange={(e) =>
                setPromoteTarget({ ...promoteTarget, targetClass: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            >
              {[
                { g: -1, l: "উত্তীর্ণ শ্রেণি নার্সারি" },
                { g: 0, l: "উত্তীর্ণ শ্রেণি কেজি" },
                ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => ({ g: c, l: `উত্তীর্ণ শ্রেণি ${c}` })),
              ].map((c) => (
                <option key={c.g} value={c.g}>{c.l}</option>
              ))}
            </select>
            <input
              placeholder="নতুন শিক্ষাবর্ষ (যেমন 2027)"
              value={promoteTarget.targetAcademicYear}
              onChange={(e) =>
                setPromoteTarget({ ...promoteTarget, targetAcademicYear: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPromoteModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold"
              >
                বাতিল
              </button>
              <button
                onClick={handlePromote}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold"
              >
                প্রমোশন দিন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Configured ID Card Modal (Uses AdminIdCardStudio Design) */}
      {idCardStudent && (() => {
        const cardSettings = loadSavedIdCardSettings();
        const person = mapStudentToPerson(idCardStudent, "student");
        const origin = typeof window !== "undefined" ? window.location.origin : "https://www.ncasn.com";
        return (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full p-5 space-y-4 shadow-2xl">
              <div id="printableStudentIdCard" className="flex flex-wrap items-center justify-center gap-4 py-2">
                <IdCardFront person={person} s={cardSettings} />
                <IdCardBack person={person} s={cardSettings} origin={origin} />
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t print:hidden">
                <button
                  onClick={() => setIdCardStudent(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  বন্ধ করুন
                </button>
                <button
                  onClick={() =>
                    printPrintableArea(
                      "printableStudentIdCard",
                      `ID Card - ${idCardStudent.name} (${idCardStudent.studentId})`,
                      "portrait"
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-[#772B91] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <FaPrint /> আবার প্রিন্ট করুন
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Configured TC / Testimonial Modal (Uses AdminTcTestimonialStudio Design) */}
      {certModal && (() => {
        const tcSettings = {
          ...loadSavedTcSettings(),
          docKind: certModal.type,
        };
        const origin = typeof window !== "undefined" ? window.location.origin : "https://www.ncasn.com";
        const baseDoc = {
          memoNo: certModal.issued?.certificateNo || `${certModal.type}-2026-0001`,
          issueDate: certModal.issued?.issueDate || new Date().toLocaleDateString("bn-BD"),
          studentDbId: certModal.student.id,
          studentId: certModal.student.studentId,
          studentName: certModal.student.nameBn || certModal.student.name,
          fatherName: certModal.student.fatherName || "—",
          motherName: certModal.student.motherName || "—",
          dob: "—",
          admissionDate: "—",
          leavingDate: new Date().toLocaleDateString("bn-BD"),
          lastClass: `শ্রেণি ${certModal.student.classGrade}`,
          rollAndYear: `${certModal.student.rollNumber} · ${certModal.student.academicYear}`,
          address: certModal.student.address || "নীলফামারী",
          leavingReason: certModal.reason || "অভিভাবকের আবেদনের প্রেক্ষিতে",
          character: "উত্তম",
          gpaOrMerit: "নিয়মিত শিক্ষার্থী",
        };
        const docForm = buildDocForStudent(baseDoc, certModal.student, undefined, certModal.type);
        if (certModal.issued?.certificateNo) docForm.memoNo = certModal.issued.certificateNo;
        return (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white text-slate-900 rounded-2xl max-w-4xl w-full p-5 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
              <div id="printableStudentCertModal">
                <TcTestimonialSheet form={docForm} s={tcSettings} origin={origin} />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t print:hidden">
                <button
                  onClick={() => setCertModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  বন্ধ করুন
                </button>
                <button
                  onClick={() =>
                    printPrintableArea(
                      "printableStudentCertModal",
                      `${certModal.type} - ${certModal.student.name}`,
                      "portrait"
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-[#772B91] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <FaPrint /> আবার প্রিন্ট / PDF
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
