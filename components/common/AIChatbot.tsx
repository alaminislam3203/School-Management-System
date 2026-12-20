"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import {
  Send,
  X,
  Minimize2,
  UserCheck,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  Loader2,
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  ArrowUpRight,
  Plus,
  Camera,
  Image as ImageIcon,
  FileText,
  Clock,
  MoreVertical,
  Pencil,
  Trash2,
  Undo2,
  Check,
  User,
  Phone,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Download,
} from "lucide-react";
import { playVisitorMessageSound, unlockChatAudio } from "@/lib/chatSound";

const SESSION_KEY = "shikkhanova_chat_session_id";
const SESSION_CREATED_KEY = "shikkhanova_chat_session_created_at";
const CHAT_ONE_DAY_MS = 24 * 60 * 60 * 1000;
const CHAT_ATTACHMENT_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_CHAT_ATTACHMENTS = 3;
const SOUND_KEY = "shikkhanova_chat_sound";

interface ActionChip {
  label: string;
  href: string;
}

interface ChatAttachment {
  id: string;
  kind: "image" | "file";
  name: string;
  mimeType: string;
  dataUrl: string;
  sizeLabel?: string;
  textPreview?: string;
  expiresAt?: number;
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
    attachments?: ChatAttachment[];
    attachmentsExpired?: boolean;
    edited?: boolean;
    hiddenForVisitor?: boolean;
    unsent?: boolean;
  } | null;
  createdAt?: string | Date;
}

function formatBytesLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const rawUrl = String(reader.result || "");
      const img = new window.Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const maxDim = 1080;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

async function readFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("file read failed"));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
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

const THINKING_PHRASES: Record<
  "bn" | "en",
  { immediate: string; delays: string[] }
> = {
  bn: {
    immediate: "একটু অপেক্ষা করো, বলছি...",
    delays: ["উম... উম...", "হুম... একটু দেখছি..."],
  },
  en: {
    immediate: "One moment, let me tell you...",
    delays: ["Umm... hmm...", "Hmm... just checking..."],
  },
};

