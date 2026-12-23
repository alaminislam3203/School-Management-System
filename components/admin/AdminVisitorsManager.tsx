"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  Activity,
  Globe,
  Shield,
  ShieldOff,
  Search,
  RefreshCw,
  Monitor,
  Smartphone,
  Tablet,
  MapPin,
  Clock,
  ExternalLink,
  X,
  UserCheck,
  MessageSquare,
  Send,
  Trash2,
  Eye,
  Repeat,
  Phone,
  Mail,
} from "lucide-react";

interface VisitorItem {
  id: string;
  visitorId: string;
  ip: string;
  country?: string | null;
  countryCode?: string | null;
  city?: string | null;
  region?: string | null;
  timezone?: string | null;
  isp?: string | null;
  lat?: number | null;
  lon?: number | null;
  device?: string | null;
  os?: string | null;
  browser?: string | null;
  userAgent?: string | null;
  language?: string | null;
  screenSize?: string | null;
  referrer?: string | null;
  source?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  currentPage?: string | null;
  pagesVisited?: unknown;
  pageViewCount: number;
  totalSeconds: number;
  visitCount: number;
  firstSeen: string;
  lastSeen: string;
  chatSessionId?: string | null;
  visitorName?: string | null;
  visitorEmail?: string | null;
  visitorPhone?: string | null;
  detectedInterest?: string | null;
  isOnline: boolean;
  isBlocked: boolean;
}

interface BlockedIpItem {
  id: string;
  ip: string;
  reason?: string | null;
  blockedBy: string;
  createdAt: string;
}

interface BreakdownItem {
  name: string;
  count: number;
}

interface VisitorStats {
  onlineNow: number;
  todayUnique: number;
  todayHits: number;
  totalTracked: number;
  totalPageViews: number;
  blockedCount: number;
  returningCount: number;
  identifiedCount: number;
}

