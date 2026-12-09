"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaChair, FaPrint, FaArrowRight, FaListOl } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function SeatPlanPage() {
  const [examTitle, setExamTitle] = useState("বার্ষিক পরীক্ষা ২০২৬");
  const [roomName, setRoomName] = useState("কক্ষ নং: ১০১");
  const [className, setClassName] = useState("৯ম শ্রেণি");
  const [startRoll, setStartRoll] = useState(1);
  const [endRoll, setEndRoll] = useState(30);
  const [cols, setCols] = useState(3);

  const seats = useMemo(() => {
    const s = Math.max(1, startRoll);
    const e = Math.min(s + 199, Math.max(s, endRoll));
    const list: number[] = [];
    for (let r = s; r <= e; r++) list.push(r);
    return list;
  }, [startRoll, endRoll]);

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Exam Seat Plan Maker</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            পরীক্ষার সিট প্ল্যান জেনারেটর
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            রোল নম্বর রেঞ্জ ও কক্ষ নম্বর দিয়ে ১ ক্লিকে প্রিন্ট-রেডি পরীক্ষার হলের সিট প্ল্যান তৈরি করুন।
          </p>
        </div>

        <Link
          href="/tools/rank-sorter"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaListOl className="w-3.5 h-3.5" />
          <span>Rank Sorter</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs grid grid-cols-2 sm:grid-cols-6 gap-3 items-end no-print">
        <div className="col-span-2">
          <label className="block text-[11px] font-bold text-slate-600 mb-1">পরীক্ষার নাম</label>
          <input
            type="text"
            value={examTitle}
            onChange={(e) => setExamTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">কক্ষ</label>
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">শ্রেণি</label>
          <input
            type="text"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">শুরু রোল</label>
          <input
            type="number"
            min={1}
            value={startRoll}
            onChange={(e) => setStartRoll(Number(e.target.value) || 1)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">শেষ রোল</label>
          <input
            type="number"
            min={1}
            value={endRoll}
            onChange={(e) => setEndRoll(Number(e.target.value) || 30)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>
        <div className="col-span-2 sm:col-span-6 flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <span>কলাম:</span>
            {[2, 3, 4, 5].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCols(c)}
                className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                  cols === c ? "bg-[#0A1E3C] text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-xs font-black cursor-pointer"
          >
            <FaPrint /> প্রিন্ট সিট প্ল্যান
          </button>
        </div>
      </div>

      {/* Printable Seat Plan */}
      <div
        id="printableArea"
        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5"
      >
        <div className="text-center border-b border-slate-200 pb-3">
          <h2 className="text-lg font-black text-slate-900">{examTitle} — সিট প্ল্যান</h2>
          <p className="text-xs font-bold text-slate-600 mt-0.5">
            {roomName} • {className} • মোট পরীক্ষার্থী: {seats.length} জন
          </p>
        </div>

        <div
          className="grid gap-3"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {seats.map((roll) => (
            <div
              key={roll}
              className="border-2 border-slate-300 rounded-xl p-3 text-center bg-slate-50/70"
            >
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-500">
                <FaChair className="text-[#0d6efd]" />
                <span>{className}</span>
              </div>
              <div className="text-lg font-black text-slate-900 mt-0.5">
                রোল: {roll}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="no-print">
        <AllToolsPillBar />
      </div>
    </div>
  );
}