function splitSpeechChunks(text: string, maxLen = 140): string[] {
  const parts = String(text || "")
    .split(/(?<=[।!?.\n])\s*/)
    .map((p) => p.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  let buf = "";
  for (const part of parts) {
    if (!buf) {
      buf = part;
    } else if (buf.length + 1 + part.length <= maxLen) {
      buf = `${buf} ${part}`;
    } else {
      chunks.push(buf);
      buf = part;
    }
  }
  if (buf) chunks.push(buf);
  return chunks.length > 0 ? chunks : [text];
}

function pcm16Base64ToArrayBuffer(
  base64Data: string,
  mimeType = "audio/L16;rate=24000",
): { buffer: ArrayBuffer; isWav: boolean } {
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  if (
    /mp3|mpeg|wav|ogg|webm|aac|mp4/i.test(mimeType) &&
    !/L16|pcm/i.test(mimeType)
  ) {
    return { buffer: bytes.buffer, isWav: false };
  }
  const rateMatch = mimeType.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;

  const wavBuffer = new ArrayBuffer(44 + bytes.length);
  const view = new DataView(wavBuffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + bytes.length, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, bytes.length, true);
  new Uint8Array(wavBuffer, 44).set(bytes);
  return { buffer: wavBuffer, isWav: true };
}

function pcm16Base64ToPlayableUrl(
  base64Data: string,
  mimeType = "audio/L16;rate=24000",
): { url: string; revoke: boolean } {
  const { buffer, isWav } = pcm16Base64ToArrayBuffer(base64Data, mimeType);
  const cleanMime = isWav
    ? "audio/wav"
    : mimeType.split(";")[0].trim() || "audio/mpeg";
  const blob = new Blob([buffer], { type: cleanMime });
  return { url: URL.createObjectURL(blob), revoke: true };
}

function formatCallClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function stripMarkdownForSpeech(text = ""): string {
  return String(text || "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/https?:\/\/[^\s]+/g, "")
    .replace(/^[•\-*#\d.)]+\s+/gm, "")
    .replace(/\n{2,}/g, "। ")
    .replace(/\n/g, " ")
    .trim();
}

function downsampleFloat32ToInt16Base64(
  input: Float32Array,
  fromRate: number,
  toRate = 16000,
): string {
  let samples = input;
  if (fromRate > toRate) {
    const ratio = fromRate / toRate;
    const newLen = Math.floor(input.length / ratio);
    const resampled = new Float32Array(newLen);
    for (let i = 0; i < newLen; i++) {
      const idx = i * ratio;
      const lo = Math.floor(idx);
      const hi = Math.min(lo + 1, input.length - 1);
      const frac = idx - lo;
      resampled[i] = input[lo] * (1 - frac) + input[hi] * frac;
    }
    samples = resampled;
  }
  const pcm16 = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(pcm16.buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...Array.from(bytes.subarray(i, i + chunkSize)));
  }
  return btoa(binary);
}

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
          className="inline-flex items-center gap-0.5 text-[#772B91] underline underline-offset-2 font-semibold"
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
  const { data: authSession, status: authStatus } = useSession();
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

  // Real-time AI Voice Call States
  const [inCall, setInCall] = useState(false);
  const [callEngine, setCallEngine] = useState<"gemini-live" | "voice-loop">(
    "voice-loop",
  );
  const [callStage, setCallStage] = useState<
    "connecting" | "listening" | "thinking" | "speaking" | "muted"
  >("connecting");
  const [callMuted, setCallMuted] = useState(false);
  const [callLang, setCallLang] = useState<"bn" | "en">("bn");
  const [callVoiceGender, setCallVoiceGender] = useState<"female" | "male">(
    "female",
  );
  const [callDurationSec, setCallDurationSec] = useState(0);
  const [callUserCaption, setCallUserCaption] = useState("");
  const [callAiCaption, setCallAiCaption] = useState("");
  const [callError, setCallError] = useState("");
  const [manualRecording, setManualRecording] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [dictationError, setDictationError] = useState("");
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<
    ChatAttachment[]
  >([]);
  const [attachNotice, setAttachNotice] = useState("");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastMsgIdRef = useRef<string | null>(null);
  const isInitialLoadRef = useRef(true);
  const streamIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [openMsgMenuId, setOpenMsgMenuId] = useState<string | null>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingMsgText, setEditingMsgText] = useState("");
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [authStep, setAuthStep] = useState<1 | 2 | 3>(1);
  const [gateName, setGateName] = useState("");
  const [gatePhone, setGatePhone] = useState("");
  const [gateEmail, setGateEmail] = useState("");
  const [gatePassword, setGatePassword] = useState("");
  const [gateNeedsPassword, setGateNeedsPassword] = useState(false);
  const [gateError, setGateError] = useState("");
  const [gateSubmitting, setGateSubmitting] = useState(false);
  const [pendingGateAction, setPendingGateAction] = useState<
    | { type: "send"; customText?: string }
    | { type: "attach" }
    | { type: "voice_call" }
    | { type: "dictation" }
    | null
  >(null);
  const authJustCompletedRef = useRef(false);

  const isChatAuthenticated =
    authJustCompletedRef.current ||
    (authStatus === "authenticated" && Boolean(authSession?.user?.email));

  const requireChatAuthOrRun = useCallback(
    (
      action:
        | { type: "send"; customText?: string }
        | { type: "attach" }
        | { type: "voice_call" }
        | { type: "dictation" },
    ): boolean => {
      if (isChatAuthenticated) return true;
      setPendingGateAction(action);
      setGateError("");
      setShowAuthGate(true);
      return false;
    },
    [isChatAuthenticated],
  );

  // Voice Call Lifecycle Refs
  const callActiveRef = useRef(false);
  const callMutedRef = useRef(false);
  const callLangRef = useRef<"bn" | "en">("bn");
  const callVoiceGenderRef = useRef<"female" | "male">("female");
  const callStageRef = useRef<
    "connecting" | "listening" | "thinking" | "speaking" | "muted"
  >("connecting");

  useEffect(() => {
    callStageRef.current = callStage;
  }, [callStage]);
  const recognitionRef = useRef<{ stop: () => void; abort: () => void } | null>(
    null,
  );
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const scriptNodeRef = useRef<ScriptProcessorNode | null>(null);
  const liveWsRef = useRef<WebSocket | null>(null);
  const activePlaySourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const nextPlayTimeRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const voicePlaybackCtxRef = useRef<AudioContext | null>(null);
  const speechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const silenceDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechKeepAliveRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );
  const thinkingTurnIdRef = useRef(0);
  const thinkingDelayTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const thinkingActivePlayRef = useRef<{
    stop: () => void;
    finished: Promise<void>;
  } | null>(null);
  const thinkingClipCacheRef = useRef<
    Map<string, { audioBase64: string; mimeType?: string }>
  >(new Map());
  const thinkingClipPendingRef = useRef<
    Map<string, Promise<{ audioBase64: string; mimeType?: string } | null>>
  >(new Map());
  const dictationActiveRef = useRef(false);
  const dictationRecRef = useRef<{
    stop: () => void;
    abort: () => void;
  } | null>(null);
  const dictationRecorderRef = useRef<MediaRecorder | null>(null);
  const dictationStreamRef = useRef<MediaStream | null>(null);
  const dictationChunksRef = useRef<Blob[]>([]);
  const dictationSilenceRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const handleSendRef = useRef<(customText?: string) => Promise<void>>(
    async () => {},
  );
  const attachMenuRef = useRef<HTMLDivElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const photosInputRef = useRef<HTMLInputElement | null>(null);
  const filesInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const syncVoices = () => {
      try {
        voicesRef.current = window.speechSynthesis.getVoices() || [];
      } catch {}
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", syncVoices);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedSound = localStorage.getItem(SOUND_KEY);
    if (savedSound === "false") setSoundEnabled(false);

    let savedSession = localStorage.getItem(SESSION_KEY);
    const savedCreatedAt = Number(
      localStorage.getItem(SESSION_CREATED_KEY) || "0",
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
                "আসসালামু আলাইকুম! **নীলফামারী ক্যাডেট একাডেমি**-তে স্বাগতম। আমি আপনার ওয়েবসাইটের সকল কোর্স, ৪র্থ–১২শ শ্রেণির পিডিএফ শিট, অনলাইন কুইজ, পরীক্ষার রেজাল্ট, ফি পরিশোধ ও টিচার টুলস সম্পর্কে সবকিছু জানি—যেকোনো প্রশ্ন করুন অথবা নিচের বাটন ব্যবহার করুন:",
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
    const rawText = (customText ?? input).trim();
    const attachmentsToSend = customText ? [] : pendingAttachments;
    const text =
      rawText ||
      (attachmentsToSend.length > 0
        ? "সংযুক্ত ছবি/ফাইল বিশ্লেষণ করে বুঝিয়ে বলুন।"
        : "");
    if (!text || isSending || !sessionId) return;
    if (!requireChatAuthOrRun({ type: "send", customText })) return;

    unlockChatAudio();
    setShowAttachMenu(false);
    setAttachNotice("");
    if (!customText) {
      setInput("");
      setPendingAttachments([]);
    }
    setIsSending(true);
    setIsTyping(mode === "ai");

    const tempId = `temp_${Date.now()}`;
    const optimistic: ChatMsg = {
      id: tempId,
      sender: "visitor",
      senderName: "You",
      content: text,
      metadata:
        attachmentsToSend.length > 0
          ? { attachments: attachmentsToSend }
          : null,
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
          attachments: attachmentsToSend,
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
  handleSendRef.current = handleSend;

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

  const stopVoiceDictation = useCallback(() => {
    dictationActiveRef.current = false;
    setIsDictating(false);
    if (dictationSilenceRef.current) {
      clearTimeout(dictationSilenceRef.current);
      dictationSilenceRef.current = null;
    }
    if (dictationRecRef.current) {
      try {
        dictationRecRef.current.abort();
      } catch {}
      dictationRecRef.current = null;
    }
    if (
      dictationRecorderRef.current &&
      dictationRecorderRef.current.state !== "inactive"
    ) {
      try {
        dictationRecorderRef.current.stop();
      } catch {}
    }
    dictationRecorderRef.current = null;
    if (dictationStreamRef.current) {
      dictationStreamRef.current.getTracks().forEach((t) => t.stop());
      dictationStreamRef.current = null;
    }
  }, []);

  const handleResetChat = () => {
    stopVoiceDictation();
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

  // Call duration timer
  useEffect(() => {
    if (!inCall) {
      setCallDurationSec(0);
      return;
    }
    const timer = setInterval(() => {
      setCallDurationSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [inCall]);

  const stopThinkingPlayback = useCallback(() => {
    thinkingTurnIdRef.current += 1;
    for (const t of thinkingDelayTimersRef.current) {
      clearTimeout(t);
    }
    thinkingDelayTimersRef.current = [];
    if (thinkingActivePlayRef.current) {
      try {
        thinkingActivePlayRef.current.stop();
      } catch {}
      thinkingActivePlayRef.current = null;
    }
  }, []);

  const stopAiAudioPlayback = useCallback(() => {
    stopThinkingPlayback();
    if (speechTimerRef.current) {
      clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    if (speechKeepAliveRef.current) {
      clearInterval(speechKeepAliveRef.current);
      speechKeepAliveRef.current = null;
    }
    if (ttsAudioRef.current) {
      try {
        ttsAudioRef.current.pause();
        ttsAudioRef.current.src = "";
      } catch {}
      ttsAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    for (const src of activePlaySourcesRef.current) {
      try {
        src.stop();
      } catch {}
    }
    activePlaySourcesRef.current = [];
    nextPlayTimeRef.current = 0;
  }, [stopThinkingPlayback]);

  const fetchCachedThinkingClip = useCallback(
    async (
      text: string,
      lang: "bn" | "en",
      gender: "female" | "male",
    ): Promise<{ audioBase64: string; mimeType?: string } | null> => {
      const key = `${lang}:${gender}:${text}`;
      const hit = thinkingClipCacheRef.current.get(key);
      if (hit) return hit;

      const existing = thinkingClipPendingRef.current.get(key);
      if (existing) return existing;

      const reqPromise = (async () => {
        try {
          const res = await fetch("/api/chat/voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "tts",
              text,
              language: lang,
              voiceGender: gender,
            }),
          });
          const data = (await res.json()) as {
            success?: boolean;
            audioBase64?: string;
            mimeType?: string;
          };
          if (data.success && data.audioBase64) {
            const clip = {
              audioBase64: data.audioBase64,
              mimeType: data.mimeType,
            };
            thinkingClipCacheRef.current.set(key, clip);
            return clip;
          }
        } catch {
          // Ignore transient filler cache error
        } finally {
          thinkingClipPendingRef.current.delete(key);
        }
        return null;
      })();

      thinkingClipPendingRef.current.set(key, reqPromise);
      return reqPromise;
    },
    [],
  );

  const prefetchThinkingClips = useCallback(
    (lang: "bn" | "en", gender: "female" | "male") => {
      const phrases = THINKING_PHRASES[lang];
      void Promise.allSettled(
        [phrases.immediate, ...phrases.delays].map((txt) =>
          fetchCachedThinkingClip(txt, lang, gender),
        ),
      );
    },
    [fetchCachedThinkingClip],
  );

  const playThinkingClipForTurn = useCallback(
    async (
      text: string,
      lang: "bn" | "en",
      gender: "female" | "male",
      turnId: number,
    ) => {
      const clip = await fetchCachedThinkingClip(text, lang, gender);
      if (
        !clip ||
        !callActiveRef.current ||
        callMutedRef.current ||
        thinkingTurnIdRef.current !== turnId ||
        callStageRef.current !== "thinking"
      ) {
        return;
      }

      if (thinkingActivePlayRef.current) {
        try {
          thinkingActivePlayRef.current.stop();
        } catch {}
        thinkingActivePlayRef.current = null;
      }

      // 1. Try pre-unlocked AudioContext when running cleanly
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtxCtor) {
          if (
            !voicePlaybackCtxRef.current ||
            voicePlaybackCtxRef.current.state === "closed"
          ) {
            voicePlaybackCtxRef.current = new AudioCtxCtor();
          }
          const ctx = voicePlaybackCtxRef.current;
          if (ctx.state === "suspended") {
            await Promise.race([
              ctx.resume(),
              new Promise<void>((r) => setTimeout(r, 350)),
            ]);
          }
          if ((ctx.state as string) === "running") {
            const { buffer } = pcm16Base64ToArrayBuffer(
              clip.audioBase64,
              clip.mimeType,
            );
            const decoded = await ctx.decodeAudioData(buffer.slice(0));
            if (
              !callActiveRef.current ||
              thinkingTurnIdRef.current !== turnId ||
              callStageRef.current !== "thinking"
            ) {
              return;
            }
            const src = ctx.createBufferSource();
            src.buffer = decoded;
            src.connect(ctx.destination);

            let done = false;
            let resolveFinished!: () => void;
            const finished = new Promise<void>((res) => {
              resolveFinished = res;
            });
            let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
            const cleanup = () => {
              if (done) return;
              done = true;
              if (fallbackTimer) clearTimeout(fallbackTimer);
              if (thinkingActivePlayRef.current?.finished === finished) {
                thinkingActivePlayRef.current = null;
              }
              resolveFinished();
            };

            thinkingActivePlayRef.current = {
              finished,
              stop: () => {
                try {
                  src.onended = null;
                  src.stop();
                } catch {}
                cleanup();
              },
            };
            src.onended = cleanup;
            fallbackTimer = setTimeout(
              cleanup,
              Math.ceil(decoded.duration * 1000) + 500,
            );
            src.start(0);
            return;
          }
        }
      } catch {
        // Fall through to HTMLAudioElement
      }

      // 2. HTMLAudioElement fallback (reliable on desktop media pipeline)
      try {
        const { url, revoke } = pcm16Base64ToPlayableUrl(
          clip.audioBase64,
          clip.mimeType,
        );
        const audio = new Audio(url);
        audio.volume = 0.96;

        let done = false;
        let resolveFinished!: () => void;
        const finished = new Promise<void>((res) => {
          resolveFinished = res;
        });
        let safetyTimer: ReturnType<typeof setTimeout> | null = null;
        const cleanup = () => {
          if (done) return;
          done = true;
          if (safetyTimer) clearTimeout(safetyTimer);
          audio.onended = null;
          audio.onerror = null;
          try {
            audio.pause();
            audio.src = "";
          } catch {}
          if (revoke) URL.revokeObjectURL(url);
          if (thinkingActivePlayRef.current?.finished === finished) {
            thinkingActivePlayRef.current = null;
          }
          resolveFinished();
        };

        thinkingActivePlayRef.current = {
          finished,
          stop: cleanup,
        };
        audio.onended = cleanup;
        audio.onerror = cleanup;
        safetyTimer = setTimeout(cleanup, 4500);
        await audio.play();
      } catch {
        // Ignore if playback failed
      }
    },
    [fetchCachedThinkingClip],
  );

  const stopListeningInputs = useCallback(() => {
    if (silenceDebounceRef.current) {
      clearTimeout(silenceDebounceRef.current);
      silenceDebounceRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;
    setManualRecording(false);
  }, []);

  const endVoiceCall = useCallback(() => {
    callActiveRef.current = false;
    callMutedRef.current = false;
    setInCall(false);
    setCallMuted(false);
    setCallStage("connecting");
    setCallError("");
    stopAiAudioPlayback();
    stopListeningInputs();

    if (liveWsRef.current) {
      try {
        liveWsRef.current.close();
      } catch {}
      liveWsRef.current = null;
    }
    if (scriptNodeRef.current) {
      try {
        scriptNodeRef.current.disconnect();
      } catch {}
      scriptNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  }, [stopAiAudioPlayback, stopListeningInputs]);

  useEffect(() => {
    return () => {
      if (callActiveRef.current) endVoiceCall();
    };
  }, [endVoiceCall]);

  const speakAndContinueRef = useRef<
    (
      text: string,
      preloadedTts?: { audioBase64: string; mimeType?: string } | null,
    ) => void
  >(() => {});

  const processVoiceTurnRef = useRef<(spokenText: string) => Promise<void>>(
    async () => {},
  );

  const startSpeechRecognitionLoop = useCallback(() => {
    if (!callActiveRef.current || callMutedRef.current) return;
    stopListeningInputs();

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult:
          | ((ev: {
              results: ArrayLike<{
                isFinal: boolean;
                0: { transcript: string };
              }>;
            }) => void)
          | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult:
          | ((ev: {
              results: ArrayLike<{
                isFinal: boolean;
                0: { transcript: string };
              }>;
            }) => void)
          | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
    };

    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setCallStage("listening");
      setCallError(
        "কথা বলতে নিচের মাইক বাটনে ট্যাপ করুন (অটো-স্পিচ এই ব্রাউজারে সাপোর্টেড নয়)।",
      );
      return;
    }

    setCallError("");
    callStageRef.current = "listening";
    setCallStage("listening");

    try {
      const rec = new SpeechCtor();
      rec.lang = callLangRef.current === "en" ? "en-US" : "bn-BD";
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      let submittedThisTurn = false;
      let latestTranscript = "";

      const submitTurnOnce = (txt: string) => {
        if (submittedThisTurn || !txt.trim() || !callActiveRef.current) return;
        submittedThisTurn = true;
        if (silenceDebounceRef.current) {
          clearTimeout(silenceDebounceRef.current);
          silenceDebounceRef.current = null;
        }
        try {
          rec.stop();
        } catch {}
        void processVoiceTurnRef.current(txt.trim());
      };

      rec.onresult = (ev) => {
        if (!callActiveRef.current || submittedThisTurn) return;
        let combined = "";
        let isFinal = false;
        for (let i = 0; i < ev.results.length; i++) {
          combined += ev.results[i][0].transcript;
          if (ev.results[i].isFinal) isFinal = true;
        }
        const trimmed = combined.trim();
        if (!trimmed) return;
        latestTranscript = trimmed;
        setCallUserCaption(trimmed);

        if (isFinal) {
          submitTurnOnce(trimmed);
          return;
        }

        // Superfast silence submit (~380ms after last spoken word)
        if (silenceDebounceRef.current)
          clearTimeout(silenceDebounceRef.current);
        silenceDebounceRef.current = setTimeout(() => {
          if (
            callActiveRef.current &&
            !submittedThisTurn &&
            latestTranscript.length >= 2
          ) {
            submitTurnOnce(latestTranscript);
          }
        }, 380);
      };

      rec.onerror = (ev) => {
        if (!callActiveRef.current) return;
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setCallError(
            "মাইক্রোফোন অনুমতি দেওয়া হয়নি। অনুগ্রহ করে ব্রাউজারে Mic Allow করুন।",
          );
          setCallMuted(true);
          callMutedRef.current = true;
          setCallStage("muted");
          return;
        }
        if (ev.error === "no-speech" || ev.error === "aborted") return;
      };

      rec.onend = () => {
        recognitionRef.current = null;
        if (silenceDebounceRef.current) {
          clearTimeout(silenceDebounceRef.current);
          silenceDebounceRef.current = null;
        }
        if (
          !submittedThisTurn &&
          latestTranscript.length >= 2 &&
          callActiveRef.current &&
          callStageRef.current === "listening"
        ) {
          submitTurnOnce(latestTranscript);
          return;
        }
        if (
          callActiveRef.current &&
          !callMutedRef.current &&
          !submittedThisTurn &&
          callStageRef.current !== "speaking" &&
          callStageRef.current !== "thinking"
        ) {
          setTimeout(() => {
            if (
              callActiveRef.current &&
              !callMutedRef.current &&
              callStageRef.current === "listening"
            ) {
              startSpeechRecognitionLoop();
            }
          }, 160);
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setCallError("মাইক শুরু করতে সমস্যা হয়েছে—নিচের বাটন থেকে বলুন।");
    }
  }, [stopListeningInputs]);

  useEffect(() => {
    const resumeListening = () => {
      if (speechTimerRef.current) {
        clearTimeout(speechTimerRef.current);
        speechTimerRef.current = null;
      }
      if (speechKeepAliveRef.current) {
        clearInterval(speechKeepAliveRef.current);
        speechKeepAliveRef.current = null;
      }
      if (callActiveRef.current && !callMutedRef.current) {
        setTimeout(() => startSpeechRecognitionLoop(), 140);
      } else if (callActiveRef.current) {
        callStageRef.current = "muted";
        setCallStage("muted");
      }
    };

    const playDecodedAudioBuffer = async (
      audioBase64: string,
      mimeType?: string,
    ): Promise<boolean> => {
      // 1. Prefer pre-unlocked AudioContext when running cleanly
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtxCtor) {
          if (
            !voicePlaybackCtxRef.current ||
            voicePlaybackCtxRef.current.state === "closed"
          ) {
            voicePlaybackCtxRef.current = new AudioCtxCtor();
          }
          const ctx = voicePlaybackCtxRef.current;
          if (ctx.state === "suspended") {
            await Promise.race([
              ctx.resume(),
              new Promise<void>((r) => setTimeout(r, 450)),
            ]);
          }
          if ((ctx.state as string) !== "running") {
            throw new Error("AudioContext not running");
          }
          const { buffer } = pcm16Base64ToArrayBuffer(audioBase64, mimeType);
          const decoded = await ctx.decodeAudioData(buffer.slice(0));
          if (!decoded || decoded.duration < 0.03) {
            throw new Error("Empty decoded buffer");
          }
          if (!callActiveRef.current) return true;
          const src = ctx.createBufferSource();
          src.buffer = decoded;
          src.connect(ctx.destination);
          activePlaySourcesRef.current.push(src);

          let ended = false;
          const finishSource = () => {
            if (ended) return;
            ended = true;
            if (speechTimerRef.current) {
              clearTimeout(speechTimerRef.current);
              speechTimerRef.current = null;
            }
            activePlaySourcesRef.current = activePlaySourcesRef.current.filter(
              (s) => s !== src,
            );
            if (activePlaySourcesRef.current.length === 0) {
              resumeListening();
            }
          };

          src.onended = finishSource;
          speechTimerRef.current = setTimeout(
            finishSource,
            Math.ceil(decoded.duration * 1000) + 1400,
          );
          src.start(0);
          return true;
        }
      } catch {
        // Fall through to HTMLAudioElement fallback
      }

      // 2. HTMLAudioElement fallback (Desktop Chrome/Edge/Firefox reliable media path)
      let url = "";
      let revoke = false;
      let audio: HTMLAudioElement | null = null;
      try {
        const resUrl = pcm16Base64ToPlayableUrl(audioBase64, mimeType);
        url = resUrl.url;
        revoke = resUrl.revoke;
        audio = new Audio(url);
        audio.volume = 1;
        audio.preload = "auto";
        ttsAudioRef.current = audio;

        let settled = false;
        const finishAudio = () => {
          if (settled) return;
          settled = true;
          if (speechTimerRef.current) {
            clearTimeout(speechTimerRef.current);
            speechTimerRef.current = null;
          }
          if (audio) {
            audio.onended = null;
            audio.onerror = null;
            audio.onloadedmetadata = null;
          }
          if (revoke && url) URL.revokeObjectURL(url);
          if (ttsAudioRef.current === audio) {
            ttsAudioRef.current = null;
          }
          resumeListening();
        };

        audio.onended = finishAudio;
        audio.onerror = finishAudio;
        audio.onloadedmetadata = () => {
          if (
            !settled &&
            audio &&
            Number.isFinite(audio.duration) &&
            audio.duration > 0
          ) {
            if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
            speechTimerRef.current = setTimeout(
              finishAudio,
              Math.ceil(audio.duration * 1000) + 1800,
            );
          }
        };
        speechTimerRef.current = setTimeout(finishAudio, 35000);
        await audio.play();
        return true;
      } catch {
        if (speechTimerRef.current) {
          clearTimeout(speechTimerRef.current);
          speechTimerRef.current = null;
        }
        if (audio) {
          audio.onended = null;
          audio.onerror = null;
          audio.onloadedmetadata = null;
          if (ttsAudioRef.current === audio) {
            ttsAudioRef.current = null;
          }
        }
        if (revoke && url) URL.revokeObjectURL(url);
        return false;
      }
    };

    const playServerTtsAudio = async (
      clean: string,
      lang: "bn" | "en",
    ): Promise<boolean> => {
      try {
        const res = await fetch("/api/chat/voice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "tts",
            text: clean,
            language: lang,
            voiceGender: callVoiceGenderRef.current,
          }),
        });
        const data = (await res.json()) as {
          success?: boolean;
          audioBase64?: string;
          mimeType?: string;
        };
        if (!callActiveRef.current) return false;
        if (data.success && data.audioBase64) {
          const played = await playDecodedAudioBuffer(
            data.audioBase64,
            data.mimeType,
          );
          if (played) return true;
        }
      } catch {
        // Fall through cleanly to browser speechSynthesis backup
      }
      return false;
    };

    speakAndContinueRef.current = (
      rawText: string,
      preloadedTts?: { audioBase64: string; mimeType?: string } | null,
    ) => {
      if (!callActiveRef.current) return;
      stopAiAudioPlayback();
      const clean = stripMarkdownForSpeech(rawText);
      if (!clean) {
        if (!callMutedRef.current) startSpeechRecognitionLoop();
        return;
      }
      setCallAiCaption(clean);
      callStageRef.current = "speaking";
      setCallStage("speaking");

      const hasBn = /[\u0980-\u09FF]/.test(clean);

      const triggerBrowserBackup = () => {
        if (!callActiveRef.current) return;
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          resumeListening();
          return;
        }

        const liveVoices = window.speechSynthesis.getVoices() || [];
        if (liveVoices.length > 0) voicesRef.current = liveVoices;
        const voices = liveVoices.length > 0 ? liveVoices : voicesRef.current;

        const bnVoice =
          voices.find((v) => /bn-BD|bn_BD/i.test(v.lang)) ||
          voices.find((v) => /^bn/i.test(v.lang));
        const enVoice =
          voices.find((v) => /^en-(US|GB)/i.test(v.lang)) ||
          voices.find((v) => /^en/i.test(v.lang));

        const startBrowserSpeak = () => {
          if (!callActiveRef.current) return;
          try {
            const chunks = splitSpeechChunks(clean, 120);
            let chunkIdx = 0;
            let startedAny = false;
            let settled = false;

            const finishOnce = () => {
              if (settled) return;
              settled = true;
              resumeListening();
            };

            const speakNextChunk = () => {
              if (settled || !callActiveRef.current) return;
              if (chunkIdx >= chunks.length) {
                finishOnce();
                return;
              }
              const chunkText = chunks[chunkIdx++];
              const utter = new SpeechSynthesisUtterance(chunkText);
              const chosen = hasBn ? bnVoice : enVoice;
              if (chosen) utter.voice = chosen;
              utter.lang = chosen?.lang || (hasBn ? "bn-BD" : "en-US");
              utter.rate = 1.04;

              utter.onstart = () => {
                startedAny = true;
              };
              utter.onend = () => {
                if (!settled && callActiveRef.current) {
                  speakNextChunk();
                }
              };
              utter.onerror = () => {
                finishOnce();
              };

              window.speechSynthesis.speak(utter);
              window.speechSynthesis.resume();
            };

            // Remote voices like Desktop Chrome Google বাংলা need up to ~2.5s to fire onstart
            const chosenVoice = hasBn ? bnVoice : enVoice;
            const watchdogMs =
              chosenVoice && chosenVoice.localService ? 1400 : 2600;
            speechTimerRef.current = setTimeout(() => {
              if (!startedAny && !settled && callActiveRef.current) {
                finishOnce();
              }
            }, watchdogMs);

            speechKeepAliveRef.current = setInterval(() => {
              try {
                if (window.speechSynthesis.speaking) {
                  window.speechSynthesis.resume();
                }
              } catch {}
            }, 6000);

            speakNextChunk();
          } catch {
            resumeListening();
          }
        };

        // Desktop Chrome drops speak() if called <120ms after cancel()
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
          speechTimerRef.current = setTimeout(startBrowserSpeak, 130);
        } else {
          startBrowserSpeak();
        }
      };

      // Tier 1 & 2 (Preloaded): Edge Neural (Nabanita/Pradeep) or Gemini TTS from /api/chat
      if (preloadedTts?.audioBase64) {
        void (async () => {
          const ok = await playDecodedAudioBuffer(
            preloadedTts.audioBase64,
            preloadedTts.mimeType,
          );
          if (!ok) {
            const rescued = await playServerTtsAudio(
              clean,
              hasBn ? "bn" : "en",
            );
            if (!rescued) triggerBrowserBackup();
          }
        })();
        return;
      }

      // Rescue / direct server TTS first so desktop without Bengali OS voice still gets neural audio
      void (async () => {
        const ok = await playServerTtsAudio(clean, hasBn ? "bn" : "en");
        if (!ok) triggerBrowserBackup();
      })();
    };
  }, [startSpeechRecognitionLoop, stopAiAudioPlayback]);

  useEffect(() => {
    processVoiceTurnRef.current = async (spokenText: string) => {
      if (!callActiveRef.current || !spokenText.trim() || !sessionId) return;
      stopAiAudioPlayback();
      const myTurnId = ++thinkingTurnIdRef.current;
      const activeLang = callLangRef.current;
      const activeGender = callVoiceGenderRef.current;
      callStageRef.current = "thinking";
      setCallStage("thinking");
      setCallUserCaption(spokenText.trim());

      const phrases = THINKING_PHRASES[activeLang];
      // Start immediate cue at 180ms so ultra-fast cached/Groq replies aren't held back unnecessarily
      const immediateTimer = setTimeout(() => {
        if (
          thinkingTurnIdRef.current === myTurnId &&
          callActiveRef.current &&
          callStageRef.current === "thinking" &&
          !thinkingActivePlayRef.current
        ) {
          void playThinkingClipForTurn(
            phrases.immediate,
            activeLang,
            activeGender,
            myTurnId,
          );
        }
      }, 180);

      const delayTimer1 = setTimeout(() => {
        if (
          thinkingTurnIdRef.current === myTurnId &&
          callActiveRef.current &&
          callStageRef.current === "thinking" &&
          !thinkingActivePlayRef.current
        ) {
          void playThinkingClipForTurn(
            phrases.delays[0],
            activeLang,
            activeGender,
            myTurnId,
          );
        }
      }, 2400);

      const delayTimer2 = setTimeout(() => {
        if (
          thinkingTurnIdRef.current === myTurnId &&
          callActiveRef.current &&
          callStageRef.current === "thinking" &&
          !thinkingActivePlayRef.current
        ) {
          void playThinkingClipForTurn(
            phrases.delays[1],
            activeLang,
            activeGender,
            myTurnId,
          );
        }
      }, 4800);

      thinkingDelayTimersRef.current = [
        immediateTimer,
        delayTimer1,
        delayTimer2,
      ];

      const waitAndClearThinkingAudio = async () => {
        for (const t of thinkingDelayTimersRef.current) clearTimeout(t);
        thinkingDelayTimersRef.current = [];
        if (thinkingActivePlayRef.current) {
          await Promise.race([
            thinkingActivePlayRef.current.finished,
            new Promise<void>((r) => setTimeout(r, 380)),
          ]);
          if (thinkingActivePlayRef.current) {
            try {
              thinkingActivePlayRef.current.stop();
            } catch {}
            thinkingActivePlayRef.current = null;
          }
        }
      };

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            message: spokenText.trim(),
            pageUrl: pathname,
            voiceMode: true,
            includeTts: true,
            voiceGender: activeGender,
            visitorName: authSession?.user?.name || undefined,
            visitorEmail: authSession?.user?.email || undefined,
            visitorImage: authSession?.user?.image || undefined,
          }),
        });

        const data = (await res.json()) as {
          userMessage?: ChatMsg;
          replyMessage?: ChatMsg | null;
          ttsAudio?: { audioBase64: string; mimeType?: string } | null;
          error?: string;
        };

        await waitAndClearThinkingAudio();
        if (!callActiveRef.current || thinkingTurnIdRef.current !== myTurnId) {
          return;
        }

        if (!res.ok || !data.replyMessage) {
          speakAndContinueRef.current(
            data.error ||
              "দুঃখিত, এই মুহূর্তে উত্তর দিতে সমস্যা হয়েছে। আবার বলুন।",
          );
          return;
        }

        setMessages((prev) => {
          const cleanPrev = prev.filter((m) => m.id !== "welcome_msg");
          const nextList = [...cleanPrev];
          if (data.userMessage) nextList.push(data.userMessage);
          if (data.replyMessage) {
            lastMsgIdRef.current = data.replyMessage.id;
            nextList.push(data.replyMessage);
          }
          return nextList;
        });

        speakAndContinueRef.current(
          data.replyMessage.content,
          data.ttsAudio || null,
        );
      } catch {
        await waitAndClearThinkingAudio();
        if (callActiveRef.current && thinkingTurnIdRef.current === myTurnId) {
          speakAndContinueRef.current(
            "নেটওয়ার্ক সমস্যা হয়েছে, অনুগ্রহ করে আবার বলুন।",
          );
        }
      }
    };
  }, [
    authSession?.user?.email,
    authSession?.user?.image,
    authSession?.user?.name,
    pathname,
    playThinkingClipForTurn,
    sessionId,
    stopAiAudioPlayback,
  ]);

  const startVoiceLoopEngine = useCallback(() => {
    if (!callActiveRef.current) return;
    setCallEngine("voice-loop");

    // Release raw getUserMedia stream if browser uses SpeechRecognition (prevents Windows/Android mic lock)
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    if (
      (win.SpeechRecognition || win.webkitSpeechRecognition) &&
      mediaStreamRef.current
    ) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }

    setCallAiCaption(
      callLangRef.current === "en"
        ? "Connected! Ask me anything now."
        : "সংযুক্ত হয়েছে — এখনই কথা বলুন!",
    );
    // Start listening IMMEDIATELY without blocking behind a slow intro TTS
    startSpeechRecognitionLoop();
  }, [startSpeechRecognitionLoop]);

  const requestMicAccess = useCallback(async (): Promise<{
    stream: MediaStream | null;
    errorMsg: string;
  }> => {
    if (typeof window === "undefined") {
      return { stream: null, errorMsg: "ব্রাউজার পাওয়া যায়নি।" };
    }
    if (!window.isSecureContext) {
      return {
        stream: null,
        errorMsg:
          "নিরাপদ কানেকশন (HTTPS বা localhost) ছাড়া ব্রাউজার মাইক্রোফোন চালু করতে দেয় না।",
      };
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      return { stream: null, errorMsg: "" };
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      return { stream, errorMsg: "" };
    } catch (err) {
      const errName = err instanceof Error ? err.name : String(err || "");
      if (/NotFound|DevicesNotFound/i.test(errName)) {
        return {
          stream: null,
          errorMsg: "ডিভাইসে কোনো মাইক্রোফোন পাওয়া যায়নি।",
        };
      }
      if (/NotReadable|TrackStart/i.test(errName)) {
        return {
          stream: null,
          errorMsg:
            "অন্য কোনো অ্যাপ মাইক্রোফোন ব্যবহার করছে। সেটি বন্ধ করে আবার চেষ্টা করুন।",
        };
      }
      return {
        stream: null,
        errorMsg:
          "মাইক্রোফোন অনুমতি দেওয়া হয়নি। অ্যাড্রেস বারের 🔒 আইকন থেকে Microphone → Allow করে 'মাইক অন করুন' চাপুন।",
      };
    }
  }, []);

  const startVoiceCall = useCallback(async () => {
    if (inCall) return;
    if (!requireChatAuthOrRun({ type: "voice_call" })) return;
    stopVoiceDictation();
    unlockChatAudio();
    if (soundEnabled) playVisitorMessageSound();

    // Synchronously unlock AudioContext & SpeechSynthesis right on user tap so async speech never gets blocked
    try {
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtxCtor) {
        if (
          !voicePlaybackCtxRef.current ||
          voicePlaybackCtxRef.current.state === "closed"
        ) {
          voicePlaybackCtxRef.current = new AudioCtxCtor();
        }
        const ctx = voicePlaybackCtxRef.current;
        if (ctx.state === "suspended") void ctx.resume();
        const emptyBuf = ctx.createBuffer(1, 1, 22050);
        const s = ctx.createBufferSource();
        s.buffer = emptyBuf;
        s.connect(ctx.destination);
        s.start(0);
      }
      if ("speechSynthesis" in window) {
        voicesRef.current = window.speechSynthesis.getVoices() || [];
      }
    } catch {}

    callActiveRef.current = true;
    callMutedRef.current = false;
    setInCall(true);
    setCallMuted(false);
    setCallStage("connecting");
    setCallUserCaption("");
    setCallAiCaption("");
    setCallError("");
    void prefetchThinkingClips(callLangRef.current, callVoiceGenderRef.current);

    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    const hasWebSpeech = Boolean(
      win.SpeechRecognition || win.webkitSpeechRecognition,
    );

    // Only open raw getUserMedia stream if browser lacks Web Speech API (saves ~400ms mic open/close lag & prevents voice mismatch)
    if (!hasWebSpeech) {
      const { stream: micStream, errorMsg } = await requestMicAccess();
      if (!callActiveRef.current) {
        micStream?.getTracks().forEach((t) => t.stop());
        return;
      }
      if (errorMsg) {
        setCallError(errorMsg);
        setCallMuted(true);
        callMutedRef.current = true;
        callStageRef.current = "muted";
        setCallStage("muted");
        return;
      }
      if (micStream) {
        mediaStreamRef.current = micStream;
      }
    } else if (!window.isSecureContext) {
      setCallError(
        "নিরাপদ কানেকশন (HTTPS বা localhost) ছাড়া ব্রাউজার মাইক্রোফোন চালু করতে দেয় না।",
      );
      setCallMuted(true);
      callMutedRef.current = true;
      callStageRef.current = "muted";
      setCallStage("muted");
      return;
    }

    // Start Nova Bangladeshi Neural Voice Loop immediately (0ms server wait, 100% consistent Nabanita/Pradeep voice)
    startVoiceLoopEngine();
  }, [
    inCall,
    prefetchThinkingClips,
    requestMicAccess,
    requireChatAuthOrRun,
    soundEnabled,
    startVoiceLoopEngine,
    stopVoiceDictation,
  ]);

  const toggleCallMute = async () => {
    const nextMuted = !callMuted;
    if (nextMuted) {
      setCallMuted(true);
      callMutedRef.current = true;
      stopListeningInputs();
      setCallStage("muted");
      return;
    }

    setCallError("");
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    const needsRawMic =
      callEngine === "gemini-live" ||
      !(win.SpeechRecognition || win.webkitSpeechRecognition);

    if (needsRawMic && !mediaStreamRef.current) {
      const { stream, errorMsg } = await requestMicAccess();
      if (!callActiveRef.current) {
        stream?.getTracks().forEach((t) => t.stop());
        return;
      }
      if (errorMsg) {
        setCallError(errorMsg);
        setCallMuted(true);
        callMutedRef.current = true;
        setCallStage("muted");
        return;
      }
      if (stream) {
        mediaStreamRef.current = stream;
      }
    }

    setCallMuted(false);
    callMutedRef.current = false;
    setCallStage("listening");
    if (callEngine === "voice-loop") {
      startSpeechRecognitionLoop();
    }
  };

  const handleInterruptOrTapSpeak = async () => {
    if (!inCall) return;
    stopAiAudioPlayback();

    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    const hasWebSpeech = Boolean(
      win.SpeechRecognition || win.webkitSpeechRecognition,
    );

    if (callMutedRef.current || (!hasWebSpeech && !mediaStreamRef.current)) {
      await toggleCallMute();
      return;
    }

    if (
      callEngine === "voice-loop" &&
      !hasWebSpeech &&
      mediaStreamRef.current
    ) {
      // Push-to-talk MediaRecorder fallback for Firefox / Safari
      if (!manualRecording) {
        try {
          recordedChunksRef.current = [];
          const mr = new MediaRecorder(mediaStreamRef.current);
          mr.ondataavailable = (e) => {
            if (e.data.size > 0) recordedChunksRef.current.push(e.data);
          };
          mr.onstop = async () => {
            setManualRecording(false);
            if (
              !callActiveRef.current ||
              recordedChunksRef.current.length === 0
            )
              return;
            setCallStage("thinking");
            const blob = new Blob(recordedChunksRef.current, {
              type: mr.mimeType || "audio/webm",
            });
            const form = new FormData();
            form.append("audio", blob, "voice.webm");
            form.append("language", callLangRef.current);
            try {
              const sttRes = await fetch("/api/chat/voice", {
                method: "POST",
                body: form,
              });
              const sttData = (await sttRes.json()) as {
                success?: boolean;
                transcript?: string;
              };
              if (sttData.success && sttData.transcript) {
                void processVoiceTurnRef.current(sttData.transcript);
              } else {
                setCallStage("listening");
                setCallError("কথা বোঝা যায়নি—মাইক বাটনে ট্যাপ করে আবার বলুন।");
              }
            } catch {
              setCallStage("listening");
            }
          };
          mediaRecorderRef.current = mr;
          mr.start();
          setManualRecording(true);
          setCallStage("listening");
          setCallError("");
        } catch {
          setCallError("রেকর্ডিং শুরু করা যায়নি।");
        }
      } else {
        mediaRecorderRef.current?.stop();
      }
      return;
    }

    if (callEngine === "voice-loop") {
      setCallMuted(false);
      callMutedRef.current = false;
      startSpeechRecognitionLoop();
    } else {
      setCallStage("listening");
    }
  };

  const toggleVoiceDictation = useCallback(async () => {
    unlockChatAudio();
    setDictationError("");

    if (dictationActiveRef.current) {
      // If MediaRecorder is running, stopping triggers mr.onstop -> STT -> handleSend
      if (
        dictationRecorderRef.current &&
        dictationRecorderRef.current.state !== "inactive"
      ) {
        dictationActiveRef.current = false;
        setIsDictating(false);
        try {
          dictationRecorderRef.current.stop();
        } catch {}
        return;
      }
      // If Web Speech API has interim words, submit them cleanly on second tap
      const pendingTxt = input.trim();
      stopVoiceDictation();
      if (pendingTxt) {
        setInput("");
        void handleSendRef.current(pendingTxt);
      }
      return;
    }

    if (!requireChatAuthOrRun({ type: "dictation" })) return;

    if (typeof window === "undefined" || !window.isSecureContext) {
      setDictationError(
        "নিরাপদ কানেকশন (HTTPS বা localhost) ছাড়া মাইক কাজ করবে না।",
      );
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult:
          | ((ev: {
              results: ArrayLike<{
                isFinal: boolean;
                0: { transcript: string };
              }>;
            }) => void)
          | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult:
          | ((ev: {
              results: ArrayLike<{
                isFinal: boolean;
                0: { transcript: string };
              }>;
            }) => void)
          | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
    };

    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechCtor) {
      dictationActiveRef.current = true;
      setIsDictating(true);
      try {
        const rec = new SpeechCtor();
        rec.lang = "bn-BD";
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 1;

        let submitted = false;
        let captured = "";

        const finalizeSpeech = (textToSubmit: string) => {
          if (submitted) return;
          submitted = true;
          dictationActiveRef.current = false;
          setIsDictating(false);
          if (dictationSilenceRef.current) {
            clearTimeout(dictationSilenceRef.current);
            dictationSilenceRef.current = null;
          }
          try {
            rec.stop();
          } catch {}
          dictationRecRef.current = null;
          const clean = textToSubmit.trim();
          if (clean) {
            setInput("");
            void handleSendRef.current(clean);
          }
        };

        rec.onresult = (ev) => {
          if (!dictationActiveRef.current || submitted) return;
          let combined = "";
          let isFinal = false;
          for (let i = 0; i < ev.results.length; i++) {
            combined += ev.results[i][0].transcript;
            if (ev.results[i].isFinal) isFinal = true;
          }
          const trimmed = combined.trim();
          if (!trimmed) return;
          captured = trimmed;
          setInput(trimmed);

          if (isFinal) {
            finalizeSpeech(trimmed);
            return;
          }

          if (dictationSilenceRef.current) {
            clearTimeout(dictationSilenceRef.current);
          }
          dictationSilenceRef.current = setTimeout(() => {
            if (dictationActiveRef.current && !submitted && captured.trim()) {
              finalizeSpeech(captured);
            }
          }, 700);
        };

        rec.onerror = (ev) => {
          if (
            ev.error === "not-allowed" ||
            ev.error === "service-not-allowed"
          ) {
            setDictationError(
              "মাইক্রোফোন অনুমতি দেওয়া হয়নি—অ্যাড্রেস বারের 🔒 আইকন থেকে Mic Allow করুন।",
            );
          } else if (
            ev.error &&
            ev.error !== "aborted" &&
            ev.error !== "no-speech"
          ) {
            setDictationError("কথা শুনতে সমস্যা হয়েছে, আবার চেষ্টা করুন।");
          }
          stopVoiceDictation();
        };

        rec.onend = () => {
          dictationRecRef.current = null;
          if (!submitted && captured.trim() && dictationActiveRef.current) {
            finalizeSpeech(captured);
          } else {
            dictationActiveRef.current = false;
            setIsDictating(false);
          }
        };

        dictationRecRef.current = rec;
        rec.start();
        return;
      } catch {
        stopVoiceDictation();
        setDictationError("মাইক্রোফোন চালু করা যায়নি।");
        return;
      }
    }

    // Fallback: MediaRecorder -> /api/chat/voice STT for Firefox / Safari
    if (!navigator.mediaDevices?.getUserMedia) {
      setDictationError("এই ব্রাউজারে ভয়েস ইনপুট সাপোর্টেড নয়।");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      dictationStreamRef.current = stream;
      dictationChunksRef.current = [];
      const mr = new MediaRecorder(stream);
      dictationRecorderRef.current = mr;
      dictationActiveRef.current = true;
      setIsDictating(true);

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) dictationChunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        dictationActiveRef.current = false;
        setIsDictating(false);
        stream.getTracks().forEach((t) => t.stop());
        if (dictationStreamRef.current === stream) {
          dictationStreamRef.current = null;
        }
        if (dictationChunksRef.current.length === 0) return;
        const blob = new Blob(dictationChunksRef.current, {
          type: mr.mimeType || "audio/webm",
        });
        const form = new FormData();
        form.append("audio", blob, "dictation.webm");
        form.append("language", "bn");
        try {
          const sttRes = await fetch("/api/chat/voice", {
            method: "POST",
            body: form,
          });
          const sttData = (await sttRes.json()) as {
            success?: boolean;
            transcript?: string;
          };
          if (sttData.success && sttData.transcript?.trim()) {
            setInput("");
            void handleSendRef.current(sttData.transcript.trim());
          } else {
            setDictationError("কথা বোঝা যায়নি—আবার চেষ্টা করুন।");
          }
        } catch {
          setDictationError("ভয়েস বুঝতে সমস্যা হয়েছে।");
        }
      };

      mr.start();
    } catch {
      stopVoiceDictation();
      setDictationError("মাইক্রোফোন অনুমতি দেওয়া হয়নি।");
    }
  }, [input, requireChatAuthOrRun, stopVoiceDictation]);

  const toggleCallLanguage = () => {
    const nextLang = callLang === "bn" ? "en" : "bn";
    setCallLang(nextLang);
    callLangRef.current = nextLang;
    void prefetchThinkingClips(nextLang, callVoiceGenderRef.current);
    if (callEngine === "voice-loop" && !callMutedRef.current) {
      stopAiAudioPlayback();
      startSpeechRecognitionLoop();
    }
  };

  const toggleCallVoiceGender = () => {
    const nextGender = callVoiceGender === "female" ? "male" : "female";
    setCallVoiceGender(nextGender);
    callVoiceGenderRef.current = nextGender;
    void prefetchThinkingClips(callLangRef.current, nextGender);
  };

  // Close attach menu on outside click or Escape
  useEffect(() => {
    if (!showAttachMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        attachMenuRef.current &&
        !attachMenuRef.current.contains(e.target as Node)
      ) {
        setShowAttachMenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowAttachMenu(false);
        setOpenMsgMenuId(null);
        setPreviewImage(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [showAttachMenu]);

  useEffect(() => {
    if (!openMsgMenuId) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        e.target instanceof Element &&
        !e.target.closest('[data-msg-menu="true"]')
      ) {
        setOpenMsgMenuId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMsgMenuId(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [openMsgMenuId]);

  const handleEditMessageSave = async (msg: ChatMsg) => {
    const clean = editingMsgText.trim();
    if (!clean || !sessionId) return;
    setEditingMsgId(null);
    setEditingMsgText("");
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id
          ? { ...m, content: clean, metadata: { ...m.metadata, edited: true } }
          : m,
      ),
    );
    try {
      await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          messageId: msg.id,
          action: "edit",
          content: clean,
        }),
      });
    } catch {}
  };

  const handleRemoveForMe = async (msg: ChatMsg) => {
    setOpenMsgMenuId(null);
    if (!sessionId) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id
          ? { ...m, metadata: { ...m.metadata, hiddenForVisitor: true } }
          : m,
      ),
    );
    try {
      await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          messageId: msg.id,
          action: "remove_for_me",
        }),
      });
    } catch {}
  };

  const handleUnsendMessage = async (msg: ChatMsg) => {
    setOpenMsgMenuId(null);
    if (!sessionId) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id
          ? {
              ...m,
              content: "আপনি একটি মেসেজ আনসেন্ড করেছেন",
              metadata: {
                ...m.metadata,
                attachments: [],
                unsent: true,
              },
            }
          : m,
      ),
    );
    try {
      await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          messageId: msg.id,
          action: "unsend",
        }),
      });
    } catch {}
  };

  const handleAttachmentFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
    forceKind?: "image" | "file",
  ) => {
    const fileList = e.target.files;
    setShowAttachMenu(false);
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    e.target.value = "";

    const remaining = MAX_CHAT_ATTACHMENTS - pendingAttachments.length;
    if (remaining <= 0) {
      setAttachNotice("সর্বোচ্চ ৩টি ছবি বা ফাইল একসাথে পাঠানো যাবে।");
      return;
    }

    if (files.length > remaining) {
      setAttachNotice(
        `সর্বোচ্চ ৩টি নেওয়া হয়েছে (আরও ${files.length - remaining}টি বাদ দেওয়া হয়েছে)।`,
      );
    } else {
      setAttachNotice("");
    }

    const picked = files.slice(0, remaining);
    const nextItems: ChatAttachment[] = [];

    for (const file of picked) {
      if (file.size > 5 * 1024 * 1024) {
        setAttachNotice(`"${file.name}" ৫ MB-এর বেশি হওয়ায় যুক্ত করা যায়নি।`);
        continue;
      }
      const isImg = forceKind === "image" || file.type.startsWith("image/");
      try {
        const dataUrl = isImg
          ? await compressImageFileToDataUrl(file)
          : await readFileToDataUrl(file);
        let textPreview: string | undefined;
        if (
          !isImg &&
          (file.type.startsWith("text/") ||
            /\.(txt|csv|md|json)$/i.test(file.name))
        ) {
          textPreview = (await file.text()).slice(0, 4000);
        }
        nextItems.push({
          id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          kind: isImg ? "image" : "file",
          name: file.name || (isImg ? "photo.jpg" : "document"),
          mimeType: isImg
            ? "image/jpeg"
            : file.type || "application/octet-stream",
          dataUrl,
          sizeLabel: formatBytesLabel(file.size),
          textPreview,
          expiresAt: Date.now() + CHAT_ATTACHMENT_TTL_MS,
        });
      } catch {
        setAttachNotice(`"${file.name}" লোড করতে সমস্যা হয়েছে।`);
      }
    }

    if (nextItems.length > 0) {
      setPendingAttachments((prev) =>
        [...prev, ...nextItems].slice(0, MAX_CHAT_ATTACHMENTS),
      );
    }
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
          className="mb-3 max-w-[290px] bg-white border border-slate-200 rounded-2xl shadow-2xl p-3.5 cursor-pointer hover:border-[#772B91] transition animate-in fade-in slide-in-from-bottom-2"
        >
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-extrabold text-[#051e36]">
                {proactivePreview?.senderName || "নীলফামারী ক্যাডেট একাডেমি সাপোর্ট টিম"}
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
        <div className="fixed inset-0 w-screen h-[100dvh] rounded-none mb-0 z-50 sm:relative sm:mb-3 sm:w-[395px] sm:h-[540px] sm:max-h-[calc(100vh-120px)] sm:rounded-3xl bg-white border-0 sm:border sm:border-slate-200/90 shadow-[0_24px_65px_-12px_rgba(5,30,54,0.35)] flex flex-col overflow-hidden">
          {/* Step-by-step Login/Student Onboarding Overlay inside Chatbox */}
          {showAuthGate && !isChatAuthenticated && (
            <div className="absolute inset-0 z-50 bg-[#F4F6F9] flex flex-col justify-between p-4 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F2C59] text-white text-[10.5px] font-bold">
                  <ShieldCheck size={12} />
                  <span>নীলফামারী ক্যাডেট একাডেমি AI অ্যাকাউন্ট</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowAuthGate(false);
                    setGateError("");
                  }}
                  className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-2xs cursor-pointer"
                  aria-label="Close login prompt"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="my-auto py-3">
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200/90 p-5 space-y-4">
                  {/* Step Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                      <span className="text-[#0F2C59]">
                        ধাপ {authStep === 1 ? "১" : authStep === 2 ? "২" : "৩"}
                        /৩
                      </span>
                      <span>
                        {authStep === 1
                          ? "আপনার নাম"
                          : authStep === 2
                            ? "মোবাইল নম্বর"
                            : "জিমেইল / ইমেইল"}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#0F2C59] to-[#C8102E] transition-all duration-300"
                        style={{ width: `${(authStep / 3) * 100}%` }}
                      />
                    </div>
                  </div>

                  {gateError && (
                    <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {gateError}
                    </div>
                  )}

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setGateError("");

                      if (authStep === 1) {
                        if (gateName.trim().length < 2) {
                          setGateError("অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।");
                          return;
                        }
                        setAuthStep(2);
                        return;
                      }

                      if (authStep === 2) {
                        if (gatePhone.replace(/\D/g, "").length < 10) {
                          setGateError(
                            "সঠিক মোবাইল নম্বর দিন (কমপক্ষে ১০ সংখ্যা)।",
                          );
                          return;
                        }
                        setAuthStep(3);
                        return;
                      }

                      const cleanEmail = gateEmail.trim().toLowerCase();
                      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
                        setGateError("সঠিক জিমেইল/ইমেইল ঠিকানা লিখুন।");
                        return;
                      }

                      setGateSubmitting(true);
                      try {
                        if (gateNeedsPassword) {
                          if (!gatePassword) {
                            setGateError("অনুগ্রহ করে আপনার পাসওয়ার্ড দিন।");
                            setGateSubmitting(false);
                            return;
                          }
                          const loginRes = await signIn("credentials", {
                            redirect: false,
                            email: cleanEmail,
                            password: gatePassword,
                          });
                          if (!loginRes?.ok) {
                            setGateError(
                              "পাসওয়ার্ড সঠিক নয়! আবার চেষ্টা করুন।",
                            );
                            setGateSubmitting(false);
                            return;
                          }
                        } else {
                          const regRes = await fetch(
                            "/api/chat/quick-register",
                            {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                name: gateName.trim(),
                                phone: gatePhone.trim(),
                                email: cleanEmail,
                              }),
                            },
                          );
                          const regData = await regRes.json();
                          if (regRes.status === 409 && regData.exists) {
                            setGateNeedsPassword(true);
                            setGateError(
                              regData.error ||
                                "এই ইমেইলে অ্যাকাউন্ট আছে—পাসওয়ার্ড দিয়ে লগইন করুন।",
                            );
                            setGateSubmitting(false);
                            return;
                          }
                          if (!regRes.ok) {
                            setGateError(
                              regData.error || "অ্যাকাউন্ট তৈরি করা যায়নি।",
                            );
                            setGateSubmitting(false);
                            return;
                          }

                          const loginRes = await signIn("credentials", {
                            redirect: false,
                            email: regData.email,
                            password: regData.tempPassword,
                          });
                          if (!loginRes?.ok) {
                            setGateError(
                              "অটো লগইন সম্পন্ন হয়নি, আবার চেষ্টা করুন।",
                            );
                            setGateSubmitting(false);
                            return;
                          }
                        }

                        authJustCompletedRef.current = true;
                        setShowAuthGate(false);
                        const pending = pendingGateAction;
                        setPendingGateAction(null);

                        if (pending) {
                          setTimeout(() => {
                            if (pending.type === "send") {
                              void handleSendRef.current(pending.customText);
                            } else if (pending.type === "attach") {
                              setShowAttachMenu(true);
                            } else if (pending.type === "voice_call") {
                              void startVoiceCall();
                            } else if (pending.type === "dictation") {
                              void toggleVoiceDictation();
                            }
                          }, 80);
                        }
                      } catch {
                        setGateError(
                          "নেটওয়ার্ক সমস্যা হয়েছে, আবার চেষ্টা করুন।",
                        );
                      } finally {
                        setGateSubmitting(false);
                      }
                    }}
                    className="space-y-4"
                  >
                    {authStep === 1 && (
                      <div className="space-y-2.5 animate-in fade-in slide-in-from-right-2 duration-200">
                        <h4 className="text-base font-black text-[#0F2C59]">
                          আপনার নাম কী?
                        </h4>
                        <p className="text-xs text-slate-500">
                          AI চ্যাট ও ভয়েস কল শুরু করতে আপনার নাম লিখুন।
                        </p>
                        <div className="relative">
                          <User
                            size={15}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <input
                            type="text"
                            autoFocus
                            value={gateName}
                            onChange={(e) => setGateName(e.target.value)}
                            placeholder="আপনার পূর্ণ নাম লিখুন"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0F2C59]"
                          />
                        </div>
                      </div>
                    )}

                    {authStep === 2 && (
                      <div className="space-y-2.5 animate-in fade-in slide-in-from-right-2 duration-200">
                        <h4 className="text-base font-black text-[#0F2C59]">
                          আপনার মোবাইল নম্বর দিন
                        </h4>
                        <p className="text-xs text-slate-500">
                          ধন্যবাদ {gateName.trim()}! এবার আপনার মোবাইল নম্বর
                          লিখুন।
                        </p>
                        <div className="relative">
                          <Phone
                            size={15}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <input
                            type="tel"
                            autoFocus
                            value={gatePhone}
                            onChange={(e) => setGatePhone(e.target.value)}
                            placeholder="017XXXXXXXX"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#0F2C59]"
                          />
                        </div>
                      </div>
                    )}

                    {authStep === 3 && (
                      <div className="space-y-2.5 animate-in fade-in slide-in-from-right-2 duration-200">
                        <h4 className="text-base font-black text-[#0F2C59]">
                          আপনার জিমেইল / ইমেইল দিন
                        </h4>
                        <p className="text-xs text-slate-500">
                          এই ইমেইলে একটি স্টুডেন্ট অ্যাকাউন্ট তৈরি হবে (পরে
                          প্রোফাইল থেকে আপডেট করতে পারবেন)।
                        </p>
                        <div className="relative">
                          <Mail
                            size={15}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <input
                            type="email"
                            autoFocus
                            value={gateEmail}
                            onChange={(e) => {
                              setGateEmail(e.target.value);
                              if (gateNeedsPassword)
                                setGateNeedsPassword(false);
                            }}
                            placeholder="example@gmail.com"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0F2C59]"
                          />
                        </div>

                        {gateNeedsPassword && (
                          <div className="relative pt-1">
                            <Lock
                              size={15}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                              type="password"
                              autoFocus
                              value={gatePassword}
                              onChange={(e) => setGatePassword(e.target.value)}
                              placeholder="আপনার অ্যাকাউন্ট পাসওয়ার্ড"
                              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0F2C59]"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      {authStep > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setGateError("");
                            setAuthStep((s) => (s === 3 ? 2 : 1));
                          }}
                          className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                        >
                          <ArrowLeft size={13} />
                          <span>পেছনে</span>
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={gateSubmitting}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F2C59] hover:bg-[#772B91] text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer disabled:opacity-50"
                      >
                        {gateSubmitting ? (
                          <span>অপেক্ষা করুন...</span>
                        ) : authStep < 3 ? (
                          <>
                            <span>পরবর্তী ধাপ</span>
                            <ArrowRight size={14} />
                          </>
                        ) : gateNeedsPassword ? (
                          <span>লগইন করে চ্যাট করুন</span>
                        ) : (
                          <span>শুরু করুন ও চ্যাট করুন</span>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              <div className="text-center text-[11px] text-slate-500">
                আগে থেকেই অ্যাকাউন্ট আছে?{" "}
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-[#C8102E] font-bold hover:underline"
                >
                  লগইন পেজে যান
                </Link>
              </div>
            </div>
          )}
          {/* Header — Nilphamari Cadet Academy Deep Navy + Signature Crimson */}
          <div className="bg-gradient-to-r from-[#051e36] via-[#772B91] to-[#0F2C59] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-xl p-1 shadow-sm shrink-0 flex items-center justify-center">
                <img
                  src="/icon.png"
                  alt="Nilphamari Cadet Academy"
                  className="w-full h-full object-contain"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#051e36]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-extrabold tracking-tight truncate">
                    {mode === "live" ? "নীলফামারী ক্যাডেট একাডেমি লাইভ টিম" : "Nova AI সহায়ক"}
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
                    : "যেকোনো প্রশ্ন করতে পারেন"}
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
                onClick={() => {
                  stopVoiceDictation();
                  if (inCall) endVoiceCall();
                  setIsOpen(false);
                }}
                title="বন্ধ করুন"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <X size={18} className="sm:hidden" />
                <X size={16} className="hidden sm:block" />
              </button>
            </div>
          </div>

          {inCall ? (
            /* Live Real-Time AI Voice Call Screen */
            <div className="flex-1 flex flex-col justify-between bg-gradient-to-b from-[#051e36] via-[#092344] to-[#041427] text-white p-5 relative overflow-hidden">
              {/* Top Call Meta Bar */}
              <div className="flex items-center justify-between gap-2 relative z-10">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      callStage === "connecting"
                        ? "bg-amber-400 animate-pulse"
                        : callStage === "muted"
                          ? "bg-slate-400"
                          : "bg-emerald-400 animate-ping"
                    }`}
                  />
                  <span className="font-mono">
                    {formatCallClock(callDurationSec)}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-emerald-300">
                    {callEngine === "gemini-live"
                      ? "Gemini Live HD"
                      : "Nova Live Call"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={toggleCallVoiceGender}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-extrabold text-emerald-300 transition cursor-pointer"
                    title="কণ্ঠ পরিবর্তন করুন (নবনীতা / প্রদীপ)"
                  >
                    <Volume2 size={11} />
                    <span>
                      {callVoiceGender === "female" ? "নবনীতা" : "প্রদীপ"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleCallLanguage}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-extrabold text-amber-300 transition cursor-pointer"
                    title="ভাষা পরিবর্তন করুন"
                  >
                    {callLang === "bn" ? "বাংলা ⇄ EN" : "EN ⇄ বাংলা"}
                  </button>
                </div>
              </div>

              {/* Center Animated Voice Orb & Live Captions */}
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 relative z-10 my-2">
                <div className="relative flex items-center justify-center">
                  <span
                    className={`absolute w-32 h-32 rounded-full blur-xl transition-all duration-500 ${
                      callStage === "speaking"
                        ? "bg-[#C8102E]/45 scale-125 animate-pulse"
                        : callStage === "listening"
                          ? "bg-emerald-500/35 scale-110 animate-pulse"
                          : callStage === "thinking"
                            ? "bg-sky-500/40 scale-105 animate-spin"
                            : "bg-slate-500/20 scale-95"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleInterruptOrTapSpeak}
                    className={`relative w-24 h-24 rounded-full border-2 flex flex-col items-center justify-center shadow-2xl transition-all cursor-pointer ${
                      callStage === "speaking"
                        ? "bg-gradient-to-br from-[#C8102E] to-[#7c0a1d] border-red-300/60 scale-105"
                        : callStage === "listening"
                          ? "bg-gradient-to-br from-emerald-500 to-teal-700 border-emerald-200/60"
                          : callStage === "thinking"
                            ? "bg-gradient-to-br from-sky-500 to-blue-700 border-sky-200/60"
                            : "bg-slate-800 border-slate-500/50"
                    }`}
                    title="কথা বলতে বা থামাতে ট্যাপ করুন"
                  >
                    {callStage === "thinking" ? (
                      <Loader2 size={28} className="animate-spin text-white" />
                    ) : callStage === "speaking" ? (
                      <Volume2 size={28} className="text-white animate-pulse" />
                    ) : callStage === "muted" ? (
                      <MicOff size={26} className="text-slate-300" />
                    ) : (
                      <Mic size={28} className="text-white" />
                    )}
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="text-sm font-extrabold tracking-tight text-white">
                    {callStage === "connecting"
                      ? "সংযুক্ত হচ্ছে..."
                      : callStage === "muted"
                        ? "মাইক মিউট করা আছে"
                        : callStage === "thinking"
                          ? "Nova AI ভাবছে..."
                          : callStage === "speaking"
                            ? "Nova AI বলছে... (থামাতে ট্যাপ করুন)"
                            : manualRecording
                              ? "রেকর্ড হচ্ছে... শেষ হলে ট্যাপ করুন"
                              : "আমি শুনছি — সরাসরি কথা বলুন"}
                  </div>
                  {callError && (
                    <p className="text-[11px] text-amber-300 px-3">
                      {callError}
                    </p>
                  )}
                </div>

                {(callUserCaption || callAiCaption) && (
                  <div className="w-full max-h-36 overflow-y-auto bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-3 text-left space-y-1.5 text-xs">
                    {callUserCaption && (
                      <p className="text-emerald-200 leading-snug">
                        <span className="font-bold text-white">আপনি: </span>
                        {callUserCaption}
                      </p>
                    )}
                    {callAiCaption && (
                      <p className="text-slate-100 leading-snug">
                        <span className="font-bold text-amber-300">
                          Nova AI:{" "}
                        </span>
                        {callAiCaption}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Call Action Buttons */}
              <div className="flex items-center justify-center gap-5 pt-2 relative z-10">
                <button
                  type="button"
                  onClick={toggleCallMute}
                  className={`w-12 h-12 rounded-full flex items-center justify-center border transition cursor-pointer ${
                    callMuted
                      ? "bg-amber-500 text-slate-950 border-amber-300"
                      : "bg-white/15 hover:bg-white/25 text-white border-white/20"
                  }`}
                  title={callMuted ? "মাইক অন করুন" : "মাইক মিউট করুন"}
                >
                  {callMuted ? <MicOff size={20} /> : <Mic size={20} />}
                </button>

                <button
                  type="button"
                  onClick={endVoiceCall}
                  className="w-14 h-14 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white flex items-center justify-center shadow-lg shadow-red-900/40 transition hover:scale-105 cursor-pointer"
                  title="কল শেষ করুন"
                >
                  <PhoneOff size={22} />
                </button>
              </div>
            </div>
          ) : (
            <>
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
                  href="tel:01723464173"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F2C59] hover:text-[#C8102E] transition"
                >
                  <PhoneCall size={12} /> 01723464173
                </a>
              </div>

              {/* Messages Body */}
              <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 bg-slate-50/70">
                {messages.map((msg) => {
                  if (msg.metadata?.hiddenForVisitor) return null;
                  const isVisitor = msg.sender === "visitor";
                  const isSystem = msg.sender === "system";
                  const isUnsent = Boolean(msg.metadata?.unsent);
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

                  const msgCreatedMs = msg.createdAt
                    ? new Date(msg.createdAt).getTime()
                    : Date.now();
                  const isMsgExpired =
                    Boolean(msg.metadata?.attachmentsExpired) ||
                    (Number.isFinite(msgCreatedMs) &&
                      Date.now() - msgCreatedMs >= CHAT_ATTACHMENT_TTL_MS);
                  const validAttachments = isMsgExpired
                    ? []
                    : (msg.metadata?.attachments || []).filter(
                        (a) => !a.expiresAt || a.expiresAt > Date.now(),
                      );
                  const imageAttachments = validAttachments.filter(
                    (a) => a.kind === "image",
                  );
                  const fileAttachments = validAttachments.filter(
                    (a) => a.kind !== "image",
                  );
                  const isAutoAttachmentPrompt =
                    validAttachments.length > 0 &&
                    displayText.trim() ===
                      "সংযুক্ত ছবি/ফাইল বিশ্লেষণ করে বুঝিয়ে বলুন।";
                  const showTextBubble =
                    isUnsent ||
                    editingMsgId === msg.id ||
                    isMsgExpired ||
                    fileAttachments.length > 0 ||
                    (!isAutoAttachmentPrompt && Boolean(displayText.trim()));

                  const bubbleNode = (
                    <div
                      className={`max-w-[85%] flex flex-col gap-1.5 ${
                        isVisitor ? "items-end" : "items-start"
                      }`}
                    >
                      {/* Sent Images — Zero background behind images */}
                      {!isUnsent && imageAttachments.length > 0 && (
                        <div
                          className={`grid gap-1.5 ${
                            imageAttachments.length === 1
                              ? "grid-cols-1"
                              : "grid-cols-2"
                          }`}
                        >
                          {imageAttachments.map((att) => (
                            <button
                              key={att.id}
                              type="button"
                              onClick={() =>
                                setPreviewImage({
                                  url: att.dataUrl,
                                  name: att.name || "image.jpg",
                                })
                              }
                              className={`block rounded-2xl overflow-hidden group/img animate-in fade-in zoom-in-95 duration-200 cursor-pointer ${
                                imageAttachments.length === 1
                                  ? "w-28 h-24 sm:w-32 sm:h-28"
                                  : "w-24 h-20"
                              }`}
                              title="বড় করে দেখতে ক্লিক করুন"
                            >
                              <img
                                src={att.dataUrl}
                                alt={att.name}
                                className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      {showTextBubble && (
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap shadow-xs ${
                            isVisitor
                              ? isUnsent
                                ? "bg-slate-100 border border-slate-200 text-slate-500 italic rounded-br-sm"
                                : "bg-gradient-to-br from-[#051e36] to-[#0F2C59] text-white rounded-br-sm"
                              : msg.sender === "admin"
                                ? "bg-emerald-50 border border-emerald-200 text-slate-800 rounded-bl-sm"
                                : "bg-white border border-slate-200/90 text-slate-800 rounded-bl-sm"
                          }`}
                        >
                          {isUnsent ? (
                            <span className="inline-flex items-center gap-1.5 text-[12px]">
                              <Undo2 size={12} className="shrink-0" />
                              <span>আপনি একটি মেসেজ আনসেন্ড করেছেন</span>
                            </span>
                          ) : editingMsgId === msg.id ? (
                            <div className="space-y-2 min-w-[180px]">
                              <input
                                type="text"
                                value={editingMsgText}
                                onChange={(e) =>
                                  setEditingMsgText(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    void handleEditMessageSave(msg);
                                  } else if (e.key === "Escape") {
                                    setEditingMsgId(null);
                                  }
                                }}
                                autoFocus
                                className="w-full rounded-lg bg-white text-slate-900 px-2.5 py-1.5 text-xs focus:outline-none"
                              />
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingMsgId(null)}
                                  className="px-2 py-1 rounded-md bg-white/15 hover:bg-white/25 text-white text-[10.5px] font-semibold cursor-pointer"
                                >
                                  বাতিল
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleEditMessageSave(msg)
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500 hover:bg-emerald-600 text-white text-[10.5px] font-bold cursor-pointer"
                                >
                                  <Check size={11} />
                                  <span>সেভ</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              {fileAttachments.length > 0 && (
                                <div className="mb-2 grid gap-1.5 grid-cols-1">
                                  {fileAttachments.map((att) => (
                                    <a
                                      key={att.id}
                                      href={att.dataUrl}
                                      download={att.name}
                                      className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[11px] font-semibold transition ${
                                        isVisitor
                                          ? "bg-white/10 border-white/20 text-white hover:bg-white/20"
                                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                                      }`}
                                    >
                                      <FileText
                                        size={14}
                                        className="shrink-0"
                                      />
                                      <span className="truncate">
                                        {att.name}
                                      </span>
                                    </a>
                                  ))}
                                </div>
                              )}

                              {isMsgExpired && (
                                <div
                                  className={`mb-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium ${
                                    isVisitor
                                      ? "bg-white/10 text-slate-200"
                                      : "bg-slate-100 text-slate-500"
                                  }`}
                                >
                                  <Clock size={10} />
                                  <span>
                                    ১২ ঘণ্টা পর ছবি/ফাইল অটো-ডিলিট হয়েছে
                                  </span>
                                </div>
                              )}

                              {!isAutoAttachmentPrompt &&
                                displayText.trim() && (
                                  <div>
                                    {isVisitor
                                      ? displayText
                                      : formatTextClean(displayText)}
                                    {msg.metadata?.edited && (
                                      <span className="ml-1.5 text-[9.5px] opacity-70">
                                        (edited)
                                      </span>
                                    )}
                                  </div>
                                )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );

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

                      {isVisitor ? (
                        <div className="w-full flex items-center justify-end gap-1.5 group/msg">
                          {/* 3-dot Menu on the LEFT side of visitor message/image */}
                          <div
                            className="relative shrink-0"
                            data-msg-menu="true"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMsgMenuId((prev) =>
                                  prev === msg.id ? null : msg.id,
                                )
                              }
                              aria-label="Message options"
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/80 transition cursor-pointer ${
                                openMsgMenuId === msg.id
                                  ? "opacity-100 bg-slate-200/80 text-slate-700"
                                  : "opacity-80 sm:opacity-0 sm:group-hover/msg:opacity-100"
                              }`}
                            >
                              <MoreVertical size={14} />
                            </button>

                            {openMsgMenuId === msg.id && (
                              <div className="absolute right-0 bottom-8 w-40 bg-white rounded-xl shadow-[0_12px_32px_-6px_rgba(15,44,89,0.28)] border border-slate-200 p-1 z-40 animate-in fade-in zoom-in-95 duration-150 origin-bottom-right">
                                {!isUnsent && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMsgMenuId(null);
                                      setEditingMsgId(msg.id);
                                      setEditingMsgText(msg.content || "");
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-700 text-xs font-semibold text-left transition cursor-pointer"
                                  >
                                    <Pencil
                                      size={12}
                                      className="text-[#0F2C59]"
                                    />
                                    <span>Edit</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => void handleRemoveForMe(msg)}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-700 text-xs font-semibold text-left transition cursor-pointer"
                                >
                                  <Trash2
                                    size={12}
                                    className="text-amber-600"
                                  />
                                  <span>Remove for me</span>
                                </button>
                                {!isUnsent && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleUnsendMessage(msg)
                                    }
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-red-50 text-red-600 text-xs font-semibold text-left transition cursor-pointer"
                                  >
                                    <Undo2 size={12} />
                                    <span>Unsend</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          {bubbleNode}
                        </div>
                      ) : (
                        bubbleNode
                      )}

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
                      <span className="w-1.5 h-1.5 rounded-full bg-[#772B91] animate-bounce [animation-delay:0.3s]" />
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

              {/* Voice Dictation Hint / Error */}
              {dictationError && (
                <div className="px-3 py-1.5 bg-amber-50 border-t border-amber-100 text-[11px] font-medium text-amber-800 flex items-center justify-between gap-2 shrink-0">
                  <span className="truncate">{dictationError}</span>
                  <button
                    type="button"
                    onClick={() => setDictationError("")}
                    className="text-amber-600 hover:text-amber-900 shrink-0 cursor-pointer"
                    aria-label="Dismiss error"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              {/* Attachment Notice (Max 3 / Size Error) */}
              {attachNotice && (
                <div className="px-3 py-1.5 bg-amber-50 border-t border-amber-100 text-[11px] font-medium text-amber-800 flex items-center justify-between gap-2 shrink-0 animate-in fade-in slide-in-from-bottom-1 duration-200">
                  <span className="truncate">{attachNotice}</span>
                  <button
                    type="button"
                    onClick={() => setAttachNotice("")}
                    className="text-amber-600 hover:text-amber-900 shrink-0 cursor-pointer"
                    aria-label="Dismiss attachment notice"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              {/* Animated Pending Attachments Preview Strip (Max 3, 12h auto-delete) */}
              {pendingAttachments.length > 0 && (
                <div className="px-3 py-2 bg-slate-50/90 border-t border-slate-100 shrink-0 animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10.5px] font-bold text-[#0F2C59] flex items-center gap-1">
                      <span>সংযুক্ত ফাইল ({pendingAttachments.length}/৩)</span>
                    </span>
                    <span className="text-[10px] text-slate-500 inline-flex items-center gap-1">
                      <Clock size={10} /> ১২ ঘণ্টা পর অটো-ডিলিট
                    </span>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                    {pendingAttachments.map((att) => (
                      <div
                        key={att.id}
                        className="relative shrink-0 group animate-in fade-in zoom-in-95 duration-200"
                      >
                        {att.kind === "image" ? (
                          <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-2xs">
                            <img
                              src={att.dataUrl}
                              alt={att.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="h-14 max-w-[135px] px-2.5 rounded-xl border border-slate-200 bg-white shadow-2xs flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                              <FileText size={14} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10.5px] font-bold text-slate-800 truncate">
                                {att.name}
                              </p>
                              {att.sizeLabel && (
                                <p className="text-[9.5px] text-slate-400">
                                  {att.sizeLabel}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setPendingAttachments((prev) =>
                              prev.filter((item) => item.id !== att.id),
                            )
                          }
                          aria-label={`Remove ${att.name}`}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-900 hover:bg-red-600 text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Hidden File Inputs for Camera, Photos, and Files */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => void handleAttachmentFilesSelected(e, "image")}
              />
              <input
                ref={photosInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => void handleAttachmentFilesSelected(e, "image")}
              />
              <input
                ref={filesInputRef}
                type="file"
                accept=".pdf,.txt,.csv,.md,.doc,.docx,.json,image/*"
                multiple
                className="hidden"
                onChange={(e) => void handleAttachmentFilesSelected(e)}
              />

              {/* Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isDictating) stopVoiceDictation();
                  handleSend();
                }}
                className="relative px-2.5 py-2.5 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0"
              >
                {/* + Attachment Button + Animated Popup (Camera, Photos, Files) */}
                <div className="relative shrink-0" ref={attachMenuRef}>
                  <div
                    className={`absolute bottom-12 left-0 w-52 bg-white rounded-2xl shadow-[0_14px_40px_-8px_rgba(15,44,89,0.28)] border border-slate-200 p-1.5 z-40 origin-bottom-left transition-all duration-200 ease-out ${
                      showAttachMenu
                        ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 scale-90 translate-y-2 pointer-events-none"
                    }`}
                    aria-hidden={!showAttachMenu}
                  >
                    <div className="px-2.5 py-1 flex items-center justify-between text-[10px] font-bold text-slate-400 border-b border-slate-100 mb-1">
                      <span>যুক্ত করুন (সর্বোচ্চ ৩টি)</span>
                      <span className="text-[9.5px] text-emerald-600">
                        ১২ঘণ্টা মেয়াদ
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sky-50/90 text-left transition-all group/item cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform">
                        <Camera size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 leading-tight">
                          Camera
                        </p>
                        <p className="text-[10px] text-slate-500">
                          সরাসরি ছবি তুলুন
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => photosInputRef.current?.click()}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-emerald-50/90 text-left transition-all group/item cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform">
                        <ImageIcon size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 leading-tight">
                          Photos
                        </p>
                        <p className="text-[10px] text-slate-500">
                          গ্যালারি থেকে ছবি
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => filesInputRef.current?.click()}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-amber-50/90 text-left transition-all group/item cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform">
                        <FileText size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 leading-tight">
                          Files
                        </p>
                        <p className="text-[10px] text-slate-500">
                          PDF বা ডকুমেন্ট ফাইল
                        </p>
                      </div>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!requireChatAuthOrRun({ type: "attach" })) return;
                      setShowAttachMenu((v) => !v);
                    }}
                    title="ছবি বা ফাইল যুক্ত করুন"
                    aria-label="Add camera, photos, or files"
                    aria-expanded={showAttachMenu}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                      showAttachMenu
                        ? "bg-[#0F2C59] text-white shadow-sm"
                        : "bg-slate-100 hover:bg-slate-200/80 text-slate-700"
                    }`}
                  >
                    <Plus
                      size={18}
                      strokeWidth={2}
                      className={`transition-transform duration-200 ${
                        showAttachMenu ? "rotate-45" : "rotate-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex-1 min-w-0 flex items-center gap-1 rounded-full bg-slate-100 focus-within:bg-white border border-slate-200/80 focus-within:ring-2 focus-within:ring-[#0F2C59]/20 pl-3.5 pr-1.5 py-1 transition-all">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      isDictating ? "শুনছি... কথা বলুন" : animatedPlaceholder
                    }
                    className="flex-1 min-w-0 bg-transparent text-xs sm:text-[13px] py-1.5 text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />

                  {((!input.trim() && pendingAttachments.length === 0) ||
                    isDictating) && (
                    <button
                      type="button"
                      onClick={toggleVoiceDictation}
                      disabled={isSending}
                      title={
                        isDictating
                          ? "কথা বলা থামিয়ে উত্তর নিন"
                          : "মুখে বলে লিখে উত্তর পান"
                      }
                      aria-label={
                        isDictating ? "Stop voice dictation" : "Voice dictation"
                      }
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer disabled:opacity-40 ${
                        isDictating
                          ? "bg-red-500 text-white animate-pulse shadow-sm"
                          : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/70"
                      }`}
                    >
                      <Mic size={16} />
                    </button>
                  )}

                  {mode === "ai" &&
                  !input.trim() &&
                  pendingAttachments.length === 0 &&
                  !isDictating ? (
                    <button
                      type="button"
                      onClick={startVoiceCall}
                      title="Nova AI-কে রিয়েল-টাইম ভয়েস কল করুন"
                      aria-label="Start Nova AI Voice Call"
                      className="w-8 h-8 rounded-full bg-slate-950 hover:bg-slate-800 text-white flex items-center justify-center shadow-sm transition hover:scale-[1.03] shrink-0 cursor-pointer"
                    >
                      <svg
                        viewBox="0 0 20 20"
                        className="w-4 h-4"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <rect x="2.2" y="7.5" width="2.2" height="5" rx="1.1" />
                        <rect
                          x="5.6"
                          y="4.5"
                          width="2.2"
                          height="11"
                          rx="1.1"
                        />
                        <rect
                          x="9.0"
                          y="2.5"
                          width="2.2"
                          height="15"
                          rx="1.1"
                        />
                        <rect
                          x="12.4"
                          y="5.5"
                          width="2.2"
                          height="9"
                          rx="1.1"
                        />
                        <rect
                          x="15.8"
                          y="7.5"
                          width="2.2"
                          height="5"
                          rx="1.1"
                        />
                      </svg>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={
                        (!input.trim() && pendingAttachments.length === 0) ||
                        isSending
                      }
                      title="পাঠান"
                      aria-label="Send message"
                      className="w-8 h-8 rounded-full bg-slate-950 hover:bg-slate-800 text-white flex items-center justify-center shadow-sm disabled:opacity-35 transition shrink-0 cursor-pointer"
                    >
                      {isSending ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Send size={14} />
                      )}
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
        </div>
      )}

      {/* Floating Launcher Button (Matches droplet speech-bubble icon in Nilphamari Cadet Academy theme; icon-only on mobile & desktop scroll) */}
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
        aria-label="Open Nilphamari Cadet Academy Live Chat & AI"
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

      {/* Fullscreen Image Lightbox Preview Modal (Top-Left Back/Cross + Top-Right Download) */}
      {previewImage && (
        <div
          className="fixed inset-0 z-[200] w-screen h-[100dvh] bg-black flex items-center justify-center animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          {/* Top Action Bar */}
          <div className="absolute top-0 inset-x-0 px-4 py-3.5 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent z-20">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewImage(null);
              }}
              aria-label="বন্ধ করুন"
              title="পিছনে ফিরে যান"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center border border-white/25 transition cursor-pointer"
            >
              <X size={20} />
            </button>

            <a
              href={previewImage.url}
              download={previewImage.name || "shikkhanova-image.jpg"}
              onClick={(e) => e.stopPropagation()}
              aria-label="ডাউনলোড করুন"
              title="ছবিটি ডাউনলোড করুন"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center border border-white/25 transition cursor-pointer"
            >
              <Download size={19} />
            </a>
          </div>

          <img
            src={previewImage.url}
            alt={previewImage.name}
            onClick={(e) => e.stopPropagation()}
            className="w-full h-[100dvh] object-contain animate-in zoom-in-95 duration-200"
          />
        </div>
      )}
    </div>
  );
}
