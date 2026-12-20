"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import {
  FaRightToBracket,
  FaUserPlus,
  FaEye,
  FaBuildingColumns,
} from "react-icons/fa6";

interface TeacherActionGuardProps {
  initialAuthenticated: boolean;
  initialRole?: string | null;
  initialHasInstitution?: boolean;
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
  initialRole = null,
  initialHasInstitution = false,
  children,
}: TeacherActionGuardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [hasInstitution, setHasInstitution] = useState(
    Boolean(initialHasInstitution)
  );
  const lastRedirectToastRef = useRef(0);

  useEffect(() => {
    setHasInstitution(Boolean(initialHasInstitution));
  }, [initialHasInstitution]);

  useEffect(() => {
    const onUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      if (detail?.institutionName) {
        setHasInstitution(true);
      }
    };
    window.addEventListener("teacher-institution-updated", onUpdated);
    return () =>
      window.removeEventListener("teacher-institution-updated", onUpdated);
  }, []);

  const isRegisterPage = pathname?.startsWith("/teacher/register");
  const isInstitutionPage = pathname?.startsWith("/teacher/institution");

  const isAuthenticated =
    status === "authenticated"
      ? true
      : status === "unauthenticated"
      ? false
      : initialAuthenticated;

  const currentRole = String(
    (session?.user as { role?: string } | undefined)?.role ||
      initialRole ||
      ""
  )
    .toUpperCase()
    .trim();

  const isTeacherOrAdmin =
    isAuthenticated && (currentRole === "TEACHER" || currentRole === "ADMIN");
  const isStudent = isAuthenticated && currentRole === "STUDENT";
  const needsTeacherRegistration = !isAuthenticated || !isTeacherOrAdmin;
  const needsInstitutionRegistration = isTeacherOrAdmin && !hasInstitution;

  const redirectToRequiredPage = useCallback(() => {
    const now = Date.now();
    const shouldToast = now - lastRedirectToastRef.current > 1500;
    if (shouldToast) lastRedirectToastRef.current = now;

    if (needsTeacherRegistration) {
      if (shouldToast) {
        toast.error(
          isStudent
            ? "টিচার প্যানেল ম্যানেজ করতে আগে শিক্ষক হিসেবে রেজিস্ট্রেশন করুন"
            : "টিচার প্যানেল ব্যবহার করতে শিক্ষক রেজিস্ট্রেশন বা লগইন করুন"
        );
      }
      router.push("/teacher/register");
      return;
    }

    if (needsInstitutionRegistration) {
      if (shouldToast) {
        toast.error("কাজ শুরু করতে আগে আপনার প্রতিষ্ঠান রেজিস্ট্রেশন করুন");
      }
      router.push("/teacher/institution");
    }
  }, [
    isStudent,
    needsInstitutionRegistration,
    needsTeacherRegistration,
    router,
  ]);

  // 1. Always allow /teacher/register
  if (isRegisterPage) {
    return <>{children}</>;
  }

  // 2. Allow /teacher/institution for approved Teachers/Admins
  if (isInstitutionPage && isTeacherOrAdmin) {
    return <>{children}</>;
  }

  // 3. Approved Teacher/Admin who has registered an institution: full access
  if (isTeacherOrAdmin && hasInstitution) {
    return <>{children}</>;
  }

  const isExemptForInstitutionModal = (target: EventTarget | null): boolean => {
    if (!needsInstitutionRegistration || !(target instanceof Element)) {
      return false;
    }
    return Boolean(
      target.closest(
        '[data-allow-without-institution="true"], [role="dialog"]'
      )
    );
  };

  const loginUrl = `/login?callbackUrl=${encodeURIComponent(
    pathname || "/teacher"
  )}`;

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isExemptForInstitutionModal(e.target)) return;
    if (isActionElement(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      redirectToRequiredPage();
    }
  };

  const handleSubmitCapture = (e: React.FormEvent<HTMLDivElement>) => {
    if (isExemptForInstitutionModal(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    redirectToRequiredPage();
  };

  const handleMouseDownCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!(e.target instanceof Element)) return;
    if (isExemptForInstitutionModal(e.target)) return;
    // Block native <select> popup and <canvas> drawing immediately
    if (e.target.closest("select, canvas")) {
      e.preventDefault();
      e.stopPropagation();
      redirectToRequiredPage();
    }
  };

  const handleTouchStartCapture = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!(e.target instanceof Element)) return;
    if (isExemptForInstitutionModal(e.target)) return;
    if (e.target.closest("canvas")) {
      e.preventDefault();
      e.stopPropagation();
      redirectToRequiredPage();
    }
  };

  const handleFocusCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!(e.target instanceof HTMLElement)) return;
    if (isExemptForInstitutionModal(e.target)) return;
    const tag = e.target.tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      e.target.isContentEditable
    ) {
      e.target.blur();
      redirectToRequiredPage();
    }
  };

  const handleKeyDownCapture = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" || e.key === "Tab") return;
    if (!(e.target instanceof HTMLElement)) return;
    if (isExemptForInstitutionModal(e.target)) return;
    const tag = e.target.tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      e.target.isContentEditable
    ) {
      e.preventDefault();
      e.stopPropagation();
      redirectToRequiredPage();
    }
  };

  return (
    <>
      {/* View-Only / Institution Registration Required Banner */}
      <div className="mb-4 rounded-xl bg-gradient-to-r from-[#051e36] via-[#0A2540] to-[#0f3460] text-white px-4 py-2.5 shadow-xs border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 no-print">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="w-7 h-7 rounded-lg bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center justify-center shrink-0">
            {needsInstitutionRegistration ? (
              <FaBuildingColumns className="w-3.5 h-3.5" />
            ) : (
              <FaEye className="w-3.5 h-3.5" />
            )}
          </span>
          <p className="font-medium leading-snug text-slate-100">
            {needsInstitutionRegistration ? (
              <>
                <strong className="text-amber-300 font-bold">
                  প্রতিষ্ঠান রেজিস্ট্রেশন বাকি:
                </strong>{" "}
                প্রতিষ্ঠান রেজিস্ট্রেশন সম্পন্ন না করা পর্যন্ত টিচার প্যানেলের কোনো ফিচার ব্যবহার করা যাবে না।
              </>
            ) : isStudent ? (
              <>
                <strong className="text-amber-300 font-bold">
                  ভিউ-অনলি মোড (শিক্ষার্থী):
                </strong>{" "}
                আপনি সব পেজ দেখতে পারবেন, তবে কোনো কিছু ম্যানেজ করতে হলে শিক্ষক হিসেবে রেজিস্ট্রেশন করুন।
              </>
            ) : (
              <>
                <strong className="text-amber-300 font-bold">
                  প্রিভিউ মোড:
                </strong>{" "}
                আপনি সব পেজ ও ফিচার ঘুরে দেখতে পারবেন, তবে কোনো কাজ করতে শিক্ষক রেজিস্ট্রেশন ও লগইন করুন।
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {needsInstitutionRegistration ? (
            <Link
              href="/teacher/institution"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#772B91] hover:bg-blue-600 text-white text-xs font-bold transition shadow-2xs"
            >
              <FaBuildingColumns className="w-3 h-3" />
              <span>প্রতিষ্ঠান রেজিস্ট্রেশন করুন</span>
            </Link>
          ) : (
            <>
              <Link
                href="/teacher/register"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#772B91] hover:bg-blue-600 text-white text-xs font-bold transition shadow-2xs"
              >
                <FaUserPlus className="w-3 h-3" />
                <span>শিক্ষক রেজিস্ট্রেশন</span>
              </Link>
              {!isAuthenticated && (
                <Link
                  href={loginUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition"
                >
                  <FaRightToBracket className="w-3 h-3" />
                  <span>লগইন</span>
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      {/* Guarded Page Content (Viewable & Scrollable, Actions Redirect to Register) */}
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
    </>
  );
}
