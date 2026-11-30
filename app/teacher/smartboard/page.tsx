"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FaTv,
  FaPlay,
  FaPause,
  FaRotateRight,
  FaArrowLeft,
  FaArrowRight,
  FaEye,
  FaClock,
  FaExpand,
  FaCompress,
  FaCircleCheck,
} from "react-icons/fa6";

const SMARTBOARD_QUESTIONS = [
  {
    q: "সালোকসংশ্লেষণ প্রক্রিয়ায় উদ্ভিদের সবুজ পাতায় কোন রঞ্জক পদার্থ কাজ করে?",
    options: ["ক্যারোটিন", "ক্লোরোফিল", "জ্যান্থোফিল", "অ্যান্থোসায়ানিন"],
    answerIdx: 1,
    explanation:
      "উদ্ভিদের ক্লোরোপ্লাস্টে থাকা ক্লোরোফিল সূর্যালোক শোষণ করে শর্করা জাতীয় খাদ্য তৈরি করে।",
  },
  {
    q: "কম্পিউটারের কোন মেমোরি বিদ্যুৎ চলে গেলে তথ্য মুছে যায় (ভলাটাইল)?",
    options: ["ROM", "Hard Disk", "RAM", "SSD"],
    answerIdx: 2,
    explanation: "RAM (Random Access Memory) একটি অস্থায়ী বা ভলাটাইল মেমোরি।",
  },
  {
    q: "নিচের কোনটি মৌলিক সংখ্যা (Prime Number)?",
    options: ["৯", "১৫", "২৭", "২৯"],
    answerIdx: 3,
    explanation:
      "২৯ সংখ্যাটিকে ১ এবং ২৯ ছাড়া অন্য কোনো সংখ্যা দ্বারা নিঃশেষে ভাগ করা যায় না।",
  },
  {
    q: "বায়ুমণ্ডলে সর্বাধিক পরিমাণে উপস্থিত গ্যাস কোনটি?",
    options: ["অক্সিজেন", "নাইট্রোজেন", "কার্বন ডাই-অক্সাইড", "আর্গন"],
    answerIdx: 1,
    explanation: "বায়ুমণ্ডলে প্রায় ৭৮.০৯% নাইট্রোজেন গ্যাস বিদ্যমান।",
  },
];

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number): string {
  return num
    .toString()
    .split("")
    .map((c) => BANGLA_NUMS[parseInt(c)] || c)
    .join("");
}

export default function SmartboardPage() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [timerRunning, setTimerRunning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerRunning(false);
      setShowAnswer(true);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const handleNext = () => {
    if (currentIdx < SMARTBOARD_QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setShowAnswer(false);
      setTimeLeft(30);
      setTimerRunning(false);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
      setShowAnswer(false);
      setTimeLeft(30);
      setTimerRunning(false);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const currentQ = SMARTBOARD_QUESTIONS[currentIdx];

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link
              href="/teacher"
              className="hover:text-slate-800 transition-colors"
            >
              ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <span className="text-slate-800">স্মার্টবোর্ড</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            ডিজিটাল ক্লাসরুম স্মার্টবোর্ড
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            প্রজেক্টর বা ডিজিটাল বোর্ডে কুইজ প্রদর্শন ও শিক্ষার্থীদের সরাসরি
            ক্লাসে অংশগ্রহণ করান।
          </p>
        </div>

        <button
          onClick={toggleFullscreen}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
        >
          {isFullscreen ? (
            <>
              <FaCompress className="w-3.5 h-3.5" />
              <span>নরমাল ভিউ</span>
            </>
          ) : (
            <>
              <FaExpand className="w-3.5 h-3.5" />
              <span>ফুলস্ক্রিন</span>
            </>
          )}
        </button>
      </div>

      {/* Main Smartboard Presentation Screen */}
      <div className="bg-gradient-to-br from-[#0a192f] via-[#0f2442] to-[#1e293b] rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-slate-700/60 min-h-[480px] flex flex-col justify-between relative overflow-hidden">
        {/* Top Control Bar inside Board */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
              প্রশ্ন {toBnNum(currentIdx + 1)} /{" "}
              {toBnNum(SMARTBOARD_QUESTIONS.length)}
            </span>
          </div>

          {/* Live Countdown Timer */}
          <div className="flex items-center gap-2">
            <div
              className={`px-3 py-1 rounded-full border flex items-center gap-1.5 text-xs font-black ${
                timeLeft <= 5
                  ? "bg-red-500/20 border-red-500 text-red-300 animate-pulse"
                  : "bg-white/10 border-white/20 text-white"
              }`}
            >
              <FaClock className="w-3.5 h-3.5 text-amber-400" />
              <span>{toBnNum(timeLeft)} সেকেন্ড</span>
            </div>

            <button
              onClick={() => setTimerRunning(!timerRunning)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              title={timerRunning ? "পজ করুন" : "স্টার্ট করুন"}
            >
              {timerRunning ? (
                <FaPause className="w-3.5 h-3.5" />
              ) : (
                <FaPlay className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={() => {
                setTimeLeft(30);
                setTimerRunning(false);
              }}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="রিসেট"
            >
              <FaRotateRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Question Title */}
        <div className="py-8">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white leading-relaxed">
            {toBnNum(currentIdx + 1)}. {currentQ.q}
          </h2>
        </div>

        {/* 4 Interactive Big Option Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
          {currentQ.options.map((opt, oIdx) => {
            const isCorrect = currentQ.answerIdx === oIdx;
            const letter = ["ক", "খ", "গ", "ঘ"][oIdx];

            return (
              <div
                key={oIdx}
                className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-center gap-3.5 ${
                  showAnswer && isCorrect
                    ? "bg-emerald-600/30 border-emerald-400 ring-2 ring-emerald-400 text-white"
                    : "bg-white/5 border-white/10 text-slate-200 hover:bg-white/10"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border ${
                    showAnswer && isCorrect
                      ? "bg-emerald-500 text-white border-emerald-300"
                      : "bg-white/10 text-slate-300 border-white/20"
                  }`}
                >
                  {letter}
                </div>
                <span className="text-base sm:text-lg font-bold">{opt}</span>
                {showAnswer && isCorrect && (
                  <FaCircleCheck className="w-5 h-5 text-emerald-400 ml-auto shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        {/* Explanation when revealed */}
        {showAnswer && (
          <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-3.5 my-3 text-xs text-emerald-200 flex items-start gap-2.5">
            <span className="font-black text-emerald-400 shrink-0">
              ব্যাখ্যা:
            </span>
            <span>{currentQ.explanation}</span>
          </div>
        )}

        {/* Bottom Navigation Buttons */}
        <div className="flex items-center justify-between pt-5 border-t border-white/10">
          <button
            onClick={handlePrev}
            disabled={currentIdx === 0}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <FaArrowLeft className="w-3 h-3" />
            <span>পূর্ববর্তী</span>
          </button>

          <button
            onClick={() => setShowAnswer(!showAnswer)}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95"
          >
            <FaEye className="w-3.5 h-3.5" />
            <span>{showAnswer ? "উত্তর লুকান" : "সঠিক উত্তর দেখুন"}</span>
          </button>

          <button
            onClick={handleNext}
            disabled={currentIdx === SMARTBOARD_QUESTIONS.length - 1}
            className="px-4 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#9B0017] disabled:opacity-30 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <span>পরবর্তী</span>
            <FaArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
