"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  FaArrowLeft,
  FaMagnifyingGlass,
  FaRotateRight,
  FaTrophy,
  FaSpinner,
  FaFire,
} from "react-icons/fa6";
import { RankTierIcon } from "@/components/student/RankTierIcon";

export interface Performer {
  id: string;
  studentId?: string | null;
  rank?: number;
  name: string;
  photoUrl: string;
  classGrade: number;
  rollNumber?: number;
  subject: string;
  period: "weekly" | "monthly";
  totalScore: number;
  examScorePercent: number;
  attendancePercent: number;
  attentiveMin: number;
  examsCount?: number;
  date?: string;
  displayScore?: number;
  currentStreak?: number;
  studyXp?: number;
  rankTier?: { id: string; name: string; bnName: string; emoji: string };
}

const SUBJECT_OPTIONS = [
  { id: "all", label: "সকল বিষয়", en: "ALL SUBJECTS" },
  { id: "Physics", label: "পদার্থবিজ্ঞান", en: "PHYSICS" },
  { id: "Mathematics", label: "গণিত ও উচ্চতর গণিত", en: "MATHEMATICS" },
  { id: "Chemistry", label: "রসায়ন", en: "CHEMISTRY" },
  { id: "Biology", label: "জীববিজ্ঞান", en: "BIOLOGY" },
  { id: "English", label: "ইংরেজি", en: "ENGLISH" },
  { id: "Bangla", label: "বাংলা", en: "BANGLA" },
  { id: "General Science", label: "সাধারণ বিজ্ঞান", en: "GENERAL SCIENCE" },
];

