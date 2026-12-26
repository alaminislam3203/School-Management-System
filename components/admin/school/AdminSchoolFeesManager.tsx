"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import PrintableDualMoneyReceipt from "@/components/common/PrintableDualMoneyReceipt";
import PrintableDueListReport, { DueListRow } from "@/components/school/PrintableDueListReport";
import SearchableSelect from "@/components/common/SearchableSelect";
import { printPrintableArea } from "@/lib/printHelper";
import {
  FaMoneyBillWave,
  FaReceipt,
  FaBell,
  FaFileCsv,
  FaPrint,
  FaPlus,
  FaChartLine,
} from "react-icons/fa6";

export default function AdminSchoolFeesManager({
  initialSubTab = "collect",
}: {
  initialSubTab?: "collect" | "dues" | "structures" | "ledger";
} = {}) {
  const [subTab, setSubTab] = useState<"collect" | "dues" | "structures" | "ledger">(initialSubTab);
  const [dueClassFilter, setDueClassFilter] = useState("ALL");

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [structures, setStructures] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    dailyCollection: 0,
    monthlyCollection: 0,
    monthlyExpense: 0,
    netBalance: 0,
  });

  const [collectForm, setCollectForm] = useState({
    studentId: "",
    feeType: "TUITION",
    title: "মাসিক বেতন",
    amount: "1000",
    discount: "0",
    paidAmount: "1000",
    paymentMethod: "CASH",
    trxId: "",
    sendSms: true,
  });

  const [structForm, setStructForm] = useState({
    classGrade: "6",
    feeType: "TUITION",
    title: "মাসিক টিউশন ফি",
    amount: "1000",
    isMonthly: true,
  });

  const [expenseForm, setExpenseForm] = useState({
    title: "",
    category: "UTILITY",
    amount: "",
    date: new Date().toISOString().split("T")[0],
  });

  const [receiptModal, setReceiptModal] = useState<any>(null);

  const fetchAll = useCallback(async () => {
    const res = await fetch(`/api/school/fees?month=${month}`);
    const data = await res.json();
    if (res.ok) {
      setStructures(data.structures || []);
      setInvoices(data.invoices || []);
      setExpenses(data.expenses || []);
      setStudents(data.students || []);
      setSummary(data.summary || summary);
    }
  }, [month]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const collectFee = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/school/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "collect_fee", month, ...collectForm }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(`ফি আদায় ও SMS পাঠানো হয়েছে! (${data.invoice.receiptNo})`);
      setReceiptModal(data.invoice);
      fetchAll();
    } else {
      toast.error(data.error || "ব্যর্থ");
    }
  };

  const addStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/school/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_structure", ...structForm }),
    });
    if (res.ok) {
      toast.success("ফি স্ট্রাকচার যুক্ত হয়েছে");
      fetchAll();
    }
  };

  const addExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/school/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_expense", ...expenseForm }),
    });
    if (res.ok) {
      toast.success("ব্যয়ের হিসাব যুক্ত হয়েছে");
      setExpenseForm({ ...expenseForm, title: "", amount: "" });
      fetchAll();
    }
  };

  const generateMonthlyInvoices = async () => {
    const t = toast.loading(`${month} মাসের বেতন ইনভয়েস তৈরি হচ্ছে...`);
    const res = await fetch("/api/school/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "generate_monthly_fees", month, defaultAmount: 1000 }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(`${data.createdCount} জন শিক্ষার্থীর মাসিক বিল তৈরি হয়েছে!`, { id: t });
      fetchAll();
    } else {
      toast.error(data.error || "ব্যর্থ", { id: t });
    }
  };

  const sendDueReminders = async () => {
    const t = toast.loading("বকেয়া SMS পাঠানো হচ্ছে...");
    const res = await fetch("/api/school/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "send_due_reminders" }),
    });
    const data = await res.json();
    if (res.ok) toast.success(`${data.sent} জনে বকেয়া Reminder SMS পাঠানো হয়েছে`, { id: t });
  };

  const sendDailyUpdateSms = async () => {
    const phone = prompt("প্রধান শিক্ষক / অ্যাডমিনের মোবাইল নম্বর দিন (01XXXXXXXXX):");
    if (!phone) return;
    const res = await fetch("/api/school/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "daily_summary_sms",
        adminPhone: phone,
        dailyCollection: summary.dailyCollection,
      }),
    });
    if (res.ok) toast.success("দৈনিক কালেকশন আপডেট SMS পাঠানো হয়েছে!");
  };

  const exportCsv = () => {
    const headers = ["ReceiptNo", "StudentID", "Name", "Title", "NetAmount", "Paid", "Due", "Status"];
    const rows = invoices.map((i) => [
      i.receiptNo,
      i.student?.studentId,
      `"${i.student?.name || ""}"`,
      `"${i.title}"`,
      i.netAmount,
      i.paidAmount,
      i.dueAmount,
      i.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `fee-collection-${month}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <FaMoneyBillWave className="text-emerald-600" /> বেতন, ফি ও আয়-ব্যয় ব্যবস্থাপনা
          </h2>
          <p className="text-sm text-slate-500">
            ভর্তি/মাসিক/পরীক্ষার ফি, ছাড়/স্কলারশিপ, মানি রিসিট, বকেয়া Reminder SMS ও মাসিক আয়-ব্যয়ের রিপোর্ট
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={generateMonthlyInvoices} className="px-3 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold flex items-center gap-1">
            <FaPlus /> মাসিক বিল জেনারেট
          </button>
          <button onClick={sendDueReminders} className="px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-1">
            <FaBell /> বকেয়া Reminder SMS
          </button>
          <button onClick={sendDailyUpdateSms} className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
            দৈনিক কালেকশন SMS
          </button>
          <button onClick={exportCsv} className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold flex items-center gap-1">
            <FaFileCsv /> Excel/CSV Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border">
          <div className="text-xs text-slate-500">আজকের কালেকশন</div>
          <div className="text-2xl font-extrabold text-emerald-600">{summary.dailyCollection} ৳</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border">
          <div className="text-xs text-slate-500">মাসিক কালেকশন ({month})</div>
          <div className="text-2xl font-extrabold text-indigo-600">{summary.monthlyCollection} ৳</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border">
          <div className="text-xs text-slate-500">মাসিক ব্যয়</div>
          <div className="text-2xl font-extrabold text-rose-600">{summary.monthlyExpense} ৳</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border">
          <div className="text-xs text-slate-500">নিট ব্যালেন্স</div>
          <div className="text-2xl font-extrabold text-slate-900">{summary.netBalance} ৳</div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border">
        {[
          { id: "collect", label: "ফি আদায় ও মানি রিসিট" },
          { id: "dues", label: "বকেয়ার তালিকা (Due List)" },
          { id: "structures", label: "ফি স্ট্রাকচার" },
          { id: "ledger", label: "মাসিক আয়-ব্যয়ের হিসাব" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              subTab === t.id ? "bg-emerald-600 text-white" : "text-slate-600"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "collect" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={collectFee} className="bg-white p-5 rounded-2xl border space-y-3">
            <h3 className="font-bold flex items-center gap-2"><FaReceipt className="text-emerald-600" /> নতুন ফি সংগ্রহ</h3>
            <SearchableSelect
              value={collectForm.studentId}
              onChange={(val) => setCollectForm({ ...collectForm, studentId: val })}
              placeholder="শিক্ষার্থী সার্চ ও নির্বাচন করুন"
              options={students.map((s) => ({
                value: s.id,
                label: s.nameBn || s.name,
                sublabel: `শ্রেণি ${s.classGrade}, রোল ${s.rollNumber}`,
                keywords: `${s.studentId || ""} ${s.guardianPhone || ""}`,
              }))}
            />
            <select
              value={collectForm.feeType}
              onChange={(e) => setCollectForm({ ...collectForm, feeType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-sm"
            >
              <option value="TUITION">মাসিক বেতন (Tuition)</option>
              <option value="ADMISSION">ভর্তি ফি (Admission)</option>
              <option value="EXAM">পরীক্ষার ফি (Exam)</option>
              <option value="SESSION">সেশন ফি (Session)</option>
              <option value="OTHER">অন্যান্য ফি</option>
            </select>
            <input
              placeholder="ফি-এর বিবরণ"
              value={collectForm.title}
              onChange={(e) => setCollectForm({ ...collectForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input type="number" placeholder="মোট ফি" value={collectForm.amount} onChange={(e) => setCollectForm({ ...collectForm, amount: e.target.value })} className="px-2 py-2 rounded-xl border text-xs" />
              <input type="number" placeholder="ছাড়" value={collectForm.discount} onChange={(e) => setCollectForm({ ...collectForm, discount: e.target.value })} className="px-2 py-2 rounded-xl border text-xs" />
              <input type="number" placeholder="জমা" value={collectForm.paidAmount} onChange={(e) => setCollectForm({ ...collectForm, paidAmount: e.target.value })} className="px-2 py-2 rounded-xl border text-xs" />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={collectForm.sendSms} onChange={(e) => setCollectForm({ ...collectForm, sendSms: e.target.checked })} />
              Payment Confirmation SMS পাঠান
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">
              ফি গ্রহণ ও রিসিট তৈরি
            </button>
          </form>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border overflow-x-auto">
            <h3 className="font-bold mb-3">সাম্প্রতিক ফি রিসিটসমূহ</h3>
            <table className="w-full text-sm text-left text-slate-800">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-2">রিসিট নং</th>
                  <th className="p-2">শিক্ষার্থী</th>
                  <th className="p-2">বিবরণ</th>
                  <th className="p-2">পরিশোধিত / বকেয়া</th>
                  <th className="p-2">স্ট্যাটাস</th>
                  <th className="p-2">রিসিট</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="p-2 font-bold text-xs">{inv.receiptNo}</td>
                    <td className="p-2">{inv.student?.name}</td>
                    <td className="p-2">{inv.title}</td>
                    <td className="p-2">{inv.paidAmount}৳ / {inv.dueAmount}৳</td>
                    <td className="p-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${inv.status === "PAID" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="p-2">
                      <button onClick={() => setReceiptModal(inv)} className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold inline-flex items-center gap-1">
                        <FaPrint /> প্রিন্ট
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "structures" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={addStructure} className="bg-white p-5 rounded-2xl border space-y-3">
            <h3 className="font-bold flex items-center gap-2"><FaPlus /> নতুন ফি স্ট্রাকচার</h3>
            <select value={structForm.classGrade} onChange={(e) => setStructForm({ ...structForm, classGrade: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => <option key={c} value={c}>শ্রেণি {c}</option>)}
            </select>
            <input required placeholder="ফি-এর নাম" value={structForm.title} onChange={(e) => setStructForm({ ...structForm, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <input required type="number" placeholder="টাকার পরিমাণ" value={structForm.amount} onChange={(e) => setStructForm({ ...structForm, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">সংরক্ষণ</button>
          </form>
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border">
            <h3 className="font-bold mb-3">শ্রেণিভিত্তিক ফি তালিকা</h3>
            <div className="divide-y">
              {structures.map((st) => (
                <div key={st.id} className="py-2.5 flex justify-between text-sm">
                  <span>শ্রেণি {st.classGrade} — <strong>{st.title}</strong> ({st.feeType})</span>
                  <span className="font-bold text-emerald-700">{st.amount} ৳</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === "ledger" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={addExpense} className="bg-white p-5 rounded-2xl border space-y-3">
            <h3 className="font-bold flex items-center gap-2"><FaChartLine /> প্রতিষ্ঠানের ব্যয় এন্ট্রি</h3>
            <input required placeholder="ব্যয়ের বিবরণ" value={expenseForm.title} onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <select value={expenseForm.category} onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm">
              <option value="SALARY">বেতন-ভাতা</option>
              <option value="UTILITY">বিদ্যুৎ/ইন্টারনেট</option>
              <option value="MAINTENANCE">রক্ষণাবেক্ষণ</option>
              <option value="OTHER">অন্যান্য</option>
            </select>
            <input required type="number" placeholder="টাকার পরিমাণ" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <input type="date" value={expenseForm.date} onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold">ব্যয় যুক্ত করুন</button>
          </form>
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold">ব্যয়ের খতিয়ান</h3>
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="px-3 py-1.5 rounded-xl border text-sm" />
            </div>
            <div className="divide-y">
              {expenses.map((ex) => (
                <div key={ex.id} className="py-2.5 flex justify-between text-sm">
                  <div>
                    <div className="font-semibold">{ex.title}</div>
                    <div className="text-xs text-slate-500">{ex.date} • {ex.category}</div>
                  </div>
                  <div className="font-bold text-rose-600">- {ex.amount} ৳</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Due List Sub-tab */}
      {subTab === "dues" && (() => {
        const grouped = new Map<string, DueListRow>();
        invoices
          .filter((inv) => inv.status !== "PAID" && Number(inv.dueAmount) > 0)
          .filter((inv) =>
            dueClassFilter === "ALL"
              ? true
              : String(inv.student?.classGrade) === dueClassFilter
          )
          .forEach((inv) => {
            const st = inv.student;
            const key = st?.id || inv.studentId;
            const existing = grouped.get(key);
            const monthLabel = inv.month || inv.title || "—";
            if (!existing) {
              grouped.set(key, {
                roll: st?.rollNumber ?? "—",
                name: st?.name || "অজানা শিক্ষার্থী",
                studentId: st?.studentId || inv.studentId,
                phone: st?.guardianPhone || "—",
                billCount: 1,
                fromMonth: monthLabel,
                dueAmount: Number(inv.dueAmount || 0),
              });
            } else {
              existing.billCount += 1;
              existing.dueAmount += Number(inv.dueAmount || 0);
              if (monthLabel < existing.fromMonth) existing.fromMonth = monthLabel;
            }
          });
        const dueRows = Array.from(grouped.values()).sort(
          (a, b) => Number(a.roll || 0) - Number(b.roll || 0)
        );
        const classLabel =
          dueClassFilter === "ALL" ? "সকল শ্রেণি ও শাখা" : `শ্রেণি ${dueClassFilter}`;

        return (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-600">শ্রেণি ফিল্টার:</span>
                <select
                  value={dueClassFilter}
                  onChange={(e) => setDueClassFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border bg-slate-50 text-xs font-semibold"
                >
                  <option value="ALL">সকল শ্রেণি</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
                    <option key={c} value={c}>
                      শ্রেণি {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={sendDueReminders}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <FaBell /> বকেয়া SMS পাঠান
                </button>
                <button
                  type="button"
                  onClick={() =>
                    printPrintableArea(
                      "dueListPrintArea",
                      `বকেয়ার তালিকা - ${classLabel}`
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <FaPrint /> বকেয়ার তালিকা প্রিন্ট / PDF
                </button>
              </div>
            </div>

            <PrintableDueListReport
              id="dueListPrintArea"
              subtitle={`শ্রেণি: ${classLabel}`}
              rows={dueRows}
            />
          </div>
        );
      })()}

      {/* Money Receipt Modal (School Copy + Student Copy) */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3 print:hidden">
              <h3 className="text-base font-extrabold text-[#772B91]">
                টাকার রসিদ (স্কুল কপি ও শিক্ষার্থী কপি)
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    printPrintableArea(
                      "feeReceiptPrintArea",
                      `মানি রিসিট - ${receiptModal.receiptNo}`
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <FaPrint /> প্রিন্ট / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>

            <PrintableDualMoneyReceipt
              id="feeReceiptPrintArea"
              data={{
                receiptNo: receiptModal.receiptNo,
                date: new Date(receiptModal.paidAt || receiptModal.createdAt || Date.now()).toLocaleDateString("bn-BD"),
                studentName: receiptModal.student?.name || "—",
                studentId: receiptModal.student?.studentId || receiptModal.studentId,
                className: receiptModal.student
                  ? `শ্রেণি ${receiptModal.student.classGrade} · ${receiptModal.student.section || "A"} · রোল ${receiptModal.student.rollNumber}`
                  : "—",
                purposeAndMethod: `ফি আদায় · ${receiptModal.paymentMethod || "CASH"}`,
                items: [
                  {
                    description: receiptModal.title || "মাসিক বেতন",
                    amount: Number(receiptModal.amount || 0),
                    discount: Number(receiptModal.discount || 0),
                    paid: Number(receiptModal.paidAmount || 0),
                  },
                ],
                totalPaid: Number(receiptModal.paidAmount || 0),
                collectedBy: receiptModal.collectedBy,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
