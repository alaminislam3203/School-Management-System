"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  FaMagnifyingGlassChart,
  FaRotateRight,
  FaSpinner,
  FaRobot,
  FaFilePdf,
  FaBookOpen,
} from "react-icons/fa6";

interface AnalyticsReport {
  totalQueries: number;
  uniqueQueries: number;
  bySource: { source: string; count: number }[];
  topKeywords: {
    query: string;
    count: number;
    sources: Record<string, number>;
    lastSeen: string;
  }[];
  recentQueries: {
    id: string;
    query: string;
    source: string;
    createdAt: string;
  }[];
}

const SOURCE_LABELS: Record<string, string> = {
  AI_CHAT: "AI চ্যাট",
  PDF_SEARCH: "পিডিএফ সার্চ",
  QUIZ_SEARCH: "কুইজ সার্চ",
  COURSE_SEARCH: "কোর্স সার্চ",
  SITE_SEARCH: "সাইট সার্চ",
};

export default function AdminContentAnalytics() {
  const [days, setDays] = useState(30);
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/content-analytics?days=${days}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (json?.success) setReport(json);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0d6efd] flex items-center justify-center shrink-0">
            <FaMagnifyingGlassChart className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900">
              কনটেন্ট ও সার্চ অ্যানালিটিক্স
            </h2>
            <p className="text-xs text-slate-500">
              AI চ্যাট ও সাইট সার্চ বক্সে ব্যবহারকারীরা কোন বিষয় বেশি খুঁজছে তার রিয়েল-টাইম রিপোর্ট।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                days === d
                  ? "bg-[#0A1E3C] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {d} দিন
            </button>
          ))}
          <button
            type="button"
            onClick={() => void loadReport()}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            title="রিফ্রেশ"
          >
            <FaRotateRight className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {loading && !report ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FaSpinner className="w-6 h-6 animate-spin text-[#0d6efd] mx-auto" />
        </div>
      ) : (
        <>
          {/* Summary KPI */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-xs font-bold text-slate-500">মোট সার্চ / প্রশ্ন</p>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {report?.totalQueries ?? 0}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-xs font-bold text-slate-500">ইউনিক টপিক</p>
              <p className="text-2xl font-black text-[#0d6efd] mt-1">
                {report?.uniqueQueries ?? 0}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
                <FaRobot className="text-indigo-600" /> AI চ্যাট প্রশ্ন
              </p>
              <p className="text-2xl font-black text-indigo-600 mt-1">
                {report?.bySource.find((s) => s.source === "AI_CHAT")?.count ?? 0}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
                <FaFilePdf className="text-rose-600" /> পিডিএফ / কোর্স সার্চ
              </p>
              <p className="text-2xl font-black text-rose-600 mt-1">
                {(report?.bySource.find((s) => s.source === "PDF_SEARCH")?.count ?? 0) +
                  (report?.bySource.find((s) => s.source === "COURSE_SEARCH")?.count ?? 0)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Top Demanded Keywords */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <FaBookOpen className="text-[#0d6efd]" />
                <span>সবচেয়ে বেশি খোঁজা বিষয় ও চাহিদা</span>
              </h3>

              {!report?.topKeywords.length ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  এই সময়ে এখনো কোনো সার্চ লগ জমা হয়নি।
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {report.topKeywords.map((kw, i) => (
                    <div
                      key={kw.query + i}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#0A1E3C] text-white text-[10px] font-black flex items-center justify-center shrink-0">
                            {i + 1}
                          </span>
                          <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {kw.query}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1 pl-7 flex-wrap">
                          {Object.entries(kw.sources).map(([src, cnt]) => (
                            <span
                              key={src}
                              className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-600"
                            >
                              {SOURCE_LABELS[src] || src}: {cnt}
                            </span>
                          ))}
                        </div>
                      </div>

                      <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-[#0d6efd] text-xs font-black shrink-0">
                        {kw.count} বার
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Searches */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-slate-900">
                সাম্প্রতিক সার্চ ও প্রশ্ন লগ
              </h3>

              {!report?.recentQueries.length ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  কোনো সাম্প্রতিক তথ্য নেই।
                </p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                  {report.recentQueries.map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {item.query}
                        </p>
                        <p className="text-[10.5px] text-slate-400">
                          {new Date(item.createdAt).toLocaleString("bn-BD")}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold shrink-0">
                        {SOURCE_LABELS[item.source] || item.source}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
