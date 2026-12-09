"use client";

import React, { useEffect, useRef, useState } from "react";

export type RevealVariant =
  | "fade-up"
  | "blur-up"
  | "fade-left"
  | "fade-right"
  | "zoom-soft"
  | "mask-up";

interface RevealTextProps {
  children: React.ReactNode;
  as?: "div" | "h1" | "h2" | "h3" | "h4" | "p" | "span" | "section";
  variant?: RevealVariant;
  delay?: number;
  className?: string;
}

/**
 * Bangla-safe scroll/mount reveal component using IntersectionObserver + CSS transitions.
 * Never splits Bengali ligatures (যুক্তবর্ণ).
 */
export function RevealText({
  children,
  as: Tag = "div",
  variant = "blur-up",
  delay = 0,
  className = "",
}: RevealTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const style = delay
    ? ({ "--sn-delay": `${delay}ms` } as React.CSSProperties)
    : undefined;

  if (variant === "mask-up") {
    return (
      <div className="overflow-hidden" data-sn-manual="true">
        <Tag
          ref={ref as React.Ref<never>}
          data-sn-manual="true"
          data-sn-reveal="mask-up"
          data-sn-visible={visible ? "true" : "false"}
          style={style}
          className={className}
        >
          {children}
        </Tag>
      </div>
    );
  }

  return (
    <Tag
      ref={ref as React.Ref<never>}
      data-sn-manual="true"
      data-sn-reveal={variant}
      data-sn-visible={visible ? "true" : "false"}
      style={style}
      className={className}
    >
      {children}
    </Tag>
  );
}

interface GradientShimmerTextProps {
  children: React.ReactNode;
  className?: string;
}

export function GradientShimmerText({
  children,
  className = "",
}: GradientShimmerTextProps) {
  return (
    <span
      className={`bg-clip-text text-transparent bg-gradient-to-r from-[#0d6efd] via-indigo-500 to-rose-500 sn-gradient-shimmer ${className}`}
    >
      {children}
    </span>
  );
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBnDigits(input: string): string {
  return input.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  bangla?: boolean;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}

/**
 * Smooth easeOutExpo number counter triggered on scroll into view.
 */
export function AnimatedCounter({
  value,
  decimals = 0,
  bangla = true,
  suffix = "",
  prefix = "",
  duration = 1400,
  className = "",
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<number>(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const startAnimation = () => {
      if (startedRef.current) return;
      startedRef.current = true;

      if (
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        setDisplay(value);
        return;
      }

      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / duration);
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        setDisplay(value * eased);
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };
      requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === "undefined") {
      startAnimation();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startAnimation();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration]);

  const fixed = display.toFixed(decimals);
  const formatted = bangla ? toBnDigits(fixed) : fixed;

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
