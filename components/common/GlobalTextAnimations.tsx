"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SKIP_ANCESTOR_SELECTOR =
  "[data-sn-manual], [data-sn-no-anim], table, thead, tbody, form, nav, aside, header, footer, dialog, [role='dialog'], #printableArea, .no-anim";

/**
 * Automatically adds smooth, Bangla-safe scroll-triggered text & card reveal
 * animations across every page in the website whenever the user navigates or scrolls.
 */
export default function GlobalTextAnimations() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (pathname?.startsWith("/admin")) return;

    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") return;

    const main = document.querySelector("main");
    if (!main) return;

    const observed = new WeakSet<Element>();

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-sn-visible", "true");
            io.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.04,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    const registerElement = (
      el: HTMLElement,
      animType: "blur-up" | "fade-up" | "zoom-soft",
      delayMs: number
    ) => {
      if (observed.has(el)) return;
      if (el.hasAttribute("data-sn-reveal") || el.closest(SKIP_ANCESTOR_SELECTOR)) {
        return;
      }

      // Skip huge wrappers or fixed overlays
      const rect = el.getBoundingClientRect();
      if (rect.height > 680) return;

      const style = window.getComputedStyle(el);
      if (style.position === "fixed") return;

      observed.add(el);
      el.setAttribute("data-sn-reveal", animType);
      if (delayMs > 0) {
        el.style.setProperty("--sn-delay", `${delayMs}ms`);
      }

      // If already well inside the viewport on initial paint, reveal cleanly in next frame
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.setAttribute("data-sn-visible", "true");
          });
        });
      } else {
        io.observe(el);
      }
    };

    const scan = (root: ParentNode) => {
      // 1. Headings get crisp blur-up reveal
      const headings = root.querySelectorAll<HTMLElement>("h1, h2, h3");
      headings.forEach((h, idx) => {
        registerElement(h, "blur-up", Math.min(idx % 3, 2) * 55);
      });

      // 2. Meaningful paragraphs / lead texts get fade-up reveal
      const paragraphs = root.querySelectorAll<HTMLElement>("p, blockquote");
      paragraphs.forEach((p) => {
        if ((p.textContent || "").trim().length < 18) return;
        registerElement(p, "fade-up", 70);
      });

      // 3. Direct children of grid layouts get staggered fade-up reveal
      const grids = root.querySelectorAll<HTMLElement>(".grid");
      grids.forEach((grid) => {
        if (grid.closest(SKIP_ANCESTOR_SELECTOR)) return;
        const children = Array.from(grid.children) as HTMLElement[];
        if (children.length < 2 || children.length > 24) return;
        children.forEach((child, idx) => {
          registerElement(child, "fade-up", Math.min(idx % 4, 3) * 65);
        });
      });
    };

    const rafId = requestAnimationFrame(() => scan(main));

    // Watch dynamically hydrated sections (e.g. next/dynamic ssr:false blocks)
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            scan(node);
          }
        });
      }
    });
    mo.observe(main, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(rafId);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
