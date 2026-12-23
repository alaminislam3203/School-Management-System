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
  Info,
  ShieldOff,
  User,
  ArrowLeft,
  Copy,
  ExternalLink,
  MessageSquare,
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
  visitorImage?: string | null;
  visitorIp?: string | null;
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
  senderImage?: string | null;
  content: string;
  createdAt: string;
}

interface VisitorIntel {
  visitorId: string;
  ip: string;
  country?: string | null;
  city?: string | null;
  region?: string | null;
  isp?: string | null;
  lat?: number | null;
  lon?: number | null;
  device?: string | null;
  os?: string | null;
  browser?: string | null;
  currentPage?: string | null;
  pageViewCount?: number;
  pagesVisited?: unknown;
  source?: string | null;
  isOnline?: boolean;
  isBlocked?: boolean;
}

const CANNED_REPLIES = [
  "আসসালামু আলাইকুম! নীলফামারী ক্যাডেট একাডেমি থেকে বলছি, আপনাকে কীভাবে সাহায্য করতে পারি?",
  "ব্যাচ ভর্তি বা মাসিক ফি সম্পর্কে বিস্তারিত জানতে কল করুন: 01723464173 অথবা /pay-fee ভিজিট করুন।",
  "আপনার প্রদত্ত TrxID আমরা যাচাই করছি—খুব শীঘ্রই কনফার্মেশন পাবেন।",
  "ফ্রি ও প্রিমিয়াম পিডিএফ শিট দেখতে /pdfs পেজ এবং MCQ প্র্যাকটিস করতে /quiz ভিজিট করুন।",
];

function timeAgo(iso?: string): string {
  if (!iso) return "";
  const diff = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000),
  );
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

function VisitorAvatar({
  src,
  name,
  size = "md",
  highlight = false,
}: {
  src?: string | null;
  name?: string | null;
  size?: "sm" | "md" | "lg" | "hero";
  highlight?: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const sizeClasses =
    size === "hero"
      ? "w-[76px] h-[76px] border-[3px]"
      : size === "lg"
        ? "w-10 h-10 border-2"
        : size === "sm"
          ? "w-6 h-6 border"
          : "w-8 h-8 border";

  const iconSize =
    size === "hero" ? 36 : size === "lg" ? 18 : size === "sm" ? 12 : 15;

  const borderClass = highlight ? "border-[#C8102E]" : "border-[#0F2C59]/25";

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name || "Visitor"}
        onError={() => setImgError(true)}
        className={`${sizeClasses} ${borderClass} rounded-full object-cover shrink-0 shadow-xs bg-white`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses} ${borderClass} rounded-full bg-gradient-to-br from-[#051e36]/10 to-[#0F2C59]/15 text-[#051e36] flex items-center justify-center shrink-0 shadow-xs`}
    >
      <User size={iconSize} />
    </div>
  );
}

