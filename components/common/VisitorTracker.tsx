"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ShieldOff, PhoneCall, Mail } from "lucide-react";

const VISITOR_ID_KEY = "ncasn_visitor_id";
const CHAT_ID_KEY = "ncasn_chat_session_id";

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(VISITOR_ID_KEY);
  if (!id) {
    id =
      "v_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 10);
    localStorage.setItem(VISITOR_ID_KEY, id);
  }
  return id;
}

export default function VisitorTracker() {
  const pathname = usePathname() || "/";
  const lastTrackedPathRef = useRef<string>("");
  const lastProactiveMsgRef = useRef<string>("");
  const [blockedInfo, setBlockedInfo] = useState<{
    ip?: string;
    reason?: string;
  } | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) return;

    const visitorId = getOrCreateVisitorId();
    if (!visitorId) return;

    const sendEvent = async (type: "pageview" | "heartbeat") => {
      try {
        const params = new URLSearchParams(window.location.search);
        const chatSessionId = localStorage.getItem(CHAT_ID_KEY) || null;
        const res = await fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type,
            visitorId,
            page: pathname,
            referrer: document.referrer || "",
            language: navigator.language || "",
            screenSize: `${window.screen?.width || 0}x${
              window.screen?.height || 0
            }`,
            utmSource: params.get("utm_source") || "",
            utmMedium: params.get("utm_medium") || "",
            utmCampaign: params.get("utm_campaign") || "",
            chatSessionId,
          }),
        });

        if (res.status === 403) {
          const data = (await res.json()) as {
            blocked?: boolean;
            ip?: string;
            reason?: string;
          };
          if (data?.blocked) {
            setBlockedInfo({ ip: data.ip, reason: data.reason });
          }
          return;
        }

        if (res.ok) {
          const data = (await res.json()) as {
            proactiveChat?: {
              sessionId: string;
              unreadCount: number;
              latestMessage?: {
                senderName?: string | null;
                content?: string;
                createdAt?: string;
              } | null;
            } | null;
          };
          const pc = data?.proactiveChat;
          if (pc && pc.sessionId && pc.unreadCount > 0) {
            localStorage.setItem(CHAT_ID_KEY, pc.sessionId);
            const sig = `${pc.sessionId}:${
              pc.latestMessage?.createdAt || pc.unreadCount
            }`;
            if (lastProactiveMsgRef.current !== sig) {
              lastProactiveMsgRef.current = sig;
              window.dispatchEvent(
                new CustomEvent("ncasn:proactive-chat", { detail: pc }),
              );
            }
          }
        }
      } catch {
        // Silent fail — never interrupt user navigation
      }
    };

    let idleId: number | null = null;
    let fallbackTimeout: ReturnType<typeof setTimeout> | null = null;

    if (lastTrackedPathRef.current !== pathname) {
      lastTrackedPathRef.current = pathname;
      const w = window as unknown as {
        requestIdleCallback?: (
          cb: () => void,
          opts?: { timeout: number },
        ) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof w.requestIdleCallback === "function") {
        idleId = w.requestIdleCallback(() => sendEvent("pageview"), {
          timeout: 1500,
        });
      } else {
        fallbackTimeout = setTimeout(() => sendEvent("pageview"), 250);
      }
    }

    const heartbeatInterval = setInterval(() => {
      if (document.visibilityState === "visible") {
        sendEvent("heartbeat");
      }
    }, 120000);

    return () => {
      const w = window as unknown as {
        cancelIdleCallback?: (id: number) => void;
      };
      if (idleId !== null && typeof w.cancelIdleCallback === "function") {
        w.cancelIdleCallback(idleId);
      }
      if (fallbackTimeout !== null) clearTimeout(fallbackTimeout);
      clearInterval(heartbeatInterval);
    };
  }, [pathname]);

  if (blockedInfo) {
    return (
      <div className="fixed inset-0 z-[99999] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-red-200 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-200 text-[#C8102E] flex items-center justify-center mx-auto mb-5">
            <ShieldOff size={32} />
          </div>
          <h1 className="text-xl font-extrabold text-[#051e36] mb-2">
            অ্যাক্সেস সাময়িকভাবে সীমাবদ্ধ করা হয়েছে
          </h1>
          <p className="text-sm text-slate-600 mb-4 leading-relaxed">
            আপনার বর্তমান নেটওয়ার্ক/IP ঠিকানা (
            <span className="text-[#C8102E] font-mono font-semibold">
              {blockedInfo.ip || "Unknown"}
            </span>
            ) নীলফামারী ক্যাডেট একাডেমি সিকিউরিটি ফায়ারওয়াল দ্বারা ব্লক করা হয়েছে।
          </p>
          {blockedInfo.reason && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-[#9e0b22] mb-5">
              কারণ: {blockedInfo.reason}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center text-xs">
            <a
              href="tel:01723464173"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#051e36] text-white font-semibold hover:bg-[#0F2C59] transition"
            >
              <PhoneCall size={14} /> 01723464173
            </a>
            <a
              href="mailto:ncasn2019@gmail.com"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 font-semibold hover:bg-slate-200 transition"
            >
              <Mail size={14} /> সাপোর্টে ইমেইল করুন
            </a>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
