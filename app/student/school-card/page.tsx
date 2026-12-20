"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import SchoolPrintHeader, { SchoolPrintSignature } from "@/components/common/SchoolPrintHeader";
import { FaIdCard, FaPrint, FaMoneyBillWave, FaAward } from "react-icons/fa6";

export default function StudentSchoolCardPage() {
  const [data, setData] = useState<{ student: any; exams: any[] } | null>(null);
  const [qrUrl, setQrUrl] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/school/student-portal")
      .then((r) => r.json())
      .then(async (d) => {
        setData(d);
        if (d?.student) {
          const url = await QRCode.toDataURL(
            JSON.stringify({
              id: d.student.studentId,
              name: d.student.name,
              class: d.student.classGrade,
              roll: d.student.rollNumber,
            }),
            { width: 120, margin: 1 }
          );
          setQrUrl(url);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-500">লোড হচ্ছে...</div>;
  }

  if (!data?.student) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center text-slate-600">
        আপনার অ্যাকাউন্টের সাথে কোনো স্কুল শিক্ষার্থী প্রোফাইল যুক্ত নেই।
      </div>
    );
  }

  const s = data.student;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 print:hidden">
        <div>
          <h1 className="text-xl font-extrabold text-[#772B91] flex items-center gap-2">
            <FaIdCard /> আমার স্কুল আইডি কার্ড, ফি ও ফলাফল
          </h1>
          <p className="text-sm text-slate-500">
            নীলফামারী ক্যাডেট একাডেমি — স্টুডেন্ট পোর্টাল
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-sm font-bold flex items-center gap-2"
        >
          <FaPrint /> প্রিন্ট / PDF
        </button>
      </div>

      {/* QR ID Card */}
      <div className="bg-white rounded-2xl border-2 border-[#772B91] p-6 max-w-md space-y-4">
        <SchoolPrintHeader
          documentTitle={`STUDENT ID CARD (${s.academicYear})`}
          compact
        />
        <div className="flex items-center gap-4 text-sm">
          <div className="flex-1 space-y-1">
            <div className="font-bold text-base">{s.name}</div>
            <div>ID: <strong>{s.studentId}</strong></div>
            <div>শ্রেণি: <strong>{s.classGrade} ({s.section})</strong></div>
            <div>রোল: <strong>{s.rollNumber}</strong></div>
            <div>মোবাইল: <strong>{s.guardianPhone}</strong></div>
          </div>
          {qrUrl && <img src={qrUrl} alt="QR" className="w-24 h-24" />}
        </div>
        <SchoolPrintSignature leftLabel="শ্রেণি শিক্ষক" />
      </div>

      {/* Fee Invoices */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <h3 className="font-bold text-[#772B91] flex items-center gap-2">
          <FaMoneyBillWave /> আমার বেতন ও ফি রিসিট
        </h3>
        {(!s.feeInvoices || s.feeInvoices.length === 0) ? (
          <p className="text-sm text-slate-500">কোনো ফি রিসিট পাওয়া যায়নি।</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-2">রিসিট নং</th>
                <th className="p-2">বিবরণ</th>
                <th className="p-2">পরিশোধিত</th>
                <th className="p-2">বকেয়া</th>
                <th className="p-2">স্ট্যাটাস</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {s.feeInvoices.map((inv: any) => (
                <tr key={inv.id}>
                  <td className="p-2 font-bold">{inv.receiptNo}</td>
                  <td className="p-2">{inv.title}</td>
                  <td className="p-2">{inv.paidAmount}৳</td>
                  <td className="p-2">{inv.dueAmount}৳</td>
                  <td className="p-2 font-bold">{inv.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Published Exam Results */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <h3 className="font-bold text-[#772B91] flex items-center gap-2">
          <FaAward /> পরীক্ষার ফলাফল ও মার্কশিট
        </h3>
        {data.exams.filter((e) => e.isPublished).length === 0 ? (
          <p className="text-sm text-slate-500">এখনও কোনো প্রকাশিত ফলাফল নেই।</p>
        ) : (
          data.exams
            .filter((e) => e.isPublished)
            .map((ex) => (
              <div key={ex.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold">{ex.title}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {ex.marks.map((m: any) => (
                    <div key={m.id} className="p-2 rounded bg-slate-50 border">
                      <div className="font-semibold">{m.subjectName}</div>
                      <div>{m.totalObtained}/{m.fullMarks} ({m.grade})</div>
                    </div>
                  ))}
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
}
