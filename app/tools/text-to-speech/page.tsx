"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaVolumeHigh, FaStop, FaPlay, FaFont, FaArrowRight } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function TextToSpeechPage() {
  const [text, setText] = useState(
    "শিক্ষানোভা একাডেমিতে স্বাগতম। নিয়মিত অনুশীলন এবং স্মার্ট পড়াশোনাই সাফল্যের চাবিকাঠি।"
  );
  const [lang, setLang] = useState<"bn-BD" | "en-US">("bn-BD");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;
    utter.pitch = pitch;
    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) =>
      v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase())
    );
    if (matched) utter.voice = matched;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const handleStop = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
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
            <span className="text-slate-800">Text to Speech</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            টেক্সট টু স্পিচ (Text to Speech)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            পড়াশোনার নোট, রচনা বা ইংরেজি অনুচ্ছেদ লিখে সহজেই ভয়েসে শুনে মুখস্থ ও উচ্চারণ চর্চা করুন।
          </p>
        </div>

        <Link
          href="/tools/word-counter"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaFont className="w-3.5 h-3.5" />
          <span>Word Counter</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang("bn-BD")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  lang === "bn-BD" ? "bg-[#0A1E3C] text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                বাংলা (Bangla)
              </button>
              <button
                type="button"
                onClick={() => setLang("en-US")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  lang === "en-US" ? "bg-[#0A1E3C] text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                English
              </button>
            </div>
            <span className="text-xs font-bold text-slate-500">
              {text.length} অক্ষর
            </span>
          </div>

          <textarea
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="এখানে বাংলা বা ইংরেজি লেখা পেস্ট করুন..."
            className="w-full p-4 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-[#0d6efd]"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSpeak}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-slate-800 text-white text-xs sm:text-sm font-black cursor-pointer"
            >
              <FaPlay className="w-3.5 h-3.5" />
              <span>{speaking ? "পুনরায় শুনুন" : "ভয়েস চালু করুন"}</span>
            </button>
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#C8102E] border border-rose-200 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <FaStop className="w-3.5 h-3.5" />
              <span>থামান</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <FaVolumeHigh className="w-4 h-4 text-[#0d6efd]" />
            <h2 className="text-sm font-black text-slate-800">ভয়েস সেটিংস</h2>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>গতি (Speed)</span>
              <span>{rate.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.8"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full accent-[#0d6efd]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>স্বর (Pitch)</span>
              <span>{pitch.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.5"
              step="0.1"
              value={pitch}
              onChange={(e) => setPitch(Number(e.target.value))}
              className="w-full accent-[#0d6efd]"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
            <strong>টিপস:</strong> ইংরেজি উচ্চারণ অনুশীলনের জন্য <strong>English</strong> সিলেক্ট করে গতি <strong>0.8x</strong> রেখে শুনুন।
          </div>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
