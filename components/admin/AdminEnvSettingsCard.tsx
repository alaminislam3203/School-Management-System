"use client";

import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  FaKey,
  FaRobot,
  FaEnvelope,
  FaCommentSms,
  FaCloud,
  FaTriangleExclamation,
  FaCircleCheck,
  FaEye,
  FaEyeSlash,
  FaFloppyDisk,
  FaRotateLeft,
  FaCheckDouble,
  FaTrashCan,
} from "react-icons/fa6";

type EnvGroupId = "ai" | "email" | "sms" | "storage";

interface AdminEnvStatusItem {
  key: string;
  label: string;
  group: EnvGroupId;
  secret: boolean;
  placeholder: string;
  helper?: string;
  isConfigured: boolean;
  source: "admin_db" | "env" | "none";
  maskedValue: string;
}

interface AiApiAlertItem {
  id: string;
  provider: string;
  type: "quota_exceeded" | "invalid_key" | "rate_limit" | "error";
  statusCode?: number;
  message: string;
  technicalDetail: string;
  sampleQuery?: string;
  count: number;
  resolved: boolean;
  createdAt: string;
  lastOccurredAt: string;
}

interface AdminEnvSettingsCardProps {
  onAlertsUpdated?: (activeCount: number) => void;
}

const GROUPS: { id: EnvGroupId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "ai", label: "AI চ্যাটবট API", icon: FaRobot },
  { id: "email", label: "ইমেইল ও SMTP", icon: FaEnvelope },
  { id: "sms", label: "SMS গেটওয়ে", icon: FaCommentSms },
  { id: "storage", label: "ক্লাউড স্টোরেজ", icon: FaCloud },
];

