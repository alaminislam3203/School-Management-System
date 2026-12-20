"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaBuildingColumns,
  FaCircleCheck,
  FaClock,
  FaArrowRight,
  FaAward,
  FaFileLines,
  FaPhone,
  FaPlus,
} from "react-icons/fa6";

interface ConnectedInstitute {
  teacherId: string;
  institutionName: string;
  teacherName: string;
  district: string;
  officialPhone: string;
  studentStatus: "APPROVED" | "PENDING";
  className: string;
  rollNumber: string;
  appliedAt: string;
  paperCount: number;
  recentPapers: Array<{
    id: string;
    title: string;
    subject?: string;
    className?: string;
  }>;
}

interface RecentResultItem {
  id: string;
  examTitle: string;
  classGrade: number;
  rollNumber: number;
  gpa: number;
  grade: string;
  obtainedMarks: number;
  totalMarks: number;
}

export default function StudentInstitutionsCard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [institutes, setInstitutes] = useState<ConnectedInstitute[]>([]);
  const [results, setResults] = useState<RecentResultItem[]>([]);
  const [inviteCode, setInviteCode] = useState("");

  useEffect(() => {
    fetch("/api/user/institution-exams", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (Array.isArray(data.connectedInstitutions)) {
            setInstitutes(data.connectedInstitutions);
          }
          if (Array.isArray(data.recentResults)) {
            setResults(data.recentResults);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inviteCode.trim();
    if (!cleaned) return;
    // Allow pasting full URL or just teacher ID
    const match = cleaned.match(/id=([^&]+)/);
    const id = match ? decodeURIComponent(match[1]) : cleaned;
    router.push(`/join-institute?id=${encodeURIComponent(id)}`);
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_2px_16px_rgba(15,23,42,0.03)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <FaBuildingColumns className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#772B91]">
              যুক্ত শিক্ষক / প্রতিষ্ঠান ও পরীক্ষার ফলাফল
            </h3>
            <p className="text-[11px] text-slate-500">
              আপনার শিক্ষকের পোর্টাল, প্রশ্ন ও নিজস্ব পরীক্ষার ফলাফল একনজরে দেখুন
            </p>
          </div>
        </div>

        <form
          onSubmit={handleJoinSubmit}
          className="flex items-center gap-1.5 w-full sm:w-auto"
        >
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="ইনস্টিটিউট ID / লিংক..."
            className="flex-1 sm:w-44 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#772B91]"
          />
          <button
            type="submit"
            disabled={!inviteCode.trim()}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#772B91] hover:bg-[#772B91] disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer shrink-0"
          >
            <FaPlus className="w-3 h-3" />
            <span>যুক্ত হোন</span>
          </button>
        </form>
      </div>

      {loading ? (
        <div className="py-6 text-center text-xs font-bold text-slate-400">
          তথ্য লোড হচ্ছে...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Connected Teacher Institutions */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black text-slate-700 uppercase tracking-wide flex items-center justify-between">
              <span>আমার যুক্ত প্রতিষ্ঠানসমূহ</span>
              <span className="text-[11px] font-bold text-emerald-700">
                {institutes.length}টি
              </span>
            </h4>

            {institutes.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 space-y-2">
                <p>
                  আপনি এখনো কোনো শিক্ষকের ইনস্টিটিউটে যুক্ত হননি। শিক্ষকের দেওয়া ইনভাইট লিংক বা ID উপরে দিয়ে যুক্ত হতে পারেন।
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {institutes.map((inst) => (
                  <div
                    key={inst.teacherId}
                    className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs sm:text-sm font-black text-[#772B91]">
                          {inst.institutionName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          শিক্ষক: {inst.teacherName}
                          {inst.district ? ` • ${inst.district}` : ""}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                          inst.studentStatus === "APPROVED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {inst.studentStatus === "APPROVED" ? (
                          <>
                            <FaCircleCheck className="w-2.5 h-2.5" /> অনুমোদিত
                          </>
                        ) : (
                          <>
                            <FaClock className="w-2.5 h-2.5" /> অপেক্ষমান
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
                      {inst.className && (
                        <span>
                          শ্রেণি: <b>{inst.className}</b>
                        </span>
                      )}
                      {inst.rollNumber && (
                        <span>
                          রোল: <b>{inst.rollNumber}</b>
                        </span>
                      )}
                      {inst.officialPhone && (
                        <span className="inline-flex items-center gap-1 font-mono">
                          <FaPhone className="w-2.5 h-2.5 text-emerald-600" />
                          {inst.officialPhone}
                        </span>
                      )}
                    </div>

                    {inst.recentPapers.length > 0 && (
                      <div className="pt-2 border-t border-slate-200/70 space-y-1">
                        <p className="text-[10px] font-black text-slate-500 flex items-center gap-1">
                          <FaFileLines className="w-2.5 h-2.5 text-[#772B91]" />
                          সাম্প্রতিক প্রকাশিত প্রশ্ন/অ্যাসেসমেন্ট ({inst.paperCount}টি)
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {inst.recentPapers.map((paper, idx) => (
                            <span
                              key={paper.id || idx}
                              className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700"
                            >
                              {paper.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Coaching Exam Results & Quick Assessment Access */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black text-slate-700 uppercase tracking-wide flex items-center justify-between">
              <span>সাম্প্রতিক পরীক্ষার ফলাফল</span>
              <Link
                href="/results"
                className="text-[11px] font-bold text-[#772B91] hover:underline flex items-center gap-1"
              >
                <span>সব দেখুন</span>
                <FaArrowRight className="w-2.5 h-2.5" />
              </Link>
            </h4>

            {results.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 space-y-2">
                <p>
                  আপনার বর্তমান শ্রেণি ও রোল নম্বরের কোনো প্রকাশিত কোচিং রেজাল্ট পাওয়া যায়নি।
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/quiz"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#772B91] hover:underline"
                  >
                    অনলাইন কুইজ দিন <FaArrowRight className="w-2.5 h-2.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {results.map((r) => (
                  <Link
                    key={r.id}
                    href={`/results?class=${r.classGrade}&roll=${r.rollNumber}`}
                    className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-[#772B91]/40 transition group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
                        <FaAward className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-[#772B91] truncate group-hover:text-[#772B91]">
                          {r.examTitle}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          প্রাপ্ত নম্বর: {r.obtainedMarks}/{r.totalMarks}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                        {r.grade} (GPA {Number(r.gpa).toFixed(2)})
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