export default function AdminLiveChatManager({
  initialSessionId,
  initialAiModal = false,
}: {
  initialSessionId?: string | null;
  initialAiModal?: boolean;
}) {
  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSessionId || null,
  );
  // Mobile responsive view toggle: false = conversation list, true = active thread
  const [mobileChatOpen, setMobileChatOpen] = useState(
    Boolean(initialSessionId),
  );
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "all" | "needs_human" | "unread" | "live"
  >("all");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [totalUnread, setTotalUnread] = useState(0);
  const [needsHumanCount, setNeedsHumanCount] = useState(0);

  // MerxoDev-style Fullscreen "Visitor & Session Details" View
  const [showVisitorInfoModal, setShowVisitorInfoModal] = useState(false);
  const [visitorIntel, setVisitorIntel] = useState<VisitorIntel | null>(null);
  const [visitorIsBlocked, setVisitorIsBlocked] = useState(false);

  // Edit Contact Info Modal
  const [editContactOpen, setEditContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    visitorName: "",
    visitorPhone: "",
    visitorEmail: "",
  });

  // Delete Session Confirmation Modal
  const [deleteSessionTarget, setDeleteSessionTarget] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [deletingSession, setDeletingSession] = useState(false);

  // AI Brain Settings Modal
  const [aiModalOpen, setAiModalOpen] = useState(initialAiModal);
  useEffect(() => {
    if (initialAiModal) setAiModalOpen(true);
  }, [initialAiModal]);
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
    if (initialSessionId) {
      setSelectedId(initialSessionId);
      setMobileChatOpen(true);
    }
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
        } else if (
          prevUnreadRef.current !== null &&
          u > prevUnreadRef.current
        ) {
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
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const data = await res.json();
      setMessages(data.messages || []);
    } catch {
      // Non-fatal
    }
  }, []);

  const selectedSession = sessions.find((s) => s.id === selectedId) || null;

  const loadVisitorIntel = useCallback(
    async (sid: string, ip?: string | null) => {
      try {
        const res = await fetch(
          `/api/admin/visitors?chatSessionId=${encodeURIComponent(
            sid,
          )}&ip=${encodeURIComponent(ip || "")}`,
          { cache: "no-store" },
        );
        if (res.ok) {
          const data = await res.json();
          setVisitorIntel(data.visitor || null);
          setVisitorIsBlocked(Boolean(data.isBlocked));
        }
      } catch {
        setVisitorIntel(null);
      }
    },
    [],
  );

  useEffect(() => {
    loadSessions();
    const timer = setInterval(loadSessions, 3000);
    return () => clearInterval(timer);
  }, [loadSessions]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      setVisitorIntel(null);
      return;
    }
    loadMessages(selectedId);
    loadVisitorIntel(selectedId, selectedSession?.visitorIp);
    const timer = setInterval(() => loadMessages(selectedId), 2500);
    return () => clearInterval(timer);
  }, [selectedId, selectedSession?.visitorIp, loadMessages, loadVisitorIntel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedId]);

  // Mobile full-screen body scroll lock when an admin opens a chat thread
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (mobileChatOpen && selectedSession && window.innerWidth < 1024) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [mobileChatOpen, selectedSession]);

  const loadAiConfig = async () => {
    try {
      const res = await fetch("/api/admin/chat?config=1", {
        cache: "no-store",
      });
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
            : "Nova AI মোড চালু হয়েছে",
        );
        loadMessages(selectedId);
        loadSessions();
      }
    } catch {
      toast.error("মোড পরিবর্তন করা যায়নি");
    }
  };

  const confirmDeleteSession = async () => {
    if (!deleteSessionTarget || deletingSession) return;
    const sid = deleteSessionTarget.id;
    setDeletingSession(true);
    try {
      const res = await fetch(
        `/api/admin/chat?sessionId=${encodeURIComponent(sid)}`,
        { method: "DELETE" },
      );
      if (res.ok) {
        toast.success("চ্যাট সেশন মুছে ফেলা হয়েছে");
        if (selectedId === sid) {
          setSelectedId(null);
          setMobileChatOpen(false);
        }
        setDeleteSessionTarget(null);
        loadSessions();
      } else {
        toast.error("মুছতে সমস্যা হয়েছে");
      }
    } catch {
      toast.error("মুছতে সমস্যা হয়েছে");
    } finally {
      setDeletingSession(false);
    }
  };

  const handleOpenVisitorDetails = () => {
    if (!selectedSession) return;
    setShowVisitorInfoModal(true);
    loadVisitorIntel(selectedSession.id, selectedSession.visitorIp);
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
        visitorIsBlocked ? "IP আনব্লক করা হয়েছে" : "IP ব্লক করা হয়েছে",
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
      s.visitorIp,
      s.lastMessage,
      s.detectedInterest,
      s.pageUrl,
    ]
      .filter(Boolean)
      .some((x) => String(x).toLowerCase().includes(q));
  });

  const resolvedIp = visitorIntel?.ip || selectedSession?.visitorIp || null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#C8102E]/10 text-[#C8102E] border border-[#C8102E]/20">
              <Sparkles size={12} /> Nova AI + Live Support Console
            </span>
            {needsHumanCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                <Bell size={11} /> {needsHumanCount} জন টিমের অপেক্ষায়
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-[#051e36] mt-1.5">
            Live Chat & AI সহায়তা কেন্দ্র
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            শিক্ষার্থী ও অভিভাবকদের লাইভ চ্যাট পরিচালনা করুন, প্রোফাইল ও IP
            দেখুন এবং AI Brain কনফিগার করুন।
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
          <div className="text-xs font-bold text-slate-500">
            মোট অ্যাক্টিভ চ্যাট
          </div>
          <div className="text-2xl font-black text-[#051e36] mt-1">
            {sessions.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">
            টিম রিকোয়েস্ট (Urgent)
          </div>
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

      {/* Split Inbox Workspace (Desktop side-by-side; Mobile swaps cleanly List <-> Thread) */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
        {/* Left Column: Visitor Sessions List */}
        <div
          className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 flex-col bg-slate-50/50 ${
            mobileChatOpen ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="p-3.5 border-b border-slate-200 space-y-2.5 bg-white">
            <div className="flex items-center justify-between text-xs font-black text-[#051e36] px-0.5">
              <span>Visitor Inbox ({sessions.length})</span>
              {totalUnread > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#C8102E] text-white text-[10px]">
                  {totalUnread} নতুন
                </span>
              )}
            </div>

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

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[540px]">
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
                    onClick={() => {
                      setSelectedId(s.id);
                      setMobileChatOpen(true);
                    }}
                    className={`p-3.5 cursor-pointer transition border-l-4 ${
                      active
                        ? "bg-white border-l-[#C8102E] shadow-xs"
                        : "border-l-transparent hover:bg-white/80"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <VisitorAvatar
                          src={s.visitorImage}
                          name={s.visitorName}
                          size="md"
                          highlight={active}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-extrabold text-[#051e36] truncate max-w-[130px]">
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

                    <p className="text-[11px] text-slate-500 truncate mt-1.5 pl-10">
                      {s.lastMessage || "নতুন চ্যাট সেশন"}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Active Conversation Thread (Fullscreen on mobile when chat selected, docked 8 cols on desktop) */}
        <div
          className={
            mobileChatOpen
              ? "fixed inset-0 z-[105] w-screen h-[100dvh] rounded-none bg-white flex flex-col overflow-hidden lg:static lg:inset-auto lg:w-auto lg:h-auto lg:z-auto lg:col-span-8"
              : "hidden lg:flex lg:flex-col lg:col-span-8 bg-white"
          }
        >
          {!selectedSession ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-slate-400">
              <Bot size={42} className="text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-600">
                বাম পাশ থেকে একটি কথোপকথন নির্বাচন করুন
              </p>
              <p className="text-xs mt-1">
                শিক্ষার্থীদের পাঠানো মেসেজ এবং AI উত্তর এখানে রিয়েল-টাইমে দেখা
                যাবে।
              </p>
            </div>
          ) : (
            <>
              {/* Conversation Top Bar (Exact MerxoDev clickable Photo + Name -> Click to view visitor details!) */}
              <div className="px-3.5 sm:px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2.5 bg-slate-50/80">
                {/* Left: Mobile Back + Clickable Avatar + Name (Click to view visitor details) */}
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMobileChatOpen(false)}
                    className="lg:hidden w-8 h-8 rounded-full bg-white border border-slate-200 text-[#051e36] flex items-center justify-center shrink-0 hover:bg-slate-100 cursor-pointer"
                    title="ইনবক্সে ফিরে যান"
                    aria-label="Back to chat list"
                  >
                    <ArrowLeft size={16} />
                  </button>

                  {/* Clickable User Photo / Icon */}
                  <button
                    type="button"
                    onClick={handleOpenVisitorDetails}
                    title="Click to view visitor email, session & details"
                    className="relative shrink-0 cursor-pointer group focus:outline-none"
                  >
                    <VisitorAvatar
                      src={selectedSession.visitorImage}
                      name={selectedSession.visitorName}
                      size="lg"
                      highlight
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                  </button>

                  {/* Clickable Name & Details Hint */}
                  <button
                    type="button"
                    onClick={handleOpenVisitorDetails}
                    title="Click to view visitor details"
                    className="text-left min-w-0 cursor-pointer group focus:outline-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-[#051e36] group-hover:text-[#C8102E] truncate transition">
                        {selectedSession.visitorName ||
                          selectedSession.visitorPhone ||
                          selectedSession.visitorEmail ||
                          "Visitor"}
                      </span>
                      <Info
                        size={14}
                        className="text-[#772B91] shrink-0 group-hover:scale-110 transition"
                      />
                    </div>
                    <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500 truncate mt-0.5">
                      {selectedSession.visitorPhone && (
                        <span>{selectedSession.visitorPhone} •</span>
                      )}
                      {selectedSession.visitorEmail && (
                        <span>{selectedSession.visitorEmail} •</span>
                      )}
                    </div>
                    <div className="sm:hidden text-[10.5px] font-semibold text-[#772B91] truncate">
                      বিস্তারিত দেখতে ট্যাপ করুন
                    </div>
                  </button>
                </div>

                {/* Right Toolbar Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleOpenVisitorDetails}
                    title="Click to view visitor details"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#051e36] hover:bg-slate-100 cursor-pointer"
                  >
                    <Info size={13} className="text-[#772B91]" /> Details
                  </button>

                  {selectedSession.mode === "ai" ? (
                    <button
                      type="button"
                      onClick={() => handleToggleMode("live")}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                    >
                      <UserCheck size={13} />
                      <span className="hidden sm:inline">Live Takeover</span>
                      <span className="sm:hidden">Take Over</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleMode("ai")}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#051e36] text-white text-xs font-bold hover:bg-[#0F2C59] cursor-pointer"
                    >
                      <Bot size={13} />
                      <span className="hidden sm:inline">AI চালু করুন</span>
                      <span className="sm:hidden">AI Mode</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setDeleteSessionTarget({
                        id: selectedSession.id,
                        label:
                          selectedSession.visitorName ||
                          selectedSession.visitorPhone ||
                          selectedSession.visitorEmail ||
                          `Visitor #${selectedSession.id.slice(-5)}`,
                      })
                    }
                    className="p-1.5 rounded-xl bg-red-50 text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition cursor-pointer"
                    title="সেশন মুছুন"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-3 bg-slate-50/40 lg:max-h-[430px]">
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
                      className={`flex items-end gap-2 ${
                        isVisitor ? "justify-start" : "justify-end"
                      }`}
                    >
                      {isVisitor && (
                        <VisitorAvatar
                          src={selectedSession.visitorImage}
                          name={selectedSession.visitorName}
                          size="sm"
                        />
                      )}
                      <div
                        className={`flex flex-col max-w-[82%] ${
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
                          className={`rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap shadow-xs ${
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
                  placeholder="ভিজিটরকে সরাসরি উত্তর লিখুন..."
                  className="flex-1 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#051e36]/20 focus:bg-white"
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

      {/* FULLSCREEN VISITOR & SESSION DETAILS VIEW (MerxoDev style in Nilphamari Cadet Academy Theme — works on Desktop & Mobile!) */}
      {showVisitorInfoModal && selectedSession && (
        <div className="fixed inset-0 z-[120] bg-slate-100 text-slate-900 flex flex-col overflow-hidden animate-in fade-in duration-150">
          {/* Sticky Top Bar */}
          <div className="px-4 sm:px-6 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setShowVisitorInfoModal(false)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-[#051e36] text-[#051e36] hover:text-white border border-slate-200 flex items-center justify-center shrink-0 transition cursor-pointer"
                title="Back to chat"
                aria-label="Back to chat"
              >
                <ArrowLeft size={17} />
              </button>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-black text-[#051e36] truncate">
                  Visitor & Session Details
                </h2>
                <p className="text-[11px] text-slate-500 truncate">
                  {selectedSession.visitorName || "Visitor"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                  selectedSession.mode === "live"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-blue-50 text-[#0F2C59] border border-blue-200"
                }`}
              >
                {selectedSession.mode === "live" ? (
                  <>
                    <UserCheck size={12} /> Live Team Active
                  </>
                ) : (
                  <>
                    <Bot size={12} /> AI Mode
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:py-7">
            <div className="max-w-[680px] mx-auto space-y-4">
              {/* Hero Profile Avatar Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col items-center text-center relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#051e36] via-[#0F2C59] to-[#C8102E]" />

                <div className="mb-3 mt-1">
                  <VisitorAvatar
                    src={selectedSession.visitorImage}
                    name={selectedSession.visitorName}
                    size="hero"
                    highlight
                  />
                </div>

                <h3 className="text-lg sm:text-xl font-black text-[#051e36]">
                  {selectedSession.visitorName || "Visitor"}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Session:{" "}
                  <span className="font-mono font-semibold text-slate-700">
                    {selectedSession.id.slice(0, 18)}
                  </span>
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {selectedSession.detectedInterest && (
                    <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                      আগ্রহ: {selectedSession.detectedInterest}
                    </span>
                  )}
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
                    className="px-3 py-1 rounded-full bg-slate-100 hover:bg-[#051e36] hover:text-white text-[#051e36] text-[11px] font-bold transition cursor-pointer"
                  >
                    তথ্য এডিট করুন
                  </button>
                </div>
              </div>

              {/* Section 1: Contact Details */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="text-xs font-black text-[#0F2C59] uppercase tracking-wider flex items-center gap-1.5">
                  <Mail size={14} className="text-[#C8102E]" /> Contact Details
                </div>

                {/* Email Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      Email Address
                    </span>
                    {selectedSession.visitorEmail ? (
                      <a
                        href={`mailto:${selectedSession.visitorEmail}`}
                        className="text-xs sm:text-sm font-bold text-[#772B91] hover:underline break-all"
                      >
                        {selectedSession.visitorEmail}
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">
                        এখনো প্রদান করা হয়নি
                      </span>
                    )}
                  </div>

                  {selectedSession.visitorEmail && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`mailto:${selectedSession.visitorEmail}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#772B91] border border-blue-200 text-xs font-bold hover:bg-[#772B91] hover:text-white transition"
                      >
                        <Mail size={12} /> Send Email
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(
                            selectedSession.visitorEmail!,
                          );
                          toast.success("ইমেইল কপি হয়েছে!");
                        }}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        title="Copy Email"
                      >
                        <Copy size={13} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Phone & WhatsApp Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      Phone & WhatsApp
                    </span>
                    {selectedSession.visitorPhone ? (
                      <a
                        href={`https://wa.me/${selectedSession.visitorPhone.replace(
                          /[^0-9]/g,
                          "",
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-emerald-700 hover:underline"
                      >
                        <Phone size={12} /> {selectedSession.visitorPhone}
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">
                        এখনো প্রদান করা হয়নি
                      </span>
                    )}
                  </div>

                  {selectedSession.visitorPhone && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`https://wa.me/${selectedSession.visitorPhone.replace(
                          /[^0-9]/g,
                          "",
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-600 hover:text-white transition"
                      >
                        <MessageSquare size={12} /> WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(
                            selectedSession.visitorPhone!,
                          );
                          toast.success("ফোন নম্বর কপি হয়েছে!");
                        }}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        title="Copy Phone"
                      >
                        <Copy size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 2: Visitor Intelligence & Telemetry */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="text-xs font-black text-[#0F2C59] uppercase tracking-wider flex items-center gap-1.5">
                  <Globe size={14} className="text-[#772B91]" /> Visitor
                  Intelligence & Telemetry
                </div>

                {/* IP & ISP */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      IP Address & ISP Network
                    </span>
                    <div className="font-mono text-sm font-black text-[#051e36] mt-0.5 flex items-center gap-2">
                      <span>{resolvedIp || "N/A"}</span>
                      {visitorIntel?.isOnline && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-sans font-bold">
                          Online
                        </span>
                      )}
                    </div>
                    {visitorIntel?.isp && (
                      <span className="text-xs text-slate-500">
                        {visitorIntel.isp}
                      </span>
                    )}
                  </div>

                  {resolvedIp && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(resolvedIp);
                          toast.success("IP কপি হয়েছে!");
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Copy size={12} /> Copy IP
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBlockFromIntel(resolvedIp)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          visitorIsBlocked
                            ? "bg-emerald-600 text-white"
                            : "bg-[#C8102E] text-white"
                        }`}
                      >
                        {visitorIsBlocked ? (
                          <>
                            <ShieldAlert size={12} /> আনব্লক
                          </>
                        ) : (
                          <>
                            <ShieldOff size={12} /> ব্লক IP
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Location */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      Location (City & Country)
                    </span>
                    <div className="text-xs sm:text-sm font-bold text-amber-700 mt-0.5 flex items-center gap-1.5">
                      <MapPin size={14} className="text-[#C8102E]" />
                      <span>
                        {visitorIntel?.city
                          ? `${visitorIntel.city}, ${visitorIntel.country}`
                          : "Unknown Location"}
                      </span>
                    </div>
                  </div>
                  {visitorIntel?.lat != null && visitorIntel?.lon != null && (
                    <a
                      href={`https://www.google.com/maps?q=${visitorIntel.lat},${visitorIntel.lon}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#772B91] hover:underline"
                    >
                      Map দেখুন <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                {/* Device & Browser */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-semibold text-slate-500 block">
                    Device, OS & Browser
                  </span>
                  <div className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                    <Monitor size={14} className="text-[#0F2C59]" />
                    <span>
                      {visitorIntel?.device || "Device"} •{" "}
                      {visitorIntel?.os || "OS"} (
                      {visitorIntel?.browser || "Browser"})
                    </span>
                  </div>
                </div>

                {/* Current Page & Views */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-semibold text-slate-500 block">
                    Current Page & Total Pageviews
                  </span>
                  <div className="font-mono text-xs sm:text-sm font-bold text-emerald-700 mt-0.5 flex items-center gap-1.5">
                    <Globe size={14} />
                    <span>
                      {visitorIntel?.currentPage ||
                        selectedSession.pageUrl ||
                        "/"}{" "}
                      • <strong>{visitorIntel?.pageViewCount || 1}</strong>{" "}
                      views
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Back to Live Chat CTA */}
              <button
                type="button"
                onClick={() => setShowVisitorInfoModal(false)}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#051e36] via-[#0F2C59] to-[#C8102E] text-white font-extrabold text-sm shadow-lg hover:opacity-95 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft size={16} /> লাইভ চ্যাটে ফিরে যান (Back to Live Chat)
              </button>
            </div>
          </div>
        </div>
      )}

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
                      preferredModel: e.target
                        .value as typeof aiConfig.preferredModel,
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                >
                  <option value="auto">
                    Auto Cascade (Gemini → Groq → OpenAI → Built-in)
                  </option>
                  <option value="gemini">Google Gemini 2.0 Flash</option>
                  <option value="groq">Groq Llama 3.3 70B</option>
                  <option value="openai">OpenAI GPT-4o-mini</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 flex items-center justify-between mb-1">
                  <span>Google Gemini API Key</span>
                  {aiConfig.geminiConfigured && (
                    <span className="text-emerald-600 font-bold">
                      সেট করা আছে
                    </span>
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
                    <span className="text-emerald-600 font-bold">
                      সেট করা আছে
                    </span>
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
                    <span className="text-emerald-600 font-bold">
                      সেট করা আছে
                    </span>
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

      {/* Edit Visitor Contact Modal */}
      {editContactOpen && (
        <div className="fixed inset-0 z-[130] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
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

      {/* Styled Delete Chat Session Confirmation Modal */}
      {deleteSessionTarget && (
        <div className="fixed inset-0 z-[130] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl">
            <div className="h-1.5 bg-gradient-to-r from-[#051e36] via-[#0F2C59] to-[#C8102E]" />
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-200 text-[#C8102E] flex items-center justify-center shrink-0">
                  <Trash2 size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#051e36]">
                    চ্যাট সেশন মুছে ফেলতে চান?
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    সেশন:{" "}
                    <span className="font-bold text-slate-700">
                      {deleteSessionTarget.label}
                    </span>
                  </p>
                </div>
              </div>

              <div className="bg-red-50/70 border border-red-200/80 rounded-xl p-3 text-xs text-[#9e0b22] leading-relaxed">
                এই চ্যাট সেশনের সব মেসেজ ও কথোপকথন স্থায়ীভাবে মুছে যাবে এবং
                পুনরুদ্ধার করা যাবে না।
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={deletingSession}
                  onClick={() => setDeleteSessionTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  disabled={deletingSession}
                  onClick={confirmDeleteSession}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C8102E] to-[#9e0b22] text-white text-xs font-bold shadow-xs hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
                >
                  <Trash2 size={13} />
                  {deletingSession ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, মুছে ফেলুন"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
