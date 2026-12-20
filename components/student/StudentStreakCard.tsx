"use client";

import React, { useState, useEffect, useCallback } from "react";
import { FaFire, FaSnowflake, FaCheck, FaBolt, FaTrophy } from "react-icons/fa6";
import { MAIN_RANK_TIERS, type RankTierMeta } from "@/lib/streak";
import { recordStudyActivity } from "@/lib/recordStudyStreak";
import { RankTierIcon } from "@/components/student/RankTierIcon";

interface StreakData {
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

export default function StudentStreakCard() {
  const [data, setData] = useState<StreakData | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/student/streak", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success) setData(json);
    } catch {}
  }, []);

  useEffect(() => {
    void load();
    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<StreakData>).detail;
      if (detail) setData(detail);
      else void load();
    };
    window.addEventListener("sn-streak-updated", onUpdated);
    return () => window.removeEventListener("sn-streak-updated", onUpdated);
  }, [load]);

  if (!data) return null;

  const { current, next, progressPercent } = data.rankInfo;

  const handleCheckIn = async () => {
    if (checkingIn) return;
    setCheckingIn(true);
    const res = await recordStudyActivity("checkin");
    if (res) setData(res);
    setCheckingIn(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Top Navy Banner */}
      <div className="bg-gradient-to-r from-[#051e36] via-[#772B91] to-[#163E7A] p-5 sm:p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shadow-lg shrink-0">
              <RankTierIcon tierId={current.id} className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black text-white">
                  {current.bnName} ({current.name})
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-[#facc15] text-slate-950 text-[10px] font-black">
                  {data.studyXp} XP
                </span>
              </div>
              <p className="text-xs text-sky-200 mt-0.5">{current.rewardText}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 flex items-center gap-1.5 text-xs font-bold">
              <FaFire className="text-orange-400" />
              <span>{data.currentStreak} দিন স্ট্রিক</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 flex items-center gap-1.5 text-xs font-bold">
              <FaTrophy className="text-[#facc15]" />
              <span>সেরা: {data.longestStreak} দিন</span>
            </div>
            <div
              className="px-3 py-1.5 rounded-xl bg-sky-500/20 border border-sky-300/30 flex items-center gap-1.5 text-xs font-bold text-sky-100"
              title="১ দিন মিস হলেও স্ট্রিক রক্ষা করে"
            >
              <FaSnowflake className="text-sky-300" />
              <span>ফ্রিজ: {data.streakFreezes}টি</span>
            </div>
          </div>
        </div>

        {/* Progress toward Next Tier */}
        <div className="mt-4 pt-4 border-t border-white/10 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-slate-200">
              {next ? (
                <>
                  <span>পরবর্তী র‍্যাংক:</span>
                  <RankTierIcon tierId={next.id} className="w-3.5 h-3.5" />
                  <span>
                    {next.bnName} ({next.minStreak} দিন বা {next.minXp} XP)
                  </span>
                </>
              ) : (
                <>
                  <FaTrophy className="w-3.5 h-3.5 text-[#facc15]" />
                  <span>অভিনন্দন! আপনি সর্বোচ্চ Diamond র‍্যাংক অর্জন করেছেন!</span>
                </>
              )}
            </span>
            <span className="text-[#facc15]">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#facc15] to-amber-300 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom: 7-Day Tracker + All 6 Rank Tiers */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              <FaBolt className="text-amber-500" /> গত ৭ দিনের পড়াশোনার ধারাবাহিকতা
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              প্রতিদিন কুইজ, নোট পড়া বা ডেইলি চেক-ইন করলেই স্ট্রিক ও XP বাড়বে।
            </p>
          </div>

          {!data.activeToday ? (
            <button
              type="button"
              onClick={handleCheckIn}
              disabled={checkingIn}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-bold transition shadow-xs cursor-pointer shrink-0 disabled:opacity-60"
            >
              <FaFire className="w-3.5 h-3.5 text-orange-300" />
              <span>
                {checkingIn ? "আপডেট হচ্ছে..." : "আজকের চেক-ইন (+10 XP)"}
              </span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold shrink-0">
              <FaCheck className="w-3 h-3" /> আজকের লক্ষ্য পূর্ণ
            </span>
          )}
        </div>

        <div className="grid grid-cols-7 gap-2 text-center">
          {data.weekDays.map((day) => (
            <div
              key={day.dateKey}
              className={`py-2.5 px-1 rounded-xl border flex flex-col items-center gap-1.5 ${
                day.active
                  ? "bg-amber-50 border-amber-300 text-amber-900"
                  : day.isToday
                    ? "bg-blue-50 border-blue-200 text-blue-800"
                    : "bg-slate-50 border-slate-200/80 text-slate-400"
              }`}
            >
              <span className="text-[10px] font-bold">{day.dayLabel}</span>
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                  day.active
                    ? "bg-orange-500 text-white shadow-xs"
                    : "bg-white border border-slate-200 text-slate-300"
                }`}
              >
                {day.active ? <FaCheck className="w-3 h-3" /> : "•"}
              </div>
            </div>
          ))}
        </div>

        {/* 6 Rank Tiers Grid */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <h4 className="text-xs font-black text-slate-700">
            সকল র‍্যাংক লেভেল (Bronze → Diamond)
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {MAIN_RANK_TIERS.map((tier) => {
              const unlocked =
                data.longestStreak >= tier.minStreak ||
                data.studyXp >= tier.minXp;
              const isCurrent = current.id === tier.id;
              return (
                <div
                  key={tier.id}
                  className={`p-2.5 rounded-xl border text-center transition ${
                    isCurrent
                      ? "bg-[#772B91] border-[#facc15] text-white shadow-sm ring-2 ring-[#facc15]/30"
                      : unlocked
                        ? "bg-emerald-50/70 border-emerald-200 text-slate-800"
                        : "bg-slate-50 border-slate-200/80 text-slate-400 opacity-75"
                  }`}
                >
                  <div className="flex justify-center mb-1.5">
                    <RankTierIcon tierId={tier.id} className="w-5 h-5" />
                  </div>
                  <div className="text-[11px] font-black">{tier.name}</div>
                  <div
                    className={`text-[9.5px] font-semibold mt-0.5 ${
                      isCurrent ? "text-[#facc15]" : "text-slate-500"
                    }`}
                  >
                    {tier.minStreak} দিন / {tier.minXp} XP
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
