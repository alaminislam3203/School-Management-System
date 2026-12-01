"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  FaLock,
  FaRightToBracket,
  FaUserPlus,
  FaXmark,
  FaEye,
} from "react-icons/fa6";

interface TeacherActionGuardProps {
  initialAuthenticated: boolean;
  children: React.ReactNode;
}

function isAllowedNavLink(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
  if (!anchor) return false;
  if (anchor.hasAttribute("download")) return false;
  const href = anchor.getAttribute("href") || "";
  if (!href || href === "#" || href.startsWith("javascript:")) return false;
  return true;
}

function isActionElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (isAllowedNavLink(target)) return false;

  if (
    target.closest(
      'button, input, select, textarea, label, canvas, [role="button"], [role="switch"], [role="checkbox"], [role="combobox"], [contenteditable="true"], [data-option-index]'
    )
  ) {
    return true;
  }

  // Check if clicked inside a clickable interactive div (e.g. custom modal triggers / cards with cursor-pointer)
  let el: Element | null = target;
  while (el && el.getAttribute("data-teacher-guard-root") !== "true") {
    const cls = typeof el.className === "string" ? el.className : "";
    if (cls.includes("cursor-pointer")) {
      return true;
    }
    el = el.parentElement;
  }

  return false;
}

export default function TeacherActionGuard({
  initialAuthenticated,
  children,
}: TeacherActionGuardProps) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const isRegisterPage = pathname?.startsWith("/teacher/register");
  const isAuthenticated =
    status === "authenticated"
      ? true
      : status === "unauthenticated"
      ? false
      : initialAuthenticated;

  const triggerLoginPrompt = useCallback(() => {
    setShowLoginModal(true);
  }, []);

  // Close modal on route change or Escape key
  useEffect(() => {
    setShowLoginModal(false);
  }, [pathname]);

  useEffect(() => {
    if (!showLoginModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowLoginModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showLoginModal]);

  // Authenticated users or registration page: zero restrictions
  if (isAuthenticated || isRegisterPage) {
    return <>{children}</>;
  }

  const loginUrl = `/login?callbackUrl=${encodeURIComponent(
    pathname || "/teacher"
  )}`;

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isActionElement(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      triggerLoginPrompt();
    }
  };

  const handleSubmitCapture = (e: React.FormEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    triggerLoginPrompt();
  };

  const handleMouseDownCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!(e.target instanceof Element)) return;
    // Block native <select> popup and <canvas> drawing immediately
    if (e.target.closest("select, canvas")) {
      e.preventDefault();
      e.stopPropagation();
      triggerLoginPrompt();
    }
  };

  const handleTouchStartCapture = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!(e.target instanceof Element)) return;
    if (e.target.closest("canvas")) {
      e.preventDefault();
      e.stopPropagation();
      triggerLoginPrompt();
    }
  };

  const handleFocusCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!(e.target instanceof HTMLElement)) return;
    const tag = e.target.tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      e.target.isContentEditable
    ) {
      e.target.blur();
      triggerLoginPrompt();
    }
  };

  const handleKeyDownCapture = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" || e.key === "Tab") return;
    if (!(e.target instanceof HTMLElement)) return;
    const tag = e.target.tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      e.target.isContentEditable
    ) {
      e.preventDefault();
      e.stopPropagation();
      triggerLoginPrompt();
    }
  };

  return (
    <>
      {/* Subtle Preview Notice Bar for Guests */}
      <div className="mb-4 rounded-xl bg-gradient-to-r from-[#051e36] via-[#0A2540] to-[#0f3460] text-white px-4 py-2.5 shadow-xs border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 no-print">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="w-7 h-7 rounded-lg bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center justify-center shrink-0">
            <FaEye className="w-3.5 h-3.5" />
          </span>
          <p className="font-medium leading-snug text-slate-100">
            <strong className="text-amber-300 font-bold">প্রিভিউ মোড:</strong>{" "}
            আপনি সব পেজ ও ফিচার ঘুরে দেখতে পারবেন, তবে কোনো কাজ করতে অনুগ্রহ করে লগইন করুন।
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={loginUrl}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d6efd] hover:bg-blue-600 text-white text-xs font-bold transition shadow-2xs"
          >
            <FaRightToBracket className="w-3 h-3" />
            <span>লগইন করুন</span>
          </Link>
          <Link
            href="/teacher/register"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition"
          >
            <FaUserPlus className="w-3 h-3" />
            <span>রেজিস্ট্রেশন</span>
          </Link>
        </div>
      </div>

      {/* Guarded Page Content (Viewable & Scrollable, Actions Require Login) */}
      <div
        data-teacher-guard-root="true"
        onClickCapture={handleClickCapture}
        onSubmitCapture={handleSubmitCapture}
        onMouseDownCapture={handleMouseDownCapture}
        onTouchStartCapture={handleTouchStartCapture}
        onFocusCapture={handleFocusCapture}
        onKeyDownCapture={handleKeyDownCapture}
      >
        {children}
      </div>

      {/* Login Required Modal */}
      {showLoginModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn no-print"
          onClick={() => setShowLoginModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#051e36] to-[#0A2540] px-5 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center justify-center">
                  <FaLock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base leading-tight">
                    লগইন করা প্রয়োজন
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    শিক্ষক প্যানেল অ্যাক্সেস সুরক্ষা
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0d6efd] border border-blue-100 flex items-center justify-center mx-auto shadow-2xs">
                <FaLock className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base font-black text-slate-900">
                  এই ফিচারটি ব্যবহার করতে লগইন করুন
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  লগইন ছাড়া আপনি শিক্ষক প্যানেলের সব পেজ ঘুরে দেখতে পারবেন, তবে প্রশ্ন তৈরি, ডাউনলোড, OMR, স্মার্টবোর্ড বা কোনো সেটিংস ব্যবহার করতে আপনার অ্যাকাউন্টে লগইন করতে হবে।
                </p>
              </div>

              <div className="pt-2 space-y-2.5">
                <Link
                  href={loginUrl}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0d6efd] hover:bg-[#051e36] text-white text-sm font-bold shadow-sm transition flex items-center justify-center gap-2"
                >
                  <FaRightToBracket className="w-4 h-4" />
                  <span>এখনই লগইন করুন</span>
                </Link>

                <Link
                  href="/teacher/register"
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-sm font-bold transition flex items-center justify-center gap-2"
                >
                  <FaUserPlus className="w-4 h-4" />
                  <span>নতুন শিক্ষক অ্যাকাউন্ট খুলুন</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition cursor-pointer"
                >
                  শুধু ঘুরে দেখুন (বন্ধ করুন)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
