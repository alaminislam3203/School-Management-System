"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { FaFire, FaSnowflake, FaCheck } from "react-icons/fa6";
import { recordStudyActivity } from "@/lib/recordStudyStreak";
import { RankTierIcon } from "@/components/student/RankTierIcon";
import type { RankTierMeta } from "@/lib/streak";

interface StreakPayload {
  currentStreak: number;
  longestStreak: number;
  streakFreezes: number;
  studyXp: number;
  activeToday: boolean;
  weekDays: { dateKey: string; dayLabel: string; active: boolean; isToday: boolean }[];
  rankInfo: {
    current: RankTierMeta;
    next: RankTierMeta | null;
    progressPercent: number;
  };
}

export default function StudentStreakBadge({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [data, setData] = useState<StreakPayload | null>(null);
  const [open, setOpen] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadStreak = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await fetch("/api/student/streak", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success) setData(json);
    } catch {}
  }, [isLoggedIn]);

  useEffect(() => {
    void loadStreak();
    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<StreakPayload>).detail;
      if (detail) setData(detail);
      else void loadStreak();
    };
    window.addEventListener("sn-streak-updated", onUpdated);
    return () => window.removeEventListener("sn-streak-updated", onUpdated);
  }, [loadStreak]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  if (!isLoggedIn) return null;

  const streak = data?.currentStreak ?? 0;
  const activeToday = Boolean(data?.activeToday);
  const tier = data?.rankInfo?.current;

  const handleCheckIn = async () => {
    if (checkingIn) return;
    setCheckingIn(true);
    const res = await recordStudyActivity("checkin");
    if (res) setData(res);
    setCheckingIn(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="ডেইলি স্ট্রিক ও র‍্যাংক"
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs font-black transition cursor-pointer shadow-2xs ${
          activeToday
            ? "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
            : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
        }`}
      >
        <FaFire
          className={`w-3.5 h-3.5 ${
            activeToday ? "text-orange-500 animate-pulse" : "text-slate-400"
          }`}
        />
        <span>{streak} দিন</span>
        {tier && tier.id !== "STARTER" && (
          <span className="hidden sm:inline-flex items-center gap-1 pl-1.5 border-l border-amber-300/70 text-[11px]">
            <RankTierIcon tierId={tier.id} className="w-3 h-3" />
            <span>{tier.name}</span>
          </span>
        )}
      </button>

      {open && data && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 z-50 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 text-white flex items-center justify-center shadow-xs">
                <FaFire className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900">
                  {data.currentStreak} দিনের স্ট্রিক
                </p>
                <p className="text-[10.5px] text-slate-500 font-semibold">
                  সর্বোচ্চ: {data.longestStreak} দিন • {data.studyXp} XP
                </p>
              </div>
            </div>

            <div
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 text-[11px] font-bold"
              title="Streak Freeze"
            >
              <FaSnowflake className="w-3 h-3" />
              <span>{data.streakFreezes}</span>
            </div>
          </div>

          {/* 7-Day Mini Tracker */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {data.weekDays.map((day) => (
              <div key={day.dateKey} className="flex flex-col items-center gap-1">
                <span className="text-[9.5px] font-bold text-slate-400">
                  {day.dayLabel}
                </span>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black border ${
                    day.active
                      ? "bg-orange-500 border-orange-500 text-white shadow-2xs"
                      : day.isToday
                        ? "bg-amber-50 border-amber-400 text-amber-700"
                        : "bg-slate-100 border-slate-200 text-slate-400"
                  }`}
                >
                  {day.active ? <FaCheck className="w-2.5 h-2.5" /> : "•"}
                </div>
              </div>
            ))}
          </div>

          {/* Rank Progress */}
          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 text-slate-800">
                <RankTierIcon tierId={data.rankInfo.current.id} className="w-3.5 h-3.5" />
                <span>{data.rankInfo.current.bnName}</span>
              </span>
              {data.rankInfo.next ? (
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <span>পরবর্তী:</span>
                  <RankTierIcon tierId={data.rankInfo.next.id} className="w-3 h-3" />
                  <span>{data.rankInfo.next.name}</span>
                </span>
              ) : (
                <span className="text-indigo-600">সর্বোচ্চ র‍্যাংক!</span>
              )}
            </div>
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0d6efd] to-[#facc15] transition-all duration-500"
                style={{ width: `${data.rankInfo.progressPercent}%` }}
              />
            </div>
          </div>

          {!data.activeToday ? (
            <button
              type="button"
              onClick={handleCheckIn}
              disabled={checkingIn}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0A1E3C] hover:bg-[#0d6efd] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
            >
              <FaFire className="w-3.5 h-3.5 text-orange-400" />
              <span>
                {checkingIn ? "আপডেট হচ্ছে..." : "ডেইলি চেক-ইন করুন (+10 XP)"}
              </span>
            </button>
          ) : (
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 py-1.5 rounded-lg border border-emerald-200">
              <FaCheck className="w-3 h-3" />
              <span>আজকের ডেইলি স্ট্রিক সম্পন্ন হয়েছে!</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
