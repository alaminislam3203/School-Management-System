"use client";

import { useEffect } from "react";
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
  useEffect(() => {
    const applyLiveCss = (detail: AppearanceUpdatedDetail) => {
      if (!detail?.settings) return;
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

      const themeMeta = document.querySelector(
        'meta[name="theme-color"]'
      ) as HTMLMetaElement | null;
      if (themeMeta && detail.settings.accentColor) {
        themeMeta.content = detail.settings.accentColor;
      }
    };

    const handler = (e: Event) => {
      const custom = e as CustomEvent<AppearanceUpdatedDetail>;
      if (custom?.detail) {
        applyLiveCss(custom.detail);
      }
    };

    window.addEventListener("sn-appearance-updated", handler);
    return () => window.removeEventListener("sn-appearance-updated", handler);
  }, []);

  return null;
}
