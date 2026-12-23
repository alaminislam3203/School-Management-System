"use client";

import React from "react";

export interface DueListRow {
  roll: string | number;
  name: string;
  studentId: string;
  phone: string;
  billCount: number;
  fromMonth: string;
  dueAmount: number;
}

interface PrintableDueListReportProps {
  title?: string;
  subtitle?: string;
  rows: DueListRow[];
  id?: string;
}

export default function PrintableDueListReport({
  title = "বকেয়ার তালিকা",
  subtitle = "সকল শ্রেণি ও শাখা",
  rows,
  id = "dueListPrintArea",
}: PrintableDueListReportProps) {
  const totalCount = rows.length;
  const totalDue = rows.reduce((acc, r) => acc + r.dueAmount, 0);
  const avgDue = totalCount > 0 ? Math.round((totalDue / totalCount) * 100) / 100 : 0;
  const totalBills = rows.reduce((acc, r) => acc + r.billCount, 0);
  const todayStr = new Date().toLocaleDateString("bn-BD");
  const printedNow = new Date().toLocaleString("bn-BD");

  return (
    <div
      id={id}
      className="bg-white text-slate-900 border border-slate-300 p-6 rounded-sm space-y-4"
    >
      {/* School Header */}
      <div className="flex items-center justify-between gap-4 border-b-2 border-[#772B91] pb-3">
        <img
          src="/logo.png"
          alt="নীলফামারী ক্যাডেট একাডেমি"
          className="w-12 h-12 object-contain shrink-0"
        />
        <div className="text-center flex-1">
          <h2 className="text-lg font-extrabold text-[#772B91] leading-tight">
            নীলফামারী ক্যাডেট একাডেমি
          </h2>
          <p className="text-xs font-bold text-slate-700">
            NILPHAMARI CADET ACADEMY
          </p>
          <p className="text-[11px] text-slate-500">
            আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী সদর • মোবাইল: ০১৭২৩৪৬৪১৭৩ • স্থাপিত: ২০১৯
          </p>
        </div>
        <div className="w-12 shrink-0" />
      </div>

      {/* Report Title */}
      <div className="text-center space-y-1">
        <span className="inline-block px-5 py-1 rounded bg-[#772B91] text-white text-xs font-extrabold">
          {title}
        </span>
        <div className="text-xs font-bold text-slate-700">{subtitle}</div>
        <div className="text-[11px] text-slate-500">
          যেদিনের হিসাব: {todayStr}
        </div>
      </div>

      {/* 3 KPI Summary Boxes */}
      <div className="grid grid-cols-3 gap-3">
        <div className="border border-slate-300 rounded-sm p-2.5 bg-slate-50">
          <div className="text-[10px] text-slate-500 font-semibold">
            যাদের বকেয়া আছে
          </div>
          <div className="text-base font-extrabold text-slate-900">
            {totalCount} জন
          </div>
        </div>
        <div className="border border-slate-300 rounded-sm p-2.5 bg-slate-50">
          <div className="text-[10px] text-slate-500 font-semibold">
            মোট বকেয়া
          </div>
          <div className="text-base font-extrabold text-rose-700">
            ৳{totalDue.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="border border-slate-300 rounded-sm p-2.5 bg-slate-50">
          <div className="text-[10px] text-slate-500 font-semibold">
            গড় বকেয়া
          </div>
          <div className="text-base font-extrabold text-[#772B91]">
            ৳{avgDue.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="text-xs font-bold text-slate-800">
        {subtitle} — {totalCount} জন
      </div>
      <table className="w-full border-collapse border border-slate-300 text-[11px]">
        <thead>
          <tr className="bg-slate-100 text-slate-800">
            <th className="border border-slate-300 px-2 py-1.5 text-center w-12">রোল</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">নাম</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">আইডি</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">অভিভাবকের মোবাইল</th>
            <th className="border border-slate-300 px-2 py-1.5 text-center w-12">বিল</th>
            <th className="border border-slate-300 px-2 py-1.5 text-left">যে মাস থেকে / বিবরণ</th>
            <th className="border border-slate-300 px-2 py-1.5 text-right w-24">বকেয়া</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={7}
                className="border border-slate-300 px-3 py-6 text-center text-slate-500"
              >
                কোনো বকেয়া পাওয়া যায়নি
              </td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr key={`${r.studentId}-${i}`}>
                <td className="border border-slate-300 px-2 py-1 text-center font-bold">
                  {r.roll || "—"}
                </td>
                <td className="border border-slate-300 px-2 py-1 font-semibold">
                  {r.name}
                </td>
                <td className="border border-slate-300 px-2 py-1 font-mono text-[10px]">
                  {r.studentId}
                </td>
                <td className="border border-slate-300 px-2 py-1">{r.phone}</td>
                <td className="border border-slate-300 px-2 py-1 text-center">
                  {r.billCount}
                </td>
                <td className="border border-slate-300 px-2 py-1">{r.fromMonth}</td>
                <td className="border border-slate-300 px-2 py-1 text-right font-bold text-rose-700">
                  {r.dueAmount.toLocaleString("en-IN")} ৳
                </td>
              </tr>
            ))
          )}
          {rows.length > 0 && (
            <tr className="bg-slate-100 font-extrabold text-slate-900">
              <td colSpan={4} className="border border-slate-300 px-2 py-1.5">
                মোট
              </td>
              <td className="border border-slate-300 px-2 py-1.5 text-center">
                {totalBills}
              </td>
              <td className="border border-slate-300 px-2 py-1.5" />
              <td className="border border-slate-300 px-2 py-1.5 text-right text-rose-700">
                {totalDue.toLocaleString("en-IN")} ৳
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <p className="text-[10px] text-slate-500">
        সব বছরের বকেয়া বিল ধরে — ছাড় ও মওকুফ বাদ দিয়ে যা জমা হয়নি।
      </p>

      {/* Signatures */}
      <div className="pt-8 flex justify-between items-end text-[11px] font-bold text-slate-700">
        <div className="w-36 border-t border-slate-500 pt-1 text-center">
          হিসাবরক্ষক
        </div>
        <div className="w-40 border-t border-slate-500 pt-1 text-center">
          প্রতিষ্ঠান প্রধান
        </div>
      </div>
      <div className="text-center text-[9px] text-slate-400">
        প্রিন্ট: {printedNow} • নীলফামারী ক্যাডেট একাডেমি
      </div>
    </div>
  );
}
