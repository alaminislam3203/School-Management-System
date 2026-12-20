"use client";

import React from "react";
import { FaPrint, FaAward } from "react-icons/fa6";
import { RankTierIcon } from "@/components/student/RankTierIcon";
import type { RankTierMeta } from "@/lib/streak";

interface MeritCertificateCardProps {
  studentName: string;
  classGrade?: number | null;
  longestStreak: number;
  studyXp: number;
  avgExamPercent: number;
  tier: RankTierMeta;
}

export default function MeritCertificateCard({
  studentName,
  classGrade,
  longestStreak,
  studyXp,
  avgExamPercent,
  tier,
}: MeritCertificateCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <FaAward className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">
              ডিজিটাল অ্যাচিভমেন্ট সার্টিফিকেট
            </h3>
            <p className="text-[11px] text-slate-500">
              ১ ক্লিকে প্রিন্ট বা PDF হিসেবে সংরক্ষণ করুন
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-bold transition cursor-pointer shrink-0"
        >
          <FaPrint className="w-3 h-3" />
          <span>প্রিন্ট / PDF</span>
        </button>
      </div>

      {/* Printable Certificate */}
      <div
        id="printableArea"
        className="rounded-2xl border-4 border-double border-[#facc15] bg-gradient-to-br from-[#051e36] via-[#772B91] to-[#163E7A] text-white p-5 sm:p-6 text-center space-y-3 relative overflow-hidden"
      >
        <div className="flex items-center justify-center gap-2">
          <RankTierIcon tierId={tier.id} className="w-6 h-6" />
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#facc15]">
            SHIKKHA NOVA MERIT CERTIFICATE
          </span>
        </div>

        <div className="space-y-1">
          <p className="text-[11px] text-sky-200">
            এই মর্মে প্রশংসাপত্র প্রদান করা যাচ্ছে যে
          </p>
          <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {studentName}
          </h4>
          <p className="text-xs font-bold text-[#facc15]">
            {classGrade ? `শ্রেণি ${classGrade} • ` : ""}
            অর্জিত র‍্যাংক: {tier.bnName} ({tier.name})
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/15 text-center">
          <div>
            <p className="text-sm font-black text-white">{longestStreak} দিন</p>
            <p className="text-[10px] text-sky-200">সর্বোচ্চ স্ট্রিক</p>
          </div>
          <div>
            <p className="text-sm font-black text-[#facc15]">{studyXp} XP</p>
            <p className="text-[10px] text-sky-200">অর্জিত পয়েন্ট</p>
          </div>
          <div>
            <p className="text-sm font-black text-emerald-300">{avgExamPercent}%</p>
            <p className="text-[10px] text-sky-200">গড় পরীক্ষার নম্বর</p>
          </div>
        </div>
      </div>
    </div>
  );
}
