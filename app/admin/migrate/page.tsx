'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  FaDatabase,
  FaCloudArrowUp,
  FaCircleCheck,
  FaCircleExclamation,
  FaArrowRight,
  FaRotate,
  FaShieldHalved,
  FaCheck,
  FaImages,
} from 'react-icons/fa6';

export default function AdminMigratePage() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const startMigration = async () => {
    setRunning(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch('/api/admin/migrate-db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'মাইগ্রেশন ব্যর্থ হয়েছে');
      }

      setResult(data);
    } catch (err: any) {
      setError(err?.message || 'মাইগ্রেশনে সমস্যা হয়েছে');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8 flex items-center justify-center">
      <div className="max-w-3xl w-full bg-white rounded-3xl shadow-xl border border-slate-200/90 p-6 sm:p-10 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-[#C8102E] flex items-center justify-center font-bold text-xl shadow-xs">
              <FaDatabase />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                ডাটাবেজ ও ক্লাউডিনারি সম্পূর্ণ মাইগ্রেশন
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                উৎস নিওন ডাটাবেজ থেকে বর্তমান .env ডাটাবেজে সকল ডাটা ও ইমেজ স্থানান্তর
              </p>
            </div>
          </div>
          <Link
            href="/admin"
            className="text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-100 px-3 py-1.5 rounded-xl transition"
          >
            ← অ্যাডমিন প্যানেল
          </Link>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-1">
            <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
              উৎস ডাটাবেজ (Source DB)
            </span>
            <p className="font-mono text-slate-800 text-[11px] truncate">
              ep-noisy-hill-bef825cc (Ohio)
            </p>
            <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full inline-block font-semibold">
              ssg0zi2k ক্লাউডিনারি যুক্ত
            </span>
          </div>

          <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200/80 space-y-1">
            <span className="font-bold text-emerald-700 uppercase text-[10px] tracking-wider block">
              টার্গেট ডাটাবেজ (.env DB)
            </span>
            <p className="font-mono text-emerald-900 text-[11px] truncate">
              ep-lively-sunset-bdl0y0x9
            </p>
            <span className="text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full inline-block font-semibold">
              taztor2v ক্লাউডিনারি যুক্ত
            </span>
          </div>
        </div>

        {/* Guarantees */}
        <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-200/80 space-y-2 text-xs text-blue-950 font-medium">
          <div className="flex items-center gap-2 font-bold text-blue-900">
            <FaShieldHalved className="text-blue-600 w-4 h-4" />
            <span>নিরাপত্তা ও জিরো ডাটা লস গ্যারান্টি:</span>
          </div>
          <ul className="space-y-1 pl-6 list-disc text-blue-900/90 text-[11px]">
            <li>উৎস ডাটাবেজের কোনো ডাটা ডিলিট বা পরিবর্তিত হবে না।</li>
            <li>সকল ডুপ্লিকেট স্বয়ংক্রিয়ভাবে ফিল্টার হবে (কোনো ডুপ্লিকেট তৈরি হবে না)।</li>
            <li>পুরাতন ক্লাউডিনারির সব বই/কভার ছবি নতুন ক্লাউডিনারিতে (taztor2v) কপি হয়ে লিংক সিঙ্ক হবে।</li>
            <li>লোকাল `data/subjects.json` স্বয়ংক্রিয়ভাবে নতুন ছবির লিংক দিয়ে আপডেট হবে।</li>
          </ul>
        </div>

        {/* Action Button */}
        <div>
          <button
            type="button"
            onClick={startMigration}
            disabled={running}
            className={`w-full py-4 px-6 rounded-2xl text-white font-black text-sm sm:text-base flex items-center justify-center gap-3 transition shadow-lg ${
              running
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#C8102E] to-rose-600 hover:from-[#A00D24] hover:to-rose-700 active:scale-98 shadow-red-500/20 cursor-pointer'
            }`}
          >
            {running ? (
              <>
                <FaRotate className="w-5 h-5 animate-spin" />
                <span>মাইগ্রেশন চলছে... অনুগ্রহ করে অপেক্ষা করুন...</span>
              </>
            ) : (
              <>
                <FaCloudArrowUp className="w-5 h-5" />
                <span>সম্পূর্ণ মাইগ্রেশন এখনই সম্পন্ন করুন (Start Migration)</span>
              </>
            )}
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-3">
            <FaCircleExclamation className="w-5 h-5 text-rose-600 shrink-0" />
            <span>ত্রুটি: {error}</span>
          </div>
        )}

        {/* Success Report */}
        {result && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-3">
              <FaCircleCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-black text-base">{result.message}</p>
                <p className="text-xs font-normal text-emerald-700 mt-0.5">
                  মোট মাইগ্রেটকৃত ইমেজ: {result.totalImagesMigrated}টি
                </p>
              </div>
            </div>

            {/* Tables Stats */}
            {result.tables && Object.keys(result.tables).length > 0 && (
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-2">
                <h3 className="font-bold text-slate-800">টেবিলভিত্তিক সিঙ্ক পরিসংখ্যান:</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(result.tables).map(([tbl, stat]: any) => (
                    <div
                      key={tbl}
                      className="bg-white p-2.5 rounded-xl border border-slate-200/80 space-y-0.5"
                    >
                      <p className="font-bold text-slate-900 text-[11px] truncate">{tbl}</p>
                      <p className="text-[10px] text-emerald-600 font-bold">
                        ✓ {stat.insertedCount}টি রেকর্ড সিঙ্কড
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Logs Window */}
            {result.logs && Array.isArray(result.logs) && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  মাইগ্রেশন লগ হিস্ট্রি:
                </span>
                <div className="max-h-60 overflow-y-auto bg-slate-900 text-emerald-400 p-3.5 rounded-2xl font-mono text-[11px] space-y-1">
                  {result.logs.map((l: string, i: number) => (
                    <div key={i}>{l}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 text-center">
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition"
              >
                <span>অ্যাডমিন ড্যাশবোর্ডে ফিরে যান</span>
                <FaArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
