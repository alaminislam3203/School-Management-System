"use client";

import React, { useEffect, useState, useRef, Suspense } from "react";
import { usePathname } from "next/navigation";

function RouteProgressBarContent() {
  const pathname = usePathname();
  const [navProgress, setNavProgress] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Track page scroll progress
  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollTop =
        window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0 || scrollTop <= 0) {
        setScrollProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      setScrollProgress(pct);
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, [pathname]);

  // Complete progress and smoothly fade out when navigation finishes
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setNavProgress(100);
    const hideTimeout = setTimeout(() => {
      setIsNavigating(false);
      setNavProgress(0);
    }, 250);
    return () => clearTimeout(hideTimeout);
  }, [pathname]);

  // Intercept click on internal links to immediately display smooth loading progress
  useEffect(() => {
    const handleLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("tel:") ||
        href.startsWith("mailto:") ||
        target.target === "_blank" ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      // Check if it's the exact same full URL
      const currentUrl = window.location.pathname + window.location.search;
      if (href === currentUrl || href === window.location.pathname) {
        return;
      }

      // Start progress animation
      setIsNavigating(true);
      setNavProgress(25);

      if (timerRef.current) clearInterval(timerRef.current);

      timerRef.current = setInterval(() => {
        setNavProgress((prev) => {
          if (prev >= 85) {
            if (timerRef.current) clearInterval(timerRef.current);
            return prev;
          }
          return prev + Math.floor(Math.random() * 12 + 6);
        });
      }, 120);
    };

    document.addEventListener("click", handleLinkClick, true);
    return () => {
      document.removeEventListener("click", handleLinkClick, true);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const activeProgress = isNavigating ? navProgress : scrollProgress;
  const isVisible = isNavigating || scrollProgress > 0;

  if (!isVisible && activeProgress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[99999] pointer-events-none transition-opacity duration-200"
      style={{ opacity: isVisible ? 1 : 0 }}
    >
      <div
        className={`h-[3px] ${
          isNavigating
            ? "transition-all duration-200 ease-out"
            : "transition-[width] duration-75 ease-out"
        }`}
        style={{
          width: `${activeProgress}%`,
          background:
            "linear-gradient(90deg, var(--sn-primary, #772B91), var(--sn-accent, #EC4899))",
          boxShadow:
            "0 0 10px color-mix(in srgb, var(--sn-primary, #772B91) 65%, transparent)",
        }}
      />
    </div>
  );
}

export default function RouteProgressBar() {
  return (
    <Suspense fallback={null}>
      <RouteProgressBarContent />
    </Suspense>
  );
}
