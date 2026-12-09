"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FaArrowsLeftRight, FaCopy, FaTrash } from "react-icons/fa6";
import toast from "react-hot-toast";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

// Core Bijoy (ASCII/ANSI) <-> Unicode conversion map
const BIJOY_TO_UNICODE_MAP: Record<string, string> = {
  Av: "আ", A: "অ", B: "ই", C: "ঈ", D: "উ", E: "ঊ", F: "ঋ", G: "এ", H: "ঐ", I: "ও", J: "ঔ",
  K: "ক", L: "খ", M: "গ", N: "ঘ", O: "ঙ", P: "চ", Q: "ছ", R: "জ", S: "ঝ", T: "ঞ",
  U: "ট", V: "ঠ", W: "ড", X: "ঢ", Y: "ণ", Z: "ত", _: "থ", "`": "দ", a: "ধ", b: "ন",
  c: "প", d: "ফ", e: "ব", f: "ভ", g: "ম", h: "য", i: "র", j: "ল", k: "শ", l: "ষ",
  m: "স", n: "হ", o: "ড়", p: "ঢ়", q: "য়", r: "ৎ", s: "ং", t: "ঃ", u: "ঁ",
  v: "া", w: "ি", x: "ী", y: "ু", z: "ূ", "~": "ৃ", "‡": "ে", "‰": "ৈ", "†": "ো", "Š": "ৌ",
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪", "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
  "|": "।", "&": "্",
};

const UNICODE_TO_BIJOY_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(BIJOY_TO_UNICODE_MAP).map(([b, u]) => [u, b])
);

function convertBijoyToUnicode(input: string): string {
  let out = input.replace(/Av/g, "আ");
  out = out
    .split("")
    .map((ch) => BIJOY_TO_UNICODE_MAP[ch] ?? ch)
    .join("");
  // Reorder pre-base vowel signs (ি, ে, ৈ) placed before consonant in Bijoy
  out = out.replace(/([িেৈ])([ক-হড়ঢ়য়])/g, "$2$1");
  return out;
}

function convertUnicodeToBijoy(input: string): string {
  // Reorder vowel signs (ি, ে, ৈ) before consonant for Bijoy
  let out = input.replace(/([ক-হড়ঢ়য়])([িেৈ])/g, "$2$1");
  out = out.replace(/আ/g, "Av");
  out = out
    .split("")
    .map((ch) => UNICODE_TO_BIJOY_MAP[ch] ?? ch)
    .join("");
  return out;
}

export default function BijoyUnicodePage() {
  const [bijoyText, setBijoyText] = useState("");
  const [unicodeText, setUnicodeText] = useState("");

  return (
    <div className="w-full space-y-6 pb-12">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800">হোম</Link>
          <span>/</span>
          <span>টুলস</span>
          <span>/</span>
          <span className="text-slate-800">Bijoy ↔ Unicode</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
          বিজয় ↔ ইউনিকোড বাংলা কনভার্টার
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          SutonnyMJ (বিজয়) লেখাকে ওয়েব/অভ্র ইউনিকোডে এবং ইউনিকোড বাংলাকে বিজয়ে রূপান্তর করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-800">বিজয় (SutonnyMJ) বক্স</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(bijoyText);
                  toast.success("বিজয় টেক্সট কপি হয়েছে!");
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <FaCopy className="inline mr-1" /> কপি
              </button>
              <button
                type="button"
                onClick={() => setBijoyText("")}
                className="px-2.5 py-1 rounded-lg bg-rose-50 text-xs font-bold text-rose-600 cursor-pointer"
              >
                <FaTrash className="inline" />
              </button>
            </div>
          </div>
          <textarea
            rows={8}
            value={bijoyText}
            onChange={(e) => setBijoyText(e.target.value)}
            placeholder="এখানে বিজয় (SutonnyMJ) টেক্সট পেস্ট করুন..."
            className="w-full p-3.5 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              setUnicodeText(convertBijoyToUnicode(bijoyText));
              toast.success("ইউনিকোডে রূপান্তর হয়েছে!");
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-xs font-black cursor-pointer"
          >
            <FaArrowsLeftRight /> বিজয় → ইউনিকোড করুন
          </button>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-800">ইউনিকোড (Avro / Web) বক্স</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(unicodeText);
                  toast.success("ইউনিকোড টেক্সট কপি হয়েছে!");
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <FaCopy className="inline mr-1" /> কপি
              </button>
              <button
                type="button"
                onClick={() => setUnicodeText("")}
                className="px-2.5 py-1 rounded-lg bg-rose-50 text-xs font-bold text-rose-600 cursor-pointer"
              >
                <FaTrash className="inline" />
              </button>
            </div>
          </div>
          <textarea
            rows={8}
            value={unicodeText}
            onChange={(e) => setUnicodeText(e.target.value)}
            placeholder="এখানে ইউনিকোড বাংলা লিখুন বা পেস্ট করুন..."
            className="w-full p-3.5 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              setBijoyText(convertUnicodeToBijoy(unicodeText));
              toast.success("বিজয়ে রূপান্তর হয়েছে!");
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0A1E3C] hover:bg-[#0d6efd] text-white text-xs font-black cursor-pointer"
          >
            <FaArrowsLeftRight /> ইউনিকোড → বিজয় করুন
          </button>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
