"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Send,
  X,
  Minimize2,
  UserCheck,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowUpRight,
  RotateCcw,
  Loader2,
  PhoneCall,
} from "lucide-react";
import { playVisitorMessageSound, unlockChatAudio } from "@/lib/chatSound";

const SESSION_KEY = "shikkhanova_chat_session_id";
const SESSION_CREATED_KEY = "shikkhanova_chat_session_created_at";
const CHAT_ONE_DAY_MS = 24 * 60 * 60 * 1000;
const SOUND_KEY = "shikkhanova_chat_sound";

interface ActionChip {
  label: string;
  href: string;
}

interface ChatMsg {
  id: string;
  sender: "visitor" | "ai" | "admin" | "system";
  senderName?: string | null;
  senderImage?: string | null;
  senderRole?: string | null;
  content: string;
  metadata?: {
    suggestions?: string[];
    actions?: ActionChip[];
  } | null;
  createdAt?: string | Date;
}

const WELCOME_ACTIONS: ActionChip[] = [
  { label: "কোর্সসমূহ দেখুন", href: "/courses" },
  { label: "পিডিএফ শিট", href: "/pdfs" },
  { label: "অনলাইন কুইজ", href: "/quiz" },
  { label: "ফি পরিশোধ", href: "/pay-fee" },
];

const DEFAULT_SUGGESTIONS = [
  "সকল কোর্স ও ফি তালিকা",
  "ফ্রি পিডিএফ শিট কী কী আছে?",
  "অনলাইন MCQ কুইজ ও রেজাল্ট",
  "শিক্ষক পোর্টাল ও OMR টুলস",
];

