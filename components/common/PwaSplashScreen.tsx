"use client";

import React, { useEffect, useState } from "react";

const SPLASH_SESSION_KEY = "sn_pwa_splash_shown";

export default function PwaSplashScreen() {
  const [mounted, setMounted] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isPwaMode =
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      window.matchMedia?.("(display-mode: fullscreen)")?.matches ||
      Boolean((window.navigator as { standalone?: boolean }).standalone);

    if (!isPwaMode) return;

    try {
      if (sessionStorage.getItem(SPLASH_SESSION_KEY) === "1") return;
      sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {}

    setMounted(true);

    const fadeTimer = window.setTimeout(() => {
      setFadingOut(true);
    }, 1550);

    const unmountTimer = window.setTimeout(() => {
      setMounted(false);
    }, 2050);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(unmountTimer);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[999999] flex flex-col items-center justify-center overflow-hidden bg-[#0A1E3C] text-white select-none transition-all duration-500 ease-out ${
        fadingOut ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* Animated Ambient Background Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#C8102E]/30 blur-3xl"
          style={{ animation: "snOrbFloat 4s ease-in-out infinite alternate" }}
        />
        <div
          className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-500/25 blur-3xl"
          style={{
            animation: "snOrbFloat 5s ease-in-out infinite alternate-reverse",
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/20 blur-3xl"
          style={{ animation: "snPulseGlow 2.4s ease-in-out infinite" }}
        />
        {/* Subtle Dot Grid */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.85) 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />
      </div>

      {/* Center Content */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* Animated Logo with Pulse Rings */}
        <div className="relative mb-6 flex items-center justify-center">
          <span
            className="absolute h-28 w-28 rounded-[2rem] border border-[#C8102E]/45"
            style={{ animation: "snRingPing 1.8s cubic-bezier(0,0,0.2,1) infinite" }}
          />
          <span
            className="absolute h-32 w-32 rounded-[2.25rem] border border-sky-400/25"
            style={{
              animation: "snRingPing 1.8s cubic-bezier(0,0,0.2,1) 0.4s infinite",
            }}
          />
          <div
            className="relative flex h-24 w-24 items-center justify-center rounded-[1.65rem] bg-white p-3 shadow-2xl shadow-black/40 ring-4 ring-white/15"
            style={{
              animation: "snLogoPop 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
            }}
          >
            <img
              src="/icon-192.png"
              alt="নীলফামারী ক্যাডেট একাডেমি"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {/* Animated Brand Title */}
        <h1
          className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-sm"
          style={{
            animation: "snTextUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both",
          }}
        >
          শিক্ষা<span className="text-[#FF4D6D]">নোভা</span>
        </h1>

        {/* Animated Subtitle */}
        <p
          className="mt-2 text-sm sm:text-base font-medium text-slate-300"
          style={{
            animation: "snTextUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.32s both",
          }}
        >
          স্মার্ট শিক্ষা ও মূল্যায়ন প্ল্যাটফর্ম
        </p>

        {/* Animated Progress Bar */}
        <div
          className="mt-7 flex flex-col items-center gap-2"
          style={{
            animation: "snTextUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.45s both",
          }}
        >
          <div className="h-1.5 w-44 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C8102E] via-rose-400 to-sky-400"
              style={{
                animation: "snProgressFill 1.45s cubic-bezier(0.4, 0, 0.2, 1) forwards",
              }}
            />
          </div>
          <span className="text-[11px] font-medium tracking-wide text-slate-400">
            লোড হচ্ছে...
          </span>
        </div>
      </div>

      <style jsx>{`
        @keyframes snLogoPop {
          0% {
            opacity: 0;
            transform: scale(0.65) translateY(12px);
          }
          70% {
            opacity: 1;
            transform: scale(1.06) translateY(-2px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes snTextUp {
          0% {
            opacity: 0;
            transform: translateY(14px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes snRingPing {
          0% {
            opacity: 0.75;
            transform: scale(0.92);
          }
          100% {
            opacity: 0;
            transform: scale(1.42);
          }
        }
        @keyframes snProgressFill {
          0% {
            width: 8%;
          }
          65% {
            width: 82%;
          }
          100% {
            width: 100%;
          }
        }
        @keyframes snOrbFloat {
          0% {
            transform: translate(0, 0) scale(1);
          }
          100% {
            transform: translate(18px, 14px) scale(1.12);
          }
        }
        @keyframes snPulseGlow {
          0%,
          100% {
            opacity: 0.45;
            transform: translate(-50%, -50%) scale(0.95);
          }
          50% {
            opacity: 0.85;
            transform: translate(-50%, -50%) scale(1.1);
          }
        }
      `}</style>
    </div>
  );
}
