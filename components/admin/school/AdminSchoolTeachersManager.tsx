"use client";

import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import SchoolPrintHeader, { SchoolPrintSignature } from "@/components/common/SchoolPrintHeader";
import SearchableSelect from "@/components/common/SearchableSelect";
import { printPrintableArea } from "@/lib/printHelper";
import { showConfirmToast } from "@/lib/confirmToast";
import {
  IdCardFront,
  IdCardBack,
  loadSavedIdCardSettings,
  mapTeacherToPerson,
} from "@/components/admin/school/AdminIdCardStudio";
import {
  FaChalkboardUser,
  FaPlus,
  FaIdCard,
  FaPrint,
  FaCalendarCheck,
  FaMoneyCheckDollar,
  FaCheck,
  FaXmark,
  FaTrash,
} from "react-icons/fa6";

export default function AdminSchoolTeachersManager({
  initialSubTab = "list",
}: {
  initialSubTab?: "list" | "attendance" | "leaves" | "assignments" | "salary" | "performance";
} = {}) {
  const [subTab, setSubTab] = useState<
    "list" | "attendance" | "leaves" | "assignments" | "salary" | "performance"
  >(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [attendances, setAttendances] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [salaries, setSalaries] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    designation: "Assistant Teacher",
    department: "",
    qualification: "",
    phone: "",
    email: "",
    password: "",
    basicSalary: "15000",
  });

  const [idCardTeacher, setIdCardTeacher] = useState<any>(null);
  const [payslip, setPayslip] = useState<any>(null);

  const [assignForm, setAssignForm] = useState({
    teacherId: "",
    classGrade: "6",
    section: "A",
    subject: "",
    dayOfWeek: "Sunday",
    startTime: "10:00",
    endTime: "10:45",
    roomNo: "101",
  });

  const [leaveForm, setLeaveForm] = useState({
    teacherId: "",
    leaveType: "CASUAL",
    startDate: date,
    endDate: date,
    reason: "",
  });

  const fetchAll = useCallback(async () => {
    try {
      const res = await fetch(`/api/school/teachers?date=${date}&month=${month}`);
      const data = await res.json();
      if (res.ok) {
        setTeachers(data.teachers || []);
        setAttendances(data.attendances || []);
        setLeaves(data.leaves || []);
        setSalaries(data.salaries || []);
        setAssignments(data.assignments || []);
      }
    } catch {
      toast.error("শিক্ষক ডেটা লোড হয়নি");
    }
  }, [date, month]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const addTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/school/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      toast.success("শিক্ষক নিবন্ধিত হয়েছেন");
      setShowAdd(false);
      fetchAll();
    } else {
      toast.error("নিবন্ধন ব্যর্থ");
    }
  };

  const markAttendance = async (teacherId: string, status: string) => {
    const res = await fetch("/api/school/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "attendance", teacherId, date, status }),
    });
    if (res.ok) {
      toast.success(`হাজিরা: ${status}`);
      fetchAll();
    }
  };

  const addAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/school/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "assign", ...assignForm }),
    });
    if (res.ok) {
      toast.success("বিষয় ও ক্লাস রুটিন যুক্ত হয়েছে");
      fetchAll();
    }
  };

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/school/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "leave", ...leaveForm }),
    });
    if (res.ok) {
      toast.success("ছুটির আবেদন জমা হয়েছে");
      fetchAll();
    }
  };

  const reviewLeave = async (id: string, status: "APPROVED" | "REJECTED") => {
    const res = await fetch("/api/school/teachers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "review_leave", id, status }),
    });
    if (res.ok) {
      toast.success(`ছুটি ${status} করা হয়েছে`);
      fetchAll();
    }
  };

  const paySalary = async (t: any) => {
    const res = await fetch("/api/school/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "salary",
        teacherId: t.id,
        month,
        basicSalary: t.basicSalary || 15000,
        allowance: 0,
        deduction: 0,
        status: "PAID",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(`${t.name}-এর বেতন পরিশোধ হয়েছে`);
      setPayslip({ ...data.salary, teacher: t });
      fetchAll();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <FaChalkboardUser className="text-emerald-600" /> শিক্ষক ব্যবস্থাপনা ও পে-রোল (Teacher ERP)
          </h2>
          <p className="text-sm text-slate-500">
            শিক্ষক নিবন্ধন, আইডি কার্ড, হাজিরা, ছুটি, ক্লাস রুটিন, বেতন স্লিপ ও পারফরম্যান্স রিপোর্ট
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              const res = await fetch("/api/school/teachers", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "seed_subject_teachers" }),
              });
              const data = await res.json();
              if (res.ok) {
                toast.success(`বিষয়ভিত্তিক ${data.count} জন স্যার ও ম্যাডাম সেট করা হয়েছে!`);
                fetchAll();
              } else {
                toast.error(data.error || "ত্রুটি হয়েছে");
              }
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            বিষয়ভিত্তিক স্যার ও ম্যাডাম সেট
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold flex items-center gap-1.5"
          >
            <FaPlus /> নতুন শিক্ষক
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200">
        {[
          { id: "list", label: "শিক্ষক তালিকা ও ID কার্ড" },
          { id: "attendance", label: "শিক্ষকের হাজিরা" },
          { id: "leaves", label: "ছুটির আবেদন" },
          { id: "assignments", label: "বিষয় বরাদ্দ ও ক্লাস রুটিন" },
          { id: "salary", label: "বেতন ও পে-স্লিপ" },
          { id: "performance", label: "পারফরম্যান্স রিপোর্ট" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              subTab === t.id
                ? "bg-emerald-600 text-white"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:text-slate-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. List & ID Card */}
      {subTab === "list" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-800">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-3">Teacher ID</th>
                <th className="p-3">নাম ও পদবি</th>
                <th className="p-3">বিষয়সমূহ</th>
                <th className="p-3">মোবাইল ও ইমেইল</th>
                <th className="p-3">মূল বেতন</th>
                <th className="p-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-bold text-emerald-700">{t.teacherId}</td>
                  <td className="p-3">
                    <div className="font-semibold">{t.nameBn || t.name}</div>
                    <div className="text-xs text-slate-500">{t.designation}</div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1 max-w-[220px]">
                      {Array.isArray(t.subjects) && t.subjects.length > 0 ? (
                        t.subjects.map((sub: string, i: number) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold"
                          >
                            {sub}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <div>{t.phone}</div>
                    <div className="text-xs text-slate-500">{t.email || "—"}</div>
                  </td>
                  <td className="p-3 font-semibold">{t.basicSalary} ৳</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setIdCardTeacher(t)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold inline-flex items-center gap-1 mr-2"
                    >
                      <FaIdCard /> ID Card
                    </button>
                    <button
                      onClick={() => {
                        showConfirmToast({
                          title: "শিক্ষক মুছে ফেলুন",
                          message: `আপনি কি নিশ্চিত যে ${t.nameBn || t.name}-কে তালিকা থেকে মুছে ফেলতে চান?`,
                          confirmText: "হ্যাঁ, মুছে ফেলুন",
                          confirmButtonClass: "bg-rose-600 hover:bg-rose-700",
                          onConfirm: async () => {
                            await fetch(`/api/school/teachers?id=${t.id}`, { method: "DELETE" });
                            toast.success("শিক্ষক মুছে ফেলা হয়েছে");
                            fetchAll();
                          },
                        });
                      }}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. Attendance */}
      {subTab === "attendance" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2">
              <FaCalendarCheck className="text-emerald-600" /> দৈনিক হাজিরা
            </h3>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 rounded-xl border text-sm"
            />
          </div>
          <div className="divide-y divide-slate-100">
            {teachers.map((t) => {
              const att = attendances.find((a) => a.teacherId === t.id);
              return (
                <div key={t.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.teacherId} • {t.designation}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {["PRESENT", "LATE", "ABSENT", "LEAVE"].map((st) => (
                      <button
                        key={st}
                        onClick={() => markAttendance(t.id, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          att?.status === st
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Leaves */}
      {subTab === "leaves" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={submitLeave}
            className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3"
          >
            <h3 className="font-bold">ছুটির আবেদন এন্ট্রি</h3>
            <SearchableSelect
              value={leaveForm.teacherId}
              onChange={(val) => setLeaveForm({ ...leaveForm, teacherId: val })}
              placeholder="শিক্ষক সার্চ ও নির্বাচন করুন"
              options={teachers.map((t) => ({
                value: t.id,
                label: t.nameBn || t.name,
                sublabel: `${t.teacherId} • ${t.designation || ""}`,
                keywords: t.phone || "",
              }))}
            />
            <select
              value={leaveForm.leaveType}
              onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-sm"
            >
              <option value="CASUAL">নৈমিত্তিক ছুটি (Casual)</option>
              <option value="MEDICAL">অসুস্থতাজনিত (Medical)</option>
              <option value="EARNED">অর্জিত ছুটি (Earned)</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={leaveForm.startDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                className="px-3 py-2 rounded-xl border text-sm"
              />
              <input
                type="date"
                value={leaveForm.endDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                className="px-3 py-2 rounded-xl border text-sm"
              />
            </div>
            <textarea
              required
              placeholder="ছুটির কারণ..."
              value={leaveForm.reason}
              onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">
              আবেদন জমা দিন
            </button>
          </form>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="font-bold">সকল ছুটির তালিকা</h3>
            {leaves.map((l) => (
              <div key={l.id} className="p-3 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <div className="font-semibold">{l.teacher?.name} ({l.leaveType})</div>
                  <div className="text-xs text-slate-500">{l.startDate} → {l.endDate} | {l.reason}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100">{l.status}</span>
                  {l.status === "PENDING" && (
                    <>
                      <button onClick={() => reviewLeave(l.id, "APPROVED")} className="p-2 rounded-lg bg-emerald-100 text-emerald-700"><FaCheck /></button>
                      <button onClick={() => reviewLeave(l.id, "REJECTED")} className="p-2 rounded-lg bg-rose-100 text-rose-700"><FaXmark /></button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Subject Assignment & Routine */}
      {subTab === "assignments" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={addAssignment}
            className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3"
          >
            <h3 className="font-bold">বিষয় ও ক্লাস রুটিন বরাদ্দ</h3>
            <SearchableSelect
              value={assignForm.teacherId}
              onChange={(val) => setAssignForm({ ...assignForm, teacherId: val })}
              placeholder="শিক্ষক সার্চ ও নির্বাচন করুন"
              options={teachers.map((t) => ({
                value: t.id,
                label: t.nameBn || t.name,
                sublabel: `${t.teacherId} • ${t.designation || ""}`,
                keywords: t.phone || "",
              }))}
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={assignForm.classGrade}
                onChange={(e) => setAssignForm({ ...assignForm, classGrade: e.target.value })}
                className="px-3 py-2 rounded-xl border text-sm"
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
              <input
                placeholder="শাখা (A)"
                value={assignForm.section}
                onChange={(e) => setAssignForm({ ...assignForm, section: e.target.value })}
                className="px-3 py-2 rounded-xl border text-sm"
              />
            </div>
            <input
              required
              placeholder="বিষয়ের নাম (যেমন: গণিত)"
              value={assignForm.subject}
              onChange={(e) => setAssignForm({ ...assignForm, subject: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={assignForm.dayOfWeek}
                onChange={(e) => setAssignForm({ ...assignForm, dayOfWeek: e.target.value })}
                className="px-2 py-2 rounded-xl border text-xs"
              >
                {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <input
                type="time"
                value={assignForm.startTime}
                onChange={(e) => setAssignForm({ ...assignForm, startTime: e.target.value })}
                className="px-2 py-2 rounded-xl border text-xs"
              />
              <input
                placeholder="রুম"
                value={assignForm.roomNo}
                onChange={(e) => setAssignForm({ ...assignForm, roomNo: e.target.value })}
                className="px-2 py-2 rounded-xl border text-xs"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">
              রুটিনে যুক্ত করুন
            </button>
          </form>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200">
            <h3 className="font-bold mb-3">পূর্ণাঙ্গ ক্লাস রুটিন</h3>
            <table className="w-full text-sm text-left text-slate-800">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-2">দিন ও সময়</th>
                  <th className="p-2">শ্রেণি ও শাখা</th>
                  <th className="p-2">বিষয়</th>
                  <th className="p-2">শিক্ষক</th>
                  <th className="p-2">রুম</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td className="p-2">{a.dayOfWeek} ({a.startTime})</td>
                    <td className="p-2">শ্রেণি {a.classGrade} ({a.section})</td>
                    <td className="p-2 font-semibold">{a.subject}</td>
                    <td className="p-2">{a.teacher?.name}</td>
                    <td className="p-2">{a.roomNo}</td>
                    <td className="p-2">
                      <button
                        onClick={() => {
                          showConfirmToast({
                            title: "রুটিন স্লট মুছে ফেলুন",
                            message: "আপনি কি এই ক্লাস রুটিন বরাদ্দটি মুছে ফেলতে চান?",
                            confirmText: "হ্যাঁ, মুছে ফেলুন",
                            confirmButtonClass: "bg-rose-600 hover:bg-rose-700",
                            onConfirm: async () => {
                              await fetch(`/api/school/teachers?id=${a.id}&type=assignment`, {
                                method: "DELETE",
                              });
                              toast.success("রুটিন মুছে ফেলা হয়েছে");
                              fetchAll();
                            },
                          });
                        }}
                        className="text-rose-600 cursor-pointer"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Salary & Payslip */}
      {subTab === "salary" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2">
              <FaMoneyCheckDollar className="text-emerald-600" /> মাসিক বেতন ও পে-স্লিপ
            </h3>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="px-3 py-2 rounded-xl border text-sm"
            />
          </div>
          <table className="w-full text-sm text-left text-slate-800">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-3">শিক্ষক</th>
                <th className="p-3">মূল বেতন</th>
                <th className="p-3">স্ট্যাটাস</th>
                <th className="p-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {teachers.map((t) => {
                const sal = salaries.find((s) => s.teacherId === t.id);
                return (
                  <tr key={t.id}>
                    <td className="p-3 font-semibold">{t.name} ({t.teacherId})</td>
                    <td className="p-3">{t.basicSalary} ৳</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${sal?.status === "PAID" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {sal?.status || "UNPAID"}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {sal?.status === "PAID" ? (
                        <button
                          onClick={() => setPayslip({ ...sal, teacher: t })}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <FaPrint /> বেতন স্লিপ
                        </button>
                      ) : (
                        <button
                          onClick={() => paySalary(t)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                        >
                          বেতন পরিশোধ করুন
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. Performance */}
      {subTab === "performance" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <h3 className="font-bold mb-4">শিক্ষক পারফরম্যান্স ও ক্লাস লোড রিপোর্ট</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {teachers.map((t) => {
              const clsCount = assignments.filter((a) => a.teacherId === t.id).length;
              const leaveCount = leaves.filter((l) => l.teacherId === t.id && l.status === "APPROVED").length;
              return (
                <div key={t.id} className="p-4 rounded-xl border border-slate-200 space-y-1">
                  <div className="font-bold">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.designation}</div>
                  <div className="text-sm pt-2">সাপ্তাহিক ক্লাস বরাদ্দ: <strong>{clsCount} টি</strong></div>
                  <div className="text-sm">অনুমোদিত ছুটি: <strong>{leaveCount} টি</strong></div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Teacher Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={addTeacher} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3">
            <h3 className="text-lg font-bold">নতুন শিক্ষক নিবন্ধন</h3>
            <input required placeholder="শিক্ষকের নাম *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <input placeholder="পদবি (যেমন: সহকারী শিক্ষক)" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <input required placeholder="মোবাইল নম্বর *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <input placeholder="ইমেইল (লগইনের জন্য)" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <input type="password" minLength={6} placeholder="লগইন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর — দিলে /dashboard/teacher অ্যাক্সেস পাবে)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <input type="number" placeholder="মূল বেতন (BDT)" value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-sm font-bold">বাতিল</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold">সংরক্ষণ</button>
            </div>
          </form>
        </div>
      )}

      {/* Configured Teacher ID Card Modal */}
      {idCardTeacher && (() => {
        const cardSettings = loadSavedIdCardSettings();
        const person = mapTeacherToPerson(idCardTeacher);
        const origin = typeof window !== "undefined" ? window.location.origin : "https://www.ncasn.com";
        return (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full p-5 space-y-4 shadow-2xl">
              <div id="printableTeacherIdCard" className="flex flex-wrap items-center justify-center gap-4 py-2">
                <IdCardFront person={person} s={cardSettings} />
                <IdCardBack person={person} s={cardSettings} origin={origin} />
              </div>
              <div className="flex justify-between print:hidden pt-2 border-t">
                <button
                  onClick={() => setIdCardTeacher(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  বন্ধ করুন
                </button>
                <button
                  onClick={() =>
                    printPrintableArea(
                      "printableTeacherIdCard",
                      `Teacher ID - ${idCardTeacher.name}`,
                      "portrait"
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-[#772B91] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <FaPrint /> প্রিন্ট
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Payslip Modal */}
      {payslip && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div
            id="printableTeacherPayslip"
            className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 border-2 border-[#772B91]"
          >
            <SchoolPrintHeader documentTitle="বেতন স্লিপ (SALARY PAYSLIP)" compact />
            <div className="text-sm space-y-1.5">
              <div>স্লিপ নং: <strong>{payslip.payslipNo}</strong></div>
              <div>মাস: <strong>{payslip.month}</strong></div>
              <div>শিক্ষক: <strong>{payslip.teacher?.name} ({payslip.teacher?.teacherId})</strong></div>
              <div>মূল বেতন: <strong>{payslip.basicSalary} টাকা</strong></div>
              <div>নিট প্রদেয়: <strong className="text-emerald-700">{payslip.netSalary} টাকা</strong></div>
              <div>পরিশোধের তারিখ: <strong>{payslip.paidDate}</strong></div>
            </div>
            <SchoolPrintSignature leftLabel="হিসাবরক্ষক" />
            <div className="flex justify-between print:hidden pt-2">
              <button onClick={() => setPayslip(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold">বন্ধ করুন</button>
              <button
                onClick={() =>
                  printPrintableArea(
                    "printableTeacherPayslip",
                    `Payslip - ${payslip.teacher?.name || ""}`,
                    "portrait"
                  )
                }
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <FaPrint /> প্রিন্ট
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
