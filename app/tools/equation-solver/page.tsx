"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaSuperscript, FaRobot, FaArrowRight } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

type EqMode = "linear" | "quadratic" | "system";

export default function EquationSolverPage() {
  const [mode, setMode] = useState<EqMode>("quadratic");

  // Linear: ax + b = c
  const [la, setLa] = useState("2");
  const [lb, setLb] = useState("5");
  const [lc, setLc] = useState("15");

  // Quadratic: ax^2 + bx + c = 0
  const [qa, setQa] = useState("1");
  const [qb, setQb] = useState("-5");
  const [qc, setQc] = useState("6");

  // System: a1x + b1y = c1, a2x + b2y = c2
  const [s, setS] = useState({
    a1: "2",
    b1: "3",
    c1: "12",
    a2: "1",
    b2: "-1",
    c2: "1",
  });

  const solution = useMemo(() => {
    if (mode === "linear") {
      const a = Number(la);
      const b = Number(lb);
      const c = Number(lc);
      if ([a, b, c].some(Number.isNaN)) return null;
      if (a === 0) {
        return {
          title: "সমাধান সম্ভব নয়",
          steps: ["a-এর মান ০ হতে পারে না (তাহলে x থাকে না)।"],
          answer: b === c ? "অসংখ্য সমাধান" : "কোনো সমাধান নেই",
        };
      }
      const x = (c - b) / a;
      return {
        title: `সমীকরণ: ${a}x + (${b}) = ${c}`,
        steps: [
          `ধাপ ১: ${a}x = ${c} - (${b})`,
          `ধাপ ২: ${a}x = ${c - b}`,
          `ধাপ ৩: x = ${c - b} / ${a}`,
        ],
        answer: `x = ${Math.round(x * 1e6) / 1e6}`,
      };
    }

    if (mode === "quadratic") {
      const a = Number(qa);
      const b = Number(qb);
      const c = Number(qc);
      if ([a, b, c].some(Number.isNaN)) return null;
      if (a === 0) {
        return {
          title: "এটি দ্বিঘাত সমীকরণ নয়",
          steps: ["দ্বিঘাত সমীকরণে a (x²-এর সহগ) শূন্য হতে পারে না।"],
          answer: "a ≠ 0 দিন",
        };
      }
      const d = b * b - 4 * a * c;
      const steps = [
        `প্রদত্ত সমীকরণ: ${a}x² + (${b})x + (${c}) = 0`,
        `নিশ্চায়ক (D) = b² - 4ac = (${b})² - 4×(${a})×(${c}) = ${d}`,
      ];
      if (d > 0) {
        const x1 = (-b + Math.sqrt(d)) / (2 * a);
        const x2 = (-b - Math.sqrt(d)) / (2 * a);
        steps.push(`সূত্র: x = (-b ± √D) / 2a`);
        return {
          title: "দুটি বাস্তব ও অসমান মূল পাওয়া গেছে",
          steps,
          answer: `x₁ = ${Math.round(x1 * 1e6) / 1e6},   x₂ = ${
            Math.round(x2 * 1e6) / 1e6
          }`,
        };
      } else if (d === 0) {
        const x = -b / (2 * a);
        return {
          title: "দুটি সমান বাস্তব মূল পাওয়া গেছে",
          steps,
          answer: `x = ${Math.round(x * 1e6) / 1e6}`,
        };
      } else {
        const real = Math.round((-b / (2 * a)) * 1e4) / 1e4;
        const imag = Math.round((Math.sqrt(-d) / (2 * a)) * 1e4) / 1e4;
        return {
          title: "নিশ্চায়ক ঋণাত্মক — জটিল (Complex) মূল",
          steps,
          answer: `x₁ = ${real} + ${imag}i,   x₂ = ${real} - ${imag}i`,
        };
      }
    }

    const a1 = Number(s.a1),
      b1 = Number(s.b1),
      c1 = Number(s.c1),
      a2 = Number(s.a2),
      b2 = Number(s.b2),
      c2 = Number(s.c2);
    if ([a1, b1, c1, a2, b2, c2].some(Number.isNaN)) return null;
    const det = a1 * b2 - a2 * b1;
    if (det === 0) {
      return {
        title: "সমাধান নির্ণয়যোগ্য নয় (Determinant = 0)",
        steps: [`D = a₁b₂ - a₂b₁ = (${a1}×${b2}) - (${a2}×${b1}) = 0`],
        answer: "সমান্তরাল বা অভিন্ন সমীকরণ",
      };
    }
    const x = (c1 * b2 - c2 * b1) / det;
    const y = (a1 * c2 - a2 * c1) / det;
    return {
      title: "ক্রেমারের নিয়মে (Cramer's Rule) সমাধান",
      steps: [
        `D = (${a1}×${b2}) - (${a2}×${b1}) = ${det}`,
        `Dx = (${c1}×${b2}) - (${c2}×${b1}) = ${c1 * b2 - c2 * b1}`,
        `Dy = (${a1}×${c2}) - (${a2}×${c1}) = ${a1 * c2 - a2 * c1}`,
      ],
      answer: `x = ${Math.round(x * 1e6) / 1e6},   y = ${
        Math.round(y * 1e6) / 1e6
      }`,
    };
  }, [mode, la, lb, lc, qa, qb, qc, s]);

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Equation Solver</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            ইকুয়েশন সলভার (Equation Solver)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            রৈখিক, দ্বিঘাত ও সহসমীকরণ জোট মুহূর্তেই ধাপে ধাপে সমাধান করুন।
          </p>
        </div>

        <Link
          href="/tools/ai-math-solver"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaRobot className="w-3.5 h-3.5" />
          <span>এআই ম্যাথ সলভার</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "linear", label: "রৈখিক (ax + b = c)" },
              { id: "quadratic", label: "দ্বিঘাত (ax² + bx + c = 0)" },
              { id: "system", label: "২ চলক সমীকরণ" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id as EqMode)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                  mode === m.id
                    ? "bg-[#0A1E3C] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {mode === "linear" && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "a (x-এর সহগ)", val: la, set: setLa },
                { label: "b", val: lb, set: setLb },
                { label: "c (ডানপক্ষ)", val: lc, set: setLc },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {f.label}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold"
                  />
                </div>
              ))}
            </div>
          )}

          {mode === "quadratic" && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "a (x² সহগ)", val: qa, set: setQa },
                { label: "b (x সহগ)", val: qb, set: setQb },
                { label: "c (ধ্রুবক)", val: qc, set: setQc },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {f.label}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold"
                  />
                </div>
              ))}
            </div>
          )}

          {mode === "system" && (
            <div className="space-y-3">
              <p className="text-xs font-bold text-slate-500">
                সমীকরণ ১: a₁x + b₁y = c₁
              </p>
              <div className="grid grid-cols-3 gap-3">
                {(["a1", "b1", "c1"] as const).map((k) => (
                  <input
                    key={k}
                    type="number"
                    step="any"
                    value={s[k]}
                    onChange={(e) => setS({ ...s, [k]: e.target.value })}
                    placeholder={k}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold"
                  />
                ))}
              </div>
              <p className="text-xs font-bold text-slate-500">
                সমীকরণ ২: a₂x + b₂y = c₂
              </p>
              <div className="grid grid-cols-3 gap-3">
                {(["a2", "b2", "c2"] as const).map((k) => (
                  <input
                    key={k}
                    type="number"
                    step="any"
                    value={s[k]}
                    onChange={(e) => setS({ ...s, [k]: e.target.value })}
                    placeholder={k}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <FaSuperscript className="w-4 h-4 text-[#0d6efd]" />
            <h2 className="text-sm font-black text-slate-800">
              {solution?.title || "সঠিক সংখ্যা লিখুন"}
            </h2>
          </div>

          {solution && (
            <>
              <div className="space-y-2">
                {solution.steps.map((st, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs font-mono text-slate-700"
                  >
                    {st}
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[11px] font-bold text-emerald-700 block mb-1">
                  চূড়ান্ত উত্তর
                </span>
                <p className="text-base sm:text-lg font-mono font-black text-emerald-900">
                  {solution.answer}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
