"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaVolumeHigh,
  FaStop,
  FaPlay,
  FaFont,
  FaArrowRight,
  FaSpinner,
  FaDownload,
} from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

function pcm16Base64ToPlayableUrl(
  base64Data: string,
  mimeType = "audio/L16;rate=24000"
): { url: string; ext: string } {
  const cleanB64 = base64Data.replace(/^data:[^;]+;base64,/, "");
  const binStr = atob(cleanB64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }

  if (
    /mp3|mpeg|wav|ogg|webm|aac|mp4/i.test(mimeType) &&
    !/L16|pcm/i.test(mimeType)
  ) {
    const cleanMime = mimeType.split(";")[0].trim() || "audio/mpeg";
    const blob = new Blob([bytes.buffer], { type: cleanMime });
    const ext = cleanMime.includes("wav") ? "wav" : "mp3";
    return { url: URL.createObjectURL(blob), ext };
  }

  // Raw PCM16 (from Gemini TTS) -> wrap in standard WAV header so browsers play it
  const rateMatch = mimeType.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
  const wavBuffer = new ArrayBuffer(44 + bytes.length);
  const view = new DataView(wavBuffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + bytes.length, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, bytes.length, true);
  new Uint8Array(wavBuffer, 44).set(bytes);

  const blob = new Blob([wavBuffer], { type: "audio/wav" });
  return { url: URL.createObjectURL(blob), ext: "wav" };
}

