"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FaCertificate, FaPrint } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function CertificateMakerPage() {
  const [institution, setInstitution] = useState("নীলফামারী ক্যাডেট একাডেমি");
  const [address, setAddress] = useState("জুম্মাপাড়া, নীলফামারী");
  const [studentName, setStudentName] = useState("তানভীর আহমেদ");
  const [fatherName, setFatherName] = useState("মোঃ আব্দুল করিম");
  const [motherName, setMotherName] = useState("মিসেস রাহেলা বেগম");
  const [className, setClassName] = useState("দশম শ্রেণি");
  const [roll, setRoll] = useState("০৫");
  const [sessionYear, setSessionYear] = useState("২০২৬");
  const [headTitle, setHeadTitle] = useState("অধ্যক্ষ / প্রধান শিক্ষক");

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Testimonial Maker</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            প্রত্যয়নপত্র ও প্রশংসাপত্র মেকার
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            শিক্ষার্থীর তথ্য বসিয়ে ১ ক্লিকে অফিশিয়াল প্রিন্ট-রেডি প্রত্যয়নপত্র তৈরি করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-black cursor-pointer self-start sm:self-auto"
        >
          <FaPrint /> প্রত্যয়নপত্র প্রিন্ট / PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3 no-print">
          {[
            { label: "প্রতিষ্ঠানের নাম", val: institution, set: setInstitution },
            { label: "ঠিকানা", val: address, set: setAddress },
            { label: "শিক্ষার্থীর নাম", val: studentName, set: setStudentName },
            { label: "পিতার নাম", val: fatherName, set: setFatherName },
            { label: "মাতার নাম", val: motherName, set: setMotherName },
            { label: "শ্রেণি", val: className, set: setClassName },
            { label: "রোল নং", val: roll, set: setRoll },
            { label: "শিক্ষাবর্ষ", val: sessionYear, set: setSessionYear },
            { label: "স্বাক্ষরকারীর পদবি", val: headTitle, set: setHeadTitle },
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

        <div className="lg:col-span-7">
          <div
            id="printableArea"
            className="bg-white rounded-2xl border-4 border-double border-amber-500 p-8 sm:p-10 shadow-md space-y-6"
          >
            <div className="text-center border-b-2 border-slate-200 pb-4 space-y-1">
              <FaCertificate className="w-8 h-8 text-amber-500 mx-auto" />
              <h2 className="text-2xl font-black text-[#772B91]">{institution}</h2>
              <p className="text-xs font-semibold text-slate-500">{address}</p>
              <span className="inline-block mt-2 px-4 py-1 rounded-full bg-[#772B91] text-[#facc15] text-xs font-black">
                প্রত্যয়নপত্র / প্রশংসাপত্র
              </span>
            </div>

            <p className="text-sm leading-loose text-slate-800 text-justify">
              এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, <strong>{studentName}</strong>, পিতা:{" "}
              <strong>{fatherName}</strong>, মাতা: <strong>{motherName}</strong>, অত্র{" "}
              {institution}-এর <strong>{className}</strong> (রোল নং: <strong>{roll}</strong>,
              শিক্ষাবর্ষ: <strong>{sessionYear}</strong>)-এর একজন নিয়মিত ও মেধাবী শিক্ষার্থী।
              আমার জানামতে সে প্রতিষ্ঠানের নিয়ম-শৃঙ্খলা মেনে চলে এবং তার স্বভাব-চরিত্র উত্তম।
            </p>

            <p className="text-sm text-slate-700">
              আমি তার জীবনের সর্বাঙ্গীণ মঙ্গল ও উজ্জ্বল ভবিষ্যৎ কামনা করি।
            </p>

            <div className="pt-10 flex items-end justify-between text-xs font-bold text-slate-700">
              <span>তারিখ: {new Date().toLocaleDateString("bn-BD")}</span>
              <div className="text-center border-t border-slate-400 pt-1 px-4">
                {headTitle}
                <br />
                <span className="text-[11px] font-normal">{institution}</span>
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
