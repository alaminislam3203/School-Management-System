"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  FaChair,
  FaPrint,
  FaArrowRight,
  FaListOl,
  FaShuffle,
  FaRotateLeft,
  FaUsers,
} from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

interface ClassGroupConfig {
  id: string;
  enabled: boolean;
  className: string;
  startRoll: number;
  endRoll: number;
  badgeClass: string;
  slotBgClass: string;
}

interface SeatSlot {
  classId: string;
  className: string;
  roll: number;
  badgeClass: string;
  slotBgClass: string;
}

interface BenchItem {
  benchNumber: number;
  seats: (SeatSlot | null)[];
}

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBn = (val: number | string) =>
  val.toString().replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = Math.floor((s / 4294967296) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function SeatPlanPage() {
  const [examTitle, setExamTitle] = useState("বার্ষিক পরীক্ষা ২০২৬");
  const [roomName, setRoomName] = useState("কক্ষ নং: ১০১");
  const [seatsPerBench, setSeatsPerBench] = useState<2 | 3>(3);
  const [benchCols, setBenchCols] = useState<number>(2);
  const [shuffleMode, setShuffleMode] = useState<"serial" | "class_shuffle" | "full_shuffle">("serial");
  const [shuffleSeed, setShuffleSeed] = useState<number>(1);

  const [classGroups, setClassGroups] = useState<ClassGroupConfig[]>([
    {
      id: "c1",
      enabled: true,
      className: "৯ম শ্রেণি",
      startRoll: 1,
      endRoll: 20,
      badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
      slotBgClass: "bg-blue-50/70 border-blue-200",
    },
    {
      id: "c2",
      enabled: true,
      className: "৮ম শ্রেণি",
      startRoll: 1,
      endRoll: 20,
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
      slotBgClass: "bg-emerald-50/70 border-emerald-200",
    },
    {
      id: "c3",
      enabled: true,
      className: "১০ম শ্রেণি",
      startRoll: 1,
      endRoll: 20,
      badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
      slotBgClass: "bg-amber-50/70 border-amber-200",
    },
  ]);

  const updateGroup = (
    idx: number,
    patch: Partial<ClassGroupConfig>
  ) => {
    setClassGroups((prev) =>
      prev.map((g, i) => (i === idx ? { ...g, ...patch } : g))
    );
  };

  const { benches, totalStudents, activeClassSummaries } = useMemo(() => {
    const active = classGroups.filter((g) => g.enabled && g.className.trim());
    const classLists: SeatSlot[][] = active.map((g, gIdx) => {
      const s = Math.max(1, Number(g.startRoll) || 1);
      const e = Math.min(s + 299, Math.max(s, Number(g.endRoll) || s));
      const items: SeatSlot[] = [];
      for (let r = s; r <= e; r++) {
        items.push({
          classId: g.id,
          className: g.className.trim(),
          roll: r,
          badgeClass: g.badgeClass,
          slotBgClass: g.slotBgClass,
        });
      }
      if (shuffleMode === "class_shuffle") {
        return seededShuffle(items, shuffleSeed + gIdx * 97);
      }
      return items;
    });

    const summaries = classLists.map((list, idx) => ({
      className: active[idx]?.className.trim() || "",
      count: list.length,
      badgeClass: active[idx]?.badgeClass || "",
    }));

    const total = classLists.reduce((sum, list) => sum + list.length, 0);
    if (total === 0) {
      return { benches: [] as BenchItem[], totalStudents: 0, activeClassSummaries: summaries };
    }

    const benchList: BenchItem[] = [];

    if (shuffleMode === "full_shuffle") {
      const allSeats = seededShuffle(classLists.flat(), shuffleSeed);
      for (let i = 0; i < allSeats.length; i += seatsPerBench) {
        const chunk: (SeatSlot | null)[] = [];
        for (let k = 0; k < seatsPerBench; k++) {
          chunk.push(allSeats[i + k] || null);
        }
        benchList.push({
          benchNumber: benchList.length + 1,
          seats: chunk,
        });
      }
    } else if (classLists.length >= 2) {
      // Interleave different classes per bench so same-class students don't sit together
      const queues = classLists.map((list) => [...list]);
      let nextQueueIdx = 0;
      while (queues.some((q) => q.length > 0)) {
        const row: (SeatSlot | null)[] = [];
        const usedInBench = new Set<number>();

        for (let seatPos = 0; seatPos < seatsPerBench; seatPos++) {
          let chosenIdx = -1;
          // Prefer a class not yet in this bench
          for (let offset = 0; offset < queues.length; offset++) {
            const candidate = (nextQueueIdx + offset) % queues.length;
            if (queues[candidate].length > 0 && !usedInBench.has(candidate)) {
              chosenIdx = candidate;
              break;
            }
          }
          // Fallback if fewer active classes than seatsPerBench or a class finished early
          if (chosenIdx === -1) {
            for (let offset = 0; offset < queues.length; offset++) {
              const candidate = (nextQueueIdx + offset) % queues.length;
              if (queues[candidate].length > 0) {
                chosenIdx = candidate;
                break;
              }
            }
          }
          if (chosenIdx !== -1) {
            row.push(queues[chosenIdx].shift() || null);
            usedInBench.add(chosenIdx);
            nextQueueIdx = (chosenIdx + 1) % queues.length;
          } else {
            row.push(null);
          }
        }
        benchList.push({
          benchNumber: benchList.length + 1,
          seats: row,
        });
      }
    } else {
      // Single active class
      const single = classLists[0] || [];
      for (let i = 0; i < single.length; i += seatsPerBench) {
        const chunk: (SeatSlot | null)[] = [];
        for (let k = 0; k < seatsPerBench; k++) {
          chunk.push(single[i + k] || null);
        }
        benchList.push({
          benchNumber: benchList.length + 1,
          seats: chunk,
        });
      }
    }

    return {
      benches: benchList,
      totalStudents: total,
      activeClassSummaries: summaries,
    };
  }, [classGroups, seatsPerBench, shuffleMode, shuffleSeed]);

  const handleShuffle = (mode: "class_shuffle" | "full_shuffle") => {
    setShuffleMode(mode);
    setShuffleSeed((prev) => prev + Math.floor(Math.random() * 1000) + 17);
  };

  return (
    <div className="w-full space-y-6 pb-12">
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: #ffffff !important;
          }
          #printableArea {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
        }
      `}</style>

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
            পরীক্ষার সিট প্ল্যান জেনারেটর (২/৩ জন বেঞ্চ ও ৩ শ্রেণি মিক্স)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            এক বেঞ্চে ২ বা ৩ জন করে যেকোনো ৩টি শ্রেণির শিক্ষার্থী ক্রমানুসারে অথবা এলোমেলোভাবে বসিয়ে প্রিন্ট-রেডি সিট প্ল্যান তৈরি করুন।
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
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5 no-print">
        {/* Top Row: Exam, Room, Seats Per Bench */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              পরীক্ষার নাম
            </label>
            <input
              type="text"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              কক্ষ নম্বর
            </label>
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              এক বেঞ্চে কতজন বসবে?
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {([2, 3] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setSeatsPerBench(cnt)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-black border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    seatsPerBench === cnt
                      ? "bg-[#772B91] text-white border-[#772B91] shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <FaUsers className="w-3 h-3" />
                  <span>{toBn(cnt)} জন</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Class Slots */}
        <div className="space-y-2">
          <div className="text-xs font-black text-slate-700">
            যেকোনো ১, ২ বা ৩টি শ্রেণি নির্বাচন করুন (একই বেঞ্চে ভিন্ন শ্রেণি বসবে):
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {classGroups.map((group, idx) => (
              <div
                key={group.id}
                className={`p-3.5 rounded-2xl border transition ${
                  group.enabled
                    ? "bg-slate-50 border-slate-200"
                    : "bg-slate-50/40 border-slate-200/60 opacity-60"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={group.enabled}
                      onChange={(e) =>
                        updateGroup(idx, { enabled: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>শ্রেণি {toBn(idx + 1)}</span>
                  </label>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${group.badgeClass}`}
                  >
                    {group.enabled
                      ? `${toBn(
                          Math.max(
                            0,
                            Math.min(300, group.endRoll - group.startRoll + 1)
                          )
                        )} জন`
                      : "বন্ধ"}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-3">
                    <input
                      type="text"
                      disabled={!group.enabled}
                      value={group.className}
                      onChange={(e) =>
                        updateGroup(idx, { className: e.target.value })
                      }
                      placeholder="শ্রেণির নাম (যেমন: ৯ম শ্রেণি)"
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                      শুরু রোল
                    </label>
                    <input
                      type="number"
                      min={1}
                      disabled={!group.enabled}
                      value={group.startRoll}
                      onChange={(e) =>
                        updateGroup(idx, {
                          startRoll: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                      শেষ রোল
                    </label>
                    <input
                      type="number"
                      min={1}
                      disabled={!group.enabled}
                      value={group.endRoll}
                      onChange={(e) =>
                        updateGroup(idx, {
                          endRoll: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Actions: Bench Columns, Shuffle Modes & Print */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
            <span>সারি (বেঞ্চ কলাম):</span>
            {[1, 2, 3, 4].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBenchCols(c)}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                  benchCols === c
                    ? "bg-[#772B91] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {toBn(c)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShuffleMode("serial")}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                shuffleMode === "serial"
                  ? "bg-[#772B91] text-white border-[#772B91]"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <FaRotateLeft className="w-3 h-3" />
              <span>ক্রমানুসারে (Serial)</span>
            </button>

            <button
              type="button"
              onClick={() => handleShuffle("class_shuffle")}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                shuffleMode === "class_shuffle"
                  ? "bg-amber-600 text-white border-amber-600"
                  : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
              }`}
            >
              <FaShuffle className="w-3 h-3" />
              <span>রোল এলোমেলো (ভিন্ন শ্রেণি এক বেঞ্চে)</span>
            </button>

            <button
              type="button"
              onClick={() => handleShuffle("full_shuffle")}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                shuffleMode === "full_shuffle"
                  ? "bg-purple-600 text-white border-purple-600"
                  : "bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100"
              }`}
            >
              <FaShuffle className="w-3 h-3" />
              <span>সম্পূর্ণ এলোমেলো (Full Mix)</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-black cursor-pointer shadow-xs"
            >
              <FaPrint /> প্রিন্ট সিট প্ল্যান
            </button>
          </div>
        </div>
      </div>

      {/* Printable Seat Plan */}
      <div
        id="printableArea"
        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5"
      >
        <div className="text-center border-b border-slate-200 pb-3 space-y-1.5">
          <h2 className="text-lg font-black text-slate-900">
            {examTitle} — সিট প্ল্যান
          </h2>
          <p className="text-xs font-bold text-slate-600">
            {roomName} • প্রতি বেঞ্চে {toBn(seatsPerBench)} জন • মোট বেঞ্চ:{" "}
            {toBn(benches.length)}টি • মোট পরীক্ষার্থী: {toBn(totalStudents)} জন
          </p>
          {activeClassSummaries.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {activeClassSummaries.map((s) => (
                <span
                  key={s.className}
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${s.badgeClass}`}
                >
                  {s.className}: {toBn(s.count)} জন
                </span>
              ))}
            </div>
          )}
        </div>

        {benches.length === 0 ? (
          <div className="py-12 text-center text-sm font-bold text-slate-400">
            কমপক্ষে ১টি শ্রেণি সক্রিয় করে রোল নম্বর দিন।
          </div>
        ) : (
          <div
            className="grid gap-3.5"
            style={{ gridTemplateColumns: `repeat(${benchCols}, minmax(0, 1fr))` }}
          >
            {benches.map((bench) => (
              <div
                key={bench.benchNumber}
                className="border-2 border-slate-300 rounded-2xl p-2.5 bg-white space-y-2 break-inside-avoid"
              >
                <div className="flex items-center justify-between px-1 text-[11px] font-black text-slate-600 border-b border-slate-100 pb-1">
                  <span className="inline-flex items-center gap-1.5">
                    <FaChair className="text-[#772B91]" />
                    বেঞ্চ #{toBn(bench.benchNumber)}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {toBn(seatsPerBench)} সিট
                  </span>
                </div>

                <div
                  className={`grid gap-2 ${
                    seatsPerBench === 2 ? "grid-cols-2" : "grid-cols-3"
                  }`}
                >
                  {bench.seats.map((seat, sIdx) =>
                    seat ? (
                      <div
                        key={`${bench.benchNumber}-${sIdx}`}
                        className={`rounded-xl border p-2 text-center ${seat.slotBgClass}`}
                      >
                        <div className="text-[10px] font-black text-slate-700 truncate">
                          {seat.className}
                        </div>
                        <div className="text-sm sm:text-base font-black text-slate-900 mt-0.5">
                          রোল: {seat.roll}
                        </div>
                      </div>
                    ) : (
                      <div
                        key={`${bench.benchNumber}-${sIdx}`}
                        className="rounded-xl border border-dashed border-slate-200 p-2 text-center bg-slate-50/40 flex items-center justify-center text-[10px] font-bold text-slate-400"
                      >
                        খালি
                      </div>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="no-print">
        <AllToolsPillBar />
      </div>
    </div>
  );
}
