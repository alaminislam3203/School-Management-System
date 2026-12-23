"use client";

import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import SchoolPrintHeader, { SchoolPrintSignature } from "@/components/common/SchoolPrintHeader";
import PrintableAdmitCard2Up from "@/components/admission/PrintableAdmitCard2Up";
import { printPrintableArea } from "@/lib/printHelper";
import {
  FaFileSignature,
  FaPlus,
  FaChair,
  FaIdCard,
  FaRankingStar,
  FaPrint,
  FaPaperPlane,
  FaTrash,
} from "react-icons/fa6";

export default function AdminSchoolExamsManager({
  initialSubTab = "setup",
}: {
  initialSubTab?: "setup" | "seatplan" | "admit" | "marks" | "merit";
} = {}) {
  const [exams, setExams] = useState<any[]>([]);
  const [selectedExam, setSelectedExam] = useState<any>(null);
  const [classStudents, setClassStudents] = useState<any[]>([]);
  const [subTab, setSubTab] = useState<"setup" | "seatplan" | "admit" | "marks" | "merit">(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const [showCreate, setShowCreate] = useState(false);
  const [newExam, setNewExam] = useState({
    title: "অর্ধবার্ষিক পরীক্ষা ২০২৬",
    examType: "HALF_YEARLY",
    classGrade: "6",
    startDate: "",
    endDate: "",
    subjectsText: "বাংলা:100:33, ইংরেজি:100:33, গণিত:100:33, বিজ্ঞান:100:33",
  });

  const [activeSubject, setActiveSubject] = useState("");
  const [marksGrid, setMarksGrid] = useState<Record<string, { mcq: string; written: string }>>({});
  const [marksheetStudent, setMarksheetStudent] = useState<any>(null);

  const fetchExams = useCallback(async () => {
    const res = await fetch("/api/school/exams");
    const data = await res.json();
    if (res.ok) {
      setExams(data.exams || []);
      if (data.exams?.length > 0 && !selectedExam) {
        setSelectedExam(data.exams[0]);
      } else if (selectedExam) {
        const refreshed = (data.exams || []).find((e: any) => e.id === selectedExam.id);
        if (refreshed) setSelectedExam(refreshed);
      }
    }
  }, [selectedExam]);

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (!selectedExam) return;
    fetch(`/api/school/students?classGrade=${selectedExam.classGrade}&status=ACTIVE`)
      .then((r) => r.json())
      .then((d) => setClassStudents(d.students || []));
    if (selectedExam.subjects?.length > 0) {
      setActiveSubject(selectedExam.subjects[0].subjectName);
    }
  }, [selectedExam?.id]);

  const createExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const subjects = newExam.subjectsText
      .split(",")
      .map((item) => {
        const [name, full, pass] = item.split(":").map((x) => x.trim());
        return {
          subjectName: name,
          fullMarks: Number(full || 100),
          passMarks: Number(pass || 33),
        };
      })
      .filter((s) => s.subjectName);

    const res = await fetch("/api/school/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newExam.title,
        examType: newExam.examType,
        classGrade: Number(newExam.classGrade),
        startDate: newExam.startDate,
        endDate: newExam.endDate,
        subjects,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("পরীক্ষা তৈরি হয়েছে");
      setShowCreate(false);
      setSelectedExam(data.exam);
      fetchExams();
    } else {
      toast.error(data.error || "ত্রুটি");
    }
  };

  const generateSeatPlan = async () => {
    if (!selectedExam) return;
    const res = await fetch("/api/school/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "generate_seat_plan",
        examId: selectedExam.id,
        seatsPerRoom: 30,
      }),
    });
    if (res.ok) {
      toast.success("সিট প্ল্যান তৈরি হয়েছে!");
      fetchExams();
    }
  };

  const saveMarks = async () => {
    if (!selectedExam || !activeSubject) return;
    const subCfg = selectedExam.subjects?.find((s: any) => s.subjectName === activeSubject);
    const entries = classStudents.map((st) => ({
      studentId: st.id,
      mcqMarks: Number(marksGrid[st.id]?.mcq || 0),
      writtenMarks: Number(marksGrid[st.id]?.written || 0),
    }));

    const res = await fetch("/api/school/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_marks",
        examId: selectedExam.id,
        subjectName: activeSubject,
        fullMarks: subCfg?.fullMarks || 100,
        passMarks: subCfg?.passMarks || 33,
        entries,
      }),
    });
    if (res.ok) {
      toast.success(`${activeSubject}-এর নম্বর সংরক্ষিত হয়েছে!`);
      fetchExams();
    }
  };

  const publishAndSms = async (sendSms: boolean) => {
    if (!selectedExam) return;
    const t = toast.loading("ফলাফল প্রকাশ হচ্ছে...");
    const res = await fetch("/api/school/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "publish_and_sms",
        examId: selectedExam.id,
        sendSms,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(
        sendSms
          ? `ফলাফল প্রকাশিত এবং ${data.smsCount} জনে SMS পাঠানো হয়েছে!`
          : "ফলাফল অনলাইনে প্রকাশিত হয়েছে!",
        { id: t }
      );
      fetchExams();
    }
  };

  // Compute Merit List from marks
  const meritRows = React.useMemo(() => {
    if (!selectedExam) return [];
    return classStudents
      .map((st) => {
        const stMarks = (selectedExam.marks || []).filter((m: any) => m.studentId === st.id);
        const total = stMarks.reduce((a: number, b: any) => a + b.totalObtained, 0);
        const full = stMarks.reduce((a: number, b: any) => a + b.fullMarks, 0);
        const failed = stMarks.some((m: any) => m.grade === "F");
        const avgGpa =
          stMarks.length > 0 && !failed
            ? (stMarks.reduce((a: number, b: any) => a + b.gpa, 0) / stMarks.length).toFixed(2)
            : "0.00";
        return { student: st, marks: stMarks, total, full, failed, gpa: avgGpa };
      })
      .sort((a, b) => (a.failed === b.failed ? b.total - a.total : a.failed ? 1 : -1));
  }, [selectedExam, classStudents]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <FaFileSignature className="text-emerald-600" /> পরীক্ষা, সিট প্ল্যান, অ্যাডমিট ও ফলাফল
          </h2>
          <p className="text-sm text-slate-500">
            পরীক্ষা তৈরি, পূর্ণমান-পাশ নম্বর, সিট প্ল্যান, অ্যাডমিট কার্ড, MCQ+Written নম্বর এন্ট্রি, মার্কশিট ও SMS
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold flex items-center gap-1.5"
          >
            <FaPlus /> নতুন পরীক্ষা
          </button>
        </div>
      </div>

      {/* Exam selector */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <select
          value={selectedExam?.id || ""}
          onChange={(e) => setSelectedExam(exams.find((x) => x.id === e.target.value))}
          className="px-3 py-2 rounded-xl border text-sm font-semibold min-w-[260px]"
        >
          {exams.length === 0 && <option value="">কোনো পরীক্ষা নেই</option>}
          {exams.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.title} — শ্রেণি {ex.classGrade} ({ex.isPublished ? "প্রকাশিত" : "ড্রাফট"})
            </option>
          ))}
        </select>

        {selectedExam && (
          <div className="flex flex-wrap gap-2">
            {[
              { id: "setup", label: "বিষয় ও পূর্ণমান" },
              { id: "seatplan", label: "সিট প্ল্যান" },
              { id: "admit", label: "অ্যাডমিট কার্ড" },
              { id: "marks", label: "নম্বর এন্ট্রি (MCQ+Written)" },
              { id: "merit", label: "মেধাতালিকা ও মার্কশিট" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id as any)}
                className={`px-3 py-2 rounded-xl text-xs font-bold ${
                  subTab === t.id
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedExam && subTab === "setup" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold">নির্ধারিত বিষয় ও পাশ নম্বর</h3>
            <button
              onClick={async () => {
                await fetch(`/api/school/exams?id=${selectedExam.id}`, { method: "DELETE" });
                setSelectedExam(null);
                fetchExams();
              }}
              className="text-xs text-rose-600 font-bold flex items-center gap-1"
            >
              <FaTrash /> পরীক্ষা মুছুন
            </button>
          </div>
          <table className="w-full text-sm text-left text-slate-800">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-3">বিষয়</th>
                <th className="p-3">পূর্ণমান</th>
                <th className="p-3">পাশ নম্বর</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(selectedExam.subjects || []).map((s: any) => (
                <tr key={s.id}>
                  <td className="p-3 font-semibold">{s.subjectName}</td>
                  <td className="p-3">{s.fullMarks}</td>
                  <td className="p-3">{s.passMarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedExam && subTab === "seatplan" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex justify-between items-center print:hidden">
            <h3 className="font-bold flex items-center gap-2">
              <FaChair className="text-emerald-600" /> পরীক্ষার সিট প্ল্যান (রুম অনুযায়ী)
            </h3>
            <div className="flex gap-2">
              <button onClick={generateSeatPlan} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                অটো সিট প্ল্যান তৈরি
              </button>
              <button
                type="button"
                onClick={() =>
                  printPrintableArea(
                    "seatPlanPrintArea",
                    `সিট প্ল্যান - ${selectedExam.title}`
                  )
                }
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
              >
                <FaPrint /> প্রিন্ট
              </button>
            </div>
          </div>
          <div id="seatPlanPrintArea" className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white">
            {(selectedExam.seatPlan || []).map((room: any, idx: number) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-emerald-700">{room.room} (মোট আসন: {room.count})</div>
                <div className="text-xs text-slate-500">রোল: {room.startRoll} → {room.endRoll}</div>
                <div className="text-xs flex flex-wrap gap-1.5 pt-1">
                  {room.rolls?.map((r: string, i: number) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-900">{r}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedExam && subTab === "admit" && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-2xl border print:hidden">
            <h3 className="font-bold flex items-center gap-2">
              <FaIdCard className="text-[#772B91]" /> পরীক্ষার অ্যাডমিট কার্ড ({classStudents.length} জন)
            </h3>
            <button
              type="button"
              disabled={classStudents.length === 0}
              onClick={() =>
                printPrintableArea(
                  "schoolBulkAdmitPrintArea",
                  `অ্যাডমিট কার্ড - ${selectedExam.title}`
                )
              }
              className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <FaPrint /> সব অ্যাডমিট কার্ড প্রিন্ট ({classStudents.length})
            </button>
          </div>
          {classStudents.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border text-center text-sm text-slate-500">
              এই শ্রেণিতে কোনো সক্রিয় শিক্ষার্থী পাওয়া যায়নি।
            </div>
          ) : (
            <PrintableAdmitCard2Up
              id="schoolBulkAdmitPrintArea"
              examTitle={selectedExam.title}
              subjects={(selectedExam.subjects || []).map(
                (s: any, i: number) => `${i + 1}. ${s.subjectName}`
              )}
              students={classStudents.map((st) => ({
                applicationNo: st.studentId,
                studentName: st.name,
                studentNameBn: st.nameBn,
                fatherName: st.fatherName,
                applyingClass: st.classGrade,
                section: st.section,
                examRoll: String(st.rollNumber || ""),
                photoUrl: st.photoUrl,
                examDate: selectedExam.startDate || "পরীক্ষার রুটিন অনুযায়ী",
                examVenue: "নীলফামারী ক্যাডেট একাডেমি",
                academicYear: st.academicYear,
              }))}
            />
          )}
        </div>
      )}

      {selectedExam && subTab === "marks" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">বিষয়:</span>
              <select
                value={activeSubject}
                onChange={(e) => setActiveSubject(e.target.value)}
                className="px-3 py-2 rounded-xl border text-sm"
              >
                {(selectedExam.subjects || []).map((s: any) => (
                  <option key={s.id} value={s.subjectName}>{s.subjectName}</option>
                ))}
              </select>
            </div>
            <button onClick={saveMarks} className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold">
              নম্বর সংরক্ষণ করুন
            </button>
          </div>
          <table className="w-full text-sm text-left text-slate-800">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-2">রোল</th>
                <th className="p-2">নাম</th>
                <th className="p-2">MCQ নম্বর</th>
                <th className="p-2">Written নম্বর</th>
                <th className="p-2">মোট / গ্রেড (সেভকৃত)</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {classStudents.map((st) => {
                const existing = (selectedExam.marks || []).find(
                  (m: any) => m.studentId === st.id && m.subjectName === activeSubject
                );
                return (
                  <tr key={st.id}>
                    <td className="p-2 font-bold">{st.rollNumber}</td>
                    <td className="p-2">{st.name}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        placeholder={existing?.mcqMarks?.toString() || "0"}
                        value={marksGrid[st.id]?.mcq ?? ""}
                        onChange={(e) =>
                          setMarksGrid({
                            ...marksGrid,
                            [st.id]: { mcq: e.target.value, written: marksGrid[st.id]?.written || "" },
                          })
                        }
                        className="w-24 px-2 py-1 rounded border text-sm"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        placeholder={existing?.writtenMarks?.toString() || "0"}
                        value={marksGrid[st.id]?.written ?? ""}
                        onChange={(e) =>
                          setMarksGrid({
                            ...marksGrid,
                            [st.id]: { mcq: marksGrid[st.id]?.mcq || "", written: e.target.value },
                          })
                        }
                        className="w-24 px-2 py-1 rounded border text-sm"
                      />
                    </td>
                    <td className="p-2 font-semibold">
                      {existing ? `${existing.totalObtained} (${existing.grade})` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedExam && subTab === "merit" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3 print:hidden">
            <h3 className="font-bold flex items-center gap-2">
              <FaRankingStar className="text-amber-500" /> মেধাতালিকা ও মার্কশিট
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  printPrintableArea(
                    "meritListPrintArea",
                    `মেধাতালিকা - ${selectedExam.title}`
                  )
                }
                className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold flex items-center gap-1"
              >
                <FaPrint /> মেধাতালিকা প্রিন্ট
              </button>
              <button
                onClick={() => publishAndSms(false)}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                অনলাইন প্রকাশ
              </button>
              <button
                onClick={() => publishAndSms(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
              >
                <FaPaperPlane /> প্রকাশ ও ফলাফল SMS
              </button>
            </div>
          </div>
          <div id="meritListPrintArea" className="bg-white space-y-4">
            <div className="hidden print:block">
              <SchoolPrintHeader
                documentTitle="পরীক্ষার মেধাতালিকা (MERIT LIST)"
                subtitle={`${selectedExam.title} — শ্রেণি ${selectedExam.classGrade}`}
                compact
              />
            </div>
            <table className="w-full text-sm text-left text-slate-800 border-collapse">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-2 border border-slate-200">মেধাক্রম</th>
                  <th className="p-2 border border-slate-200">রোল</th>
                  <th className="p-2 border border-slate-200">শিক্ষার্থী</th>
                  <th className="p-2 border border-slate-200">মোট নম্বর</th>
                  <th className="p-2 border border-slate-200">GPA</th>
                  <th className="p-2 border border-slate-200">অবস্থা</th>
                  <th className="p-2 border border-slate-200 text-right print:hidden">মার্কশিট</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {meritRows.map((row, idx) => (
                  <tr key={row.student.id}>
                    <td className="p-2 border border-slate-200 font-bold">{row.failed ? "—" : idx + 1}</td>
                    <td className="p-2 border border-slate-200">{row.student.rollNumber}</td>
                    <td className="p-2 border border-slate-200 font-semibold">{row.student.name}</td>
                    <td className="p-2 border border-slate-200">{row.total} / {row.full}</td>
                    <td className="p-2 border border-slate-200 font-bold">{row.gpa}</td>
                    <td className="p-2 border border-slate-200">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${row.failed ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                        {row.failed ? "FAILED" : "PASSED"}
                      </span>
                    </td>
                    <td className="p-2 border border-slate-200 text-right print:hidden">
                      <button
                        type="button"
                        onClick={() => setMarksheetStudent(row)}
                        className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <FaPrint /> মার্কশিট
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="hidden print:block">
              <SchoolPrintSignature leftLabel="পরীক্ষা নিয়ন্ত্রক" />
            </div>
          </div>
        </div>
      )}

      {/* Create Exam Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={createExam} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3">
            <h3 className="text-lg font-bold">নতুন পরীক্ষা তৈরি করুন</h3>
            <input required placeholder="পরীক্ষার নাম" value={newExam.title} onChange={(e) => setNewExam({ ...newExam, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newExam.classGrade} onChange={(e) => setNewExam({ ...newExam, classGrade: e.target.value })} className="px-3 py-2 rounded-xl border text-sm">
                {[
                  { v: "-2", l: "প্লে (Play)" },
                  { v: "-1", l: "নার্সারি (Nursery)" },
                  { v: "0", l: "কেজি (KG)" },
                  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => ({ v: String(c), l: `শ্রেণি ${c}` })),
                ].map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}
              </select>
              <select value={newExam.examType} onChange={(e) => setNewExam({ ...newExam, examType: e.target.value })} className="px-3 py-2 rounded-xl border text-sm">
                <option value="HALF_YEARLY">অর্ধবার্ষিক</option>
                <option value="ANNUAL">বার্ষিক</option>
                <option value="MODEL_TEST">মডেল টেস্ট</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500">বিষয়সমূহ (নাম:পূর্ণমান:পাশ নম্বর)</label>
              <textarea rows={3} value={newExam.subjectsText} onChange={(e) => setNewExam({ ...newExam, subjectsText: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs mt-1" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-sm font-bold">বাতিল</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold">তৈরি করুন</button>
            </div>
          </form>
        </div>
      )}

      {/* PDF Marksheet Modal */}
      {marksheetStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setMarksheetStudent(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                onClick={() =>
                  printPrintableArea(
                    "marksheetPrintArea",
                    `মার্কশিট - ${marksheetStudent.student.name}`
                  )
                }
                className="px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <FaPrint /> PDF / প্রিন্ট
              </button>
            </div>
            <div
              id="marksheetPrintArea"
              className="bg-white text-slate-900 p-6 space-y-4 border-4 border-double border-[#772B91]"
            >
              <SchoolPrintHeader
                documentTitle="ACADEMIC TRANSCRIPT / MARKSHEET"
                subtitle={selectedExam?.title}
              />
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>নাম: <strong>{marksheetStudent.student.name}</strong></div>
                <div>আইডি: <strong>{marksheetStudent.student.studentId}</strong></div>
                <div>শ্রেণি: <strong>{marksheetStudent.student.classGrade} ({marksheetStudent.student.section})</strong></div>
                <div>রোল: <strong>{marksheetStudent.student.rollNumber}</strong></div>
              </div>
              <table className="w-full text-xs border border-slate-300 border-collapse">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-2 border border-slate-300">বিষয়</th>
                    <th className="p-2 border border-slate-300">পূর্ণমান</th>
                    <th className="p-2 border border-slate-300">MCQ</th>
                    <th className="p-2 border border-slate-300">Written</th>
                    <th className="p-2 border border-slate-300">মোট</th>
                    <th className="p-2 border border-slate-300">Grade / GPA</th>
                  </tr>
                </thead>
                <tbody>
                  {marksheetStudent.marks.map((m: any) => (
                    <tr key={m.id}>
                      <td className="p-2 border border-slate-300 font-semibold">{m.subjectName}</td>
                      <td className="p-2 border border-slate-300 text-center">{m.fullMarks}</td>
                      <td className="p-2 border border-slate-300 text-center">{m.mcqMarks}</td>
                      <td className="p-2 border border-slate-300 text-center">{m.writtenMarks}</td>
                      <td className="p-2 border border-slate-300 text-center font-bold">{m.totalObtained}</td>
                      <td className="p-2 border border-slate-300 text-center">{m.grade} ({m.gpa})</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-between font-bold text-sm pt-2">
                <span>মোট নম্বর: {marksheetStudent.total} / {marksheetStudent.full}</span>
                <span>GPA: {marksheetStudent.gpa} ({marksheetStudent.failed ? "FAILED" : "PASSED"})</span>
              </div>
              <SchoolPrintSignature leftLabel="শ্রেণি শিক্ষক" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
