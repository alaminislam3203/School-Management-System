"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import SchoolPrintHeader, { SchoolPrintSignature } from "@/components/common/SchoolPrintHeader";
import { FaMoneyBillWave, FaMagnifyingGlass, FaPrint } from "react-icons/fa6";

export default function SchoolPayFeePage() {
  const [studentId, setStudentId] = useState("");
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [payingInvoice, setPayingInvoice] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("BKASH");
  const [trxId, setTrxId] = useState("");
  const [receipt, setReceipt] = useState<any>(null);

  const lookupStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/school/pay-fee?studentId=${encodeURIComponent(studentId.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "পাওয়া যায়নি");
        setStudent(null);
      } else {
        setStudent(data.student);
      }
    } catch {
      toast.error("সার্ভার সমস্যা");
    } finally {
      setLoading(false);
    }
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice || !trxId.trim()) return;
    const res = await fetch("/api/school/pay-fee", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invoiceId: payingInvoice.id,
        paymentMethod,
        trxId: trxId.trim(),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("বেতন/ফি পরিশোধ সফল হয়েছে!");
      setReceipt(data.invoice);
      setPayingInvoice(null);
      setTrxId("");
      lookupStudent({ preventDefault: () => {} } as any);
    } else {
      toast.error(data.error || "পেমেন্ট ব্যর্থ");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-[#772B91] text-white p-6 md:p-8 rounded-2xl shadow-md print:hidden">
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-3">
            <FaMoneyBillWave /> অনলাইন স্কুল বেতন ও ফি পরিশোধ
          </h1>
          <p className="text-purple-100 mt-1 text-sm">
            আপনার Student ID দিয়ে বকেয়া বেতন দেখুন, বিকাশ/নগদে পরিশোধ করুন এবং মানি রিসিট নিন
          </p>
        </div>

        <form
          onSubmit={lookupStudent}
          className="bg-white p-6 rounded-2xl border border-slate-200 flex gap-3 print:hidden"
        >
          <input
            required
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="Student ID লিখুন (যেমন: STU-2026-1234)"
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
          />
          <button
            disabled={loading}
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm flex items-center gap-2"
          >
            <FaMagnifyingGlass /> {loading ? "খোঁজা হচ্ছে..." : "খুঁজুন"}
          </button>
        </form>

        {student && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 print:hidden">
            <div className="border-b pb-3 text-sm">
              শিক্ষার্থী: <strong>{student.name}</strong> | আইডি:{" "}
              <strong>{student.studentId}</strong> | শ্রেণি:{" "}
              <strong>
                {student.classGrade} ({student.section})
              </strong>{" "}
              | রোল: <strong>{student.rollNumber}</strong>
            </div>

            {(!student.feeInvoices || student.feeInvoices.length === 0) ? (
              <p className="text-sm text-slate-500">কোনো বকেয়া বা ফি ইনভয়েস নেই।</p>
            ) : (
              <table className="w-full text-sm text-left text-slate-800">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="p-2">রিসিট/ইনভয়েস</th>
                    <th className="p-2">বিবরণ</th>
                    <th className="p-2">পরিমাণ</th>
                    <th className="p-2">স্ট্যাটাস</th>
                    <th className="p-2 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {student.feeInvoices.map((inv: any) => (
                    <tr key={inv.id}>
                      <td className="p-2 font-bold">{inv.receiptNo}</td>
                      <td className="p-2">{inv.title}</td>
                      <td className="p-2">{inv.netAmount}৳</td>
                      <td className="p-2 font-bold">{inv.status}</td>
                      <td className="p-2 text-right">
                        {inv.status === "PAID" ? (
                          <button
                            onClick={() => setReceipt({ ...inv, student })}
                            className="px-3 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold inline-flex items-center gap-1"
                          >
                            <FaPrint /> রিসিট
                          </button>
                        ) : (
                          <button
                            onClick={() => setPayingInvoice(inv)}
                            className="px-3 py-1 rounded-lg bg-[#772B91] text-white text-xs font-bold"
                          >
                            পরিশোধ করুন
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {payingInvoice && (
          <form
            onSubmit={submitPayment}
            className="bg-white p-6 rounded-2xl border-2 border-[#772B91] space-y-4 print:hidden"
          >
            <h3 className="font-bold text-[#772B91]">
              {payingInvoice.title} — {payingInvoice.netAmount} টাকা পরিশোধ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                <option value="BKASH">বিকাশ (bKash)</option>
                <option value="NAGAD">নগদ (Nagad)</option>
              </select>
              <input
                required
                placeholder="Transaction ID (TrxID) লিখুন"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#772B91] text-white font-bold text-sm"
              >
                পেমেন্ট নিশ্চিত করুন
              </button>
              <button
                type="button"
                onClick={() => setPayingInvoice(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm"
              >
                বাতিল
              </button>
            </div>
          </form>
        )}

        {receipt && (
          <div className="bg-white p-8 rounded-2xl border-2 border-[#772B91] space-y-4">
            <SchoolPrintHeader
              documentTitle="MONEY RECEIPT (বেতন ও ফি মানি রিসিট)"
              subtitle={`রিসিট নং: ${receipt.receiptNo}`}
            />
            <div className="grid grid-cols-2 gap-3 text-sm text-slate-800">
              <div>শিক্ষার্থী: <strong>{receipt.student?.name}</strong></div>
              <div>Student ID: <strong>{receipt.student?.studentId}</strong></div>
              <div>বিবরণ: <strong>{receipt.title}</strong></div>
              <div>পরিশোধিত: <strong className="text-emerald-700">{receipt.paidAmount} টাকা</strong></div>
              <div>মাধ্যম: <strong>{receipt.paymentMethod || "BKASH"}</strong></div>
              <div>TrxID: <strong>{receipt.trxId || "—"}</strong></div>
            </div>
            <SchoolPrintSignature leftLabel="হিসাবরক্ষক" />
            <div className="flex justify-end gap-2 print:hidden pt-2">
              <button
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl bg-[#772B91] text-white text-xs font-bold flex items-center gap-2"
              >
                <FaPrint /> প্রিন্ট / PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
