"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaChalkboardUser, FaCalendarCheck, FaMoneyCheckDollar } from "react-icons/fa6";

export default function TeacherMyHrPage() {
  const [teacher, setTeacher] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: "CASUAL",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    reason: "",
  });

  const loadData = () => {
    fetch("/api/school/teacher-portal")
      .then((r) => r.json())
      .then((d) => setTeacher(d.teacher || null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/school/teacher-portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leaveForm),
    });
    if (res.ok) {
      toast.success("ছুটির আবেদন জমা হয়েছে!");
      setLeaveForm({ ...leaveForm, reason: "" });
      loadData();
    } else {
      toast.error("আবেদন জমা হয়নি");
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">লোড হচ্ছে...</div>;

  if (!teacher) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center text-slate-600">
        আপনার অ্যাকাউন্টের সাথে কোনো স্কুল শিক্ষক প্রোফাইল যুক্ত নেই।
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200">
        <h1 className="text-xl font-extrabold text-[#772B91] flex items-center gap-2">
          <FaChalkboardUser /> {teacher.name} — শিক্ষক হাজিরা, ছুটি ও বেতন স্লিপ
        </h1>
        <p className="text-sm text-slate-500">
          Teacher ID: {teacher.teacherId} • {teacher.designation}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={submitLeave} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
          <h2 className="font-bold text-[#772B91] flex items-center gap-2">
            <FaCalendarCheck /> ছুটির আবেদন করুন
          </h2>
          <select
            value={leaveForm.leaveType}
            onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
          >
            <option value="CASUAL">নৈমিত্তিক ছুটি (Casual)</option>
            <option value="MEDICAL">অসুস্থতাজনিত (Medical)</option>
            <option value="EARNED">অর্জিত ছুটি (Earned)</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input type="date" value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <textarea required placeholder="ছুটির কারণ..." value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm">
            আবেদন পাঠান
          </button>
        </form>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
          <h2 className="font-bold text-[#772B91] flex items-center gap-2">
            <FaMoneyCheckDollar /> আমার বেতন স্লিপসমূহ
          </h2>
          {(teacher.salaries || []).length === 0 ? (
            <p className="text-sm text-slate-500">কোনো বেতন স্লিপ নেই।</p>
          ) : (
            <div className="divide-y">
              {teacher.salaries.map((s: any) => (
                <div key={s.id} className="py-2.5 flex justify-between text-sm">
                  <span>{s.month} ({s.payslipNo || "—"})</span>
                  <span className="font-bold text-emerald-700">{s.netSalary}৳ ({s.status})</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
