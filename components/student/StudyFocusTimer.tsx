"use client";

import React, { useState, useEffect } from "react";
import { FaClock, FaPlay, FaPause, FaRotateLeft, FaBullseye } from "react-icons/fa6";
import { recordStudyActivity } from "@/lib/recordStudyStreak";

const PRESETS = [
  { label: "২৫ মি.", minutes: 25 },
  { label: "১৫ মি.", minutes: 15 },
  { label: "৫ মি.", minutes: 5 },
];

export default function StudyFocusTimer() {
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [dailyGoal, setDailyGoal] = useState(2);
  const [sessionsDone, setSessionsDone] = useState(0);

  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const saved = JSON.parse(localStorage.getItem("sn_daily_study_goal") || "{}");
      if (saved.goal) setDailyGoal(Number(saved.goal) || 2);
      if (saved.date === today && typeof saved.done === "number") {
        setSessionsDone(saved.done);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          const today = new Date().toISOString().slice(0, 10);
          setSessionsDone((d) => {
            const nextDone = d + 1;
            try {
              localStorage.setItem(
                "sn_daily_study_goal",
                JSON.stringify({ date: today, done: nextDone, goal: dailyGoal })
              );
            } catch {}
            return nextDone;
          });
          void recordStudyActivity("checkin");
          return presetMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, presetMinutes, dailyGoal]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const goalPct = Math.min(100, Math.round((sessionsDone / Math.max(1, dailyGoal)) * 100));

  const changePreset = (m: number) => {
    setRunning(false);
    setPresetMinutes(m);
    setSecondsLeft(m * 60);
  };

  const updateGoal = (g: number) => {
    setDailyGoal(g);
    try {
      const today = new Date().toISOString().slice(0, 10);
      localStorage.setItem(
        "sn_daily_study_goal",
        JSON.stringify({ date: today, done: sessionsDone, goal: g })
      );
    } catch {}
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0d6efd] flex items-center justify-center">
            <FaClock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">
              ফোকাস স্টাডি টাইমার
            </h3>
            <p className="text-[11px] text-slate-500">
              সেশন শেষ হলেই অটো +10 XP ও স্ট্রিক
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {PRESETS.map((p) => (
            <button
              key={p.minutes}
              type="button"
              onClick={() => changePreset(p.minutes)}
              className={`px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer transition ${
                presetMinutes === p.minutes
                  ? "bg-[#0A1E3C] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Countdown */}
      <div className="bg-gradient-to-br from-[#051e36] to-[#0F2C59] text-white rounded-2xl py-5 px-4 text-center space-y-3">
        <div className="text-4xl font-black tracking-wider font-mono text-[#facc15]">
          {mins}:{secs}
        </div>
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#facc15] hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer transition"
          >
            {running ? <FaPause className="w-3 h-3" /> : <FaPlay className="w-3 h-3" />}
            <span>{running ? "বিরতি" : "শুরু করুন"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(presetMinutes * 60);
            }}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer transition"
            title="রিসেট করুন"
          >
            <FaRotateLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Daily Goal */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <FaBullseye className="text-[#0d6efd]" />
            <span>আজকের লক্ষ্য: {sessionsDone}/{dailyGoal} সেশন</span>
          </span>
          <select
            value={dailyGoal}
            onChange={(e) => updateGoal(Number(e.target.value))}
            className="text-[11px] font-bold bg-slate-100 border border-slate-200 rounded-lg px-2 py-0.5 text-slate-700"
          >
            <option value={1}>লক্ষ্য: ১টি</option>
            <option value={2}>লক্ষ্য: ২টি</option>
            <option value={3}>লক্ষ্য: ৩টি</option>
            <option value={4}>লক্ষ্য: ৪টি</option>
          </select>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#0d6efd] to-emerald-500 transition-all duration-300"
            style={{ width: `${goalPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
