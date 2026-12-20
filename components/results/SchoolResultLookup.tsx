"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { FaMagnifyingGlass, FaPrint, FaGraduationCap } from "react-icons/fa6";

export default function SchoolResultLookup() {
  const [studentId, setStudentId] = useState("");
  const [classGrade, setClassGrade] = useState("6");
  const [roll, setRoll] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState<{ student: any; exams: any[] } | null>(null);

  const searchResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim() && !roll.trim()) {
      toast.error("Student ID অথবা রোল নম্বর লিখুন");
      return;
    }
    setLoading(true);
    try {
      const q = studentId.trim()
        ? `studentId=${encodeURIComponent(studentId.trim())}`
        : `classGrade=${classGrade}&roll=${encodeURIComponent(roll.trim())}`;
      const res = await fetch(`/api/school/exams?public=1&${q}`);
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
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5 mb-8">
      <div className="flex items-center gap-2 text-lg font-extrabold text-[#772B91]">
        <FaGraduationCap /> স্কুল পরীক্ষার ফলাফল ও মার্কশিট অনুসন্ধান (Nilphamari Cadet Academy)
      </div>

      <form onSubmit={searchResult} className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          placeholder="Student ID (যেমন: STU-2026-1234)"
          className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
        />
        <select
          value={classGrade}
          onChange={(e) => setClassGrade(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
            <option key={c} value={c}>
              শ্রেণি {c}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={roll}
          onChange={(e) => setRoll(e.target.value)}
          placeholder="অথবা রোল নম্বর"
          className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
        />
        <button
          disabled={loading}
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <FaMagnifyingGlass /> {loading ? "খোঁজা হচ্ছে..." : "ফলাফল দেখুন"}
        </button>
      </form>

      {resultData && (
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex flex-wrap justify-between items-center gap-2 text-sm">
            <div>
              শিক্ষার্থী: <strong>{resultData.student.name}</strong> | আইডি:{" "}
              <strong>{resultData.student.studentId}</strong> | শ্রেণি:{" "}
              <strong>
                {resultData.student.classGrade} ({resultData.student.section})
              </strong>{" "}
              | রোল: <strong>{resultData.student.rollNumber}</strong>
            </div>
            <button
              onClick={() => window.print()}
              className="print:hidden px-4 py-1.5 rounded-lg bg-[#772B91] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <FaPrint /> মার্কশিট প্রিন্ট
            </button>
          </div>

          {resultData.exams.length === 0 ? (
            <p className="text-sm text-slate-500">এখনও কোনো প্রকাশিত পরীক্ষার ফলাফল নেই।</p>
          ) : (
            resultData.exams.map((ex) => {
              const total = ex.marks.reduce((a: number, b: any) => a + b.totalObtained, 0);
              const full = ex.marks.reduce((a: number, b: any) => a + b.fullMarks, 0);
              const failed = ex.marks.some((m: any) => m.grade === "F");
              return (
                <div key={ex.id} className="p-4 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-[#772B91]">{ex.title}</h3>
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
                          <td className="p-2 border font-semibold">{m.subjectName}</td>
                          <td className="p-2 border text-center">{m.fullMarks}</td>
                          <td className="p-2 border text-center">{m.mcqMarks}</td>
                          <td className="p-2 border text-center">{m.writtenMarks}</td>
                          <td className="p-2 border text-center font-bold">{m.totalObtained}</td>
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
