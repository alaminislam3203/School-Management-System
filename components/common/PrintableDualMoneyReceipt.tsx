"use client";

import React from "react";
import QrCodeBox from "@/components/common/QrCodeBox";

export interface DualReceiptItem {
  description: string;
  amount: number;
  discount?: number;
  paid: number;
}

export interface DualReceiptData {
  receiptNo: string;
  date: string;
  studentName: string;
  studentId: string;
  className: string;
  purposeAndMethod: string;
  items: DualReceiptItem[];
  totalPaid: number;
  collectedBy?: string;
  verifyUrl?: string;
  paidStampText?: string;
}

function numberToBengaliWords(num: number): string {
  const n = Math.floor(Math.max(0, num));
  if (n === 0) return "শূন্য টাকা মাত্র";

  const ones = [
    "", "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়",
    "দশ", "এগারো", "বারো", "তেরো", "চৌদ্দ", "পনেরো", "ষোল", "সতেরো", "আঠারো", "উনিশ",
    "বিশ", "একুশ", "বাইশ", "তেইশ", "চব্বিশ", "পঁচিশ", "ছাব্বিশ", "সাতাশ", "আটাশ", "ঊনত্রিশ",
    "ত্রিশ", "একত্রিশ", "বত্রিশ", "তেত্রিশ", "চৌত্রিশ", "পঁয়ত্রিশ", "ছত্রিশ", "সাঁইত্রিশ", "আটত্রিশ", "ঊনচল্লিশ",
    "চল্লিশ", "একচল্লিশ", "বিয়াল্লিশ", "তেতাল্লিশ", "চুয়াল্লিশ", "পঁয়তাল্লিশ", "ছেচল্লিশ", "সাতচল্লিশ", "আটচল্লিশ", "ঊনপঞ্চাশ",
    "পঞ্চাশ", "একান্ন", "বায়ান্ন", "তিপ্পান্ন", "চুয়ান্ন", "পঞ্চান্ন", "ছাপ্পান্ন", "সাতান্ন", "আটান্ন", "ঊনষাট",
    "ষাট", "একষট্টি", "বাষট্টি", "তেষট্টি", "চৌষট্টি", "পঁয়ষট্টি", "ছেষট্টি", "সাতষট্টি", "আটষট্টি", "ঊনসত্তর",
    "সত্তর", "একাত্তর", "বাহাত্তর", "তিয়াত্তর", "চুয়াত্তর", "পঁচাত্তর", "ছিয়াত্তর", "সাতাত্তর", "আটাত্তর", "ঊনআশি",
    "আশি", "একাশি", "বিরাশি", "তিরাশি", "চুরাশি", "পঁচাশি", "ছিয়াশি", "সাতাশি", "আটাশি", "ঊননব্বই",
    "নব্বই", "একানব্বই", "বিরানব্বই", "তিরানব্বই", "চুরানব্বই", "পঁচানব্বই", "ছিয়ানব্বই", "সাতানব্বই", "আটানব্বই", "নিরানব্বই",
  ];

  const parts: string[] = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const hundred = Math.floor((n % 1000) / 100);
  const rem = n % 100;

  if (crore > 0) parts.push(`${ones[crore] || crore} কোটি`);
  if (lakh > 0) parts.push(`${ones[lakh] || lakh} লক্ষ`);
  if (thousand > 0) parts.push(`${ones[thousand] || thousand} হাজার`);
  if (hundred > 0) parts.push(`${ones[hundred]} শত`);
  if (rem > 0) parts.push(ones[rem]);

  return `${parts.join(" ")} টাকা মাত্র`;
}

