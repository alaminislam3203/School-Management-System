"use client";

import React from "react";
import QrCodeBox from "@/components/common/QrCodeBox";

interface PrintableApplicantsCopyProps {
  app: any;
  id?: string;
}

export default function PrintableApplicantsCopy({
  app,
  id = "printableArea",
}: PrintableApplicantsCopyProps) {
  if (!app) return null;

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://www.ncasn.com";
  const verifyUrl = `${origin}/verify/admission?appNo=${encodeURIComponent(
    app.applicationNo
  )}&type=applicant`;
  const docs = (app.documentUrls && typeof app.documentUrls === "object"
    ? app.documentUrls
    : {}) as Record<string, any>;

  const appliedAt = app.createdAt
    ? new Date(app.createdAt).toLocaleString("bn-BD")
    : "—";
  const printedAt = new Date().toLocaleString("bn-BD");

  return (
    <div
      id={id}
      className="relative bg-white text-slate-900 border-2 border-slate-700 p-5 sm:p-7 rounded-sm space-y-4 overflow-hidden"
    >
      {/* Subtle Centered Watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] z-0">
        <img
          src="/logo.png"
          alt=""
          className="w-72 h-72 object-contain"
        />
      </div>

      <div className="relative z-10 space-y-4">
        {/* Top Header (GSA Style) */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="নীলফামারী ক্যাডেট একাডেমি"
              className="w-12 h-12 object-contain shrink-0"
            />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#772B91] leading-tight">
                নীলফামারী ক্যাডেট একাডেমি
              </h2>
              <p className="text-[11px] text-slate-600">
                আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী সদর • স্থাপিত: ২০১৯
              </p>
            </div>
          </div>
          <div className="border border-slate-400 bg-slate-100 px-3 py-1.5 text-center rounded-sm shrink-0">
            <div className="text-[11px] font-extrabold text-slate-800">
              Applicant&apos;s Copy
            </div>
            <div className="text-[10px] text-slate-500">আবেদনকারীর কপি</div>
          </div>
        </div>

        {/* Title Banner */}
        <div className="text-center">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            অনলাইন ভর্তি আবেদন কপি — {app.academicYear || new Date().getFullYear()}
          </h3>
        </div>

        {/* Top Summary Table */}
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <tbody>
            <tr>
              <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold w-28">
                Application ID
              </td>
              <td className="border border-slate-400 px-2.5 py-1.5 font-extrabold text-[#772B91] text-sm">
                {app.applicationNo}
              </td>
              <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold w-24">
                Exam Roll
              </td>
              <td className="border border-slate-400 px-2.5 py-1.5 font-bold">
                {app.examRoll || "আবেদন শেষে প্রকাশিত হবে"}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                Class (শ্রেণি)
              </td>
              <td className="border border-slate-400 px-2.5 py-1.5 font-semibold">
                শ্রেণি {app.applyingClass}
              </td>
              <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                Shift / Group
              </td>
              <td className="border border-slate-400 px-2.5 py-1.5">
                {docs.shift || "প্রভাতী / দিবা"} {docs.group ? `(${docs.group})` : ""}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Applicant Details Table + Photo */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch">
          <table className="flex-1 border-collapse border border-slate-400 text-xs">
            <tbody>
              <tr>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold w-36">
                  শিক্ষার্থীর নাম
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5 font-bold" colSpan={3}>
                  {app.studentName} {app.studentNameBn ? `(${app.studentNameBn})` : ""}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  পিতার নাম
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5">
                  {app.fatherName || "—"}
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold w-24">
                  NID
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5">
                  {docs.fatherNid || app.guardianNid || "—"}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  মাতার নাম
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5">
                  {app.motherName || "—"}
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  NID
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5">
                  {docs.motherNid || "—"}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  জন্ম তারিখ
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5">
                  {app.dateOfBirth || "—"}
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  জন্ম নিবন্ধন
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5">
                  {docs.birthRegNo || "—"}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  মোবাইল নম্বর
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5 font-semibold">
                  {app.guardianPhone}
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  জাতীয়তা
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5">
                  {docs.nationality || "বাংলাদেশি"}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  লিঙ্গ / রক্তের গ্রুপ
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5">
                  {app.gender || "—"} / {app.bloodGroup || "—"}
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  ধর্ম
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5">
                  {app.religion || "—"}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  পূর্বের বিদ্যালয়
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5" colSpan={3}>
                  {app.previousSchool || "—"}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  বর্তমান ঠিকানা
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5" colSpan={3}>
                  {app.address || "—"}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2.5 py-1.5 bg-slate-50 font-bold">
                  স্থায়ী ঠিকানা
                </td>
                <td className="border border-slate-400 px-2.5 py-1.5" colSpan={3}>
                  {docs.permanentAddress || app.address || "—"}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Right Photo Box */}
          <div className="w-28 shrink-0 border border-slate-400 p-1.5 flex flex-col items-center justify-center bg-slate-50">
            {app.photoUrl ? (
              <img
                src={app.photoUrl}
                alt={app.studentName}
                className="w-24 h-28 object-cover border border-slate-300"
              />
            ) : (
              <div className="w-24 h-28 border border-dashed border-slate-400 flex items-center justify-center text-[10px] text-slate-400 text-center">
                পাসপোর্ট ছবি
              </div>
            )}
          </div>
        </div>

        {/* Declaration & Timestamps */}
        <div className="border border-slate-400 text-[11px]">
          <div className="p-2 border-b border-slate-400 text-slate-700">
            <strong>অঙ্গীকারনামা (Declaration):</strong> আমি ঘোষণা করছি যে, এই আবেদনপত্রে প্রদত্ত সকল তথ্য সঠিক ও নির্ভুল। কোনো তথ্য মিথ্যা প্রমাণিত হলে আবেদন/ভর্তি বাতিল বলে গণ্য হবে।
          </div>
          <div className="grid grid-cols-2 divide-x divide-slate-400 bg-slate-50">
            <div className="px-2.5 py-1">
              <strong>Applied On:</strong> {appliedAt}
            </div>
            <div className="px-2.5 py-1">
              <strong>Printed On:</strong> {printedAt}
            </div>
          </div>
        </div>

        {/* Bottom QR Code & Payment Instructions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-1 border-t border-slate-300">
          <QrCodeBox
            value={verifyUrl}
            size={92}
            label="যাচাই করতে স্ক্যান করুন"
          />
          <div className="text-[11px] text-slate-700 space-y-1 leading-relaxed flex-1">
            <p className="font-bold text-[#772B91]">
              ভর্তি ফি: {app.feeAmount || 500} টাকা | পেমেন্ট স্ট্যাটাস:{" "}
              <span className={app.feePaid ? "text-emerald-700" : "text-rose-600"}>
                {app.feePaid
                  ? `পরিশোধিত (রিসিট: ${app.receiptNo || "—"})`
                  : app.trxId
                  ? `যাচাইয়ের অপেক্ষায় (TrxID: ${app.trxId})`
                  : "বকেয়া (UNPAID)"}
              </span>
            </p>
            <p>
              <strong>১ম ধাপ:</strong> bKash / Nagad / Rocket / Upay এর মাধ্যমে <strong>01723464173</strong> নম্বরে {app.feeAmount || 500} টাকা Send Money করুন।
            </p>
            <p>
              <strong>২য় ধাপ:</strong> ওয়েবসাইটের <strong>/admission/makePayment</strong> পেজে গিয়ে আপনার Application ID (<strong>{app.applicationNo}</strong>) ও TrxID জমা দিন।
            </p>
            <p>
              <strong>৩য় ধাপ:</strong> অ্যাডমিন অনুমোদনের পর একই পেজ থেকে মানি রিসিট ও প্রবেশপত্র ডাউনলোড করতে পারবেন।
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-300 pt-2">
          <span>© {new Date().getFullYear()} নীলফামারী ক্যাডেট একাডেমি, নীলফামারী।</span>
          <span>অনলাইন ভেরিফিকেশন সিস্টেম</span>
        </div>
      </div>
    </div>
  );
}
