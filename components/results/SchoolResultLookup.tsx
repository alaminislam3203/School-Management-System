"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import toast from "react-hot-toast";
import {
  FaMagnifyingGlass,
  FaPrint,
  FaGraduationCap,
  FaArrowsRotate,
  FaShieldHalved,
} from "react-icons/fa6";
import { printPrintableArea } from "@/lib/printHelper";

const SCHOOL_CLASS_OPTIONS = [
  { value: -2, label: "প্লে" },
  { value: -1, label: "নার্সারি" },
  { value: 0, label: "কেজি" },
  { value: 1, label: "১ম শ্রেণি" },
  { value: 2, label: "২য় শ্রেণি" },
  { value: 3, label: "৩য় শ্রেণি" },
  { value: 4, label: "৪র্থ শ্রেণি" },
  { value: 5, label: "৫ম শ্রেণি" },
  { value: 6, label: "৬ষ্ঠ শ্রেণি" },
  { value: 7, label: "৭ম শ্রেণি" },
  { value: 8, label: "৮ম শ্রেণি" },
  { value: 9, label: "৯ম শ্রেণি" },
  { value: 10, label: "১০ম শ্রেণি" },
];

function generateFourDigitCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export default function SchoolResultLookup() {
  const [studentId, setStudentId] = useState("");
  const [classGrade, setClassGrade] = useState("6");
  const [roll, setRoll] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState<{
    student: any;
    exams: any[];
  } | null>(null);

  // Image-style 4-digit CAPTCHA state
  const [captchaCode, setCaptchaCode] = useState<string>("");
  const [captchaInput, setCaptchaInput] = useState<string>("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const drawCaptchaImage = useCallback((code: string) => {
    const canvas = canvasRef.current;
    if (!canvas || !code) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Randomize background palette each time so bots/OCR cannot rely on fixed colors
    const palettes = [
      ["#d8c47a", "#35404b", "#1e2730", "#b8a068"],
      ["#e09f7d", "#3d2c4d", "#1c1528", "#94b49f"],
      ["#84a98c", "#2f3e46", "#1b262c", "#cad2c5"],
      ["#f2cc8f", "#3d405b", "#1d2033", "#81b29a"],
      ["#a8dadc", "#1d3557", "#111f33", "#e63946"],
      ["#cdb4db", "#2b2d42", "#171826", "#ffafcc"],
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const angleFlip = Math.random() > 0.5;
    const bgGrad = ctx.createLinearGradient(
      angleFlip ? 0 : w,
      0,
      angleFlip ? w : 0,
      h
    );
    bgGrad.addColorStop(0, pal[0]);
    bgGrad.addColorStop(0.32, pal[1]);
    bgGrad.addColorStop(0.7, pal[2]);
    bgGrad.addColorStop(1, pal[3]);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Random curved wave/arch horizon
    const peakY = h * (0.05 + Math.random() * 0.45);
    const leftY = h * (0.45 + Math.random() * 0.45);
    const rightY = h * (0.45 + Math.random() * 0.45);
    ctx.beginPath();
    ctx.moveTo(0, leftY);
    ctx.quadraticCurveTo(w * (0.3 + Math.random() * 0.4), peakY, w, rightY);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = `rgba(15, 23, 42, ${0.35 + Math.random() * 0.35})`;
    ctx.fill();

    // Random background blobs/circles
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * w,
        Math.random() * h,
        10 + Math.random() * 24,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = `rgba(255, 255, 255, ${0.06 + Math.random() * 0.12})`;
      ctx.fill();
    }

    // Random interference curves underneath
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.strokeStyle =
        i % 2 === 0
          ? `rgba(255,255,255,${0.18 + Math.random() * 0.2})`
          : `rgba(15,23,42,${0.35 + Math.random() * 0.3})`;
      ctx.lineWidth = 1 + Math.random() * 1.2;
      ctx.moveTo(Math.random() * 25, Math.random() * h);
      ctx.bezierCurveTo(
        w * (0.2 + Math.random() * 0.2),
        Math.random() * h,
        w * (0.55 + Math.random() * 0.25),
        Math.random() * h,
        w,
        Math.random() * h
      );
      ctx.stroke();
    }

    // Draw each digit with randomized font, wave offset, tilt & scale
    const fonts = [
      "'Arial Black', Impact, sans-serif",
      "Georgia, serif",
      "'Trebuchet MS', sans-serif",
      "'Courier New', monospace",
      "Verdana, sans-serif",
    ];
    const chars = code.split("");
    const waveDir = Math.random() > 0.5 ? 1 : -1;
    const baseStep = 31 + Math.random() * 4;
    const startX = 24 + Math.random() * 8;

    chars.forEach((ch, idx) => {
      ctx.save();
      const x = startX + idx * baseStep + (Math.random() * 4 - 2);
      const arcOffset = waveDir * Math.pow(idx - 1.5, 2) * (2.5 + Math.random() * 2.5);
      const y = h * 0.52 + arcOffset + (Math.random() * 6 - 3);
      const angle = (Math.random() * 0.56 - 0.28);
      const scaleX = 0.92 + Math.random() * 0.2;
      const scaleY = 0.92 + Math.random() * 0.22;
      const fontSize = Math.floor(28 + Math.random() * 6);
      const fontFamily = fonts[Math.floor(Math.random() * fonts.length)];

      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scaleX, scaleY);
      ctx.font = `900 ${fontSize}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.88)";
      ctx.strokeText(ch, 0, 0);
      ctx.fillStyle = Math.random() > 0.2 ? "#ffffff" : "#fef08a";
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });

    // Foreground thin slash lines & noise dots over digits
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.22 + Math.random() * 0.18})`;
      ctx.lineWidth = 1;
      ctx.moveTo(0, Math.random() * h);
      ctx.lineTo(w, Math.random() * h);
      ctx.stroke();
    }
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle =
        i % 2 === 0 ? "rgba(255,255,255,0.35)" : "rgba(15,23,42,0.45)";
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
    }
  }, []);

  const refreshCaptcha = useCallback(() => {
    const next = generateFourDigitCode();
    setCaptchaCode(next);
    setCaptchaInput("");
    requestAnimationFrame(() => drawCaptchaImage(next));
  }, [drawCaptchaImage]);

  useEffect(() => {
    refreshCaptcha();
  }, [refreshCaptcha]);

  const searchResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim() && !roll.trim()) {
      toast.error("Student ID অথবা রোল নম্বর লিখুন");
      return;
    }

    if (captchaInput.trim() !== captchaCode) {
      toast.error("ছবিতে দেখানো ৪ ডিজিটের কোডটি সঠিকভাবে লিখুন!");
      refreshCaptcha();
      return;
    }

    setLoading(true);
    try {
      const q = studentId.trim()
        ? `studentId=${encodeURIComponent(studentId.trim())}`
        : `classGrade=${classGrade}&roll=${encodeURIComponent(roll.trim())}`;
      const res = await fetch(`/api/school/exams?public=1&${q}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "ফলাফল পাওয়া যায়নি");
        setResultData(null);
      } else {
        setResultData(data);
      }
    } catch {
      toast.error("সার্ভার সমস্যা");
    } finally {
      setLoading(false);
      refreshCaptcha();
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-2xl text-white flex items-center justify-center text-lg shadow-sm shrink-0"
          style={{
            background:
              "linear-gradient(135deg, var(--sn-primary, #772B91), var(--sn-accent, #EC4899))",
          }}
        >
          <FaGraduationCap />
        </div>
        <div>
          <h1
            className="text-lg sm:text-xl font-extrabold"
            style={{ color: "var(--sn-primary, #772B91)" }}
          >
            স্কুল পরীক্ষার ফলাফল ও মার্কশিট অনুসন্ধান
          </h1>
          <p className="text-xs text-slate-500">
            Student ID অথবা শ্রেণি ও রোল নম্বর এবং ছবির নিরাপত্তা কোড দিয়ে ফলাফল দেখুন
          </p>
        </div>
      </div>

      <form onSubmit={searchResult} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="Student ID (যেমন: STU-2026-1234)"
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[var(--sn-primary,#772B91)]"
          />
          <select
            value={classGrade}
            onChange={(e) => setClassGrade(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold focus:outline-none focus:border-[var(--sn-primary,#772B91)]"
          >
            {SCHOOL_CLASS_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={roll}
            onChange={(e) => setRoll(e.target.value)}
            placeholder="অথবা রোল নম্বর"
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[var(--sn-primary,#772B91)]"
          />
        </div>

        {/* Image CAPTCHA Verification Row */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <canvas
              ref={canvasRef}
              width={168}
              height={52}
              className="rounded-lg border border-slate-300 shadow-2xs shrink-0 select-none"
            />
            <button
              type="button"
              onClick={refreshCaptcha}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-bold shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
              style={{ backgroundColor: "var(--sn-accent, #e14b64)" }}
            >
              <FaArrowsRotate className="w-3.5 h-3.5" />
              <span>Click to load another image</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <FaShieldHalved className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                required
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                placeholder="ছবির ৪ ডিজিট লিখুন"
                className="w-full sm:w-44 pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-bold tracking-widest focus:outline-none focus:border-[var(--sn-primary,#772B91)]"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="px-6 py-2.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
            >
              <FaMagnifyingGlass />
              <span>{loading ? "খোঁজা হচ্ছে..." : "ফলাফল দেখুন"}</span>
            </button>
          </div>
        </div>
      </form>

      {resultData && (
        <div
          id="school-result-print-area"
          className="space-y-4 pt-4 border-t border-slate-200"
        >
          <div className="flex flex-wrap justify-between items-center gap-2 text-sm">
            <div>
              শিক্ষার্থী: <strong>{resultData.student.name}</strong> | আইডি:{" "}
              <strong>{resultData.student.studentId}</strong> | শ্রেণি:{" "}
              <strong>
                {SCHOOL_CLASS_OPTIONS.find(
                  (c) => c.value === Number(resultData.student.classGrade)
                )?.label || resultData.student.classGrade}{" "}
                ({resultData.student.section})
              </strong>{" "}
              | রোল: <strong>{resultData.student.rollNumber}</strong>
            </div>
            <button
              type="button"
              onClick={() =>
                printPrintableArea(
                  "school-result-print-area",
                  "স্কুল পরীক্ষার মার্কশিট"
                )
              }
              className="print:hidden px-4 py-1.5 rounded-lg text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
            >
              <FaPrint /> মার্কশিট প্রিন্ট
            </button>
          </div>

          {resultData.exams.length === 0 ? (
            <p className="text-sm text-slate-500">
              এখনও কোনো প্রকাশিত পরীক্ষার ফলাফল নেই।
            </p>
          ) : (
            resultData.exams.map((ex) => {
              const total = ex.marks.reduce(
                (a: number, b: any) => a + b.totalObtained,
                0
              );
              const full = ex.marks.reduce(
                (a: number, b: any) => a + b.fullMarks,
                0
              );
              const failed = ex.marks.some((m: any) => m.grade === "F");
              return (
                <div
                  key={ex.id}
                  className="p-4 rounded-xl border border-slate-200 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <h3
                      className="font-bold"
                      style={{ color: "var(--sn-primary, #772B91)" }}
                    >
                      {ex.title}
                    </h3>
                    <span className="text-xs font-bold">
                      মোট: {total}/{full} ({failed ? "অকৃতকার্য" : "উত্তীর্ণ"})
                    </span>
                  </div>
                  <table className="w-full text-xs border border-slate-200">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr>
                        <th className="p-2 border text-left">বিষয়</th>
                        <th className="p-2 border">পূর্ণমান</th>
                        <th className="p-2 border">MCQ</th>
                        <th className="p-2 border">Written</th>
                        <th className="p-2 border">মোট</th>
                        <th className="p-2 border">Grade (GPA)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ex.marks.map((m: any) => (
                        <tr key={m.id}>
                          <td className="p-2 border font-semibold">
                            {m.subjectName}
                          </td>
                          <td className="p-2 border text-center">
                            {m.fullMarks}
                          </td>
                          <td className="p-2 border text-center">
                            {m.mcqMarks}
                          </td>
                          <td className="p-2 border text-center">
                            {m.writtenMarks}
                          </td>
                          <td className="p-2 border text-center font-bold">
                            {m.totalObtained}
                          </td>
                          <td className="p-2 border text-center">
                            {m.grade} ({m.gpa})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
