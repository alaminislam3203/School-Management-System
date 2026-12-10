"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FaCalculator, FaDeleteLeft, FaArrowRight } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function evaluateExpression(raw: string, isDeg: boolean): string {
  const cleaned = raw
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "Math.PI")
    .replace(/\be\b/g, "Math.E")
    .replace(/√\(/g, "Math.sqrt(")
    .replace(/(\d+(?:\.\d+)?)!/g, "fact($1)")
    .replace(/\^/g, "**")
    .replace(/sin\(/g, "trigSin(")
    .replace(/cos\(/g, "trigCos(")
    .replace(/tan\(/g, "trigTan(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/ln\(/g, "Math.log(");

  if (!/^[0-9+\-*/().,\sA-Za-z_]*$/.test(cleaned)) {
    throw new Error("Invalid");
  }

  const trigSin = (x: number) => Math.sin(isDeg ? (x * Math.PI) / 180 : x);
  const trigCos = (x: number) => Math.cos(isDeg ? (x * Math.PI) / 180 : x);
  const trigTan = (x: number) => Math.tan(isDeg ? (x * Math.PI) / 180 : x);

  const fn = new Function(
    "trigSin",
    "trigCos",
    "trigTan",
    "fact",
    `"use strict"; return (${cleaned});`
  );
  const val = fn(trigSin, trigCos, trigTan, factorial);
  if (typeof val !== "number" || !Number.isFinite(val)) {
    throw new Error("Math Error");
  }
  const rounded = Math.round(val * 1e10) / 1e10;
  return String(rounded);
}

export default function ScienceCalculatorPage() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("0");
  const [isDeg, setIsDeg] = useState(true);
  const [history, setHistory] = useState<Array<{ q: string; a: string }>>([]);

  const append = (token: string) => setExpr((prev) => prev + token);
  const clearAll = () => {
    setExpr("");
    setResult("0");
  };
  const backspace = () => setExpr((prev) => prev.slice(0, -1));

  const calculate = () => {
    if (!expr.trim()) return;
    try {
      const out = evaluateExpression(expr, isDeg);
      setResult(out);
      setHistory((prev) => [{ q: expr, a: out }, ...prev].slice(0, 8));
    } catch {
      setResult("ত্রুটি (Error)");
    }
  };

  const buttons = [
    ["sin(", "cos(", "tan(", "√(", "^"],
    ["log(", "ln(", "(", ")", "!"],
    ["7", "8", "9", "÷", "π"],
    ["4", "5", "6", "×", "e"],
    ["1", "2", "3", "-", "%"],
    ["0", ".", "00", "+", "="],
  ];

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Science Calculator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            সায়েন্স ক্যালকুলেটর (Scientific Calculator)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            পদার্থবিজ্ঞান, রসায়ন ও উচ্চতর গণিতের ত্রিকোণমিতি, লগারিদম, পাওয়ার ও ফ্যাক্টরিয়াল হিসাব করুন।
          </p>
        </div>

        <Link
          href="/tools/equation-solver"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaCalculator className="w-3.5 h-3.5" />
          <span>ইকুয়েশন সলভার</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#0A1E3C] text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
          {/* Display */}
          <div className="bg-slate-900/90 border border-white/10 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={() => setIsDeg((d) => !d)}
                className="px-2.5 py-0.5 rounded-md bg-white/10 hover:bg-white/20 font-bold text-amber-300 cursor-pointer"
              >
                মোড: {isDeg ? "DEG (ডিগ্রি)" : "RAD (রেডিয়ান)"}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={backspace}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 inline-flex items-center gap-1 cursor-pointer"
                >
                  <FaDeleteLeft className="w-3 h-3" />
                  <span>Del</span>
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="px-2.5 py-0.5 rounded bg-[#C8102E] hover:bg-rose-700 font-bold cursor-pointer"
                >
                  AC
                </button>
              </div>
            </div>
            <input
              type="text"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  calculate();
                }
              }}
              placeholder="যেমন: sin(30) + log(100)"
              className="w-full bg-transparent text-right text-sm sm:text-base font-mono text-slate-300 focus:outline-none"
            />
            <div className="text-right text-2xl sm:text-3xl font-black font-mono text-white break-all">
              {result}
            </div>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-5 gap-2">
            {buttons.flat().map((btn) => {
              const isEquals = btn === "=";
              const isOp = ["+", "-", "×", "÷", "^"].includes(btn);
              return (
                <button
                  key={btn}
                  type="button"
                  onClick={() => {
                    if (btn === "=") calculate();
                    else if (btn === "%") append("/100");
                    else append(btn);
                  }}
                  className={`py-3 rounded-xl text-sm font-bold transition cursor-pointer ${
                    isEquals
                      ? "bg-[#C8102E] hover:bg-rose-700 text-white"
                      : isOp
                      ? "bg-blue-600/80 hover:bg-blue-600 text-white"
                      : "bg-white/10 hover:bg-white/20 text-slate-100"
                  }`}
                >
                  {btn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-sm font-black text-slate-800">
              সাম্প্রতিক হিসাব (History)
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500">
                কোনো হিসাব করলে এখানে তার তালিকা সংরক্ষিত থাকবে।
              </p>
            ) : (
              <ul className="space-y-2">
                {history.map((item, idx) => (
                  <li
                    key={idx}
                    onClick={() => {
                      setExpr(item.q);
                      setResult(item.a);
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="text-xs font-mono text-slate-600 truncate">
                      {item.q}
                    </span>
                    <span className="text-xs font-mono font-black text-[#0A1E3C] shrink-0">
                      = {item.a}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2">
            <h3 className="text-sm font-black text-slate-800">
              কীভাবে ব্যবহার করবেন?
            </h3>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
              <li>ত্রিকোণমিতির জন্য উপরে <strong>DEG</strong> বা <strong>RAD</strong> মোড বেছে নিন।</li>
              <li><code>sin(30)</code>, <code>log(100)</code>, <code>√(144)</code> বা <code>5!</code> লিখে <strong>=</strong> চাপুন।</li>
              <li>কীবোর্ড থেকেও সরাসরি সংখ্যা লিখে <strong>Enter</strong> চাপতে পারবেন।</li>
            </ul>
          </div>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