function formatTextClean(text = "") {
  const parts = String(text).split(/(\*\*[^*]+\*\*|https?:\/\/[^\s]+)/g);

  return parts.map((part, i) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-[#051e36]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("http://") || part.startsWith("https://")) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 text-[#0d6efd] underline underline-offset-2 font-semibold"
        >
          Link
          <ArrowUpRight size={12} />
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function AIChatbot() {
  const pathname = usePathname() || "/";
  const { data: authSession } = useSession();
  const isAdminRoute = pathname.startsWith("/admin");

  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [mode, setMode] = useState<"ai" | "live">("ai");
  const [needsHuman, setNeedsHuman] = useState(false);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>(DEFAULT_SUGGESTIONS);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [animatedPlaceholder, setAnimatedPlaceholder] = useState("");
  const [showProactiveTeaser, setShowProactiveTeaser] = useState(false);
  const [proactivePreview, setProactivePreview] = useState<{
    senderName?: string | null;
    content?: string;
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastMsgIdRef = useRef<string | null>(null);
  const isInitialLoadRef = useRef(true);
  const streamIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedSound = localStorage.getItem(SOUND_KEY);
    if (savedSound === "false") setSoundEnabled(false);

    let savedSession = localStorage.getItem(SESSION_KEY);
    const savedCreatedAt = Number(
      localStorage.getItem(SESSION_CREATED_KEY) || "0"
    );
    const isSessionExpired =
      !savedSession ||
      !savedCreatedAt ||
      Date.now() - savedCreatedAt >= CHAT_ONE_DAY_MS;

    if (isSessionExpired) {
      savedSession =
        "sn_" +
        Date.now().toString(36) +
        "_" +
        Math.random().toString(36).slice(2, 9);
      localStorage.setItem(SESSION_KEY, savedSession);
      localStorage.setItem(SESSION_CREATED_KEY, String(Date.now()));
    }
    setSessionId(savedSession);

    const handleUnlock = () => unlockChatAudio();
    window.addEventListener("pointerdown", handleUnlock, { once: true });
    window.addEventListener("keydown", handleUnlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", handleUnlock);
      window.removeEventListener("keydown", handleUnlock);
    };
  }, []);

  // Listen for Proactive Chat alerts from VisitorTracker
  useEffect(() => {
    const handleProactive = (ev: Event) => {
      const detail = (ev as CustomEvent).detail as {
        sessionId?: string;
        unreadCount?: number;
        latestMessage?: { senderName?: string | null; content?: string } | null;
      };
      if (!detail?.sessionId) return;
      setSessionId(detail.sessionId);
      setMode("live");
      if (!isOpen) {
        setUnreadCount(detail.unreadCount || 1);
        setProactivePreview(detail.latestMessage || null);
        setShowProactiveTeaser(true);
        if (soundEnabled) playVisitorMessageSound();
      }
    };
    window.addEventListener("shikkhanova:proactive-chat", handleProactive);
    return () =>
      window.removeEventListener("shikkhanova:proactive-chat", handleProactive);
  }, [isOpen, soundEnabled]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isTyping, streamedText, isOpen, scrollToBottom]);

  // Poll for incoming Admin replies
  const syncSession = useCallback(
    async (sid: string, markRead = false) => {
      if (!sid || isAdminRoute) return;
      try {
        const params = new URLSearchParams({
          sessionId: sid,
          pageUrl: pathname,
        });
        if (markRead) params.set("markRead", "1");
        if (authSession?.user?.name)
          params.set("visitorName", authSession.user.name);
        if (authSession?.user?.email)
          params.set("visitorEmail", authSession.user.email);
        if (authSession?.user?.image)
          params.set("visitorImage", authSession.user.image);

        const res = await fetch(`/api/chat?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          session?: {
            mode?: string;
            needsHuman?: boolean;
            unreadVisitor?: number;
          };
          messages?: ChatMsg[];
        };

        if (data.session) {
          setMode(data.session.mode === "live" ? "live" : "ai");
          setNeedsHuman(Boolean(data.session.needsHuman));
          if (!isOpen && (data.session.unreadVisitor || 0) > 0) {
            setUnreadCount(data.session.unreadVisitor || 0);
          }
        }

        const fetchedMsgs = data.messages || [];
        if (fetchedMsgs.length === 0) {
          setMessages([
            {
              id: "welcome_msg",
              sender: "ai",
              senderName: "Nova AI",
              senderRole: "AI Academic Assistant",
              content:
                "আসসালামু আলাইকুম! **শিক্ষানোভা একাডেমি**-তে স্বাগতম। আমি আপনার ওয়েবসাইটের সকল কোর্স, ৪র্থ–১২শ শ্রেণির পিডিএফ শিট, অনলাইন কুইজ, পরীক্ষার রেজাল্ট, ফি পরিশোধ ও টিচার টুলস সম্পর্কে সবকিছু জানি—যেকোনো প্রশ্ন করুন অথবা নিচের বাটন ব্যবহার করুন:",
              metadata: { actions: WELCOME_ACTIONS },
              createdAt: new Date().toISOString(),
            },
          ]);
          isInitialLoadRef.current = false;
          return;
        }

        const newest = fetchedMsgs[fetchedMsgs.length - 1];
        const prevLast = lastMsgIdRef.current;

        if (
          !isInitialLoadRef.current &&
          prevLast &&
          newest &&
          newest.id !== prevLast &&
          (newest.sender === "admin" || newest.sender === "ai")
        ) {
          if (soundEnabled) playVisitorMessageSound();
          if (!isOpen) setUnreadCount((c) => c + 1);
        }

        if (newest) lastMsgIdRef.current = newest.id;
        isInitialLoadRef.current = false;
        setMessages(fetchedMsgs);
      } catch {
        // Silent fail
      }
    },
    [isAdminRoute, isOpen, pathname, soundEnabled],
  );

  useEffect(() => {
    if (!sessionId || isAdminRoute) return;
    syncSession(sessionId, isOpen);

    const intervalMs = isOpen ? (mode === "live" ? 2500 : 5500) : 15000;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        syncSession(sessionId, isOpen);
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [sessionId, isOpen, mode, isAdminRoute, syncSession]);

  const animateStreamReply = (msg: ChatMsg) => {
    if (streamIntervalRef.current) clearInterval(streamIntervalRef.current);
    const full = msg.content || "";
    if (!full || full.length < 36) {
      setStreamingMsgId(null);
      setStreamedText("");
      return;
    }

    setStreamingMsgId(msg.id);
    setStreamedText("");
    let idx = 0;
    const step = Math.max(16, Math.ceil(full.length / 8));
    streamIntervalRef.current = setInterval(() => {
      idx += step;
      if (idx >= full.length) {
        if (streamIntervalRef.current) clearInterval(streamIntervalRef.current);
        setStreamingMsgId(null);
        setStreamedText("");
      } else {
        setStreamedText(full.slice(0, idx));
      }
    }, 10);
  };

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || isSending || !sessionId) return;

    unlockChatAudio();
    if (!customText) setInput("");
    setIsSending(true);
    setIsTyping(mode === "ai");

    const tempId = `temp_${Date.now()}`;
    const optimistic: ChatMsg = {
      id: tempId,
      sender: "visitor",
      senderName: "You",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [
      ...prev.filter((m) => m.id !== "welcome_msg"),
      optimistic,
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: text,
          pageUrl: pathname,
          visitorName: authSession?.user?.name || undefined,
          visitorEmail: authSession?.user?.email || undefined,
          visitorImage: authSession?.user?.image || undefined,
        }),
      });

      const data = (await res.json()) as {
        userMessage?: ChatMsg;
        replyMessage?: ChatMsg | null;
        mode?: "ai" | "live";
        suggestions?: string[];
        actions?: ActionChip[];
        error?: string;
      };

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err_${Date.now()}`,
            sender: "system",
            content:
              data.error || "বার্তা পাঠাতে সমস্যা হয়েছে, আবার চেষ্টা করুন।",
          },
        ]);
        return;
      }

      setMessages((prev) => {
        const replaced = prev.map((m) =>
          m.id === tempId && data.userMessage ? data.userMessage : m,
        );
        if (data.replyMessage) {
          lastMsgIdRef.current = data.replyMessage.id;
          return [...replaced, data.replyMessage];
        }
        return replaced;
      });

      if (data.replyMessage) {
        if (soundEnabled) playVisitorMessageSound();
        animateStreamReply(data.replyMessage);
      }
      if (data.suggestions && data.suggestions.length > 0) {
        setSuggestions(data.suggestions);
      }
      if (data.mode) setMode(data.mode);
    } catch {
      // Ignore network hiccup
    } finally {
      setIsSending(false);
      setIsTyping(false);
      inputRef.current?.focus();
    }
  };

  const handleRequestHuman = async () => {
    if (!sessionId || isSending) return;
    unlockChatAudio();
    setIsSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          action: "request_human",
          pageUrl: pathname,
          visitorName: authSession?.user?.name || undefined,
          visitorEmail: authSession?.user?.email || undefined,
          visitorImage: authSession?.user?.image || undefined,
        }),
      });
      const data = (await res.json()) as {
        messages?: ChatMsg[];
        mode?: "live" | "ai";
      };
      setMode("live");
      setNeedsHuman(true);
      if (data.messages && data.messages.length > 0) {
        setMessages((prev) => [...prev, ...data.messages!]);
      }
      if (soundEnabled) playVisitorMessageSound();
    } finally {
      setIsSending(false);
    }
  };

  const handleResetChat = () => {
    const freshId =
      "sn_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 9);
    localStorage.setItem(SESSION_KEY, freshId);
    localStorage.setItem(SESSION_CREATED_KEY, String(Date.now()));
    setSessionId(freshId);
    setMode("ai");
    setNeedsHuman(false);
    setSuggestions(DEFAULT_SUGGESTIONS);
    lastMsgIdRef.current = null;
    isInitialLoadRef.current = true;
    setMessages([
      {
        id: "welcome_msg",
        sender: "ai",
        senderName: "Nova AI",
        senderRole: "AI Academic Assistant",
        content:
          "নতুন কথোপকথন শুরু হয়েছে! আপনার ক্লাস, পিডিএফ শিট, কোর্স, কুইজ, রেজাল্ট বা ভর্তি সম্পর্কে যেকোনো প্রশ্ন করুন অথবা নিচের বাটন ব্যবহার করুন:",
        metadata: { actions: WELCOME_ACTIONS },
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem(SOUND_KEY, String(next));
    if (next) unlockChatAudio();
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile full-screen body scroll lock when chat is open
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isOpen && window.innerWidth < 640) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen]);

  // Typewriter loop animation for input placeholder
  useEffect(() => {
    if (!isOpen || input.length > 0) {
      setAnimatedPlaceholder("");
      return;
    }

    const fullText =
      mode === "live"
        ? "টিমের জন্য আপনার বার্তা লিখুন..."
        : "আপনার প্রশ্ন লিখুন (বাংলা / English)...";

    let graphemes: string[];
    const intlObj = Intl as unknown as {
      Segmenter?: new (
        locale: string,
        opts: { granularity: "grapheme" },
      ) => { segment: (s: string) => Iterable<{ segment: string }> };
    };
    if (typeof Intl !== "undefined" && intlObj.Segmenter) {
      const seg = new intlObj.Segmenter("bn", { granularity: "grapheme" });
      graphemes = Array.from(seg.segment(fullText), (x) => x.segment);
    } else {
      graphemes = Array.from(fullText);
    }

    let idx = 0;
    let phase: "typing" | "hold" | "erasing" | "wait" = "typing";
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      if (phase === "typing") {
        idx += 1;
        setAnimatedPlaceholder(graphemes.slice(0, idx).join("") + "|");
        if (idx >= graphemes.length) {
          phase = "hold";
          timer = setTimeout(tick, 1300);
        } else {
          timer = setTimeout(tick, 68);
        }
      } else if (phase === "hold") {
        setAnimatedPlaceholder(fullText);
        phase = "erasing";
        timer = setTimeout(tick, 450);
      } else if (phase === "erasing") {
        idx -= 1;
        if (idx <= 0) {
          idx = 0;
          setAnimatedPlaceholder("");
          phase = "wait";
          timer = setTimeout(tick, 380);
        } else {
          setAnimatedPlaceholder(graphemes.slice(0, idx).join("") + "|");
          timer = setTimeout(tick, 28);
        }
      } else {
        phase = "typing";
        timer = setTimeout(tick, 120);
      }
    };

    timer = setTimeout(tick, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, input, mode]);

  if (isAdminRoute) return null;

  return (
    <div
      className={`fixed bottom-[78px] right-3 lg:bottom-6 lg:right-6 flex flex-col items-end ${
        isOpen ? "z-50" : "z-40"
      }`}
    >
      {/* Proactive Admin Message Teaser */}
      {!isOpen && showProactiveTeaser && (
        <div
          onClick={() => {
            setIsOpen(true);
            setShowProactiveTeaser(false);
            setUnreadCount(0);
          }}
          className="mb-3 max-w-[290px] bg-white border border-slate-200 rounded-2xl shadow-2xl p-3.5 cursor-pointer hover:border-[#0d6efd] transition animate-in fade-in slide-in-from-bottom-2"
        >
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-extrabold text-[#051e36]">
                {proactivePreview?.senderName || "শিক্ষানোভা সাপোর্ট টিম"}
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowProactiveTeaser(false);
              }}
              className="text-slate-400 hover:text-slate-700"
            >
              <X size={14} />
            </button>
          </div>
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {proactivePreview?.content ||
              "অ্যাডমিন টিম থেকে আপনার জন্য একটি বার্তা এসেছে।"}
          </p>
        </div>
      )}

      {/* Expanded Chat Window (Full screen on mobile, compact card on desktop) */}
      {isOpen && (
        <div className="fixed inset-0 w-screen h-[100dvh] rounded-none mb-0 z-50 sm:static sm:mb-3 sm:w-[395px] sm:h-[540px] sm:max-h-[calc(100vh-120px)] sm:rounded-3xl bg-white border-0 sm:border sm:border-slate-200/90 shadow-[0_24px_65px_-12px_rgba(5,30,54,0.35)] flex flex-col overflow-hidden">
          {/* Header — Shikkha Nova Deep Navy + Signature Crimson */}
          <div className="bg-gradient-to-r from-[#051e36] via-[#0A1E3C] to-[#0F2C59] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-xl p-1 shadow-sm shrink-0 flex items-center justify-center">
                <img
                  src="/icon.png"
                  alt="Shikkha Nova"
                  className="w-full h-full object-contain"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#051e36]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-extrabold tracking-tight truncate">
                    {mode === "live" ? "শিক্ষানোভা লাইভ টিম" : "Nova AI সহায়ক"}
                  </h3>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                      mode === "live"
                        ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                        : "bg-red-500/25 text-red-100 border border-red-400/40"
                    }`}
                  >
                    {mode === "live" ? "LIVE" : "AI"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 truncate">
                  {mode === "live"
                    ? needsHuman
                      ? "টিমের জন্য অপেক্ষমান..."
                      : "সরাসরি সাপোর্ট চালু আছে"
                    : "তাৎক্ষণিক বাংলা ও ইংরেজি উত্তর"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleSound}
                title={soundEnabled ? "Mute Sound" : "Enable Sound"}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <button
                type="button"
                onClick={handleResetChat}
                title="নতুন চ্যাট শুরু করুন"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="বন্ধ করুন"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <X size={18} className="sm:hidden" />
                <X size={16} className="hidden sm:block" />
              </button>
            </div>
          </div>

          {/* Mode / Action Sub-bar */}
          <div className="bg-slate-50 border-b border-slate-200/80 px-3.5 py-2 flex items-center justify-between gap-2 shrink-0">
            {mode === "ai" ? (
              <button
                type="button"
                onClick={handleRequestHuman}
                disabled={isSending}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#C8102E]/10 text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition"
              >
                <UserCheck size={13} /> Live Team-এর সাথে কথা বলুন
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Support Mode সক্রিয়
              </span>
            )}
            <a
              href="tel:01712592519"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F2C59] hover:text-[#C8102E] transition"
            >
              <PhoneCall size={12} /> 01712592519
            </a>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 bg-slate-50/70">
            {messages.map((msg) => {
              const isVisitor = msg.sender === "visitor";
              const isSystem = msg.sender === "system";
              const displayText =
                streamingMsgId === msg.id ? streamedText : msg.content;

              if (isSystem) {
                return (
                  <div key={msg.id} className="flex justify-center my-1">
                    <span className="text-[11px] text-center bg-blue-50 border border-blue-200 text-[#0F2C59] px-3 py-1.5 rounded-xl font-medium">
                      {msg.content}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isVisitor ? "items-end" : "items-start"
                  }`}
                >
                  {!isVisitor && (
                    <span className="text-[10px] font-bold text-slate-500 mb-1 px-1 flex items-center gap-1">
                      {msg.sender === "admin" ? (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {msg.senderName || "Support Team"}
                        </>
                      ) : (
                        <>
                          <Sparkles size={10} className="text-[#C8102E]" />
                          Nova AI
                        </>
                      )}
                    </span>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap shadow-xs ${
                      isVisitor
                        ? "bg-gradient-to-br from-[#051e36] to-[#0F2C59] text-white rounded-br-sm"
                        : msg.sender === "admin"
                          ? "bg-emerald-50 border border-emerald-200 text-slate-800 rounded-bl-sm"
                          : "bg-white border border-slate-200/90 text-slate-800 rounded-bl-sm"
                    }`}
                  >
                    {isVisitor ? displayText : formatTextClean(displayText)}
                  </div>

                  {/* Per-Message Interactive Navigation Buttons (instead of raw /path text) */}
                  {!isVisitor &&
                    streamingMsgId !== msg.id &&
                    Array.isArray(msg.metadata?.actions) &&
                    msg.metadata.actions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                        {msg.metadata.actions.map((act, aIdx) => (
                          <Link
                            key={aIdx}
                            href={act.href}
                            onClick={() => setIsOpen(false)}
                            className="inline-flex items-center gap-1.5 text-[11.5px] font-bold px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#051e36] to-[#0F2C59] hover:from-[#0F2C59] hover:to-[#C8102E] text-white transition-all shadow-xs"
                          >
                            <span>{act.label}</span>
                            <ArrowUpRight size={12} />
                          </Link>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-start gap-2">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-1.5 shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0F2C59] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0d6efd] animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Chips */}
          {mode === "ai" && suggestions.length > 0 && (
            <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(s)}
                  disabled={isSending}
                  className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-[#051e36] hover:text-white text-slate-700 transition border border-slate-200/80"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={animatedPlaceholder}
              className="flex-1 text-xs sm:text-[13px] px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/25 focus:bg-white text-slate-900 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              className="p-2.5 rounded-xl bg-gradient-to-r from-[#C8102E] to-[#9e0b22] text-white shadow-sm hover:opacity-95 disabled:opacity-40 transition shrink-0"
              aria-label="Send message"
            >
              {isSending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button (Matches droplet speech-bubble icon in Shikkha Nova theme; icon-only on mobile & desktop scroll) */}
      <button
        type="button"
        onClick={() => {
          unlockChatAudio();
          const next = !isOpen;
          setIsOpen(next);
          if (next) {
            setUnreadCount(0);
            setShowProactiveTeaser(false);
          }
        }}
        className={`group relative items-center justify-center rounded-tl-[28px] rounded-tr-[28px] rounded-bl-[28px] rounded-br-[10px] bg-gradient-to-br from-[#051e36] via-[#0F2C59] to-[#C8102E] text-white shadow-[0_12px_30px_-4px_rgba(200,16,46,0.42)] hover:shadow-[0_16px_38px_-4px_rgba(5,30,54,0.55)] hover:-translate-y-0.5 transition-all duration-300 ease-out border border-white/15 h-[54px] ${
          isOpen ? "hidden sm:inline-flex" : "inline-flex"
        } ${isScrolled ? "w-[54px] p-0" : "w-[54px] sm:w-auto p-0 sm:px-4"}`}
        aria-label="Open Shikkha Nova Live Chat & AI"
      >
        <div className="relative flex items-center justify-center w-[54px] h-[54px] sm:w-9 sm:h-9 shrink-0">
          {isOpen ? (
            <X size={20} className="text-white" />
          ) : (
            <svg
              viewBox="0 0 32 32"
              className="w-8 h-8 sm:w-[30px] sm:h-[30px] group-hover:scale-105 transition-transform duration-200 drop-shadow-xs"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M16 4.5C9.65 4.5 4.5 9.15 4.5 14.9C4.5 17.6 5.65 20.05 7.55 21.88C7.2 23.45 6.3 25.1 5.65 25.9C5.38 26.24 5.68 26.74 6.12 26.64C7.95 26.22 10.22 25.4 11.78 24.48C13.1 24.98 14.52 25.25 16 25.25C22.35 25.25 27.5 20.6 27.5 14.9C27.5 9.15 22.35 4.5 16 4.5Z"
                fill="#FFFFFF"
              />
              <rect
                x="10.8"
                y="11.9"
                width="10.4"
                height="2.3"
                rx="1.15"
                fill="#0F2C59"
              />
              <rect
                x="10.8"
                y="16.1"
                width="10.4"
                height="2.3"
                rx="1.15"
                fill="#C8102E"
              />
            </svg>
          )}
          <span className="absolute top-2.5 right-2.5 sm:top-0.5 sm:right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#051e36] animate-pulse" />
        </div>
        <div
          className={`hidden sm:block text-left leading-tight overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${
            isScrolled
              ? "max-w-0 opacity-0 ml-0 pr-0"
              : "max-w-[160px] opacity-100 ml-2.5 pr-0.5"
          }`}
        >
          <div className="text-[11px] font-extrabold tracking-wide uppercase flex items-center gap-1">
            {mode === "live" ? "LIVE CHAT" : "AI CHAT"}
            <span className="px-1 py-0.2 rounded bg-white/20 text-[9px]">
              24/7
            </span>
          </div>
          <div className="text-[10px] text-slate-200 font-medium">
            সহায়তা ও প্রশ্নোত্তর
          </div>
        </div>

        {unreadCount > 0 && !isOpen && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full bg-[#C8102E] border-2 border-white text-white text-[10px] font-black flex items-center justify-center shadow-md animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
