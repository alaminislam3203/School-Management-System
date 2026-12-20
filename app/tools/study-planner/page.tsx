"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaCalendarCheck, FaPlus, FaTrash, FaCheck, FaClock, FaArrowRight } from "react-icons/fa6";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

interface StudyTask {
  id: string;
  subject: string;
  topic: string;
  timeSlot: string;
  done: boolean;
}

const STORAGE_KEY = "sn_study_planner_tasks";

export default function StudyPlannerPage() {
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [subject, setSubject] = useState("গণিত");
  const [topic, setTopic] = useState("");
  const [timeSlot, setTimeSlot] = useState("সকাল ৬:০০ – ৭:৩০");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setTasks(JSON.parse(saved));
      } else {
        setTasks([
          { id: "1", subject: "গণিত", topic: "বীজগণিতীয় রাশি অনুশীলন", timeSlot: "সকাল ৬:৩০ – ৮:০০", done: false },
          { id: "2", subject: "ইংরেজি", topic: "Grammar & Vocabulary Revision", timeSlot: "বিকাল ৪:৩০ – ৫:৩০", done: true },
        ]);
      }
    } catch {}
  }, []);

  const persist = (next: StudyTask[]) => {
    setTasks(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    persist([
      {
        id: String(Date.now()),
        subject: subject.trim() || "সাধারণ",
        topic: topic.trim(),
        timeSlot: timeSlot.trim() || "যেকোনো সময়",
        done: false,
      },
      ...tasks,
    ]);
    setTopic("");
  };

  const toggleDone = (id: string) => {
    persist(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const removeTask = (id: string) => {
    persist(tasks.filter((t) => t.id !== id));
  };

  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">Study Planner</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            স্টাডি প্ল্যানার (Study Planner)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            দৈনিক পড়ার বিষয়, অধ্যায় ও সময়সূচি সাজিয়ে রাখুন এবং পড়া শেষ হলে টিক দিন।
          </p>
        </div>

        <Link
          href="/tools/exam-timer"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaClock className="w-3.5 h-3.5" />
          <span>এক্সাম টাইমার</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={addTask}
          className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <FaCalendarCheck className="w-4 h-4 text-[#772B91]" />
            <h2 className="text-sm font-black text-slate-800">নতুন পড়ার টাস্ক যোগ করুন</h2>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">বিষয়</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="যেমন: পদার্থবিজ্ঞান"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">অধ্যায় বা টপিক *</label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="যেমন: অধ্যায় ৩ — বল ও গতি অনুশীলন"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">সময়সূচি</label>
            <input
              type="text"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              placeholder="যেমন: রাত ৮:০০ – ৯:৩০"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-slate-800 text-white text-xs sm:text-sm font-black cursor-pointer"
          >
            <FaPlus className="w-3.5 h-3.5" />
            <span>রুটিনে যোগ করুন</span>
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-800">
              আজকের স্টাডি প্ল্যান ({doneCount}/{tasks.length})
            </h2>
            <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              {pct}% সম্পন্ন
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          {tasks.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              এখনো কোনো টাস্ক যোগ করা হয়নি। বাম পাশের ফর্ম থেকে যোগ করুন।
            </p>
          ) : (
            <div className="space-y-2.5">
              {tasks.map((t) => (
                <div
                  key={t.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                    t.done
                      ? "bg-emerald-50/50 border-emerald-200"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleDone(t.id)}
                    className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                        t.done
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "bg-white border-slate-300"
                      }`}
                    >
                      {t.done && <FaCheck className="w-3 h-3" />}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-bold ${
                          t.done ? "line-through text-slate-400" : "text-slate-800"
                        }`}
                      >
                        [{t.subject}] {t.topic}
                      </p>
                      <p className="text-[11px] text-slate-500">{t.timeSlot}</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTask(t.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="মুছুন"
                  >
                    <FaTrash className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
