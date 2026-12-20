"use client";

import React, { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import {
  FaBell,
  FaPaperPlane,
  FaClock,
  FaMoneyBillWave,
  FaSpinner,
  FaRotateRight,
  FaCheck,
} from "react-icons/fa6";

interface TrialAlert {
  id: string;
  kind: "TRIAL";
  name: string;
  institutionName: string;
  email: string;
  remainingDays: number;
  detail: string;
}

interface DueAlert {
  id: string;
  kind: "DUE";
  name: string;
  email: string;
  amount: number;
  detail: string;
}

interface ReminderLog {
  id: string;
  kind: "TRIAL" | "DUE";
  email: string;
  name: string;
  detail: string;
  sentAt: string;
  status: "sent" | "failed";
}

export default function AdminRemindersManager() {
  const [trialAlerts, setTrialAlerts] = useState<TrialAlert[]>([]);
  const [dueAlerts, setDueAlerts] = useState<DueAlert[]>([]);
  const [logs, setLogs] = useState<ReminderLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/reminders", { cache: "no-store" });
      const data = await res.json();
      if (data?.success) {
        setTrialAlerts(data.trialAlerts || []);
        setDueAlerts(data.dueAlerts || []);
        setLogs(data.logs || []);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const sendTargets = async (
    id: string,
    targets: { kind: "TRIAL" | "DUE"; email: string; name: string; detail: string }[]
  ) => {
    if (targets.length === 0) return;
    setSendingId(id);
    try {
      const res = await fetch("/api/admin/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targets }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "রিমাইন্ডার পাঠানো যায়নি");
      }
      toast.success(`${data.sentCount}টি রিমাইন্ডার ইমেইল সফলভাবে পাঠানো হয়েছে!`);
      await loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "সমস্যা হয়েছে");
    } finally {
      setSendingId(null);
    }
  };

  const allTargets = [
    ...trialAlerts.map((t) => ({
      kind: "TRIAL" as const,
      email: t.email,
      name: t.name,
      detail: t.detail,
    })),
    ...dueAlerts.map((d) => ({
      kind: "DUE" as const,
      email: d.email,
      name: d.name,
      detail: d.detail,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <FaBell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900">
              অটো সাবস্ক্রিপশন ও ডিউ রিমাইন্ডার
            </h2>
            <p className="text-xs text-slate-500">
              শিক্ষকের ৩ মাসের ট্রায়াল মেয়াদ শেষ হওয়া এবং শিক্ষার্থীর বকেয়া বেতনের অটো ইমেইল অ্যালার্ট।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={allTargets.length === 0 || sendingId !== null}
            onClick={() => void sendTargets("ALL", allTargets)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            {sendingId === "ALL" ? (
              <FaSpinner className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FaPaperPlane className="w-3.5 h-3.5" />
            )}
            <span>সবাইকে অটো ইমেইল পাঠান ({allTargets.length})</span>
          </button>
          <button
            type="button"
            onClick={() => void loadData()}
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            title="রিফ্রেশ"
          >
            <FaRotateRight className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FaSpinner className="w-6 h-6 animate-spin text-[#772B91] mx-auto" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Teacher Trial Alerts */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <FaClock className="text-amber-600" />
              <span>শিক্ষকের ট্রায়াল মেয়াদ সতর্কতা ({trialAlerts.length})</span>
            </h3>

            {trialAlerts.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                আগামী ১৪ দিনের মধ্যে কোনো শিক্ষকের ট্রায়াল শেষ হচ্ছে না।
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto">
                {trialAlerts.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-900 truncate">
                        {t.name} ({t.institutionName})
                      </p>
                      <p className="text-[11px] text-slate-600 truncate">
                        {t.email}
                      </p>
                      <p className="text-[11px] font-bold text-amber-700 mt-0.5">
                        {t.detail}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={sendingId !== null}
                      onClick={() =>
                        void sendTargets(t.id, [
                          {
                            kind: "TRIAL",
                            email: t.email,
                            name: t.name,
                            detail: t.detail,
                          },
                        ])
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#772B91] hover:bg-[#772B91] text-white text-[11px] font-bold shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {sendingId === t.id ? "পাঠানো হচ্ছে..." : "ইমেইল পাঠান"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Student Due Alerts */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <FaMoneyBillWave className="text-rose-600" />
              <span>শিক্ষার্থীর বকেয়া / পেন্ডিং পেমেন্ট ({dueAlerts.length})</span>
            </h3>

            {dueAlerts.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                বর্তমানে কোনো বকেয়া পেমেন্ট পাওয়া যায়নি।
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto">
                {dueAlerts.map((d) => (
                  <div
                    key={d.id}
                    className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-200/80 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-900 truncate">
                        {d.name}
                      </p>
                      <p className="text-[11px] text-slate-600 truncate">
                        {d.email}
                      </p>
                      <p className="text-[11px] font-bold text-rose-700 mt-0.5">
                        {d.detail}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={sendingId !== null}
                      onClick={() =>
                        void sendTargets(d.id, [
                          {
                            kind: "DUE",
                            email: d.email,
                            name: d.name,
                            detail: d.detail,
                          },
                        ])
                      }
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {sendingId === d.id ? "পাঠানো হচ্ছে..." : "রিমাইন্ডার"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sent Reminder Logs */}
      {logs.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-black text-slate-900">
            পাঠানো রিমাইন্ডার হিস্ট্রি
          </h3>
          <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
            {logs.map((log) => (
              <div
                key={log.id}
                className="py-2 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 truncate">
                    {log.name} ({log.email}) — {log.detail}
                  </p>
                  <p className="text-[10.5px] text-slate-400">
                    {new Date(log.sentAt).toLocaleString("bn-BD")}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    log.status === "sent"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-rose-100 text-rose-700"
                  }`}
                >
                  <FaCheck className="w-2.5 h-2.5" />
                  {log.status === "sent" ? "পাঠানো হয়েছে" : "ব্যর্থ"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