function formatDuration(sec = 0): string {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return `${m}m ${rem}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

function timeAgo(iso?: string): string {
  if (!iso) return "-";
  const diff = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000),
  );
  if (diff < 60) return `${diff}s আগে`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m আগে`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h আগে`;
  return `${Math.floor(diff / 86400)}d আগে`;
}

export default function AdminVisitorsManager({
  onOpenChatSession,
  initialTab = "all",
}: {
  onOpenChatSession?: (sessionId: string) => void;
  initialTab?: "all" | "online" | "returning" | "identified" | "insights" | "blocked";
}) {
  const [visitors, setVisitors] = useState<VisitorItem[]>([]);
  const [blockedIps, setBlockedIps] = useState<BlockedIpItem[]>([]);
  const [stats, setStats] = useState<VisitorStats>({
    onlineNow: 0,
    todayUnique: 0,
    todayHits: 0,
    totalTracked: 0,
    totalPageViews: 0,
    blockedCount: 0,
    returningCount: 0,
    identifiedCount: 0,
  });
  const [breakdowns, setBreakdowns] = useState<{
    countries: BreakdownItem[];
    pages: BreakdownItem[];
    sources: BreakdownItem[];
    devices: BreakdownItem[];
  }>({ countries: [], pages: [], sources: [], devices: [] });

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<
    "all" | "online" | "returning" | "identified" | "insights" | "blocked"
  >(initialTab);
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const [selectedVisitor, setSelectedVisitor] = useState<VisitorItem | null>(
    null,
  );
  const [blockModal, setBlockModal] = useState<{
    ip: string;
    reason: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    visitorId: string;
    ip: string;
  } | null>(null);
  const [deletingVisitor, setDeletingVisitor] = useState(false);
  const [manualIp, setManualIp] = useState("");
  const [manualReason, setManualReason] = useState("");

  const [proactiveTarget, setProactiveTarget] = useState<VisitorItem | null>(
    null,
  );
  const [proactiveText, setProactiveText] = useState("");
  const [sendingProactive, setSendingProactive] = useState(false);

  const loadVisitors = useCallback(async () => {
    try {
      const apiFilter =
        activeTab === "online" ||
        activeTab === "returning" ||
        activeTab === "identified"
          ? activeTab
          : "all";
      const res = await fetch(
        `/api/admin/visitors?filter=${apiFilter}&search=${encodeURIComponent(
          search,
        )}`,
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const data = await res.json();
      setVisitors(data.visitors || []);
      setBlockedIps(data.blockedIps || []);
      if (data.stats) setStats(data.stats);
      if (data.breakdowns) setBreakdowns(data.breakdowns);
    } catch {
      // Non-fatal
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    loadVisitors();
    const timer = setInterval(loadVisitors, 8000);
    return () => clearInterval(timer);
  }, [loadVisitors]);

  const handleBlockIp = async (ip: string, reason: string) => {
    try {
      const res = await fetch("/api/admin/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "block_ip", ip, reason }),
      });
      if (res.ok) {
        toast.success(`IP ${ip} ব্লক করা হয়েছে`);
        setBlockModal(null);
        setManualIp("");
        setManualReason("");
        loadVisitors();
      } else {
        toast.error("IP ব্লক করা যায়নি");
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    }
  };

  const handleUnblockIp = async (ip: string) => {
    try {
      const res = await fetch("/api/admin/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unblock_ip", ip }),
      });
      if (res.ok) {
        toast.success(`IP ${ip} আনব্লক করা হয়েছে`);
        loadVisitors();
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    }
  };

  const confirmDeleteVisitor = async () => {
    if (!deleteTarget || deletingVisitor) return;
    const visitorId = deleteTarget.visitorId;
    setDeletingVisitor(true);
    try {
      const res = await fetch("/api/admin/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_visitor", visitorId }),
      });
      if (res.ok) {
        toast.success("ভিজিটর রেকর্ড মুছে ফেলা হয়েছে");
        if (selectedVisitor?.visitorId === visitorId) setSelectedVisitor(null);
        setDeleteTarget(null);
        loadVisitors();
      } else {
        toast.error("মুছতে সমস্যা হয়েছে");
      }
    } catch {
      toast.error("মুছতে সমস্যা হয়েছে");
    } finally {
      setDeletingVisitor(false);
    }
  };

  const handleSendProactive = async () => {
    if (!proactiveTarget || !proactiveText.trim()) return;
    setSendingProactive(true);
    try {
      const res = await fetch("/api/admin/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "proactive_message",
          visitorId: proactiveTarget.visitorId,
          message: proactiveText.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("ভিজিটরের স্ক্রিনে সরাসরি লাইভ বার্তা পাঠানো হয়েছে!");
        setProactiveTarget(null);
        setProactiveText("");
        loadVisitors();
        if (data.chatSessionId && onOpenChatSession) {
          onOpenChatSession(data.chatSessionId);
        }
      } else {
        toast.error(data.error || "বার্তা পাঠানো যায়নি");
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setSendingProactive(false);
    }
  };

  const DeviceIcon = ({ device }: { device?: string | null }) => {
    if (device === "Mobile")
      return <Smartphone size={14} className="text-blue-600" />;
    if (device === "Tablet")
      return <Tablet size={14} className="text-purple-600" />;
    return <Monitor size={14} className="text-slate-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Telemetry Active
            </span>
            <span className="text-xs text-slate-400 font-medium">
              প্রতি ৮ সেকেন্ডে অটো আপডেট হয়
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#051e36] mt-1.5">
            Visitors & IP Track এবং সিকিউরিটি ফায়ারওয়াল
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            ওয়েবসাইটের রিয়েল-টাইম ভিজিটর, দেশ/শহর, ISP, ডিভাইস, ব্রাউজ করা পেজ
            এবং IP ব্লক ম্যানেজ করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={loadVisitors}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#051e36] text-white text-xs font-bold hover:bg-[#0F2C59] transition cursor-pointer shrink-0 self-start sm:self-center shadow-xs"
        >
          <RefreshCw size={14} /> রিফ্রেশ করুন
        </button>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">
              এখন অনলাইনে
            </span>
            <Activity size={16} className="text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">
            {stats.onlineNow}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            শেষ ৩ মিনিটে অ্যাক্টিভ
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">
              আজকের ইউনিক
            </span>
            <Globe size={16} className="text-[#772B91]" />
          </div>
          <div className="text-2xl font-black text-[#051e36]">
            {stats.todayUnique}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            আজকের হিট: {stats.todayHits}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">
              মোট ট্র্যাককৃত IP
            </span>
            <Repeat size={16} className="text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-[#051e36]">
            {stats.totalTracked}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            রিটার্নিং: {stats.returningCount} জন
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">
              পরিচিত ভিজিটর
            </span>
            <UserCheck size={16} className="text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-600">
            {stats.identifiedCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            মোট পেজভিউ: {stats.totalPageViews}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">ব্লকড IP</span>
            <Shield size={16} className="text-[#C8102E]" />
          </div>
          <div className="text-2xl font-black text-[#C8102E]">
            {stats.blockedCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">ফায়ারওয়াল সুরক্ষা</p>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: `সকল (${stats.totalTracked})` },
            { id: "online", label: `অনলাইন (${stats.onlineNow})` },
            { id: "returning", label: `রিটার্নিং (${stats.returningCount})` },
            { id: "identified", label: `পরিচিত (${stats.identifiedCount})` },
            { id: "insights", label: "ট্রাফিক বিশ্লেষণ" },
            { id: "blocked", label: `ব্লকড IP (${stats.blockedCount})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === t.id
                  ? "bg-[#051e36] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="IP, শহর, পেজ, নাম বা ফোন খুঁজুন..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/20"
          />
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "insights" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: "শীর্ষ দেশসমূহ (Countries)", items: breakdowns.countries },
            { title: "জনপ্রিয় পেজসমূহ (Top Pages)", items: breakdowns.pages },
            {
              title: "ট্রাফিক সোর্স (Traffic Sources)",
              items: breakdowns.sources,
            },
            { title: "ডিভাইস বিভাজন (Devices)", items: breakdowns.devices },
          ].map((panel) => {
            const max = Math.max(1, ...(panel.items || []).map((x) => x.count));
            return (
              <div
                key={panel.title}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3"
              >
                <h3 className="text-sm font-black text-[#051e36]">
                  {panel.title}
                </h3>
                {panel.items.length === 0 ? (
                  <p className="text-xs text-slate-400">এখনো কোনো ডেটা নেই।</p>
                ) : (
                  <div className="space-y-2.5">
                    {panel.items.map((item) => (
                      <div key={item.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                          <span className="truncate max-w-[75%]">
                            {item.name}
                          </span>
                          <span className="font-bold text-[#051e36]">
                            {item.count}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#051e36] to-[#C8102E]"
                            style={{
                              width: `${Math.max(8, (item.count / max) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : activeTab === "blocked" ? (
        <div className="space-y-4">
          {/* Manual Block Form */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
            <h3 className="text-sm font-black text-[#051e36] mb-3 flex items-center gap-2">
              <ShieldOff size={16} className="text-[#C8102E]" /> ম্যানুয়ালি কোনো
              IP ব্লক করুন
            </h3>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={manualIp}
                onChange={(e) => setManualIp(e.target.value)}
                placeholder="যেমন: 103.112.54.21"
                className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono"
              />
              <input
                type="text"
                value={manualReason}
                onChange={(e) => setManualReason(e.target.value)}
                placeholder="ব্লক করার কারণ (ঐচ্ছিক)"
                className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
              />
              <button
                type="button"
                onClick={() =>
                  manualIp.trim() && handleBlockIp(manualIp, manualReason)
                }
                className="px-4 py-2.5 rounded-xl bg-[#C8102E] text-white text-xs font-bold hover:bg-[#9e0b22] transition cursor-pointer shrink-0"
              >
                IP ব্লক করুন
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            {blockedIps.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                বর্তমানে কোনো IP ব্লক করা নেই।
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {blockedIps.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-black text-[#C8102E]">
                          {b.ip}
                        </span>
                        <span className="text-[11px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-600 font-semibold">
                          ব্লককারী: {b.blockedBy}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {b.reason || "কারণ উল্লেখ করা হয়নি"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnblockIp(b.ip)}
                      className="px-3.5 py-1.5 rounded-xl bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs font-bold hover:bg-emerald-600 hover:text-white transition cursor-pointer self-start sm:self-center"
                    >
                      আনব্লক করুন
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-500">
              ভিজিটর ডেটা লোড হচ্ছে...
            </div>
          ) : visitors.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              কোনো ভিজিটর রেকর্ড পাওয়া যায়নি। পাবলিক ওয়েবসাইটে ভিজিট করলেই এখানে
              রিয়েল-টাইম ডেটা দেখা যাবে।
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase">
                    <th className="py-3 px-4">স্ট্যাটাস ও IP / পরিচয়</th>
                    <th className="py-3 px-4">অবস্থান ও ISP</th>
                    <th className="py-3 px-4">ডিভাইস ও ব্রাউজার</th>
                    <th className="py-3 px-4">বর্তমান পেজ ও সোর্স</th>
                    <th className="py-3 px-4">ভিজিট ও সময়</th>
                    <th className="py-3 px-4 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {visitors.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-start gap-2">
                          <span
                            className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${
                              v.isBlocked
                                ? "bg-[#C8102E]"
                                : v.isOnline
                                  ? "bg-emerald-500 animate-pulse"
                                  : "bg-slate-300"
                            }`}
                          />
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono font-bold text-[#051e36]">
                                {v.ip}
                              </span>
                              {v.isBlocked && (
                                <span className="px-1.5 py-0.5 rounded bg-red-100 text-[#C8102E] text-[10px] font-bold">
                                  BLOCKED
                                </span>
                              )}
                              {v.visitCount >= 2 && (
                                <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                                  {v.visitCount}x
                                </span>
                              )}
                            </div>
                            {(v.visitorName ||
                              v.visitorPhone ||
                              v.visitorEmail) && (
                              <div className="mt-1 text-[11px] font-bold text-emerald-700 flex flex-wrap gap-x-2">
                                {v.visitorName && <span>{v.visitorName}</span>}
                                {v.visitorPhone && (
                                  <span>{v.visitorPhone}</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 flex items-center gap-1">
                          <MapPin
                            size={12}
                            className="text-[#C8102E] shrink-0"
                          />
                          <span>
                            {v.city || "Unknown"}, {v.country || "Unknown"}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                          {v.isp || "Unknown ISP"}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                          <DeviceIcon device={v.device} />
                          <span>{v.device || "Desktop"}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {v.os || "-"} • {v.browser || "-"}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-mono text-[11px] font-bold text-[#0F2C59] truncate max-w-[170px]">
                          {v.currentPage || "/"}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          সোর্স: {v.source || "Direct"}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-700">
                          {v.pageViewCount} পেজ •{" "}
                          {formatDuration(v.totalSeconds)}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock size={11} /> {timeAgo(v.lastSeen)}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedVisitor(v)}
                            title="বিস্তারিত ভ্রমণ দেখুন"
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#051e36] hover:text-white text-slate-600 transition cursor-pointer"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setProactiveTarget(v);
                              setProactiveText(
                                "আসসালামু আলাইকুম! নীলফামারী ক্যাডেট একাডেমি থেকে বলছি, আপনার কোনো ব্যাচ, পিডিএফ শিট বা ভর্তির বিষয়ে সাহায্য লাগবে কি?",
                              );
                            }}
                            title="সরাসরি লাইভ চ্যাট বার্তা পাঠান"
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-[#772B91] hover:text-white text-[#772B91] transition cursor-pointer"
                          >
                            <MessageSquare size={14} />
                          </button>
                          {v.isBlocked ? (
                            <button
                              type="button"
                              onClick={() => handleUnblockIp(v.ip)}
                              title="IP আনব্লক করুন"
                              className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 transition cursor-pointer"
                            >
                              <Shield size={14} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setBlockModal({ ip: v.ip, reason: "" })
                              }
                              title="IP ব্লক করুন"
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-[#C8102E] hover:text-white text-[#C8102E] transition cursor-pointer"
                            >
                              <ShieldOff size={14} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                visitorId: v.visitorId,
                                ip: v.ip,
                              })
                            }
                            title="রেকর্ড মুছে ফেলুন"
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-600 hover:text-white text-slate-500 transition cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Visitor Inspector Modal */}
      {selectedVisitor && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-[#051e36] flex items-center gap-2">
                  ভিজিটর ইন্সপেক্টর
                  <span className="font-mono text-sm px-2.5 py-0.5 rounded-lg bg-slate-100 text-[#C8102E]">
                    {selectedVisitor.ip}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedVisitor.city}, {selectedVisitor.region},{" "}
                  {selectedVisitor.country} • {selectedVisitor.isp}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVisitor(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {(selectedVisitor.visitorName ||
              selectedVisitor.visitorEmail ||
              selectedVisitor.visitorPhone) && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-wrap gap-4 text-xs">
                {selectedVisitor.visitorName && (
                  <div className="font-bold text-emerald-900">
                    নাম: {selectedVisitor.visitorName}
                  </div>
                )}
                {selectedVisitor.visitorPhone && (
                  <div className="font-bold text-emerald-800 flex items-center gap-1">
                    <Phone size={12} /> {selectedVisitor.visitorPhone}
                  </div>
                )}
                {selectedVisitor.visitorEmail && (
                  <div className="font-bold text-emerald-800 flex items-center gap-1">
                    <Mail size={12} /> {selectedVisitor.visitorEmail}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-bold block">
                  ডিভাইস / OS
                </span>
                <span className="font-bold text-slate-800">
                  {selectedVisitor.device} ({selectedVisitor.os})
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-bold block">
                  ব্রাউজার ও স্ক্রিন
                </span>
                <span className="font-bold text-slate-800">
                  {selectedVisitor.browser} •{" "}
                  {selectedVisitor.screenSize || "-"}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-bold block">
                  সোর্স ও ভাষা
                </span>
                <span className="font-bold text-slate-800">
                  {selectedVisitor.source || "Direct"} •{" "}
                  {selectedVisitor.language || "-"}
                </span>
              </div>
            </div>

            {selectedVisitor.lat != null && selectedVisitor.lon != null && (
              <a
                href={`https://www.google.com/maps?q=${selectedVisitor.lat},${selectedVisitor.lon}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#772B91] hover:underline"
              >
                <MapPin size={14} /> Google Maps-এ আনুমানিক অবস্থান দেখুন
                <ExternalLink size={12} />
              </a>
            )}

            <div>
              <h4 className="text-xs font-black text-slate-600 uppercase mb-2">
                ভিজিট করা পেজের তালিকা ({selectedVisitor.pageViewCount} পেজভিউ)
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {Array.isArray(selectedVisitor.pagesVisited) &&
                selectedVisitor.pagesVisited.length > 0 ? (
                  (selectedVisitor.pagesVisited as string[]).map((p, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono text-[11px] font-semibold text-[#051e36]"
                    >
                      {idx + 1}. {p}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">
                    {selectedVisitor.currentPage || "/"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Block IP Confirm Modal */}
      {blockModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-[#C8102E] flex items-center gap-2">
              <ShieldOff size={18} /> IP ব্লক নিশ্চিত করুন
            </h3>
            <p className="text-xs text-slate-600">
              IP ঠিকানা{" "}
              <span className="font-mono font-bold text-[#051e36]">
                {blockModal.ip}
              </span>{" "}
              ব্লক করলে এই ব্যবহারকারী আর ওয়েবসাইট অ্যাক্সেস করতে পারবে না।
            </p>
            <input
              type="text"
              value={blockModal.reason}
              onChange={(e) =>
                setBlockModal({ ...blockModal, reason: e.target.value })
              }
              placeholder="কারণ লিখুন (যেমন: স্প্যাম / অযাচিত রিকোয়েস্ট)"
              className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBlockModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => handleBlockIp(blockModal.ip, blockModal.reason)}
                className="px-4 py-2 rounded-xl bg-[#C8102E] text-white text-xs font-bold cursor-pointer"
              >
                ব্লক করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Proactive Live Message Modal */}
      {proactiveTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#051e36] flex items-center gap-2">
                <MessageSquare size={18} className="text-[#772B91]" /> ভিজিটরকে
                সরাসরি বার্তা পাঠান
              </h3>
              <button
                type="button"
                onClick={() => setProactiveTarget(null)}
                className="p-1.5 rounded-lg bg-slate-100 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              টার্গেট IP:{" "}
              <span className="font-mono font-bold text-[#051e36]">
                {proactiveTarget.ip}
              </span>{" "}
              • বর্তমান পেজ: {proactiveTarget.currentPage || "/"}
            </p>
            <textarea
              rows={3}
              value={proactiveText}
              onChange={(e) => setProactiveText(e.target.value)}
              className="w-full text-xs p-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#772B91]/20"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProactiveTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={sendingProactive || !proactiveText.trim()}
                onClick={handleSendProactive}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#051e36] text-white text-xs font-bold hover:bg-[#0F2C59] disabled:opacity-50 cursor-pointer"
              >
                <Send size={13} />{" "}
                {sendingProactive ? "পাঠানো হচ্ছে..." : "বার্তা পাঠান"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Styled Delete Visitor Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl">
            <div className="h-1.5 bg-gradient-to-r from-[#051e36] via-[#0F2C59] to-[#C8102E]" />
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-200 text-[#C8102E] flex items-center justify-center shrink-0">
                  <Trash2 size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#051e36]">
                    ভিজিটর রেকর্ড মুছে ফেলতে চান?
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono font-semibold">
                    IP: {deleteTarget.ip}
                  </p>
                </div>
              </div>

              <div className="bg-red-50/70 border border-red-200/80 rounded-xl p-3 text-xs text-[#9e0b22] leading-relaxed">
                এই ভিজিটরের সেশন এবং পেজ ভ্রমণের ইতিহাস স্থায়ীভাবে মুছে যাবে।
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={deletingVisitor}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  disabled={deletingVisitor}
                  onClick={confirmDeleteVisitor}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C8102E] to-[#9e0b22] text-white text-xs font-bold shadow-xs hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
                >
                  <Trash2 size={13} />
                  {deletingVisitor ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, মুছে ফেলুন"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
