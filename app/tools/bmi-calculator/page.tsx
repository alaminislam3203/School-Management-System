"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FaHeartPulse, FaCalendarDays, FaArrowRight } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function BmiCalculatorPage() {
  const [unit, setUnit] = useState<"ft" | "cm">("ft");
  const [feet, setFeet] = useState(5);
  const [inches, setInches] = useState(6);
  const [cm, setCm] = useState(168);
  const [weightKg, setWeightKg] = useState(64);

  const bmiData = useMemo(() => {
    const heightM =
      unit === "ft"
        ? (feet * 12 + inches) * 0.0254
        : Math.max(50, cm) / 100;

    if (heightM <= 0 || weightKg <= 0) return null;
    const bmi = weightKg / (heightM * heightM);
    const rounded = Math.round(bmi * 10) / 10;

    let category = "আদর্শ ওজন (Normal)";
    let badgeCls = "bg-emerald-100 text-emerald-800";
    if (bmi < 18.5) {
      category = "কম ওজন (Underweight)";
      badgeCls = "bg-sky-100 text-sky-800";
    } else if (bmi >= 25 && bmi < 30) {
      category = "অতিরিক্ত ওজন (Overweight)";
      badgeCls = "bg-amber-100 text-amber-800";
    } else if (bmi >= 30) {
      category = "স্থূলতা (Obese)";
      badgeCls = "bg-rose-100 text-rose-800";
    }

    const minIdeal = Math.round(18.5 * heightM * heightM);
    const maxIdeal = Math.round(24.9 * heightM * heightM);
    const meterPct = Math.min(100, Math.max(5, ((bmi - 12) / (38 - 12)) * 100));

    return { rounded, category, badgeCls, minIdeal, maxIdeal, meterPct };
  }, [unit, feet, inches, cm, weightKg]);

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">BMI Calculator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            BMI ক্যালকুলেটর (Body Mass Index)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            শিক্ষার্থী ও চাকরিপ্রার্থীদের ফিটনেস যাচাইয়ে উচ্চতা ও ওজন অনুযায়ী সঠিক BMI এবং আদর্শ ওজন হিসাব করুন।
          </p>
        </div>

        <Link
          href="/tools/age-calculator"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaCalendarDays className="w-3.5 h-3.5" />
          <span>বয়স ক্যালকুলেটর</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUnit("ft")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                unit === "ft" ? "bg-[#772B91] text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              ফুট ও ইঞ্চি
            </button>
            <button
              type="button"
              onClick={() => setUnit("cm")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                unit === "cm" ? "bg-[#772B91] text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              সেন্টিমিটার (cm)
            </button>
          </div>

          {unit === "ft" ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ফুট (Feet)</label>
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={feet}
                  onChange={(e) => setFeet(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ইঞ্চি (Inches)</label>
                <input
                  type="number"
                  min={0}
                  max={11}
                  value={inches}
                  onChange={(e) => setInches(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">উচ্চতা (cm)</label>
              <input
                type="number"
                min={60}
                max={250}
                value={cm}
                onChange={(e) => setCm(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">ওজন (kg)</label>
            <input
              type="number"
              min={15}
              max={250}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
            />
          </div>
        </div>

        <div className="lg:col-span-6 bg-gradient-to-br from-[#051e36] via-[#772B91] to-[#163E7A] text-white rounded-2xl p-6 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#facc15]">
            <FaHeartPulse />
            <span>আপনার BMI ফলাফল</span>
          </div>

          {bmiData && (
            <>
              <div className="text-center space-y-2">
                <div className="text-5xl font-black text-white">{bmiData.rounded}</div>
                <span className={`inline-block px-3.5 py-1 rounded-full text-xs font-black ${bmiData.badgeCls}`}>
                  {bmiData.category}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-3 rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 via-amber-400 to-rose-500 relative">
                  <div
                    className="w-3.5 h-5 bg-white border-2 border-slate-900 rounded-full absolute -top-1 -translate-x-1/2 shadow"
                    style={{ left: `${bmiData.meterPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-sky-200 font-semibold">
                  <span>কম (&lt;18.5)</span>
                  <span>আদর্শ (18.5–24.9)</span>
                  <span>বেশি (25+)</span>
                </div>
              </div>

              <p className="text-xs text-center text-sky-100 pt-2 border-t border-white/15">
                আপনার উচ্চতা অনুযায়ী আদর্শ ওজন:{" "}
                <strong className="text-[#facc15]">
                  {bmiData.minIdeal} – {bmiData.maxIdeal} কেজি
                </strong>
              </p>
            </>
          )}
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