export default function TextToSpeechPage() {
  const [text, setText] = useState(
    "নীলফামারী ক্যাডেট একাডেমিতে স্বাগতম। নিয়মিত অনুশীলন এবং স্মার্ট পড়াশোনাই সাফল্যের চাবিকাঠি।"
  );
  const [lang, setLang] = useState<"bn-BD" | "en-US">("bn-BD");
  const [gender, setGender] = useState<"female" | "male">("female");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioExt, setAudioExt] = useState("mp3");
  const [activeVoiceLabel, setActiveVoiceLabel] = useState<string>("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopAll = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const speakWithBrowserFallback = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("আপনার ব্রাউজারে ভয়েস সাপোর্ট নেই");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.trim());
    utter.lang = lang;
    utter.rate = rate;
    utter.pitch = pitch;

    const voices = window.speechSynthesis.getVoices();
    const prefix = lang.slice(0, 2).toLowerCase();
    const langVoices = voices.filter((v) =>
      v.lang.toLowerCase().startsWith(prefix)
    );
    const pool = langVoices.length > 0 ? langVoices : voices;
    const genderRe =
      gender === "male"
        ? /male|pradeep|david|mark|andrew|guy|daniel|bashkar|ravi/i
        : /female|nabanita|zira|jenny|aria|samantha|tanishaa|heera/i;
    const matched = pool.find((v) => genderRe.test(v.name)) || pool[0];
    if (matched) utter.voice = matched;
    if (!pool.some((v) => genderRe.test(v.name))) {
      utter.pitch =
        gender === "male"
          ? Math.max(0.6, pitch * 0.82)
          : Math.min(1.5, pitch * 1.12);
    }

    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setActiveVoiceLabel(
      matched
        ? `${matched.name} (${gender === "male" ? "পুরুষ" : "নারী"})`
        : `ব্রাউজার ভয়েস (${gender === "male" ? "পুরুষ" : "নারী"})`
    );
    window.speechSynthesis.speak(utter);
  };

  const handleSpeak = async () => {
    if (!text.trim()) {
      toast.error("অনুগ্রহ করে কিছু লেখা লিখুন");
      return;
    }
    stopAll();
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setAudioUrl(null);
    setActiveVoiceLabel("");
    setLoading(true);

    try {
      const res = await fetch("/api/tools/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          lang,
          gender,
          rate,
          pitch,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data?.audioBase64) {
        const { url, ext } = pcm16Base64ToPlayableUrl(
          data.audioBase64,
          data.mimeType || "audio/mpeg"
        );
        objectUrlRef.current = url;
        setAudioUrl(url);
        setAudioExt(ext);
        setActiveVoiceLabel(
          data.model
            ? `${data.model} (${gender === "male" ? "পুরুষ কণ্ঠ" : "নারী কণ্ঠ"})`
            : gender === "male"
            ? "পুরুষ কণ্ঠ"
            : "নারী কণ্ঠ"
        );

        const audio = new Audio(url);
        audio.playbackRate = rate;
        audio.onplay = () => setSpeaking(true);
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => {
          setSpeaking(false);
          speakWithBrowserFallback();
        };
        audioRef.current = audio;
        try {
          await audio.play();
        } catch {
          toast("নিচের অডিও প্লেয়ার থেকে Play বাটনে ক্লিক করুন");
        }
        return;
      }

      speakWithBrowserFallback();
    } catch {
      speakWithBrowserFallback();
    } finally {
      setLoading(false);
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
            <span className="text-slate-800">Text to Speech</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            টেক্সট টু স্পিচ (Text to Speech)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            পড়াশোনার নোট, রচনা বা ইংরেজি অনুচ্ছেদ লিখে প্রাকৃতিক বাংলা ও ইংরেজি ভয়েসে শুনুন এবং অডিও ডাউনলোড করুন।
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
            <div className="flex flex-wrap items-center gap-2">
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
            className="w-full p-4 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-[#772B91]"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={handleSpeak}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-slate-800 text-white text-xs sm:text-sm font-black cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <FaSpinner className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FaPlay className="w-3.5 h-3.5" />
              )}
              <span>
                {loading
                  ? "ভয়েস তৈরি হচ্ছে..."
                  : speaking
                  ? "পুনরায় শুনুন"
                  : "ভয়েস চালু করুন"}
              </span>
            </button>
            <button
              type="button"
              onClick={stopAll}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#C8102E] border border-rose-200 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <FaStop className="w-3.5 h-3.5" />
              <span>থামান</span>
            </button>

            {audioUrl && (
              <a
                href={audioUrl}
                download={`shikkhanova-tts-${gender}-${Date.now()}.${audioExt}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs sm:text-sm font-bold"
              >
                <FaDownload className="w-3.5 h-3.5" />
                <span>অডিও ডাউনলোড</span>
              </a>
            )}
          </div>

          {audioUrl && (
            <div className="pt-2">
              <audio controls src={audioUrl} className="w-full h-10" />
            </div>
          )}

          {activeVoiceLabel && (
            <p className="text-[11px] font-bold text-slate-500">
              সক্রিয় ভয়েস: <span className="text-[#0A1E3C]">{activeVoiceLabel}</span>
            </p>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <FaVolumeHigh className="w-4 h-4 text-[#772B91]" />
            <h2 className="text-sm font-black text-slate-800">ভয়েস সেটিংস</h2>
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-700 mb-1.5">
              কণ্ঠস্বর (Voice)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGender("female")}
                className={`py-2 rounded-xl text-xs font-bold cursor-pointer border ${
                  gender === "female"
                    ? "bg-blue-50 border-[#772B91] text-[#772B91]"
                    : "bg-slate-50 border-slate-200 text-slate-600"
                }`}
              >
                নারী কণ্ঠ
              </button>
              <button
                type="button"
                onClick={() => setGender("male")}
                className={`py-2 rounded-xl text-xs font-bold cursor-pointer border ${
                  gender === "male"
                    ? "bg-blue-50 border-[#772B91] text-[#772B91]"
                    : "bg-slate-50 border-slate-200 text-slate-600"
                }`}
              >
                পুরুষ কণ্ঠ
              </button>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>গতি (Speed)</span>
              <span>{rate.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.8"
              step="0.1"
              value={rate}
              onChange={(e) => {
                const next = Number(e.target.value);
                setRate(next);
                if (audioRef.current) audioRef.current.playbackRate = next;
              }}
              className="w-full accent-[#772B91]"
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
              className="w-full accent-[#772B91]"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
            <strong>টিপস:</strong> সার্ভার-ভিত্তিক প্রাকৃতিক বাংলা ও ইংরেজি ভয়েস অডিও তৈরি করে সরাসরি শোনা ও ডাউনলোড করা যাবে।
          </div>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
