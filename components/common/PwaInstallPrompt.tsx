"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { FaDownload, FaXmark, FaMobileScreenButton } from "react-icons/fa6";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "sn_pwa_install_dismissed_at";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export default function PwaInstallPrompt() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosHint, setIsIosHint] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register Service Worker for PWA installability
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    // Hide if already running as installed standalone app
    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      Boolean((window.navigator as any).standalone);
    if (isStandalone) return;

    try {
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || "0");
      if (dismissedAt && Date.now() - dismissedAt < DISMISS_TTL_MS) {
        return;
      }
    } catch {}

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    // Detect iOS Safari (no beforeinstallprompt event)
    const ua = window.navigator.userAgent || "";
    const isIos =
      /iphone|ipad|ipod/i.test(ua) &&
      !/crios|fxios|edgios/i.test(ua);
    if (isIos) {
      setIsIosHint(true);
      setVisible(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setVisible(false);
      }
      setDeferredPrompt(null);
    } catch {
      setVisible(false);
    }
  };

  if (!visible || pathname.startsWith("/admin")) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[9990] max-w-xs w-[calc(100vw-2rem)] bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl shadow-[0_16px_40px_rgba(10,30,60,0.2)] p-3.5 flex items-start gap-3">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0A1E3C] to-[#0d6efd] text-white flex items-center justify-center shrink-0 shadow-xs">
        <FaMobileScreenButton className="w-4 h-4 text-amber-300" />
      </div>

      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-xs font-black text-slate-900 leading-snug">
            শিক্ষানোভা অ্যাপ ইনস্টল করুন
          </h4>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="বন্ধ করুন"
            className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
          >
            <FaXmark className="w-3.5 h-3.5" />
          </button>
        </div>

        {isIosHint && !deferredPrompt ? (
          <p className="text-[11px] text-slate-600 leading-snug">
            সাফারি ব্রাউজারের <strong>Share</strong> বাটনে ট্যাপ করে{" "}
            <strong>Add to Home Screen</strong> নির্বাচন করুন।
          </p>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-[11px] font-black transition cursor-pointer"
            >
              <FaDownload className="w-3 h-3" />
              <span>Install App</span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold transition cursor-pointer"
            >
              পরে
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
