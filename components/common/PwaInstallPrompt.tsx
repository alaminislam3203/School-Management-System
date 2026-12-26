"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  FaDownload,
  FaXmark,
  FaMobileScreenButton,
  FaCircleCheck,
  FaApple,
  FaGooglePlay,
  FaArrowUpFromBracket,
  FaEllipsisVertical,
} from "react-icons/fa6";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "sn_pwa_install_dismissed_at";
const INSTALLED_KEY = "sn_pwa_installed";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export default function PwaInstallPrompt() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosDevice, setIsIosDevice] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<"android" | "ios">(
    "android",
  );
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let hadController = false;
    if ("serviceWorker" in navigator) {
      hadController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((reg) => {
          const checkSwUpdate = () => {
            if (document.visibilityState === "visible") {
              reg.update().catch(() => {});
            }
          };
          document.addEventListener("visibilitychange", checkSwUpdate);
        })
        .catch(() => {});

      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (hadController) {
          window.location.reload();
        }
      });
    }

    const ua = window.navigator.userAgent || "";
    const isIos =
      /iphone|ipad|ipod/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    setIsIosDevice(isIos);
    if (isIos) setSelectedPlatform("ios");

    const onBeforeInstall = async (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      const isStandalone =
        window.matchMedia?.("(display-mode: standalone)")?.matches ||
        window.matchMedia?.("(display-mode: fullscreen)")?.matches ||
        Boolean((window.navigator as any).standalone);
      if (isStandalone) return;

      try {
        if (localStorage.getItem(INSTALLED_KEY) === "1") {
          return;
        }
        const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || "0");
        if (dismissedAt && Date.now() - dismissedAt < DISMISS_TTL_MS) {
          return;
        }
      } catch {}

      try {
        const navAny = window.navigator as any;
        if (typeof navAny.getInstalledRelatedApps === "function") {
          const relatedApps = await navAny.getInstalledRelatedApps();
          if (Array.isArray(relatedApps) && relatedApps.length > 0) {
            try {
              localStorage.setItem(INSTALLED_KEY, "1");
            } catch {}
            return;
          }
        }
      } catch {}

      setVisible(true);
    };

    const onAppInstalled = () => {
      try {
        localStorage.setItem(INSTALLED_KEY, "1");
      } catch {}
      setVisible(false);
      setDeferredPrompt(null);
    };

    const onManualOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ platform?: "android" | "ios" }>)
        ?.detail;
      if (detail?.platform) {
        setSelectedPlatform(detail.platform);
      }
      setVisible(true);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    window.addEventListener("sn-open-pwa-install", onManualOpen);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
      window.removeEventListener("sn-open-pwa-install", onManualOpen);
      window.removeEventListener("keydown", onKeyDown);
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
        try {
          localStorage.setItem(INSTALLED_KEY, "1");
        } catch {}
        setVisible(false);
      }
      setDeferredPrompt(null);
    } catch {
      setVisible(false);
    }
  };

  if (!visible || pathname.startsWith("/admin")) return null;

  const showIosGuide =
    selectedPlatform === "ios" || (isIosDevice && !deferredPrompt);

  return (
    <div
      onClick={handleDismiss}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-[0_28px_70px_rgba(10,30,60,0.35)] overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Top Solid Navy Header */}
        <div className="bg-[#772B91] p-5 text-white relative">
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="বন্ধ করুন"
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer"
          >
            <FaXmark className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3.5 pr-8">
            <div className="w-14 h-14 rounded-2xl bg-white p-1.5 shadow-lg shrink-0 flex items-center justify-center">
              <img
                src="/icon-192.png"
                alt="Nilphamari Cadet Academy App Icon"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-black text-amber-300">
                <FaMobileScreenButton className="w-2.5 h-2.5" />
                <span>Mobile and Desktop App</span>
              </div>
              <h3 className="text-base sm:text-lg font-black leading-tight">
                নীলফামারী ক্যাডেট একাডেমি অ্যাপ
              </h3>
              <p className="text-[11px] text-blue-100/90 font-medium">
                সরাসরি হোম স্ক্রিনে ইনস্টল করুন — ১০০% ফ্রি ও নিরাপদ
              </p>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Store Platform Pills */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedPlatform("android")}
              className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                !showIosGuide || selectedPlatform === "android"
                  ? "bg-[#772B91] text-white border-[#772B91] shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <FaGooglePlay className="w-3.5 h-3.5 text-emerald-400" />
              <span>Android / Chrome</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedPlatform("ios")}
              className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                selectedPlatform === "ios"
                  ? "bg-[#772B91] text-white border-[#772B91] shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <FaApple className="w-4 h-4" />
              <span>iPhone / Safari</span>
            </button>
          </div>

          {/* Benefits */}
          <div className="space-y-2 bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80">
            {[
              "অ্যাপের মতো ফুলস্ক্রিন ও সুপার ফাস্ট লোডিং",
              "১-ট্যাপেই অনলাইন পরীক্ষা, PDF নোট ও টিচার পোর্টাল",
              "প্লে-স্টোর ছাড়াই অল্প জায়গায় সরাসরি ইনস্টল",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-xs font-semibold text-slate-700"
              >
                <FaCircleCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          {/* Action / Instructions */}
          {selectedPlatform === "android" && deferredPrompt ? (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleInstall}
                className="w-full py-3 px-4 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs sm:text-sm font-black shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <FaDownload className="w-4 h-4" />
                <span>এখনই অ্যাপ ইনস্টল করুন (Install App)</span>
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition cursor-pointer"
              >
                পরে ইনস্টল করব
              </button>
            </div>
          ) : showIosGuide ? (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2 text-xs text-slate-700">
                <div className="font-black text-slate-900">
                  iPhone / iPad-এ ইনস্টল করার নিয়ম:
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#772B91] text-white text-[10px] font-black flex items-center justify-center shrink-0">
                    ১
                  </span>
                  <span>
                    Safari ব্রাউজারের নিচে{" "}
                    <FaArrowUpFromBracket className="inline w-3.5 h-3.5 text-[#772B91] mx-0.5" />{" "}
                    <strong>Share</strong> আইকনে ট্যাপ করুন।
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#772B91] text-white text-[10px] font-black flex items-center justify-center shrink-0">
                    ২
                  </span>
                  <span>
                    তালিকা থেকে <strong>Add to Home Screen</strong> নির্বাচন করে{" "}
                    <strong>Add</strong> চাপুন।
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                className="w-full py-2.5 rounded-xl bg-[#772B91] text-white text-xs font-black cursor-pointer"
              >
                বুঝেছি
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2 text-xs text-slate-700">
                <div className="font-black text-slate-900">
                  Android / Chrome-এ ইনস্টল করার নিয়ম:
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#772B91] text-white text-[10px] font-black flex items-center justify-center shrink-0">
                    ১
                  </span>
                  <span>
                    ব্রাউজারের উপরের ডান কোনায়{" "}
                    <FaEllipsisVertical className="inline w-3 h-3 text-[#772B91]" />{" "}
                    মেনু বা অ্যাড্রেস বারের <strong>Install</strong> আইকনে ক্লিক
                    করুন।
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#772B91] text-white text-[10px] font-black flex items-center justify-center shrink-0">
                    ২
                  </span>
                  <span>
                    <strong>Install App / Add to Home Screen</strong> নির্বাচন
                    করুন।
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                className="w-full py-2.5 rounded-xl bg-[#772B91] text-white text-xs font-black cursor-pointer"
              >
                ঠিক আছে
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
