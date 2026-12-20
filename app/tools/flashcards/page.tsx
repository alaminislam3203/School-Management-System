"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaLayerGroup, FaPlus, FaChevronLeft, FaChevronRight, FaTrash } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

interface CardItem {
  id: string;
  front: string;
  back: string;
}

const DEFAULT_CARDS: CardItem[] = [
  { id: "1", front: "নিউটনের ২য় সূত্র কী?", back: "F = ma (বল = ভর × ত্বরণ)" },
  { id: "2", front: "(a + b)² এর সূত্র", back: "a² + 2ab + b²" },
  { id: "3", front: "পানির রাসায়নিক সংকেত", back: "H₂O (হাইড্রোজেন ও অক্সিজেন)" },
  { id: "4", front: "Ubiquitous অর্থ কী?", back: "সর্বব্যাপী / সব জায়গায় বিরাজমান" },
];

export default function FlashcardsPage() {
  const [cards, setCards] = useState<CardItem[]>(DEFAULT_CARDS);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("sn_flashcards") || "null");
      if (Array.isArray(saved) && saved.length > 0) setCards(saved);
    } catch {}
  }, []);

  const persist = (next: CardItem[]) => {
    setCards(next);
    try {
      localStorage.setItem("sn_flashcards", JSON.stringify(next));
    } catch {}
  };

  const addCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    const next = [...cards, { id: String(Date.now()), front: front.trim(), back: back.trim() }];
    persist(next);
    setFront("");
    setBack("");
    setIndex(next.length - 1);
    setFlipped(false);
  };

  const current = cards[index] || cards[0];

  return (
    <div className="w-full space-y-6 pb-12">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800">হোম</Link>
          <span>/</span>
          <span>টুলস</span>
          <span>/</span>
          <span className="text-slate-800">Study Flashcards</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
          ডিজিটাল ফ্ল্যাশকার্ড মেকার (Study Flashcards)
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          কার্ডে ক্লিক করে উত্তর দেখুন, নতুন সূত্র বা ভোকাবুলারি যোগ করে দ্রুত রিভিশন দিন।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          {current ? (
            <>
              <div
                onClick={() => setFlipped((f) => !f)}
                className={`min-h-[240px] rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all select-none shadow-md ${
                  flipped
                    ? "bg-gradient-to-br from-emerald-700 to-teal-900 text-white"
                    : "bg-gradient-to-br from-[#051e36] via-[#772B91] to-[#163E7A] text-white"
                }`}
              >
                <span className="text-[10px] font-black uppercase tracking-widest text-[#facc15] mb-2">
                  {flipped ? "উত্তর (ক্লিক করে প্রশ্ন দেখুন)" : "প্রশ্ন / সূত্র (ক্লিক করে উত্তর দেখুন)"}
                </span>
                <p className="text-xl sm:text-2xl font-black leading-snug">
                  {flipped ? current.back : current.front}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setIndex((i) => (i - 1 + cards.length) % cards.length);
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer"
                >
                  <FaChevronLeft /> আগেরটি
                </button>
                <span className="text-xs font-black text-slate-600">
                  {index + 1} / {cards.length}
                </span>
                <div className="flex items-center gap-2">
                  {cards.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = cards.filter((c) => c.id !== current.id);
                        persist(next);
                        setIndex(0);
                        setFlipped(false);
                      }}
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 cursor-pointer"
                      title="মুছুন"
                    >
                      <FaTrash className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setIndex((i) => (i + 1) % cards.length);
                    }}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-bold cursor-pointer"
                  >
                    পরেরটি <FaChevronRight />
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>

        <form
          onSubmit={addCard}
          className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4"
        >
          <h2 className="text-sm font-black text-slate-800 flex items-center gap-2">
            <FaLayerGroup className="text-[#772B91]" /> নতুন ফ্ল্যাশকার্ড যোগ করুন
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              সামনের অংশ (প্রশ্ন / শব্দ / সূত্র)
            </label>
            <input
              type="text"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="যেমন: ওহমের সূত্র কী?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              পেছনের অংশ (উত্তর / ব্যাখ্যা)
            </label>
            <textarea
              rows={3}
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="V = IR"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
            />
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-black cursor-pointer"
          >
            <FaPlus /> কার্ড যোগ করুন
          </button>
        </form>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
