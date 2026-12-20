"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { FaClock, FaPlay, FaPause, FaRotateLeft, FaExpand } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function ExamTimerPage() {
  const [examName, setExamName] = useState("মডেল টেস্ট পরীক্ষা");
  const [minutes, setMinutes] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [running, setRunning] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const isWarning = secondsLeft > 0 && secondsLeft <= 15 * 60;

  const setDuration = (m: number) => {
    setRunning(false);
    setMinutes(m);
    setSecondsLeft(m * 60);
  };

  const toggleFullscreen = () => {
    if (!boxRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void boxRef.current.requestFullscreen();
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Exam Hall Timer</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            পরীক্ষার হলের ডিজিটাল টাইমার
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            স্মার্টবোর্ড বা প্রজেক্টরে পরীক্ষার সময় গণনার জন্য বড় ডিজিটাল কাউন্টডাউন ঘড়ি।
          </p>
        </div>
      </div>

      <div
        ref={boxRef}
        className="bg-gradient-to-br from-[#051e36] via-[#772B91] to-[#163E7A] text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-6 text-center"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="text"
            value={examName}
            onChange={(e) => setExamName(e.target.value)}
            className="bg-white/10 border border-white/20 rounded-xl px-3.5 py-2 text-sm font-black text-white text-center sm:text-left"
          />
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {[20, 30, 60, 120, 180].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setDuration(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  minutes === m ? "bg-[#facc15] text-slate-950" : "bg-white/10 text-white"
                }`}
              >
                {m} মি.
              </button>
            ))}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              title="ফুলস্ক্রিন"
            >
              <FaExpand className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="py-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-300 flex items-center justify-center gap-1.5">
            <FaClock /> অবশিষ্ট সময়
          </p>
          <div
            className={`text-6xl sm:text-8xl font-black font-mono tracking-wider ${
              secondsLeft === 0
                ? "text-rose-400"
                : isWarning
                  ? "text-amber-300 animate-pulse"
                  : "text-[#facc15]"
            }`}
          >
            {hrs}:{mins}:{secs}
          </div>
          {isWarning && (
            <p className="text-xs font-bold text-amber-300">
              সতর্কতা: পরীক্ষার শেষ ১৫ মিনিট চলছে!
            </p>
          )}
          {secondsLeft === 0 && (
            <p className="text-sm font-black text-rose-300">সময় শেষ!</p>
          )}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#facc15] hover:bg-amber-300 text-slate-950 text-sm font-black cursor-pointer"
          >
            {running ? <FaPause /> : <FaPlay />}
            <span>{running ? "বিরতি (Pause)" : "শুরু করুন (Start)"}</span>
          </button>
          <button
            type="button"
            onClick={() => setDuration(minutes)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold cursor-pointer"
          >
            <FaRotateLeft /> রিসেট
          </button>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
