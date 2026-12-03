"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import toast from "react-hot-toast";
import {
  Send,
  Sparkles,
  UserCheck,
  Settings,
  Trash2,
  RefreshCw,
  Volume2,
  VolumeX,
  Search,
  Bell,
  Bot,
  X,
  ShieldAlert,
  Globe,
  MapPin,
  Monitor,
  Phone,
  Mail,
  Save,
  Eye,
  ShieldOff,
} from "lucide-react";
import {
  playAdminAlertSound,
  playUrgentAdminRing,
  unlockChatAudio,
} from "@/lib/chatSound";

interface ChatSessionItem {
  id: string;
  visitorName?: string | null;
  visitorEmail?: string | null;
  visitorPhone?: string | null;
  status: string;
  mode: "ai" | "live" | string;
  needsHuman: boolean;
  unreadAdmin: number;
  unreadVisitor: number;
  language: string;
  detectedInterest?: string | null;
  pageUrl?: string | null;
  lastMessage?: string | null;
  lastMessageAt: string;
}

interface ChatMessageItem {
  id: string;
  sessionId: string;
  sender: "visitor" | "ai" | "admin" | "system";
  senderName?: string | null;
  content: string;
  createdAt: string;
}

interface VisitorIntel {
  visitorId: string;
  ip: string;
  country?: string | null;
  city?: string | null;
  isp?: string | null;
  device?: string | null;
  os?: string | null;
  browser?: string | null;
  currentPage?: string | null;
  pagesVisited?: unknown;
  source?: string | null;
  isOnline?: boolean;
  isBlocked?: boolean;
}

const CANNED_REPLIES = [
  "আসসালামু আলাইকুম! শিক্ষানোভা একাডেমি থেকে বলছি, আপনাকে কীভাবে সাহায্য করতে পারি?",
  "ব্যাচ ভর্তি বা মাসিক ফি সম্পর্কে বিস্তারিত জানতে কল করুন: 01712592519 অথবা /pay-fee ভিজিট করুন।",
  "আপনার প্রদত্ত TrxID আমরা যাচাই করছি—খুব শীঘ্রই কনফার্মেশন পাবেন।",
  "ফ্রি ও প্রিমিয়াম পিডিএফ শিট দেখতে /pdfs পেজ এবং MCQ প্র্যাকটিস করতে /quiz ভিজিট করুন।",
];

