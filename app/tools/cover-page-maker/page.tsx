"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FaPrint, FaFileLines, FaArrowRight } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function CoverPageMakerPage() {
  const [institution, setInstitution] = useState("নীলফামারী ক্যাডেট একাডেমি");
  const [docType, setDocType] = useState("অ্যাসাইনমেন্ট (Assignment)");
  const [subject, setSubject] = useState("পদার্থবিজ্ঞান");
  const [topic, setTopic] = useState("গতি ও বলের সূত্রাবলি বিশ্লেষণ");
  const [studentName, setStudentName] = useState("মোঃ আল-আমিন ইসলাম");
  const [classInfo, setClassInfo] = useState("দশম শ্রেণি • বিজ্ঞান বিভাগ");
  const [roll, setRoll] = useState("১০১");
  const [teacherName, setTeacherName] = useState("মোঃ সুজন হোসেন ");
  const [submitDate, setSubmitDate] = useState(
    new Date().toLocaleDateString("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  );

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">
              হোম
            </Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Cover Page Maker</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            অ্যাসাইনমেন্ট ও ল্যাব রিপোর্ট কভার পেজ মেকার
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            নাম, রোল ও বিষয় লিখে ১ ক্লিকে সুন্দর প্রিন্ট-রেডি অ্যাসাইনমেন্ট কভার
            পেজ তৈরি করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-black cursor-pointer self-start sm:self-auto"
        >
          <FaPrint className="w-3.5 h-3.5" />
          <span>কভার পেজ প্রিন্ট / PDF</span>
          <FaArrowRight className="w-3 h-3" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3 no-print">
          <h2 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
            <FaFileLines className="text-[#772B91]" /> তথ্য পূরণ করুন
          </h2>
          {[
            {
              label: "প্রতিষ্ঠানের নাম",
              val: institution,
              set: setInstitution,
            },
            {
              label: "ধরন (Assignment / Lab Report)",
              val: docType,
              set: setDocType,
            },
            { label: "বিষয়", val: subject, set: setSubject },
            { label: "শিরোনাম / টপিক", val: topic, set: setTopic },
            { label: "শিক্ষার্থীর নাম", val: studentName, set: setStudentName },
            { label: "শ্রেণি ও বিভাগ", val: classInfo, set: setClassInfo },
            { label: "রোল / আইডি", val: roll, set: setRoll },
            {
              label: "জমা গ্রহীতা শিক্ষক",
              val: teacherName,
              set: setTeacherName,
            },
            { label: "জমাদানের তারিখ", val: submitDate, set: setSubmitDate },
          ].map((f) => (
            <div key={f.label}>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                {f.label}
              </label>
              <input
                type="text"
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
          ))}
        </div>

        {/* Printable A4-proportion Cover Page */}
        <div className="lg:col-span-7">
          <div
            id="printableArea"
            className="bg-white rounded-2xl border-4 border-double border-[#772B91] p-8 sm:p-12 shadow-md space-y-8 text-center min-h-[600px] flex flex-col justify-between"
          >
            <div className="space-y-2 border-b-2 border-[#772B91]/30 pb-6">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#772B91]">
                {docType}
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-[#772B91]">
                {institution}
              </h2>
            </div>

            <div className="space-y-3 py-4">
              <span className="inline-block px-4 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-black text-[#772B91]">
                বিষয়: {subject}
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                {topic}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left bg-slate-50 p-5 rounded-2xl border border-slate-200 text-xs">
              <div className="space-y-1.5">
                <p className="text-[10px] font-black uppercase text-[#772B91]">
                  প্রস্তুতকারী (Submitted By)
                </p>
                <p className="font-black text-slate-900 text-sm">
                  {studentName}
                </p>
                <p className="font-semibold text-slate-600">{classInfo}</p>
                <p className="font-bold text-slate-700">রোল নং: {roll}</p>
              </div>
              <div className="space-y-1.5 sm:border-l sm:border-slate-200 sm:pl-4">
                <p className="text-[10px] font-black uppercase text-[#772B91]">
                  জমা গ্রহীতা (Submitted To)
                </p>
                <p className="font-black text-slate-900 text-sm">
                  {teacherName}
                </p>
                <p className="font-semibold text-slate-600">{institution}</p>
                <p className="font-bold text-slate-700">তারিখ: {submitDate}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="no-print">
        <AllToolsPillBar />
      </div>
    </div>
  );
}
