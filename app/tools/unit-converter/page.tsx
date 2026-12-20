"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaFlask, FaSquareRootVariable } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

type Category = "length" | "speed" | "temp" | "energy";

export default function UnitConverterPage() {
  const [cat, setCat] = useState<Category>("speed");
  const [val, setVal] = useState<number>(36);

  // Quadratic ax^2 + bx + c = 0
  const [a, setA] = useState(1);
  const [b, setB] = useState(-5);
  const [c, setC] = useState(6);

  const conversions = useMemo(() => {
    if (cat === "speed") {
      return [
        { label: "m/s (মিটার/সেকেন্ড)", out: ((val * 1000) / 3600).toFixed(4) },
        { label: "km/h (কি.মি./ঘণ্টা)", out: (val * 3.6).toFixed(4) },
        { label: "mph (মাইল/ঘণ্টা)", out: (val * 0.621371).toFixed(4) },
      ];
    }
    if (cat === "temp") {
      return [
        { label: "°C → Kelvin (K)", out: (val + 273.15).toFixed(2) },
        { label: "°C → Fahrenheit (°F)", out: ((val * 9) / 5 + 32).toFixed(2) },
        { label: "°F → Celsius (°C)", out: (((val - 32) * 5) / 9).toFixed(2) },
      ];
    }
    if (cat === "energy") {
      return [
        { label: "Joule → Calorie", out: (val / 4.184).toFixed(4) },
        { label: "Calorie → Joule", out: (val * 4.184).toFixed(4) },
        { label: "kWh → Joule", out: (val * 3600000).toExponential(3) },
      ];
    }
    return [
      { label: "km → meter (m)", out: (val * 1000).toFixed(2) },
      { label: "meter → cm", out: (val * 100).toFixed(2) },
      { label: "inch → cm", out: (val * 2.54).toFixed(3) },
      { label: "feet → meter", out: (val * 0.3048).toFixed(4) },
    ];
  }, [cat, val]);

  const quad = useMemo(() => {
    if (a === 0) return "a এর মান ০ হতে পারবে না";
    const d = b * b - 4 * a * c;
    if (d < 0) {
      const real = (-b / (2 * a)).toFixed(3);
      const imag = (Math.sqrt(-d) / (2 * a)).toFixed(3);
      return `x₁ = ${real} + ${imag}i , x₂ = ${real} - ${imag}i`;
    }
    const x1 = ((-b + Math.sqrt(d)) / (2 * a)).toFixed(4);
    const x2 = ((-b - Math.sqrt(d)) / (2 * a)).toFixed(4);
    return `x₁ = ${x1} , x₂ = ${x2}`;
  }, [a, b, c]);

  return (
    <div className="w-full space-y-6 pb-12">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800">হোম</Link>
          <span>/</span>
          <span>টুলস</span>
          <span>/</span>
          <span className="text-slate-800">Unit Converter &amp; Solver</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
          সায়েন্টিফিক ইউনিট কনভার্টার ও সমীকরণ সলভার
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          পদার্থবিজ্ঞান, রসায়ন ও গণিতের একক রূপান্তর এবং দ্বিঘাত সমীকরণ সমাধান করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-black text-slate-800 flex items-center gap-2">
            <FaFlask className="text-[#772B91]" /> সায়েন্টিফিক ইউনিট কনভার্টার
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "speed" as const, label: "বেগ (Speed)" },
              { id: "temp" as const, label: "তাপমাত্রা" },
              { id: "length" as const, label: "দৈর্ঘ্য" },
              { id: "energy" as const, label: "শক্তি (Energy)" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCat(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  cat === t.id ? "bg-[#772B91] text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <input
            type="number"
            value={val}
            onChange={(e) => setVal(Number(e.target.value) || 0)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-black"
          />

          <div className="space-y-2">
            {conversions.map((item) => (
              <div
                key={item.label}
                className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
              >
                <span className="font-bold text-slate-600">{item.label}</span>
                <span className="font-black text-[#772B91] text-sm">{item.out}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-black text-slate-800 flex items-center gap-2">
            <FaSquareRootVariable className="text-emerald-600" /> দ্বিঘাত সমীকরণ সলভার (ax² + bx + c = 0)
          </h2>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">a</label>
              <input
                type="number"
                value={a}
                onChange={(e) => setA(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">b</label>
              <input
                type="number"
                value={b}
                onChange={(e) => setB(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">c</label>
              <input
                type="number"
                value={c}
                onChange={(e) => setC(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#772B91] text-white text-center space-y-1">
            <p className="text-[11px] text-sky-200 font-bold">সমাধান (Roots)</p>
            <p className="text-base font-black text-[#facc15] font-mono">{quad}</p>
          </div>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
