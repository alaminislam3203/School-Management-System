"use client";

import { useEffect, useRef } from "react";
import {
  generateAppearanceCss,
  LocalFontFaceSpec,
  LocalFontFamilyOption,
  SiteAppearanceSettings,
} from "@/lib/appearance";

interface AppearanceUpdatedDetail {
  settings: SiteAppearanceSettings;
  localFonts?: {
    faces: LocalFontFaceSpec[];
    families: LocalFontFamilyOption[];
  };
}

export default function AppearanceLiveSync() {
  const lastSignatureRef = useRef<string>("");

  useEffect(() => {
    const applyLiveCss = (
      detail: AppearanceUpdatedDetail,
      broadcast = false
    ) => {
      if (!detail?.settings) return;
      const sig = JSON.stringify(detail.settings);
      if (sig === lastSignatureRef.current) return;
      lastSignatureRef.current = sig;

      const css = generateAppearanceCss(
        detail.settings,
        detail.localFonts?.faces || [],
        detail.localFonts?.families || []
      );

      let styleEl = document.getElementById(
        "sn-appearance-style"
      ) as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "sn-appearance-style";
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = css;

      const liveThemeColor =
        detail.settings.primaryColor || detail.settings.accentColor;
      if (liveThemeColor) {
        const themeMetas = document.querySelectorAll(
          'meta[name="theme-color"]'
        ) as NodeListOf<HTMLMetaElement>;
        if (themeMetas.length > 0) {
          themeMetas.forEach((meta) => {
            meta.content = liveThemeColor;
          });
        } else {
          const meta = document.createElement("meta");
          meta.name = "theme-color";
          meta.content = liveThemeColor;
          document.head.appendChild(meta);
        }
      }

      if (broadcast && typeof BroadcastChannel !== "undefined") {
        try {
          const ch = new BroadcastChannel("sn-live-sync");
          ch.postMessage({ type: "appearance", detail });
          ch.close();
        } catch {}
      }
    };

    const fetchLatestAppearance = async () => {
      try {
        const res = await fetch(`/api/appearance?_t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.success && data?.settings) {
          applyLiveCss(
            { settings: data.settings, localFonts: data.localFonts },
            false
          );
        }
      } catch {}
    };

    const handler = (e: Event) => {
      const custom = e as CustomEvent<AppearanceUpdatedDetail>;
      if (custom?.detail) {
        applyLiveCss(custom.detail, true);
      }
    };

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel("sn-live-sync");
        bc.onmessage = (ev) => {
          if (ev?.data?.type === "appearance" && ev?.data?.detail) {
            applyLiveCss(ev.data.detail, false);
          }
        };
      } catch {}
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchLatestAppearance();
      }
    };

    window.addEventListener("sn-appearance-updated", handler);
    document.addEventListener("visibilitychange", onVisibility);

    // Initial sync + periodic background check so other users see updates without hard reload
    fetchLatestAppearance();
    const interval = setInterval(fetchLatestAppearance, 30000);

    return () => {
      window.removeEventListener("sn-appearance-updated", handler);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(interval);
      if (bc) bc.close();
    };
  }, []);

  return null;
}