export default function AdminEnvSettingsCard({
  onAlertsUpdated,
}: AdminEnvSettingsCardProps) {
  const [items, setItems] = useState<AdminEnvStatusItem[]>([]);
  const [alerts, setAlerts] = useState<AiApiAlertItem[]>([]);
  const [isLocalWritable, setIsLocalWritable] = useState(false);
  const [syncLocalEnv, setSyncLocalEnv] = useState(false);
  const [activeGroup, setActiveGroup] = useState<EnvGroupId>("ai");
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/env-settings", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setItems(Array.isArray(data.items) ? data.items : []);
      setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
      setIsLocalWritable(Boolean(data.isLocalWritable));
      onAlertsUpdated?.(Number(data.activeAlertCount || 0));
    } catch {
      // Ignore transient errors
    } finally {
      setLoading(false);
    }
  }, [onAlertsUpdated]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    const updates: Record<string, string> = {};
    for (const [k, v] of Object.entries(draftValues)) {
      if (v.trim()) updates[k] = v.trim();
    }
    if (Object.keys(updates).length === 0) {
      toast.error("আপডেট করার জন্য কমপক্ষে একটি API Key বা মান লিখুন।");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/env-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_env",
          updates,
          syncLocalEnv: isLocalWritable && syncLocalEnv,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "API সেটিংস সেভ করা যায়নি");
        return;
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
      setDraftValues({});
      onAlertsUpdated?.(Number(data.activeAlertCount || 0));
      toast.success(
        data.syncedLocalEnv
          ? "API সেটিংস ডাটাবেজ ও লোকাল .env ফাইলে সেভ হয়েছে!"
          : "API সেটিংস সফলভাবে সেভ ও সক্রিয় হয়েছে!"
      );
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  };

  const handleResetKey = async (key: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/env-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_env",
          updates: { [key]: "__CLEAR__" },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems(Array.isArray(data.items) ? data.items : []);
        setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
        setDraftValues((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        onAlertsUpdated?.(Number(data.activeAlertCount || 0));
        toast.success(`${key} ডিফল্ট .env মান-এ ফেরানো হয়েছে`);
      }
    } catch {
      toast.error("রিসেট করা যায়নি");
    } finally {
      setSaving(false);
    }
  };

  const handleResolveAlert = async (alertId?: string) => {
    try {
      const res = await fetch("/api/admin/env-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resolve_alert", alertId }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
        onAlertsUpdated?.(Number(data.activeAlertCount || 0));
        toast.success("অ্যালার্ট সমাধান হিসেবে চিহ্নিত হয়েছে");
      }
    } catch {
      toast.error("অ্যালার্ট আপডেট করা যায়নি");
    }
  };

  const handleClearResolved = async () => {
    try {
      const res = await fetch("/api/admin/env-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_resolved_alerts" }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
      }
    } catch {
      // ignore
    }
  };

  const activeAlerts = alerts.filter((a) => !a.resolved);
  const resolvedAlerts = alerts.filter((a) => a.resolved);
  const filteredItems = items.filter((item) => item.group === activeGroup);

  return (
    <div
      id="admin-env-settings-card"
      className="bg-white rounded-3xl shadow-xs border border-slate-200 overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-5 bg-gradient-to-r from-[#0A1E3C] via-[#102A52] to-[#1E3A8A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
            <FaKey className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight">
              সিস্টেম API ও এনভায়রনমেন্ট (.env) ম্যানেজার
            </h3>
            <p className="text-xs text-blue-100/90 mt-0.5">
              AI চ্যাটবট, ইমেইল, SMS ও স্টোরেজ API Key এখান থেকেই নিরাপদে পরিবর্তন করুন
            </p>
          </div>
        </div>
        {activeAlerts.length > 0 && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500 text-white text-xs font-black animate-pulse self-start sm:self-center">
            <FaTriangleExclamation className="w-3.5 h-3.5" />
            <span>{activeAlerts.length}টি API অ্যালার্ট</span>
          </span>
        )}
      </div>

      <div className="p-6 space-y-6">
        {/* AI API Limit / Quota Alerts Panel */}
        {alerts.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <FaTriangleExclamation
                  className={`w-4 h-4 ${
                    activeAlerts.length > 0 ? "text-rose-600" : "text-slate-400"
                  }`}
                />
                <span>AI চ্যাট API লিমিট ও এরর অ্যালার্ট</span>
              </h4>
              <div className="flex items-center gap-2">
                {activeAlerts.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleResolveAlert()}
                    className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition cursor-pointer flex items-center gap-1"
                  >
                    <FaCheckDouble className="w-3 h-3" />
                    <span>সব সমাধান</span>
                  </button>
                )}
                {resolvedAlerts.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearResolved}
                    className="text-xs font-bold text-slate-500 hover:text-rose-600 bg-slate-100 px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1"
                  >
                    <FaTrashCan className="w-3 h-3" />
                    <span>পুরোনো মুছুন</span>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    alert.resolved
                      ? "bg-slate-50 border-slate-200 opacity-70"
                      : "bg-rose-50 border-rose-200"
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          alert.resolved
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-600 text-white"
                        }`}
                      >
                        {alert.resolved ? "সমাধান হয়েছে" : alert.provider.toUpperCase()}
                      </span>
                      {alert.count > 1 && (
                        <span className="text-[10px] font-bold text-rose-700 bg-white px-2 py-0.5 rounded-full border border-rose-200">
                          {alert.count} বার ঘটেছে
                        </span>
                      )}
                      <span className="text-[11px] text-slate-500 font-medium">
                        {new Date(alert.lastOccurredAt).toLocaleString("bn-BD")}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900">
                      {alert.message}
                    </p>
                    {alert.technicalDetail && (
                      <p className="text-[11px] font-mono text-slate-500 truncate">
                        Detail: {alert.technicalDetail}
                      </p>
                    )}
                  </div>

                  {!alert.resolved && (
                    <button
                      type="button"
                      onClick={() => handleResolveAlert(alert.id)}
                      className="shrink-0 text-xs font-bold bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
                    >
                      সমাধান হয়েছে
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Group Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
          {GROUPS.map((g) => {
            const Icon = g.icon;
            const isActive = activeGroup === g.id;
            const groupAlert =
              g.id === "ai" && activeAlerts.length > 0;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGroup(g.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                  isActive
                    ? "bg-[#0A1E3C] text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{g.label}</span>
                {groupAlert && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                )}
              </button>
            );
          })}
        </div>

        {/* Form */}
        {loading ? (
          <div className="py-8 text-center text-xs font-bold text-slate-400">
            API সেটিংস লোড হচ্ছে...
          </div>
        ) : (
          <form onSubmit={handleSaveAll} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => {
                const isRevealed = Boolean(revealedKeys[item.key]);
                return (
                  <div
                    key={item.key}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <label className="text-xs font-black text-slate-800 block">
                          {item.label}
                        </label>
                        <span className="text-[10px] font-mono text-slate-400">
                          {item.key}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1 ${
                          item.isConfigured
                            ? item.source === "admin_db"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {item.isConfigured && <FaCircleCheck className="w-2.5 h-2.5" />}
                        {item.source === "admin_db"
                          ? "Admin সেট"
                          : item.isConfigured
                          ? ".env সক্রিয়"
                          : "সেট নেই"}
                      </span>
                    </div>

                    {item.helper && (
                      <p className="text-[11px] text-slate-500">{item.helper}</p>
                    )}

                    {item.maskedValue && (
                      <div className="text-[11px] font-mono text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                        <span className="truncate">বর্তমান: {item.maskedValue}</span>
                        {item.source === "admin_db" && (
                          <button
                            type="button"
                            onClick={() => handleResetKey(item.key)}
                            title="ডিফল্ট .env মান-এ ফিরুন"
                            className="text-[10px] font-sans font-bold text-rose-600 hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <FaRotateLeft className="w-2.5 h-2.5" />
                            <span>রিসেট</span>
                          </button>
                        )}
                      </div>
                    )}

                    <div className="relative">
                      <input
                        type={item.secret && !isRevealed ? "password" : "text"}
                        value={draftValues[item.key] || ""}
                        onChange={(e) =>
                          setDraftValues((prev) => ({
                            ...prev,
                            [item.key]: e.target.value,
                          }))
                        }
                        placeholder={
                          item.isConfigured
                            ? "পরিবর্তন করতে নতুন মান লিখুন..."
                            : item.placeholder
                        }
                        autoComplete="off"
                        className="w-full px-3 py-2 pr-9 rounded-xl bg-white border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                      />
                      {item.secret && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedKeys((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }))
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label="Toggle visibility"
                        >
                          {isRevealed ? (
                            <FaEyeSlash className="w-3.5 h-3.5" />
                          ) : (
                            <FaEye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
              {isLocalWritable ? (
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncLocalEnv}
                    onChange={(e) => setSyncLocalEnv(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>লোকাল `.env` ফাইলেও সাথে সাথে আপডেট করুন</span>
                </label>
              ) : (
                <span className="text-[11px] text-slate-500">
                  পরিবর্তিত মানগুলো সরাসরি ডাটাবেজে সেভ হয়ে প্রোডাকশনে তাৎক্ষণিক কার্যকর হবে।
                </span>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-black shadow-sm transition cursor-pointer"
              >
                <FaFloppyDisk className="w-3.5 h-3.5" />
                <span>{saving ? "সেভ হচ্ছে..." : "API সেটিংস সেভ করুন"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
