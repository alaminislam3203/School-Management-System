"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaBookBookmark, FaPlus, FaVolumeHigh, FaArrowRight, FaLayerGroup } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

interface VocabWord {
  word: string;
  meaning: string;
  synonym: string;
  antonym: string;
  example: string;
  level: "SSC" | "HSC" | "Admission";
}

const INITIAL_WORDS: VocabWord[] = [
  {
    word: "Diligent",
    meaning: "পরিশ্রমী, অধ্যবসায়ী",
    synonym: "Hardworking, Assiduous",
    antonym: "Lazy, Negligent",
    example: "A diligent student always achieves success.",
    level: "SSC",
  },
  {
    word: "Resilient",
    meaning: "স্থিতিস্থাপক, প্রতিকূলতা কাটিয়ে উঠতে সক্ষম",
    synonym: "Adaptable, Tough",
    antonym: "Fragile, Weak",
    example: "She remained resilient despite every obstacle.",
    level: "HSC",
  },
  {
    word: "Eloquence",
    meaning: "বাগ্মিতা, সুন্দর ও স্পষ্টভাবে বলার ক্ষমতা",
    synonym: "Fluency, Articulacy",
    antonym: "Inarticulateness",
    example: "His eloquence inspired the entire audience.",
    level: "Admission",
  },
  {
    word: "Prudent",
    meaning: "বিচক্ষণ, দূরদর্শী",
    synonym: "Wise, Sensible",
    antonym: "Reckless, Foolish",
    example: "It is prudent to revise chapters before the exam.",
    level: "HSC",
  },
  {
    word: "Alleviate",
    meaning: "লাঘব করা, উপশম করা",
    synonym: "Ease, Mitigate",
    antonym: "Aggravate, Worsen",
    example: "Regular practice helps alleviate exam anxiety.",
    level: "Admission",
  },
  {
    word: "Benevolent",
    meaning: "দয়ালু, পরোপকারী",
    synonym: "Kind, Generous",
    antonym: "Cruel, Selfish",
    example: "The benevolent teacher helped every weak student.",
    level: "SSC",
  },
];

export default function VocabularyBuilderPage() {
  const [words, setWords] = useState<VocabWord[]>(INITIAL_WORDS);
  const [filter, setFilter] = useState<"ALL" | "SSC" | "HSC" | "Admission">("ALL");
  const [search, setSearch] = useState("");
  const [newWord, setNewWord] = useState({
    word: "",
    meaning: "",
    synonym: "",
    antonym: "",
    example: "",
    level: "SSC" as "SSC" | "HSC" | "Admission",
  });

  const filtered = useMemo(() => {
    return words.filter((w) => {
      if (filter !== "ALL" && w.level !== filter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.synonym.toLowerCase().includes(q)
      );
    });
  }, [words, filter, search]);

  const speakWord = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    window.speechSynthesis.speak(u);
  };

  const addWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.word.trim() || !newWord.meaning.trim()) return;
    setWords((prev) => [
      {
        ...newWord,
        word: newWord.word.trim(),
        meaning: newWord.meaning.trim(),
        synonym: newWord.synonym.trim() || "—",
        antonym: newWord.antonym.trim() || "—",
        example: newWord.example.trim() || `Example with ${newWord.word.trim()}.`,
      },
      ...prev,
    ]);
    setNewWord({ word: "", meaning: "", synonym: "", antonym: "", example: "", level: "SSC" });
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
            <span className="text-slate-800">Vocabulary Builder</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            ভোকাবুলারি বিল্ডার (Vocabulary Builder)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            SSC, HSC ও ভর্তি পরীক্ষার গুরুত্বপূর্ণ ইংরেজি শব্দের অর্থ, Synonym, Antonym ও উচ্চারণ শিখুন।
          </p>
        </div>

        <Link
          href="/tools/flashcards"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaLayerGroup className="w-3.5 h-3.5" />
          <span>ফ্ল্যাশকার্ড</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "SSC", "HSC", "Admission"] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setFilter(lv)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                filter === lv ? "bg-[#772B91] text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              {lv === "ALL" ? "সকল স্তর" : lv}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="শব্দ বা অর্থ খুঁজুন..."
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold w-full sm:w-64"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((w, i) => (
          <div
            key={`${w.word}-${i}`}
            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                  {w.level}
                </span>
                <h3 className="text-lg font-black text-[#772B91] mt-1">{w.word}</h3>
              </div>
              <button
                type="button"
                onClick={() => speakWord(w.word)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#772B91] cursor-pointer"
                title="উচ্চারণ শুনুন"
              >
                <FaVolumeHigh className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-sm font-bold text-slate-800">{w.meaning}</p>
            <div className="text-xs text-slate-600 space-y-1 pt-1 border-t border-slate-100">
              <p><strong>Synonym:</strong> {w.synonym}</p>
              <p><strong>Antonym:</strong> {w.antonym}</p>
              <p className="italic text-slate-500">"{w.example}"</p>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={addWord}
        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <FaBookBookmark className="w-4 h-4 text-[#772B91]" />
          <h2 className="text-sm font-black text-slate-800">নিজের নতুন শব্দ যুক্ত করুন</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={newWord.word}
            onChange={(e) => setNewWord({ ...newWord, word: e.target.value })}
            placeholder="ইংরেজি শব্দ *"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
          />
          <input
            type="text"
            required
            value={newWord.meaning}
            onChange={(e) => setNewWord({ ...newWord, meaning: e.target.value })}
            placeholder="বাংলা অর্থ *"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
          />
          <select
            value={newWord.level}
            onChange={(e) =>
              setNewWord({ ...newWord, level: e.target.value as "SSC" | "HSC" | "Admission" })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
          >
            <option value="SSC">SSC</option>
            <option value="HSC">HSC</option>
            <option value="Admission">Admission</option>
          </select>
          <input
            type="text"
            value={newWord.synonym}
            onChange={(e) => setNewWord({ ...newWord, synonym: e.target.value })}
            placeholder="Synonym"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
          />
          <input
            type="text"
            value={newWord.antonym}
            onChange={(e) => setNewWord({ ...newWord, antonym: e.target.value })}
            placeholder="Antonym"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
          />
          <input
            type="text"
            value={newWord.example}
            onChange={(e) => setNewWord({ ...newWord, example: e.target.value })}
            placeholder="উদাহরণ বাক্য"
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
        >
          <FaPlus className="w-3.5 h-3.5" />
          <span>শব্দ যোগ করুন</span>
        </button>
      </form>

      <AllToolsPillBar />
    </div>
  );
}
