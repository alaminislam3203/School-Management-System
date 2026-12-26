import React from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { FaCircleCheck, FaCircleXmark, FaIdCard, FaArrowLeft } from "react-icons/fa6";

export const dynamic = "force-dynamic";

export default async function VerifyIdCardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const id = String(sp.id || "").trim();
  const role = String(sp.role || "student").toLowerCase();
  const fallbackName = String(sp.name || "—");
  const fallbackCls = String(sp.cls || "—");
  const fallbackValid = String(sp.valid || "31 Dec 2026");

  let studentRecord: any = null;
  let teacherRecord: any = null;

  if (id) {
    if (role === "teacher") {
      teacherRecord = await prisma.schoolTeacher
        .findFirst({
          where: { OR: [{ teacherId: id }, { id }] },
        })
        .catch(() => null);
    } else {
      studentRecord = await prisma.schoolStudent
        .findFirst({
          where: { OR: [{ studentId: id }, { id }] },
        })
        .catch(() => null);
    }
  }

  const found = Boolean(studentRecord || teacherRecord);
  const isActive = studentRecord
    ? studentRecord.status === "ACTIVE"
    : teacherRecord
    ? teacherRecord.isActive !== false
    : true;

  const displayName =
    studentRecord?.nameBn ||
    studentRecord?.name ||
    teacherRecord?.nameBn ||
    teacherRecord?.name ||
    fallbackName;
  const displayPhoto =
    studentRecord?.photoUrl ||
    studentRecord?.photo ||
    teacherRecord?.photoUrl ||
    teacherRecord?.photo ||
    "";
  const displayMeta = studentRecord
    ? `শ্রেণি ${studentRecord.classGrade}${studentRecord.section ? ` (${studentRecord.section})` : ""} • রোল ${studentRecord.rollNumber || "—"}`
    : teacherRecord
    ? `${teacherRecord.designation || "শিক্ষক"}${teacherRecord.subject ? ` • ${teacherRecord.subject}` : ""}`
    : fallbackCls;

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10 bg-slate-50">
      <div
        className={`max-w-md w-full bg-white rounded-3xl border-2 p-6 sm:p-8 shadow-lg space-y-5 ${
          isActive ? "border-emerald-500" : "border-rose-500"
        }`}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <img
            src="/logo.png"
            alt="নীলফামারী ক্যাডেট একাডেমি"
            className="w-12 h-12 object-contain shrink-0"
          />
          <div>
            <h1 className="text-lg font-black text-[#772B91] flex items-center gap-2">
              <FaIdCard /> ডিজিটাল আইডি কার্ড যাচাই
            </h1>
            <p className="text-xs text-slate-500 font-semibold">
              নীলফামারী ক্যাডেট একাডেমি • স্থাপিত: ২০১৯
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-2.5 font-black text-sm p-3.5 rounded-2xl border ${
            isActive
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          {isActive ? (
            <FaCircleCheck className="text-lg shrink-0" />
          ) : (
            <FaCircleXmark className="text-lg shrink-0" />
          )}
          <span>
            {found
              ? isActive
                ? "বৈধ ও সক্রিয় আইডি কার্ড (Verified Active)"
                : "নিষ্ক্রিয় / বাতিলকৃত আইডি কার্ড (Inactive)"
              : "আইডি কার্ড তথ্য প্রদর্শিত হচ্ছে"}
          </span>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          {displayPhoto ? (
            <img
              src={displayPhoto}
              alt={displayName}
              className="w-16 h-20 object-cover rounded-xl border border-slate-300 shrink-0 bg-white"
            />
          ) : (
            <div className="w-16 h-20 rounded-xl border border-slate-300 bg-white flex items-center justify-center text-xs font-bold text-slate-400 shrink-0">
              Photo
            </div>
          )}
          <div className="space-y-1 text-xs text-slate-700 min-w-0">
            <div className="inline-block px-2 py-0.5 rounded-full bg-[#772B91]/10 text-[#772B91] font-black text-[10px]">
              {role === "teacher" ? "শিক্ষক / স্টাফ" : role === "guardian" ? "অভিভাবক পাস" : "শিক্ষার্থী"}
            </div>
            <div className="text-base font-black text-slate-900 truncate">{displayName}</div>
            <div className="font-bold text-slate-600">{displayMeta}</div>
            <div className="font-mono font-bold text-slate-800">ID: {id || "—"}</div>
            <div className="text-[11px] text-slate-500">মেয়াদ: {fallbackValid}</div>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#772B91] hover:underline"
        >
          <FaArrowLeft /> মূল ওয়েবসাইটে ফিরে যান
        </Link>
      </div>
    </div>
  );
}