export default function StudentLeaderboardPage() {
  const { data: session } = useSession();

  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [performers, setPerformers] = useState<Performer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [periodFallback, setPeriodFallback] = useState<boolean>(false);

  const fetchPerformers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/leaderboard?subject=${encodeURIComponent(selectedSubject)}&classGrade=${encodeURIComponent(
          selectedClass
        )}&period=${period}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      let apiList: Performer[] =
        data?.success && Array.isArray(data.performers) ? data.performers : [];
      setPeriodFallback(Boolean(data?.periodFallback));

      // Merge current user's local quiz results if present and not already in DB results
      try {
        const stored = localStorage.getItem("sn_quiz_results");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const localMapped: Performer[] = parsed.map((item: any, idx: number) => {
              const rawSub = String(item.subject || "");
              const mappedSub = rawSub.includes("পদার্থ")
                ? "Physics"
                : rawSub.includes("গণিত")
                  ? "Mathematics"
                  : rawSub.includes("রসায়ন") || rawSub.includes("রসায়ন")
                    ? "Chemistry"
                    : rawSub.includes("জীব")
                      ? "Biology"
                      : rawSub.includes("ইংরেজি")
                        ? "English"
                        : rawSub.includes("বাংলা")
                          ? "Bangla"
                          : "General Science";

              const pct =
                item.percentage ||
                (item.score ? Math.round((item.score / (item.total || 10)) * 100) : 0);

              return {
                id: `local-${item.id || idx}`,
                name: item.name || session?.user?.name || "শিক্ষার্থী",
                photoUrl:
                  session?.user?.image ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                    item.name || session?.user?.name || "S"
                  )}&backgroundColor=0a1e3c`,
                classGrade: parseInt(item.classGrade, 10) || 10,
                subject: mappedSub,
                period,
                totalScore: pct,
                examScorePercent: pct,
                attendancePercent: 100,
                attentiveMin: 40,
              };
            });

            const matchingLocal = localMapped.filter((l) => {
              const matchSub =
                selectedSubject === "all" ||
                l.subject.toLowerCase() === selectedSubject.toLowerCase();
              const matchCls =
                selectedClass === "all" ||
                String(l.classGrade) === selectedClass;
              return matchSub && matchCls;
            });

            if (matchingLocal.length > 0) {
              const combined = [...apiList, ...matchingLocal];
              apiList = combined.filter(
                (v, i, a) =>
                  a.findIndex(
                    (t) => t.name.toLowerCase() === v.name.toLowerCase()
                  ) === i
              );
            }
          }
        }
      } catch {}

      setPerformers(apiList);
    } catch (err) {
      console.warn("Could not load live leaderboard from API:", err);
      setPerformers([]);
    } finally {
      setLoading(false);
    }
  }, [selectedSubject, selectedClass, period, session]);

  useEffect(() => {
    void fetchPerformers();
  }, [fetchPerformers]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return performers
      .filter((item) => {
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.subject.toLowerCase().includes(q) ||
          String(item.classGrade).includes(q)
        );
      })
      .sort((a, b) => b.totalScore - a.totalScore)
      .map((item, index) => ({
        ...item,
        rank: index + 1,
        displayScore: item.displayScore ?? item.totalScore,
      }));
  }, [performers, searchQuery]);

  const rank1 = filteredList[0];
  const rank2 = filteredList[1];
  const rank3 = filteredList[2];
  const restRankers = filteredList.slice(3, 10);

  const currentSubjectMeta =
    SUBJECT_OPTIONS.find((s) => s.id === selectedSubject) || SUBJECT_OPTIONS[0];

  const isMe = (p: Performer) =>
    Boolean(
      (session?.user?.id && p.studentId && p.studentId === session.user.id) ||
        (session?.user?.name &&
          p.name.trim().toLowerCase() === session.user.name.trim().toLowerCase())
    );

  return (
    <div
      style={{
        background:
          "radial-gradient(circle 900px at 50% -120px, #163E7A 0%, #772B91 45%, #051e36 80%, #031526 100%)",
      }}
      className="min-h-[82vh] text-white rounded-2xl sm:rounded-3xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 select-none shadow-xl border border-[#0b2b4c]"
    >
      <div className="w-full space-y-6 sm:space-y-10 max-w-[1240px] mx-auto">
        {/* TOP BAR: BACK BUTTON (LEFT) & WEEKLY / MONTHLY TOGGLE (RIGHT) */}
        <header className="flex items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-3">
            <Link
              href="/student/account"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition active:scale-95 shadow-sm"
              title="অ্যাকাউন্টে ফিরে যান"
            >
              <FaArrowLeft className="w-4 h-4" />
            </Link>
            <div className="hidden sm:block">
              <p className="text-[11px] font-bold text-sky-300 uppercase tracking-wider">
                নীলফামারী ক্যাডেট একাডেমি মেধাতালিকা
              </p>
              <p className="text-[11px] text-slate-300">
                মোট অংশগ্রহণকারী: {filteredList.length} জন
              </p>
            </div>
          </div>

          {/* Time Period Pill Toggle */}
          <div className="bg-[#04172a] border border-[#154673] p-1 rounded-full flex items-center shadow-lg">
            <button
              type="button"
              onClick={() => setPeriod("weekly")}
              className={`px-4 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                period === "weekly"
                  ? "bg-[#facc15] text-slate-950 shadow-md"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              WEEKLY
            </button>
            <button
              type="button"
              onClick={() => setPeriod("monthly")}
              className={`px-4 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                period === "monthly"
                  ? "bg-[#facc15] text-slate-950 shadow-md"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              MONTHLY
            </button>
          </div>
        </header>

        {/* HERO TITLE */}
        <div className="text-center space-y-1 sm:space-y-2 pt-1">
          <p className="text-xs sm:text-sm font-black uppercase tracking-[0.25em] text-sky-400 drop-shadow-sm">
            {currentSubjectMeta.en}
          </p>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-[#facc15] drop-shadow-[0_4px_24px_rgba(250,204,21,0.35)]">
            TOP PERFORMERS
          </h1>
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.2em] text-slate-300">
            OF THE {period === "weekly" ? "WEEK" : "MONTH"}
            {periodFallback ? " • সাম্প্রতিক ফলাফল" : ""}
          </p>
        </div>

        {/* DYNAMIC SUBJECT & CLASS CONTROLS */}
        <div className="bg-[#04172a]/90 backdrop-blur-md rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-[#154673] flex flex-col md:flex-row items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {SUBJECT_OPTIONS.map((sub) => {
              const active = selectedSubject === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubject(sub.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-[#772B91] text-white shadow-md"
                      : "bg-white/5 hover:bg-white/10 text-slate-300"
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="bg-[#051e36] border border-[#154673] rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:border-[#facc15]"
            >
              <option value="all">সকল শ্রেণি (All)</option>
              <option value="4">৪র্থ শ্রেণি</option>
              <option value="5">৫ম শ্রেণি</option>
              <option value="6">৬ষ্ঠ শ্রেণি</option>
              <option value="7">৭ম শ্রেণি</option>
              <option value="8">৮ম শ্রেণি</option>
              <option value="9">৯ম শ্রেণি</option>
              <option value="10">১০ম শ্রেণি</option>
              <option value="11">একাদশ শ্রেণি</option>
              <option value="12">দ্বাদশ শ্রেণি</option>
            </select>

            <div className="relative flex-1 md:w-44">
              <FaMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3 h-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="নাম খুঁজুন..."
                className="w-full bg-[#051e36] border border-[#154673] rounded-xl pl-8 pr-3 py-2 text-xs font-semibold text-white placeholder-slate-400 focus:outline-none focus:border-[#facc15]"
              />
            </div>

            <button
              type="button"
              onClick={() => void fetchPerformers()}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition active:scale-95 cursor-pointer"
              title="তথ্য রিফ্রেশ করুন"
            >
              <FaRotateRight className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* LOADING OR EMPTY STATE */}
        {loading ? (
          <div className="bg-[#04172a]/80 border border-[#154673] rounded-3xl p-12 text-center space-y-3">
            <FaSpinner className="w-7 h-7 text-[#facc15] animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-300">
              রিয়েল-টাইম মেধাতালিকা লোড হচ্ছে...
            </p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="bg-[#04172a]/80 border border-[#154673] rounded-3xl p-12 text-center space-y-3">
            <FaTrophy className="w-10 h-10 text-[#facc15]/70 mx-auto" />
            <h3 className="text-base font-extrabold text-white">
              এই ফিল্টারে এখনো কোনো পরীক্ষার ফলাফল পাওয়া যায়নি
            </h3>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              অন্য বিষয় বা &ldquo;সকল বিষয় / সকল শ্রেণি&rdquo; নির্বাচন করে দেখুন অথবা কুইজ/পরীক্ষায় অংশগ্রহণ করুন।
            </p>
          </div>
        ) : (
          <>
            {/* TOP 3 PODIUM: 2nd (Left) | 1st (Center, Elevated) | 3rd (Right) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-end pt-4 sm:pt-8">
              {/* 2ND PLACE CARD */}
              {rank2 && (
                <div
                  style={{
                    background:
                      "linear-gradient(155deg, #475569 0%, #334155 50%, #1e293b 100%)",
                  }}
                  className={`rounded-3xl p-5 sm:p-6 border shadow-2xl relative overflow-hidden backdrop-blur-md flex flex-col justify-between min-h-[380px] group transition-all duration-300 md:order-1 ${
                    isMe(rank2)
                      ? "border-[#facc15] ring-2 ring-[#facc15]/40"
                      : "border-slate-300/30"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-black tracking-widest text-slate-300 uppercase block">
                        SCORE
                      </span>
                      <div className="text-5xl sm:text-6xl font-black text-white tracking-tight drop-shadow-md">
                        {rank2.displayScore ?? rank2.totalScore}
                      </div>
                    </div>

                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden p-0.5 bg-gradient-to-tr from-slate-400 via-white to-slate-500 shadow-xl border border-white/50">
                      <img
                        src={rank2.photoUrl}
                        alt={rank2.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 py-4 text-center my-2">
                    <div>
                      <div className="text-base sm:text-lg font-black text-white">
                        {rank2.examScorePercent}%
                      </div>
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-300 uppercase tracking-tight block">
                        EXAM SCORE
                      </span>
                    </div>
                    <div>
                      <div className="text-base sm:text-lg font-black text-white">
                        {rank2.attendancePercent}%
                      </div>
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-300 uppercase tracking-tight block">
                        ATTENDANCE
                      </span>
                    </div>
                    <div>
                      <div className="text-base sm:text-lg font-black text-white">
                        {rank2.attentiveMin}min
                      </div>
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-300 uppercase tracking-tight block">
                        ATTENTIVE
                      </span>
                    </div>
                  </div>

                  <div className="relative pt-2 flex items-end justify-between">
                    <div className="z-10 max-w-[65%]">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span className="text-[10px] font-bold text-slate-300">
                          শ্রেণি {rank2.classGrade}
                          {isMe(rank2) ? " • আপনি" : ""}
                        </span>
                        {rank2.rankTier && rank2.rankTier.id !== "STARTER" && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/15 text-[9.5px] font-black text-white">
                            <RankTierIcon tierId={rank2.rankTier.id} className="w-2.5 h-2.5" />
                            <span>{rank2.rankTier.name}</span>
                          </span>
                        )}
                        {(rank2.currentStreak ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-orange-500/25 text-[9.5px] font-black text-orange-200">
                            <FaFire className="w-2.5 h-2.5 text-orange-400" />
                            <span>{rank2.currentStreak}d</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-white leading-tight uppercase line-clamp-2 drop-shadow">
                        {rank2.name}
                      </h3>
                    </div>

                    <div className="relative w-28 h-28 sm:w-32 sm:h-32 -mr-3 -mb-3 pointer-events-none drop-shadow-2xl flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        <defs>
                          <linearGradient id="silverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#FFFFFF" />
                            <stop offset="40%" stopColor="#CBD5E1" />
                            <stop offset="70%" stopColor="#94A3B8" />
                            <stop offset="100%" stopColor="#475569" />
                          </linearGradient>
                        </defs>
                        <path d="M 30 15 L 70 15 L 65 55 Q 50 70 35 55 Z" fill="url(#silverGrad)" />
                        <path d="M 28 22 Q 12 28 24 45 Q 32 50 33 42" fill="none" stroke="url(#silverGrad)" strokeWidth="4.5" strokeLinecap="round" />
                        <path d="M 72 22 Q 88 28 76 45 Q 68 50 67 42" fill="none" stroke="url(#silverGrad)" strokeWidth="4.5" strokeLinecap="round" />
                        <rect x="44" y="60" width="12" height="15" rx="3" fill="url(#silverGrad)" />
                        <path d="M 32 75 L 68 75 L 64 88 L 36 88 Z" fill="url(#silverGrad)" />
                      </svg>
                      <span className="absolute top-9 font-black text-xs sm:text-sm text-slate-800 tracking-tight">
                        2nd
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* 1ST PLACE CARD */}
              {rank1 && (
                <div
                  style={{
                    background:
                      "linear-gradient(155deg, #772B91 0%, #0F2C59 50%, #051e36 100%)",
                  }}
                  className="rounded-3xl p-6 sm:p-7 border border-[#facc15]/60 shadow-[0_20px_50px_rgba(13,110,253,0.4)] relative overflow-hidden backdrop-blur-md flex flex-col justify-between min-h-[420px] md:-translate-y-6 z-20 group transition-all duration-300 md:order-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-black tracking-widest text-[#facc15] uppercase block">
                        SCORE
                      </span>
                      <div className="text-5xl sm:text-6xl md:text-7xl font-black text-white tracking-tight drop-shadow-lg">
                        {rank1.displayScore ?? rank1.totalScore}
                      </div>
                    </div>

                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden p-0.5 bg-gradient-to-tr from-[#facc15] via-amber-200 to-yellow-600 shadow-2xl border-2 border-[#facc15]">
                      <img
                        src={rank1.photoUrl}
                        alt={rank1.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 py-4 text-center my-3 border-y border-white/15">
                    <div>
                      <div className="text-lg sm:text-xl font-black text-white">
                        {rank1.examScorePercent}%
                      </div>
                      <span className="text-[8px] sm:text-[9px] font-black text-sky-200 uppercase tracking-tight block">
                        EXAM SCORE
                      </span>
                    </div>
                    <div>
                      <div className="text-lg sm:text-xl font-black text-white">
                        {rank1.attendancePercent}%
                      </div>
                      <span className="text-[8px] sm:text-[9px] font-black text-sky-200 uppercase tracking-tight block">
                        ATTENDANCE
                      </span>
                    </div>
                    <div>
                      <div className="text-lg sm:text-xl font-black text-white">
                        {rank1.attentiveMin}min
                      </div>
                      <span className="text-[8px] sm:text-[9px] font-black text-sky-200 uppercase tracking-tight block">
                        ATTENTIVE
                      </span>
                    </div>
                  </div>

                  <div className="relative pt-2 flex items-end justify-between">
                    <div className="z-10 max-w-[65%]">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span className="text-[10px] font-bold text-[#facc15]">
                          শ্রেণি {rank1.classGrade}
                          {isMe(rank1) ? " • আপনি" : ""}
                        </span>
                        {rank1.rankTier && rank1.rankTier.id !== "STARTER" && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#facc15]/25 border border-[#facc15]/50 text-[9.5px] font-black text-[#facc15]">
                            <RankTierIcon tierId={rank1.rankTier.id} className="w-2.5 h-2.5" />
                            <span>{rank1.rankTier.name}</span>
                          </span>
                        )}
                        {(rank1.currentStreak ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-orange-500/30 text-[9.5px] font-black text-orange-200">
                            <FaFire className="w-2.5 h-2.5 text-orange-400" />
                            <span>{rank1.currentStreak}d</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight uppercase line-clamp-2 drop-shadow-md">
                        {rank1.name}
                      </h3>
                    </div>

                    <div className="relative w-32 h-32 sm:w-36 sm:h-36 -mr-4 -mb-4 pointer-events-none drop-shadow-[0_10px_20px_rgba(250,204,21,0.4)] flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        <defs>
                          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#FEF08A" />
                            <stop offset="30%" stopColor="#FACC15" />
                            <stop offset="70%" stopColor="#CA8A04" />
                            <stop offset="100%" stopColor="#713F12" />
                          </linearGradient>
                        </defs>
                        <path d="M 28 15 L 72 15 L 66 58 Q 50 75 34 58 Z" fill="url(#goldGrad)" />
                        <path d="M 26 22 Q 8 28 22 47 Q 30 54 32 44" fill="none" stroke="url(#goldGrad)" strokeWidth="4.5" strokeLinecap="round" />
                        <path d="M 74 22 Q 92 28 78 47 Q 70 54 68 44" fill="none" stroke="url(#goldGrad)" strokeWidth="4.5" strokeLinecap="round" />
                        <rect x="43" y="65" width="14" height="15" rx="3" fill="url(#goldGrad)" />
                        <path d="M 30 80 L 70 80 L 65 94 L 35 94 Z" fill="url(#goldGrad)" />
                      </svg>
                      <span className="absolute top-10 font-black text-sm sm:text-base text-amber-950 tracking-tight">
                        1st
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* 3RD PLACE CARD */}
              {rank3 && (
                <div
                  style={{
                    background:
                      "linear-gradient(155deg, #7c2d12 0%, #431407 55%, #1c1917 100%)",
                  }}
                  className={`rounded-3xl p-5 sm:p-6 border shadow-2xl relative overflow-hidden backdrop-blur-md flex flex-col justify-between min-h-[380px] group transition-all duration-300 md:order-3 ${
                    isMe(rank3)
                      ? "border-[#facc15] ring-2 ring-[#facc15]/40"
                      : "border-amber-700/50"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-black tracking-widest text-orange-200/80 uppercase block">
                        SCORE
                      </span>
                      <div className="text-5xl sm:text-6xl font-black text-white tracking-tight drop-shadow-md">
                        {rank3.displayScore ?? rank3.totalScore}
                      </div>
                    </div>

                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden p-0.5 bg-gradient-to-tr from-amber-600 via-orange-300 to-amber-800 shadow-xl border border-orange-200/40">
                      <img
                        src={rank3.photoUrl}
                        alt={rank3.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 py-4 text-center my-2">
                    <div>
                      <div className="text-base sm:text-lg font-black text-white">
                        {rank3.examScorePercent}%
                      </div>
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-300 uppercase tracking-tight block">
                        EXAM SCORE
                      </span>
                    </div>
                    <div>
                      <div className="text-base sm:text-lg font-black text-white">
                        {rank3.attendancePercent}%
                      </div>
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-300 uppercase tracking-tight block">
                        ATTENDANCE
                      </span>
                    </div>
                    <div>
                      <div className="text-base sm:text-lg font-black text-white">
                        {rank3.attentiveMin}min
                      </div>
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-300 uppercase tracking-tight block">
                        ATTENTIVE
                      </span>
                    </div>
                  </div>

                  <div className="relative pt-2 flex items-end justify-between">
                    <div className="z-10 max-w-[65%]">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span className="text-[10px] font-bold text-orange-200">
                          শ্রেণি {rank3.classGrade}
                          {isMe(rank3) ? " • আপনি" : ""}
                        </span>
                        {rank3.rankTier && rank3.rankTier.id !== "STARTER" && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/15 text-[9.5px] font-black text-white">
                            <RankTierIcon tierId={rank3.rankTier.id} className="w-2.5 h-2.5" />
                            <span>{rank3.rankTier.name}</span>
                          </span>
                        )}
                        {(rank3.currentStreak ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-orange-500/25 text-[9.5px] font-black text-orange-200">
                            <FaFire className="w-2.5 h-2.5 text-orange-400" />
                            <span>{rank3.currentStreak}d</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-white leading-tight uppercase line-clamp-2 drop-shadow">
                        {rank3.name}
                      </h3>
                    </div>

                    <div className="relative w-28 h-28 sm:w-32 sm:h-32 -mr-3 -mb-3 pointer-events-none drop-shadow-2xl flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        <defs>
                          <linearGradient id="bronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#FED7AA" />
                            <stop offset="35%" stopColor="#FB923C" />
                            <stop offset="70%" stopColor="#C2410C" />
                            <stop offset="100%" stopColor="#7C2D12" />
                          </linearGradient>
                        </defs>
                        <path d="M 30 15 L 70 15 L 65 55 Q 50 70 35 55 Z" fill="url(#bronzeGrad)" />
                        <path d="M 28 22 Q 12 28 24 45 Q 32 50 33 42" fill="none" stroke="url(#bronzeGrad)" strokeWidth="4.5" strokeLinecap="round" />
                        <path d="M 72 22 Q 88 28 76 45 Q 68 50 67 42" fill="none" stroke="url(#bronzeGrad)" strokeWidth="4.5" strokeLinecap="round" />
                        <rect x="44" y="60" width="12" height="15" rx="3" fill="url(#bronzeGrad)" />
                        <path d="M 32 75 L 68 75 L 64 88 L 36 88 Z" fill="url(#bronzeGrad)" />
                      </svg>
                      <span className="absolute top-9 font-black text-xs sm:text-sm text-amber-950 tracking-tight">
                        3rd
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RANKS 4TH TO 10TH */}
            {restRankers.length > 0 && (
              <div className="space-y-3 pt-4 sm:pt-6">
                {restRankers.map((performer, idx) => {
                  const currentRank = performer.rank || idx + 4;
                  const mine = isMe(performer);
                  return (
                    <div
                      key={performer.id}
                      className={`rounded-2xl sm:rounded-full bg-[#04172a]/90 hover:bg-[#072545] border p-2.5 sm:px-6 sm:py-3.5 flex items-center justify-between gap-3 shadow-lg hover:shadow-2xl transition-all duration-200 group ${
                        mine
                          ? "border-[#facc15] ring-1 ring-[#facc15]/40"
                          : "border-[#154673] hover:border-[#772B91]"
                      }`}
                    >
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-b from-sky-300 via-blue-500 to-blue-800 p-0.5 shadow-md flex items-center justify-center shrink-0">
                          <div className="w-full h-full rounded-full bg-[#051e36] border border-sky-300/40 flex items-center justify-center">
                            <span className="text-xs font-black text-white tracking-tight">
                              {currentRank}th
                            </span>
                          </div>
                        </div>

                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-white/30 shrink-0 shadow-sm">
                          <img
                            src={performer.photoUrl}
                            alt={performer.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-sm sm:text-base font-extrabold text-white truncate max-w-[130px] sm:max-w-[220px]">
                              {performer.name}
                            </h4>
                            {mine && (
                              <span className="px-1.5 py-0.5 rounded bg-[#facc15] text-slate-950 text-[9px] font-black shrink-0">
                                আপনি
                              </span>
                            )}
                            {performer.rankTier && performer.rankTier.id !== "STARTER" && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 text-sky-200 text-[9.5px] font-black shrink-0">
                                <RankTierIcon tierId={performer.rankTier.id} className="w-2.5 h-2.5" />
                                <span>{performer.rankTier.name}</span>
                              </span>
                            )}
                            {(performer.currentStreak ?? 0) > 0 && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 text-[9.5px] font-black shrink-0">
                                <FaFire className="w-2.5 h-2.5 text-orange-400" />
                                <span>{performer.currentStreak}d</span>
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-sky-300 font-semibold block">
                            শ্রেণি {performer.classGrade}
                            {performer.date ? ` • ${performer.date}` : ""}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-around flex-1 max-w-sm px-2 sm:px-6">
                        <div className="text-center">
                          <span className="text-xs sm:text-sm font-black text-white block">
                            {performer.examScorePercent}%
                          </span>
                          <span className="text-[7px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-tight block">
                            EXAM SCORE
                          </span>
                        </div>

                        <div className="text-center">
                          <span className="text-xs sm:text-sm font-black text-white block">
                            {performer.attendancePercent}%
                          </span>
                          <span className="text-[7px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-tight block">
                            ATTENDANCE
                          </span>
                        </div>

                        <div className="text-center">
                          <span className="text-xs sm:text-sm font-black text-white block">
                            {performer.attentiveMin}min
                          </span>
                          <span className="text-[7px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-tight block">
                            ATTENTIVE
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 pr-2 sm:pr-0 min-w-[50px]">
                        <div className="text-base sm:text-xl font-black text-[#facc15] tracking-tight">
                          {performer.displayScore ?? performer.totalScore}
                        </div>
                        <span className="text-[8px] sm:text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block -mt-0.5">
                          SCORE
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