function timeAgo(iso?: string): string {
  if (!iso) return "";
  const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

export default function AdminLiveChatManager({
  initialSessionId,
}: {
  initialSessionId?: string | null;
}) {
  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSessionId || null
  );
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "needs_human" | "unread" | "live">(
    "all"
  );
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [totalUnread, setTotalUnread] = useState(0);
  const [needsHumanCount, setNeedsHumanCount] = useState(0);

  // Visitor Intel & Contact Edit
  const [intelModalOpen, setIntelModalOpen] = useState(false);
  const [visitorIntel, setVisitorIntel] = useState<VisitorIntel | null>(null);
  const [visitorIsBlocked, setVisitorIsBlocked] = useState(false);
  const [editContactOpen, setEditContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    visitorName: "",
    visitorPhone: "",
    visitorEmail: "",
  });

  // AI Brain Settings Modal
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiConfig, setAiConfig] = useState({
    geminiApiKey: "",
    groqApiKey: "",
    openaiApiKey: "",
    geminiConfigured: false,
    groqConfigured: false,
    openaiConfigured: false,
    preferredModel: "auto" as "auto" | "gemini" | "groq" | "openai",
    customInstructions: "",
    autoReplyEnabled: true,
  });
  const [savingAi, setSavingAi] = useState(false);

  const prevUnreadRef = useRef<number | null>(null);
  const prevHumanRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialSessionId) setSelectedId(initialSessionId);
  }, [initialSessionId]);

  const loadSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/chat", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const list: ChatSessionItem[] = data.sessions || [];
      setSessions(list);
      const u = data.totalUnread || 0;
      const h = data.needsHumanCount || 0;
      setTotalUnread(u);
      setNeedsHumanCount(h);

      if (soundEnabled) {
        if (prevHumanRef.current !== null && h > prevHumanRef.current) {
          playUrgentAdminRing();
        } else if (prevUnreadRef.current !== null && u > prevUnreadRef.current) {
          playAdminAlertSound();
        }
      }
      prevUnreadRef.current = u;
      prevHumanRef.current = h;

      if (!selectedId && list.length > 0) {
        setSelectedId(list[0].id);
      }
    } catch {
      // Non-fatal
    }
  }, [selectedId, soundEnabled]);

  const loadMessages = useCallback(async (sid: string) => {
    try {
      const res = await fetch(
        `/api/admin/chat?sessionId=${encodeURIComponent(sid)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      setMessages(data.messages || []);
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    loadSessions();
    const timer = setInterval(loadSessions, 3000);
    return () => clearInterval(timer);
  }, [loadSessions]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    loadMessages(selectedId);
    const timer = setInterval(() => loadMessages(selectedId), 2500);
    return () => clearInterval(timer);
  }, [selectedId, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const loadAiConfig = async () => {
    try {
      const res = await fetch("/api/admin/chat?config=1", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.config) {
        setAiConfig((prev) => ({
          ...prev,
          geminiConfigured: Boolean(data.config.geminiConfigured),
          groqConfigured: Boolean(data.config.groqConfigured),
          openaiConfigured: Boolean(data.config.openaiConfigured),
          preferredModel: data.config.preferredModel || "auto",
          customInstructions: data.config.customInstructions || "",
          autoReplyEnabled: data.config.autoReplyEnabled !== false,
        }));
      }
    } catch {
      // Non-fatal
    }
  };

  const handleSaveAiConfig = async () => {
    setSavingAi(true);
    try {
      const payload: Record<string, unknown> = {
        preferredModel: aiConfig.preferredModel,
        customInstructions: aiConfig.customInstructions,
        autoReplyEnabled: aiConfig.autoReplyEnabled,
      };
      if (aiConfig.geminiApiKey.trim())
        payload.geminiApiKey = aiConfig.geminiApiKey.trim();
      if (aiConfig.groqApiKey.trim())
        payload.groqApiKey = aiConfig.groqApiKey.trim();
      if (aiConfig.openaiApiKey.trim())
        payload.openaiApiKey = aiConfig.openaiApiKey.trim();

      const res = await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_config", config: payload }),
      });
      if (res.ok) {
        toast.success("AI Brain সেটিংস সেভ করা হয়েছে!");
        setAiModalOpen(false);
        setAiConfig((p) => ({
          ...p,
          geminiApiKey: "",
          groqApiKey: "",
          openaiApiKey: "",
        }));
        loadAiConfig();
      } else {
        toast.error("সেটিংস সেভ করা যায়নি");
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setSavingAi(false);
    }
  };

  const selectedSession = sessions.find((s) => s.id === selectedId) || null;

  const handleSendReply = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!selectedId || !replyText.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reply",
          sessionId: selectedId,
          message: replyText.trim(),
        }),
      });
      if (res.ok) {
        setReplyText("");
        await loadMessages(selectedId);
        await loadSessions();
      } else {
        toast.error("উত্তর পাঠানো যায়নি");
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setSending(false);
    }
  };

  const handleToggleMode = async (mode: "ai" | "live") => {
    if (!selectedId) return;
    try {
      const res = await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_mode",
          sessionId: selectedId,
          mode,
        }),
      });
      if (res.ok) {
        toast.success(
          mode === "live"
            ? "Live Support মোড চালু হয়েছে"
            : "Nova AI মোড চালু হয়েছে"
        );
        loadMessages(selectedId);
        loadSessions();
      }
    } catch {
      toast.error("মোড পরিবর্তন করা যায়নি");
    }
  };

  const handleDeleteSession = async (sid: string) => {
    if (!confirm("এই চ্যাট সেশনটি স্থায়ীভাবে মুছে ফেলতে চান?")) return;
    try {
      const res = await fetch(
        `/api/admin/chat?sessionId=${encodeURIComponent(sid)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        toast.success("চ্যাট সেশন মুছে ফেলা হয়েছে");
        if (selectedId === sid) setSelectedId(null);
        loadSessions();
      }
    } catch {
      toast.error("মুছতে সমস্যা হয়েছে");
    }
  };

  const handleOpenIntel = async () => {
    if (!selectedId) return;
    setIntelModalOpen(true);
    try {
      const res = await fetch(
        `/api/admin/visitors?chatSessionId=${encodeURIComponent(selectedId)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setVisitorIntel(data.visitor || null);
        setVisitorIsBlocked(Boolean(data.isBlocked));
      }
    } catch {
      setVisitorIntel(null);
    }
  };

  const handleBlockFromIntel = async (ip: string) => {
    const res = await fetch("/api/admin/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: visitorIsBlocked ? "unblock_ip" : "block_ip",
        ip,
        reason: "Blocked from Live Chat console",
      }),
    });
    if (res.ok) {
      setVisitorIsBlocked(!visitorIsBlocked);
      toast.success(
        visitorIsBlocked ? "IP আনব্লক করা হয়েছে" : "IP ব্লক করা হয়েছে"
      );
    }
  };

  const handleSaveContact = async () => {
    if (!selectedId) return;
    const res = await fetch("/api/admin/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_visitor",
        sessionId: selectedId,
        visitorName: contactForm.visitorName || null,
        visitorPhone: contactForm.visitorPhone || null,
        visitorEmail: contactForm.visitorEmail || null,
      }),
    });
    if (res.ok) {
      toast.success("ভিজিটরের তথ্য আপডেট হয়েছে");
      setEditContactOpen(false);
      loadSessions();
    }
  };

  const filteredSessions = sessions.filter((s) => {
    if (filter === "needs_human" && !s.needsHuman) return false;
    if (filter === "unread" && (s.unreadAdmin || 0) <= 0) return false;
    if (filter === "live" && s.mode !== "live") return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return [
      s.visitorName,
      s.visitorEmail,
      s.visitorPhone,
      s.lastMessage,
      s.detectedInterest,
      s.pageUrl,
    ]
      .filter(Boolean)
      .some((x) => String(x).toLowerCase().includes(q));
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#C8102E]/10 text-[#C8102E] border border-[#C8102E]/20">
              <Sparkles size={12} /> Nova AI + Live Support Console
            </span>
            {needsHumanCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                <Bell size={11} /> {needsHumanCount} জন টিমের অপেক্ষায়
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#051e36] mt-1.5">
            Live Chat & AI সহায়তা কেন্দ্র
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            শিক্ষার্থী ও অভিভাবকদের লাইভ চ্যাট পরিচালনা করুন, সরাসরি উত্তর দিন এবং AI Brain কনফিগার করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              unlockChatAudio();
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playAdminAlertSound();
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              soundEnabled
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-slate-100 border-slate-200 text-slate-500"
            }`}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            {soundEnabled ? "সাউন্ড চালু" : "সাউন্ড বন্ধ"}
          </button>

          <button
            type="button"
            onClick={() => {
              loadAiConfig();
              setAiModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#051e36] text-xs font-bold border border-slate-200 transition cursor-pointer"
          >
            <Settings size={14} /> AI Brain সেটিংস
          </button>

          <button
            type="button"
            onClick={loadSessions}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#051e36] hover:bg-[#0F2C59] text-white text-xs font-bold transition cursor-pointer"
          >
            <RefreshCw size={14} /> রিফ্রেশ
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">মোট অ্যাক্টিভ চ্যাট</div>
          <div className="text-2xl font-black text-[#051e36] mt-1">
            {sessions.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">টিম রিকোয়েস্ট (Urgent)</div>
          <div className="text-2xl font-black text-[#C8102E] mt-1">
            {needsHumanCount}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">অপঠিত বার্তা</div>
          <div className="text-2xl font-black text-amber-600 mt-1">
            {totalUnread}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">AI vs Live মোড</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {sessions.filter((s) => s.mode === "ai").length} AI /{" "}
            {sessions.filter((s) => s.mode === "live").length} Live
          </div>
        </div>
      </div>

      {/* Split Inbox Workspace */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* Left: Sessions List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col bg-slate-50/50">
          <div className="p-3.5 border-b border-slate-200 space-y-2.5 bg-white">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="নাম, ফোন, ইমেইল বা বার্তা খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-100 border border-slate-200 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {[
                { id: "all", label: "সব" },
                { id: "needs_human", label: "টিম চায়" },
                { id: "unread", label: "অপঠিত" },
                { id: "live", label: "Live" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id as typeof filter)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                    filter === f.id
                      ? "bg-[#051e36] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[420px] lg:max-h-[540px]">
            {filteredSessions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                কোনো চ্যাট সেশন পাওয়া যায়নি।
              </div>
            ) : (
              filteredSessions.map((s) => {
                const active = s.id === selectedId;
                return (
                  <div
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={`p-3.5 cursor-pointer transition border-l-4 ${
                      active
                        ? "bg-white border-l-[#C8102E] shadow-xs"
                        : "border-l-transparent hover:bg-white/80"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-extrabold text-[#051e36] truncate">
                            {s.visitorName ||
                              s.visitorPhone ||
                              s.visitorEmail ||
                              `Visitor #${s.id.slice(-5)}`}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                              s.mode === "live"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-blue-100 text-[#0F2C59]"
                            }`}
                          >
                            {s.mode}
                          </span>
                        </div>
                        {s.detectedInterest && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                            {s.detectedInterest}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {timeAgo(s.lastMessageAt)}
                        </span>
                        {s.unreadAdmin > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8102E] text-white text-[10px] font-black flex items-center justify-center">
                            {s.unreadAdmin}
                          </span>
                        )}
                        {s.needsHuman && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white text-[9px] font-bold animate-pulse">
                            HUMAN
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500 truncate mt-1.5">
                      {s.lastMessage || "নতুন চ্যাট সেশন"}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Conversation Thread */}
        <div className="lg:col-span-8 flex flex-col bg-white">
          {!selectedSession ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-slate-400">
              <Bot size={42} className="text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-600">
                বাম পাশ থেকে একটি কথোপকথন নির্বাচন করুন
              </p>
              <p className="text-xs mt-1">
                শিক্ষার্থীদের পাঠানো মেসেজ এবং AI উত্তর এখানে রিয়েল-টাইমে দেখা যাবে।
              </p>
            </div>
          ) : (
            <>
              {/* Conversation Toolbar */}
              <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-[#051e36]">
                      {selectedSession.visitorName ||
                        selectedSession.visitorPhone ||
                        `Visitor #${selectedSession.id.slice(-5)}`}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setContactForm({
                          visitorName: selectedSession.visitorName || "",
                          visitorPhone: selectedSession.visitorPhone || "",
                          visitorEmail: selectedSession.visitorEmail || "",
                        });
                        setEditContactOpen(true);
                      }}
                      className="text-[11px] font-bold text-[#0d6efd] hover:underline cursor-pointer"
                    >
                      তথ্য এডিট
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-x-3 text-[11px] text-slate-500 mt-0.5">
                    <span>পেজ: {selectedSession.pageUrl || "/"}</span>
                    {selectedSession.visitorPhone && (
                      <span>ফোন: {selectedSession.visitorPhone}</span>
                    )}
                    {selectedSession.visitorEmail && (
                      <span>ইমেইল: {selectedSession.visitorEmail}</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleOpenIntel}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Eye size={13} /> IP & Intel
                  </button>

                  {selectedSession.mode === "ai" ? (
                    <button
                      type="button"
                      onClick={() => handleToggleMode("live")}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                    >
                      <UserCheck size={13} /> Live Takeover
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleMode("ai")}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#051e36] text-white text-xs font-bold hover:bg-[#0F2C59] cursor-pointer"
                    >
                      <Bot size={13} /> AI চালু করুন
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteSession(selectedSession.id)}
                    className="p-1.5 rounded-xl bg-red-50 text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition cursor-pointer"
                    title="সেশন মুছুন"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40 max-h-[420px]">
                {messages.map((m) => {
                  const isVisitor = m.sender === "visitor";
                  const isAdmin = m.sender === "admin";
                  const isSystem = m.sender === "system";

                  if (isSystem) {
                    return (
                      <div key={m.id} className="flex justify-center">
                        <span className="text-[11px] bg-blue-50 border border-blue-200 text-[#0F2C59] px-3 py-1 rounded-xl font-medium">
                          {m.content}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        isVisitor ? "items-start" : "items-end"
                      }`}
                    >
                      <span className="text-[10px] font-bold text-slate-400 mb-1 px-1">
                        {isVisitor
                          ? selectedSession.visitorName || "Visitor"
                          : isAdmin
                          ? `${m.senderName || "Admin Team"} (Live)`
                          : "Nova AI"}{" "}
                        • {timeAgo(m.createdAt)}
                      </span>
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap shadow-xs ${
                          isVisitor
                            ? "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
                            : isAdmin
                            ? "bg-gradient-to-br from-[#051e36] to-[#0F2C59] text-white rounded-br-sm"
                            : "bg-indigo-50 border border-indigo-200 text-indigo-950 rounded-br-sm"
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Canned Quick Replies */}
              <div className="px-4 py-2 border-t border-slate-100 bg-white flex gap-1.5 overflow-x-auto">
                {CANNED_REPLIES.map((txt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setReplyText(txt)}
                    className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-[#051e36] hover:text-white text-slate-700 transition cursor-pointer"
                  >
                    দ্রুত উত্তর {i + 1}
                  </button>
                ))}
              </div>

              {/* Reply Input */}
              <form
                onSubmit={handleSendReply}
                className="p-3.5 border-t border-slate-200 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="ভিজিটরকে সরাসরি উত্তর লিখুন (ইমেইল থাকলে ইমেইলেও যাবে)..."
                  className="flex-1 text-xs sm:text-sm px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#051e36]/20 focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={!replyText.trim() || sending}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#9e0b22] text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Send size={14} /> পাঠান
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* AI Brain Settings Modal */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#051e36] flex items-center gap-2">
                <Sparkles size={18} className="text-[#C8102E]" /> Nova AI Brain
                কনফিগারেশন
              </h3>
              <button
                type="button"
                onClick={() => setAiModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              বিল্ট-ইন স্মার্ট বাংলা ও ইংরেজি AI কোনো API Key ছাড়াই কাজ করে। আরও
              উন্নত উত্তরের জন্য ফ্রি <strong>Google Gemini</strong> বা{" "}
              <strong>Groq</strong> অথবা <strong>OpenAI</strong> কী যোগ করতে
              পারেন।
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  পছন্দের AI মডেল
                </label>
                <select
                  value={aiConfig.preferredModel}
                  onChange={(e) =>
                    setAiConfig({
                      ...aiConfig,
                      preferredModel: e.target.value as typeof aiConfig.preferredModel,
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                >
                  <option value="auto">Auto Cascade (Gemini → Groq → OpenAI → Built-in)</option>
                  <option value="gemini">Google Gemini 2.0 Flash</option>
                  <option value="groq">Groq Llama 3.3 70B</option>
                  <option value="openai">OpenAI GPT-4o-mini</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 flex items-center justify-between mb-1">
                  <span>Google Gemini API Key</span>
                  {aiConfig.geminiConfigured && (
                    <span className="text-emerald-600 font-bold">সেট করা আছে</span>
                  )}
                </label>
                <input
                  type="password"
                  value={aiConfig.geminiApiKey}
                  onChange={(e) =>
                    setAiConfig({ ...aiConfig, geminiApiKey: e.target.value })
                  }
                  placeholder={
                    aiConfig.geminiConfigured
                      ? "পরিবর্তন করতে নতুন Key লিখুন..."
                      : "AIzaSy..."
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 flex items-center justify-between mb-1">
                  <span>Groq API Key</span>
                  {aiConfig.groqConfigured && (
                    <span className="text-emerald-600 font-bold">সেট করা আছে</span>
                  )}
                </label>
                <input
                  type="password"
                  value={aiConfig.groqApiKey}
                  onChange={(e) =>
                    setAiConfig({ ...aiConfig, groqApiKey: e.target.value })
                  }
                  placeholder={
                    aiConfig.groqConfigured
                      ? "পরিবর্তন করতে নতুন Key লিখুন..."
                      : "gsk_..."
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 flex items-center justify-between mb-1">
                  <span>OpenAI API Key</span>
                  {aiConfig.openaiConfigured && (
                    <span className="text-emerald-600 font-bold">সেট করা আছে</span>
                  )}
                </label>
                <input
                  type="password"
                  value={aiConfig.openaiApiKey}
                  onChange={(e) =>
                    setAiConfig({ ...aiConfig, openaiApiKey: e.target.value })
                  }
                  placeholder={
                    aiConfig.openaiConfigured
                      ? "পরিবর্তন করতে নতুন Key লিখুন..."
                      : "sk-..."
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  অ্যাডমিনের বিশেষ নির্দেশনা (Custom AI Instructions)
                </label>
                <textarea
                  rows={3}
                  value={aiConfig.customInstructions}
                  onChange={(e) =>
                    setAiConfig({
                      ...aiConfig,
                      customInstructions: e.target.value,
                    })
                  }
                  placeholder="যেমন: নতুন ব্যাচ ১ তারিখ থেকে শুরু হবে, অথবা বিশেষ কোনো অফার থাকলে এখানে লিখুন..."
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAiModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={savingAi}
                onClick={handleSaveAiConfig}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#051e36] text-white text-xs font-bold hover:bg-[#0F2C59] cursor-pointer"
              >
                <Save size={14} /> {savingAi ? "সেভ হচ্ছে..." : "সেভ করুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visitor Intel Modal */}
      {intelModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#051e36] flex items-center gap-2">
                <Globe size={17} className="text-[#0d6efd]" /> ভিজিটরের লাইভ তথ্য
              </h3>
              <button
                type="button"
                onClick={() => setIntelModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {!visitorIntel ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                এই চ্যাটের সাথে যুক্ত কোনো IP বা ট্র্যাকিং রেকর্ড এখনো পাওয়া যায়নি।
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-[#051e36]">
                      {visitorIntel.ip}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        visitorIntel.isOnline
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {visitorIntel.isOnline ? "Online" : "Offline"}
                    </span>
                  </div>
                  <div className="text-slate-600 flex items-center gap-1">
                    <MapPin size={12} className="text-[#C8102E]" />{" "}
                    {visitorIntel.city}, {visitorIntel.country} (
                    {visitorIntel.isp})
                  </div>
                  <div className="text-slate-600 flex items-center gap-1">
                    <Monitor size={12} /> {visitorIntel.device} •{" "}
                    {visitorIntel.os} • {visitorIntel.browser}
                  </div>
                  <div className="text-slate-600 font-mono">
                    বর্তমান পেজ: {visitorIntel.currentPage || "/"}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleBlockFromIntel(visitorIntel.ip)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                    visitorIsBlocked
                      ? "bg-emerald-600 text-white"
                      : "bg-[#C8102E] text-white"
                  }`}
                >
                  {visitorIsBlocked ? (
                    <>
                      <ShieldAlert size={14} /> এই IP আনব্লক করুন
                    </>
                  ) : (
                    <>
                      <ShieldOff size={14} /> এই IP ব্লক করুন
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Visitor Contact Modal */}
      {editContactOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-3">
            <h3 className="text-sm font-black text-[#051e36]">
              ভিজিটরের যোগাযোগের তথ্য
            </h3>
            <input
              type="text"
              value={contactForm.visitorName}
              onChange={(e) =>
                setContactForm({ ...contactForm, visitorName: e.target.value })
              }
              placeholder="নাম"
              className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
            />
            <div className="relative">
              <Phone
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={contactForm.visitorPhone}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    visitorPhone: e.target.value,
                  })
                }
                placeholder="ফোন নম্বর"
                className="w-full text-xs pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
              />
            </div>
            <div className="relative">
              <Mail
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                value={contactForm.visitorEmail}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    visitorEmail: e.target.value,
                  })
                }
                placeholder="ইমেইল"
                className="w-full text-xs pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditContactOpen(false)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleSaveContact}
                className="px-3.5 py-1.5 rounded-xl bg-[#051e36] text-white text-xs font-bold cursor-pointer"
              >
                সেভ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
