"use client";

import React from "react";
import QrCodeBox from "@/components/common/QrCodeBox";

export interface AdmitCardStudent {
  applicationNo: string;
  studentName: string;
  studentNameBn?: string | null;
  fatherName?: string | null;
  applyingClass: number | string;
  section?: string | null;
  examRoll?: string | null;
  photoUrl?: string | null;
  examDate?: string | null;
  examVenue?: string | null;
  academicYear?: string | null;
}

interface SingleAdmitCardProps {
  student: AdmitCardStudent;
  examTitle?: string;
  subjects?: string[];
}

const DEFAULT_ADMISSION_SUBJECTS = [
  "১. বাংলা",
  "২. ইংরেজি",
  "৩. গণিত",
  "৪. সাধারণ জ্ঞান ও বুদ্ধিমত্তা",
];

function SingleAdmitCard({
  student,
  examTitle,
  subjects = DEFAULT_ADMISSION_SUBJECTS,
}: SingleAdmitCardProps) {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://www.ncasn.com";
  const verifyUrl = `${origin}/verify/admission?appNo=${encodeURIComponent(
    student.applicationNo
  )}&type=admit`;

  return (
    <div className="relative border-2 border-slate-700 p-1 bg-white">
      <div className="relative border border-slate-500 p-4 space-y-3 overflow-hidden">
        {/* Centered Faint Logo Watermark */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] z-0">
          <img src="/logo.png" alt="" className="w-48 h-48 object-contain" />
        </div>

        <div className="relative z-10 space-y-2.5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <img
              src="/logo.png"
              alt="নীলফামারী ক্যাডেট একাডেমি"
              className="w-12 h-12 object-contain shrink-0"
            />
            <div className="text-center flex-1">
              <h3 className="text-base font-extrabold text-[#772B91] leading-tight">
                নীলফামারী ক্যাডেট একাডেমি
              </h3>
              <p className="text-[10px] text-slate-600">
                আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী সদর • স্থাপিত: ২০১৯
              </p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">
                {examTitle ||
                  `ভর্তি পরীক্ষা — ${student.academicYear || new Date().getFullYear()}`}
              </p>
            </div>
            <div className="w-16 h-20 border border-slate-400 bg-slate-50 flex items-center justify-center text-[9px] text-slate-400 overflow-hidden shrink-0">
              {student.photoUrl ? (
                <img
                  src={student.photoUrl}
                  alt={student.studentName}
                  className="w-full h-full object-cover"
                />
              ) : (
                "Photo"
              )}
            </div>
          </div>

          {/* Admit Card Badge */}
          <div className="text-center">
            <span className="inline-block px-5 py-0.5 rounded bg-[#772B91] text-white text-xs font-extrabold">
              প্রবেশপত্র (ADMIT CARD)
            </span>
          </div>

          {/* Student Info Table */}
          <table className="w-full border-collapse border border-slate-400 text-[11px]">
            <tbody>
              <tr>
                <td className="border border-slate-400 px-2 py-1 bg-slate-50 font-bold w-28">
                  শিক্ষার্থীর নাম
                </td>
                <td className="border border-slate-400 px-2 py-1 font-bold" colSpan={3}>
                  {student.studentName}{" "}
                  {student.studentNameBn ? `(${student.studentNameBn})` : ""}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1 bg-slate-50 font-bold">
                  পিতার নাম
                </td>
                <td className="border border-slate-400 px-2 py-1" colSpan={3}>
                  {student.fatherName || "—"}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1 bg-slate-50 font-bold">
                  শ্রেণি
                </td>
                <td className="border border-slate-400 px-2 py-1 font-semibold">
                  শ্রেণি {student.applyingClass}
                </td>
                <td className="border border-slate-400 px-2 py-1 bg-slate-50 font-bold w-24">
                  শাখা
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  {student.section || "ক (সাধারণ)"}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1 bg-slate-50 font-bold">
                  পরীক্ষার রোল
                </td>
                <td className="border border-slate-400 px-2 py-1 font-extrabold text-[#772B91]">
                  {student.examRoll || "—"}
                </td>
                <td className="border border-slate-400 px-2 py-1 bg-slate-50 font-bold">
                  আবেদন আইডি
                </td>
                <td className="border border-slate-400 px-2 py-1 font-bold">
                  {student.applicationNo}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1 bg-slate-50 font-bold">
                  পরীক্ষার তারিখ
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  {student.examDate || "শীঘ্রই জানানো হবে"}
                </td>
                <td className="border border-slate-400 px-2 py-1 bg-slate-50 font-bold">
                  কেন্দ্র
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  {student.examVenue || "মূল ক্যাম্পাস, নীলফামারী"}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Subjects Box */}
          <div className="border border-slate-400 p-2 text-[10px]">
            <div className="font-bold text-slate-800 mb-1">
              পরীক্ষার বিষয়সমূহ:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-slate-700">
              {subjects.map((sub, i) => (
                <div key={i}>{sub}</div>
              ))}
            </div>
          </div>

          {/* Instructions + QR + Signatures */}
          <div className="flex items-end justify-between gap-3 pt-1">
            <div className="flex-1 text-[10px] text-slate-700 space-y-0.5">
              <div className="font-bold text-slate-900">
                পরীক্ষার্থীর জন্য নির্দেশনা:
              </div>
              <div>১. পরীক্ষা শুরুর অন্তত ১৫ মিনিট আগে হলে আসন গ্রহণ করতে হবে।</div>
              <div>২. প্রতিটি পরীক্ষায় এই প্রবেশপত্র সাথে আনা বাধ্যতামূলক।</div>
              <div>৩. মোবাইল ফোন বা কোনো ইলেকট্রনিক ডিভাইস সাথে আনা যাবে না।</div>
              <div>৪. অসদুপায় অবলম্বন করলে পরীক্ষা বাতিল বলে গণ্য হবে।</div>
            </div>
            <QrCodeBox value={verifyUrl} size={64} label="ভেরিফাই QR" />
          </div>

          <div className="pt-5 flex justify-between items-end text-[10px] font-bold text-slate-700">
            <div className="w-32 border-t border-slate-500 pt-0.5 text-center">
              পরীক্ষক / শ্রেণি শিক্ষক
            </div>
            <div className="w-36 border-t border-slate-500 pt-0.5 text-center">
              প্রতিষ্ঠান প্রধান
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PrintableAdmitCard2UpProps {
  students: AdmitCardStudent[];
  examTitle?: string;
  subjects?: string[];
  id?: string;
}

export default function PrintableAdmitCard2Up({
  students,
  examTitle,
  subjects,
  id = "printableArea",
}: PrintableAdmitCard2UpProps) {
  if (!students || students.length === 0) return null;

  // Group into pairs of 2 per A4 page
  const pages: AdmitCardStudent[][] = [];
  for (let i = 0; i < students.length; i += 2) {
    pages.push(students.slice(i, i + 2));
  }

  return (
    <div id={id} className="space-y-6">
      {pages.map((pair, pageIndex) => (
        <div
          key={pageIndex}
          className={`space-y-5 ${
            pageIndex < pages.length - 1 ? "break-after-page" : ""
          }`}
        >
          {pair.map((student) => (
            <SingleAdmitCard
              key={student.applicationNo}
              student={student}
              examTitle={examTitle}
              subjects={subjects}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