function SingleReceiptHalf({
  data,
  copyLabel,
}: {
  data: DualReceiptData;
  copyLabel: string;
}) {
  const printedNow = new Date().toLocaleString("bn-BD");

  return (
    <div className="relative border border-slate-400 bg-white text-slate-900 p-4 rounded-sm overflow-hidden">
      {/* Faint Centered Watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] z-0">
        <img src="/logo.png" alt="" className="w-44 h-44 object-contain" />
      </div>

      <div className="relative z-10 space-y-2.5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#772B91] pb-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="নীলফামারী ক্যাডেট একাডেমি"
              className="w-10 h-10 object-contain shrink-0"
            />
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#772B91] leading-tight">
                নীলফামারী ক্যাডেট একাডেমি
              </h3>
              <p className="text-[10px] text-slate-600">
                আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী • স্থাপিত: ২০১৯ • ০১৭২৩৪৬৪১৭৩
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs sm:text-sm font-extrabold text-slate-900">
              টাকার রসিদ
            </div>
            <span className="inline-block px-2.5 py-0.5 rounded-sm bg-[#772B91] text-white text-[10px] font-bold mt-0.5">
              {copyLabel}
            </span>
          </div>
        </div>

        {/* Info Grid */}
        <table className="w-full border-collapse border border-slate-300 text-[11px]">
          <tbody>
            <tr>
              <td className="border border-slate-300 px-2 py-1 bg-slate-50 font-semibold w-20">
                রসিদ নং
              </td>
              <td className="border border-slate-300 px-2 py-1 font-bold text-[#772B91]">
                {data.receiptNo}
              </td>
              <td className="border border-slate-300 px-2 py-1 bg-slate-50 font-semibold w-24">
                তারিখ
              </td>
              <td className="border border-slate-300 px-2 py-1 font-semibold">
                {data.date}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-2 py-1 bg-slate-50 font-semibold">
                শিক্ষার্থী
              </td>
              <td className="border border-slate-300 px-2 py-1 font-bold">
                {data.studentName}
              </td>
              <td className="border border-slate-300 px-2 py-1 bg-slate-50 font-semibold">
                আইডি
              </td>
              <td className="border border-slate-300 px-2 py-1 font-bold">
                {data.studentId}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-2 py-1 bg-slate-50 font-semibold">
                শ্রেণি
              </td>
              <td className="border border-slate-300 px-2 py-1">
                {data.className}
              </td>
              <td className="border border-slate-300 px-2 py-1 bg-slate-50 font-semibold">
                বাবদ · মাধ্যম
              </td>
              <td className="border border-slate-300 px-2 py-1">
                {data.purposeAndMethod}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Fee Breakdown Table */}
        <table className="w-full border-collapse border border-slate-300 text-[11px]">
          <thead>
            <tr className="bg-slate-100 text-slate-800">
              <th className="border border-slate-300 px-2 py-1 text-left">বিবরণ</th>
              <th className="border border-slate-300 px-2 py-1 text-right w-20">টাকা</th>
              <th className="border border-slate-300 px-2 py-1 text-right w-16">ছাড়</th>
              <th className="border border-slate-300 px-2 py-1 text-right w-20">জমা</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, idx) => (
              <tr key={idx}>
                <td className="border border-slate-300 px-2 py-1 font-medium">
                  {item.description}
                </td>
                <td className="border border-slate-300 px-2 py-1 text-right">
                  {item.amount.toLocaleString("en-IN")}.০০
                </td>
                <td className="border border-slate-300 px-2 py-1 text-right">
                  {item.discount ? `${item.discount.toLocaleString("en-IN")}.০০` : "—"}
                </td>
                <td className="border border-slate-300 px-2 py-1 text-right font-semibold">
                  {item.paid.toLocaleString("en-IN")}.০০
                </td>
              </tr>
            ))}
            <tr className="bg-[#772B91] text-white font-bold">
              <td colSpan={3} className="border border-[#772B91] px-2 py-1 text-right">
                মোট জমা (টাকা)
              </td>
              <td className="border border-[#772B91] px-2 py-1 text-right">
                {data.totalPaid.toLocaleString("en-IN")}.০০
              </td>
            </tr>
          </tbody>
        </table>

        {/* In Words + Stamp + QR */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 border-l-4 border-[#772B91] bg-slate-50 px-2.5 py-1 text-[11px] text-slate-800">
            <strong>কথায়:</strong> {numberToBengaliWords(data.totalPaid)}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {/* Circular PAID Stamp */}
            <div className="w-16 h-16 rounded-full border-2 border-[#772B91] flex flex-col items-center justify-center text-center -rotate-12 bg-white/90">
              <span className="text-[7px] font-bold text-[#772B91] leading-none">
                নীলফামারী ক্যাডেট
              </span>
              <span className="text-[10px] font-extrabold text-[#772B91] border-y border-[#772B91] px-1 my-0.5 leading-tight">
                {data.paidStampText || "পরিশোধিত"}
              </span>
              <span className="text-[7px] text-slate-600 leading-none">
                {data.date}
              </span>
            </div>
            {data.verifyUrl && (
              <QrCodeBox value={data.verifyUrl} size={56} />
            )}
          </div>
        </div>

        {/* Signatures */}
        <div className="pt-4 flex justify-between items-end text-[10px] font-bold text-slate-700">
          <div className="w-40 border-t border-slate-500 pt-0.5 text-center">
            গ্রহণকারী {data.collectedBy ? `(${data.collectedBy})` : "(হিসাবরক্ষক)"}
          </div>
          <div className="w-36 border-t border-slate-500 pt-0.5 text-center">
            অভিভাবক
          </div>
        </div>
        <div className="text-center text-[9px] text-slate-400">
          মুদ্রণ: {printedNow} • নীলফামারী ক্যাডেট একাডেমি ডিজিটাল রসিদ
        </div>
      </div>
    </div>
  );
}

export default function PrintableDualMoneyReceipt({
  data,
  id = "printableArea",
}: {
  data: DualReceiptData;
  id?: string;
}) {
  return (
    <div id={id} className="space-y-3 bg-white">
      <SingleReceiptHalf data={data} copyLabel="স্কুল / অফিস কপি" />
      <div className="border-t-2 border-dashed border-slate-400 relative text-center my-1">
        <span className="bg-white px-2 text-[9px] text-slate-500 -top-2 relative">
          ✂ এখান থেকে কাটুন
        </span>
      </div>
      <SingleReceiptHalf data={data} copyLabel="শিক্ষার্থী কপি" />
    </div>
  );
}
