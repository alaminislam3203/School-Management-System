"use client";

import React from "react";
import QrCodeBox from "@/components/common/QrCodeBox";

interface PrintableAdmissionFormProps {
  app?: any; // If omitted, renders a clean Blank Office Admission Form
  id?: string;
}

export default function PrintableAdmissionForm({
  app,
  id = "printableArea",
}: PrintableAdmissionFormProps) {
  const isFilled = Boolean(app);
  const docs = (app?.documentUrls && typeof app.documentUrls === "object"
    ? app.documentUrls
    : {}) as Record<string, any>;

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://www.ncasn.com";
  const verifyUrl = isFilled
    ? `${origin}/verify/admission?appNo=${encodeURIComponent(
        app.applicationNo
      )}&type=form`
    : `${origin}/admission`;

  const FieldLine = ({
    label,
    value,
    className = "",
  }: {
    label: string;
    value?: string | number | null;
    className?: string;
  }) => (
    <div className={`flex items-baseline gap-1.5 text-[11px] ${className}`}>
      <span className="font-semibold text-slate-700 shrink-0">{label}:</span>
      <span className="flex-1 border-b border-dotted border-slate-400 min-h-[16px] px-1 font-medium text-slate-900">
        {value ? String(value) : ""}
      </span>
    </div>
  );

  return (
    <div
      id={id}
      className="relative bg-white text-slate-900 border-2 border-slate-800 p-5 sm:p-6 rounded-sm space-y-3 overflow-hidden"
    >
      {/* Centered Watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] z-0">
        <img src="/logo.png" alt="" className="w-80 h-80 object-contain" />
      </div>

      <div className="relative z-10 space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-400 pb-2.5">
          <img
            src="/logo.png"
            alt="নীলফামারী ক্যাডেট একাডেমি"
            className="w-14 h-14 object-contain shrink-0"
          />
          <div className="text-center flex-1">
            <h2 className="text-lg font-extrabold text-[#772B91] leading-tight">
              নীলফামারী ক্যাডেট একাডেমি
            </h2>
            <p className="text-xs font-bold text-slate-700">
              Nilphamari Cadet Academy
            </p>
            <p className="text-[10px] text-slate-500">
              আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী সদর • স্থাপিত: ২০১৯ • মোবাইল: ০১৭২৩৪৬৪১৭৩
            </p>
          </div>
          <div className="w-20 h-24 border border-dashed border-slate-400 flex items-center justify-center text-[9px] text-slate-400 text-center p-1 shrink-0 bg-slate-50">
            {app?.photoUrl ? (
              <img
                src={app.photoUrl}
                alt={app.studentName}
                className="w-full h-full object-cover"
              />
            ) : (
              "পাসপোর্ট সাইজের ছবি"
            )}
          </div>
        </div>

        {/* Form Badge */}
        <div className="text-center space-y-1">
          <span className="inline-block px-5 py-0.5 rounded bg-[#772B91] text-white text-xs font-extrabold">
            ভর্তি ফরম
          </span>
          <div>
            <span className="inline-block px-2.5 py-0.5 border border-slate-400 text-[10px] font-bold text-slate-700">
              অফিস কপি
            </span>
          </div>
        </div>

        <div className="flex justify-between text-[11px] font-semibold text-slate-700">
          <span>
            ফরম নং / আইডি:{" "}
            <strong className="text-[#772B91]">
              {app?.applicationNo || "......................................"}
            </strong>
          </span>
          <span>
            ভর্তির তারিখ:{" "}
            <strong>
              {app?.createdAt
                ? new Date(app.createdAt).toLocaleDateString("bn-BD")
                : "........................"}
            </strong>
          </span>
        </div>

        {/* Section 1: Student Info */}
        <div className="space-y-1.5">
          <div className="bg-slate-100 border-l-4 border-[#772B91] px-2 py-0.5 text-xs font-extrabold text-slate-800">
            শিক্ষার্থীর তথ্য
          </div>
          <FieldLine label="নাম (বাংলায়)" value={app?.studentNameBn} />
          <FieldLine label="নাম (ইংরেজিতে)" value={app?.studentName} />
          <div className="grid grid-cols-3 gap-3">
            <FieldLine label="লিঙ্গ" value={app?.gender} />
            <FieldLine label="জন্মতারিখ" value={app?.dateOfBirth} />
            <FieldLine label="রক্তের গ্রুপ" value={app?.bloodGroup} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FieldLine label="ধর্ম" value={app?.religion} />
            <FieldLine label="জন্ম নিবন্ধন নং" value={docs.birthRegNo} />
            <FieldLine label="শিক্ষার্থীর মোবাইল" value={docs.studentPhone || app?.guardianPhone} />
          </div>
          <FieldLine label="আগের বিদ্যালয়ের নাম" value={app?.previousSchool} />
        </div>

        {/* Section 2: Guardian Info */}
        <div className="space-y-1.5">
          <div className="bg-slate-100 border-l-4 border-[#772B91] px-2 py-0.5 text-xs font-extrabold text-slate-800">
            অভিভাবকের তথ্য
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FieldLine label="পিতার নাম" value={app?.fatherName} />
            <FieldLine label="পিতার NID" value={docs.fatherNid} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FieldLine label="মাতার নাম" value={app?.motherName} />
            <FieldLine label="মাতার NID" value={docs.motherNid} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FieldLine label="অভিভাবকের নাম ও সম্পর্ক" value={app?.guardianName} />
            <FieldLine label="অভিভাবকের মোবাইল" value={app?.guardianPhone} />
          </div>
          <FieldLine label="বর্তমান ঠিকানা" value={app?.address} />
          <FieldLine label="স্থায়ী ঠিকানা" value={docs.permanentAddress || app?.address} />
        </div>

        {/* Section 3: Admission Info */}
        <div className="space-y-1.5">
          <div className="bg-slate-100 border-l-4 border-[#772B91] px-2 py-0.5 text-xs font-extrabold text-slate-800">
            ভর্তির তথ্য
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FieldLine
              label="ভর্তিচ্ছু শ্রেণি"
              value={app?.applyingClass ? `শ্রেণি ${app.applyingClass}` : ""}
            />
            <FieldLine label="শাখা / বিভাগ" value={docs.group} />
            <FieldLine label="পরীক্ষার রোল" value={app?.examRoll} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FieldLine label="শিফট" value={docs.shift} />
            <FieldLine label="শিক্ষাবর্ষ" value={app?.academicYear} />
            <FieldLine label="স্ট্যাটাস" value={app?.status} />
          </div>
        </div>

        {/* Section 4: Fee & Payment */}
        <div className="space-y-1.5">
          <div className="bg-slate-100 border-l-4 border-[#772B91] px-2 py-0.5 text-xs font-extrabold text-slate-800">
            ফি ও জমা
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FieldLine
              label="ভর্তি ফরম ফি"
              value={app?.feeAmount ? `${app.feeAmount} টাকা` : "৫০০ টাকা"}
            />
            <FieldLine
              label="জমা অবস্থা"
              value={app ? (app.feePaid ? "পরিশোধিত" : "বকেয়া") : ""}
            />
            <FieldLine label="রসিদ নং" value={app?.receiptNo} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FieldLine label="পেমেন্ট মাধ্যম" value={app?.paymentMethod} />
            <FieldLine label="TrxID" value={app?.trxId} />
          </div>
        </div>

        {/* Declaration */}
        <div className="border border-slate-300 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-700 text-center">
          আমি ঘোষণা করছি যে, উপরের সব তথ্য সঠিক। প্রতিষ্ঠানের সব নিয়মকানুন মেনে চলব এবং আমার সন্তানকে মেনে চলতে সহায়তা করব।
        </div>

        {/* Signatures */}
        <div className="pt-6 flex justify-between items-end text-[10px] font-bold text-slate-700">
          <div className="w-32 border-t border-slate-500 pt-1 text-center">
            শিক্ষার্থীর স্বাক্ষর
          </div>
          <div className="w-32 border-t border-slate-500 pt-1 text-center">
            অভিভাবকের স্বাক্ষর
          </div>
          <div className="w-36 border-t border-slate-500 pt-1 text-center">
            প্রতিষ্ঠান প্রধান
          </div>
        </div>

        {/* Dashed Cut Line */}
        <div className="border-t-2 border-dashed border-slate-400 my-2 relative text-center">
          <span className="bg-white px-2 text-[9px] text-slate-500 -top-2 relative">
            ✂ এখান থেকে কেটে শিক্ষার্থীকে দিন
          </span>
        </div>

        {/* Student Copy Tear-off */}
        <div className="border border-slate-600 p-3 rounded-sm flex items-center justify-between gap-3">
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="bg-[#772B91] text-white px-2.5 py-0.5 text-[10px] font-extrabold rounded-sm">
                শিক্ষার্থীর কপি (Student Copy)
              </span>
              <span className="text-[10px] font-bold text-slate-600">
                নীলফামারী ক্যাডেট একাডেমি
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FieldLine label="ফরম নং / আইডি" value={app?.applicationNo} />
              <FieldLine
                label="শ্রেণি ও রোল"
                value={
                  app ? `শ্রেণি ${app.applyingClass} (রোল: ${app.examRoll || "—"})` : ""
                }
              />
            </div>
            <FieldLine label="শিক্ষার্থীর নাম" value={app?.studentName} />
            <div className="grid grid-cols-2 gap-2">
              <FieldLine label="জমা / রসিদ নং" value={app?.receiptNo} />
              <FieldLine
                label="অবস্থা"
                value={app ? (app.feePaid ? "পরিশোধিত" : "বকেয়া") : ""}
              />
            </div>
            <div className="pt-4 flex justify-between text-[10px] font-bold text-slate-700">
              <span className="border-t border-slate-400 pt-0.5 px-3">অভিভাবকের স্বাক্ষর</span>
              <span className="border-t border-slate-400 pt-0.5 px-3">অফিসের স্বাক্ষর ও সিল</span>
            </div>
          </div>
          <QrCodeBox value={verifyUrl} size={76} label="ভেরিফাই QR" />
        </div>
      </div>
    </div>
  );
}
