export interface SiteAppearanceSettings {
  themePreset: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  highlightColor: string;
  backgroundColor: string;
  sidebarColor: string;
  banglaFont: string;
  englishFont: string;
  useClearBanglaOne: boolean;
  fontScale: "compact" | "normal" | "large";
  cardStyle?: "rounded" | "sharp" | "pill";
  updatedAt?: string;
}

export interface LocalFontFaceSpec {
  id: string;
  family: string;
  weight: number;
  style: "normal" | "italic";
  url: string;
  format: "woff2" | "woff" | "truetype" | "opentype";
  fileName: string;
}

export interface LocalFontFamilyOption {
  id: string;
  label: string;
  family: string;
  filesCount: number;
}

export interface ThemePresetOption {
  id: string;
  name: string;
  subtitle: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  highlightColor: string;
  backgroundColor: string;
  sidebarColor: string;
}

export const DEFAULT_APPEARANCE: SiteAppearanceSettings = {
  themePreset: "default",
  primaryColor: "#772B91",
  secondaryColor: "#5e2173",
  accentColor: "#772B91",
  highlightColor: "#772B91",
  backgroundColor: "#F4F6F9",
  sidebarColor: "#051e36",
  banglaFont: "hind-siliguri",
  englishFont: "exo2",
  useClearBanglaOne: true,
  fontScale: "normal",
  cardStyle: "rounded",
};

export const THEME_PRESETS: ThemePresetOption[] = [
  {
    id: "default",
    name: "নীলফামারী ক্যাডেট একাডেমি ক্লাসিক (ডিফল্ট)",
    subtitle: "রয়্যাল পার্পল (#772B91) ও ডিপ প্লাম",
    primaryColor: "#772B91",
    secondaryColor: "#5e2173",
    accentColor: "#772B91",
    highlightColor: "#772B91",
    backgroundColor: "#F4F6F9",
    sidebarColor: "#0A1E3C",
  },
  {
    id: "emerald",
    name: "এমারেল্ড স্কলার",
    subtitle: "গাঢ় সবুজ, এমারেল্ড ও স্নিগ্ধ সাদা",
    primaryColor: "#065F46",
    secondaryColor: "#047857",
    accentColor: "#059669",
    highlightColor: "#059669",
    backgroundColor: "#F2FBF7",
    sidebarColor: "#042f2e",
  },
  {
    id: "oxford",
    name: "অক্সফোর্ড নেভি ক্লাসিক",
    subtitle: "একাডেমিক নেভি ব্লু ও রয়্যাল ব্লু",
    primaryColor: "#0F2C59",
    secondaryColor: "#1E3A8A",
    accentColor: "#1D4ED8",
    highlightColor: "#1D4ED8",
    backgroundColor: "#F4F7FB",
    sidebarColor: "#0A1E3C",
  },
  {
    id: "teal",
    name: "মডার্ন টিল একাডেমি",
    subtitle: "ডিপ টিল ও অ্যাকুয়া অ্যাক্সেন্ট",
    primaryColor: "#115E59",
    secondaryColor: "#0F766E",
    accentColor: "#0D9488",
    highlightColor: "#0D9488",
    backgroundColor: "#F0FDFA",
    sidebarColor: "#134E4A",
  },
  {
    id: "indigo",
    name: "রয়্যাল ইনডিগো প্রো",
    subtitle: "ইনডিগো, ভায়োলেট ও সফট স্লেট",
    primaryColor: "#312E81",
    secondaryColor: "#4338CA",
    accentColor: "#4F46E5",
    highlightColor: "#4F46E5",
    backgroundColor: "#F5F3FF",
    sidebarColor: "#1E1B4B",
  },
  {
    id: "crimson",
    name: "ক্যাডেট ক্রিমসন মেরুন",
    subtitle: "ডিপ মেরুন ও ক্রিমসন রেড",
    primaryColor: "#881337",
    secondaryColor: "#9F1239",
    accentColor: "#BE123C",
    highlightColor: "#BE123C",
    backgroundColor: "#FFF5F7",
    sidebarColor: "#4C0519",
  },
  {
    id: "amber",
    name: "গোল্ডেন হেরিটেজ",
    subtitle: "ওয়ার্ম এসপ্রেসো ও অ্যাম্বার গোল্ড",
    primaryColor: "#78350F",
    secondaryColor: "#92400E",
    accentColor: "#B45309",
    highlightColor: "#D97706",
    backgroundColor: "#FFFBEB",
    sidebarColor: "#292524",
  },
  {
    id: "midnight",
    name: "মিডনাইট স্লেট প্রো",
    subtitle: "চারকোল স্লেট ও স্কাই ব্লু",
    primaryColor: "#1E293B",
    secondaryColor: "#334155",
    accentColor: "#0284C7",
    highlightColor: "#0284C7",
    backgroundColor: "#F1F5F9",
    sidebarColor: "#0F172A",
  },
];

export const BUILTIN_BANGLA_FONTS = [
  {
    id: "hind-siliguri",
    label: "Hind Siliguri (ডিফল্ট বাংলা ফন্ট)",
    cssValue: "var(--font-hind-siliguri)",
    previewSample: "নীলফামারী ক্যাডেট একাডেমি — আধুনিক ডিজিটাল শিক্ষা",
  },
  {
    id: "li-ador-noirrit",
    label: "Li Ador Noirrit (লিপিঘর আদর নৈঋত)",
    cssValue: "var(--font-li-ador-noirrit), var(--font-hind-siliguri)",
    previewSample: "নীলফামারী ক্যাডেট একাডেমি — আদর নৈঋত ফন্ট প্রিভিউ",
  },
  {
    id: "noto-sans-bengali",
    label: "Noto Sans Bengali (গুগল নোটো স্যান্স)",
    cssValue: "'Noto Sans Bengali', var(--font-hind-siliguri)",
    previewSample: "নীলফামারী ক্যাডেট একাডেমি — পরিচ্ছন্ন আধুনিক বাংলা",
  },
  {
    id: "noto-serif-bengali",
    label: "Noto Serif Bengali (ক্লাসিক ছাপা ফন্ট)",
    cssValue: "'Noto Serif Bengali', var(--font-hind-siliguri)",
    previewSample: "নীলফামারী ক্যাডেট একাডেমি — বই ও পরীক্ষার আদর্শ ফন্ট",
  },
];

export const BUILTIN_ENGLISH_FONTS = [
  {
    id: "exo2",
    label: "Exo 2 (ডিফল্ট ইংরেজি ফন্ট)",
    cssValue: "'Exo 2', var(--font-exo2)",
  },
  {
    id: "poppins",
    label: "Poppins (মডার্ন জ্যামিতিক)",
    cssValue: "'Poppins', 'Exo 2'",
  },
  {
    id: "jakarta",
    label: "Plus Jakarta Sans (প্রিমিয়াম UI)",
    cssValue: "'Plus Jakarta Sans', 'Exo 2'",
  },
];

function sanitizeHexColor(value: string | undefined, fallback: string): string {
  const clean = String(value || "").trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(clean) ? clean : fallback;
}

export function sanitizeAppearanceSettings(
  raw?: Partial<SiteAppearanceSettings> | null
): SiteAppearanceSettings {
  return {
    themePreset: String(raw?.themePreset || DEFAULT_APPEARANCE.themePreset),
    primaryColor: sanitizeHexColor(
      raw?.primaryColor,
      DEFAULT_APPEARANCE.primaryColor
    ),
    secondaryColor: sanitizeHexColor(
      raw?.secondaryColor,
      DEFAULT_APPEARANCE.secondaryColor
    ),
    accentColor: sanitizeHexColor(
      raw?.accentColor,
      DEFAULT_APPEARANCE.accentColor
    ),
    highlightColor: sanitizeHexColor(
      raw?.highlightColor,
      DEFAULT_APPEARANCE.highlightColor
    ),
    backgroundColor: sanitizeHexColor(
      raw?.backgroundColor,
      DEFAULT_APPEARANCE.backgroundColor
    ),
    sidebarColor: sanitizeHexColor(
      raw?.sidebarColor,
      DEFAULT_APPEARANCE.sidebarColor
    ),
    banglaFont: String(raw?.banglaFont || DEFAULT_APPEARANCE.banglaFont),
    englishFont: String(raw?.englishFont || DEFAULT_APPEARANCE.englishFont),
    useClearBanglaOne: raw?.useClearBanglaOne !== false,
    fontScale:
      raw?.fontScale === "compact" || raw?.fontScale === "large"
        ? raw.fontScale
        : "normal",
    cardStyle:
      raw?.cardStyle === "sharp" || raw?.cardStyle === "pill"
        ? raw.cardStyle
        : "rounded",
    updatedAt: raw?.updatedAt,
  };
}

export function resolveBanglaFontStack(
  settings: SiteAppearanceSettings,
  extraLocalFamilies: LocalFontFamilyOption[] = []
): string {
  const prefix = settings.useClearBanglaOne ? "'ClearBanglaOne', " : "";
  const builtin = BUILTIN_BANGLA_FONTS.find(
    (f) => f.id === settings.banglaFont
  );
  if (builtin) {
    return `${prefix}${builtin.cssValue}, sans-serif`;
  }

  const localCustom = extraLocalFamilies.find(
    (f) => f.id === settings.banglaFont || f.family === settings.banglaFont
  );
  if (localCustom) {
    return `${prefix}'${localCustom.family.replace(/'/g, "")}', var(--font-hind-siliguri), sans-serif`;
  }

  return `${prefix}var(--font-hind-siliguri), sans-serif`;
}

export function resolveEnglishFontStack(
  settings: SiteAppearanceSettings
): string {
  const builtin = BUILTIN_ENGLISH_FONTS.find(
    (f) => f.id === settings.englishFont
  );
  return builtin ? `${builtin.cssValue}, sans-serif` : "var(--font-exo2), sans-serif";
}

export function generateAppearanceCss(
  settings: SiteAppearanceSettings,
  localFontFaces: LocalFontFaceSpec[] = [],
  extraLocalFamilies: LocalFontFamilyOption[] = []
): string {
  const s = sanitizeAppearanceSettings(settings);
  const bnStack = resolveBanglaFontStack(s, extraLocalFamilies);
  const enStack = resolveEnglishFontStack(s);
  const scaleValue =
    s.fontScale === "compact" ? "0.94" : s.fontScale === "large" ? "1.06" : "1";

  const googleImports: string[] = [];
  if (s.banglaFont === "noto-sans-bengali") {
    googleImports.push("family=Noto+Sans+Bengali:wght@400;500;600;700");
  } else if (s.banglaFont === "noto-serif-bengali") {
    googleImports.push("family=Noto+Serif+Bengali:wght@400;600;700");
  }
  if (s.englishFont === "poppins") {
    googleImports.push("family=Poppins:wght@400;600;700");
  } else if (s.englishFont === "jakarta") {
    googleImports.push("family=Plus+Jakarta+Sans:wght@400;600;700");
  }
  const googleImportRule =
    googleImports.length > 0
      ? `@import url('https://fonts.googleapis.com/css2?${googleImports.join("&")}&display=swap');\n`
      : "";

  const fontFaceRules = localFontFaces
    .map(
      (face) => `@font-face {
  font-family: '${face.family.replace(/'/g, "")}';
  src: url('${face.url}') format('${face.format}');
  font-weight: ${face.weight};
  font-style: ${face.style};
  font-display: swap;
}`
    )
    .join("\n");

  const hasCustomBg =
    s.themePreset !== "default" ||
    s.backgroundColor.toLowerCase() !== DEFAULT_APPEARANCE.backgroundColor.toLowerCase();

  const colorOverrides = `
${hasCustomBg ? `html, body { background-color: ${s.backgroundColor} !important; }` : ""}
::selection {
  background-color: ${s.accentColor} !important;
  color: #ffffff !important;
}
.bg-brand-gradient {
  background: linear-gradient(135deg, ${s.primaryColor} 0%, ${s.secondaryColor} 55%, ${s.accentColor} 100%) !important;
}
.bg-nova-gradient, .bg-slogan-gradient {
  background: linear-gradient(135deg, ${s.highlightColor} 0%, ${s.primaryColor} 100%) !important;
}
[class^="bg-[#772B91]"]:not([class*="bg-[#772B91]/"]), [class*=" bg-[#772B91]"]:not([class*="bg-[#772B91]/"]),
[class^="bg-nova-500"]:not([class*="bg-nova-500/"]), [class*=" bg-nova-500"]:not([class*="bg-nova-500/"]) { background-color: ${s.accentColor} !important; }
[class*="bg-[#772B91]/5"], [class*="bg-[#772B91]/10"], [class*="bg-nova-500/5"], [class*="bg-nova-500/10"] { background-color: color-mix(in srgb, ${s.accentColor} 10%, transparent) !important; }
[class*="bg-[#772B91]/80"], [class*="bg-[#772B91]/90"], [class*="bg-nova-500/80"], [class*="bg-nova-500/90"] { background-color: color-mix(in srgb, ${s.accentColor} 90%, transparent) !important; }
[class^="text-[#772B91]"], [class*=" text-[#772B91]"],
[class^="text-nova-500"], [class*=" text-nova-500"] { color: ${s.accentColor} !important; }
[class^="border-[#772B91]"], [class*=" border-[#772B91]"],
[class^="border-nova-500"], [class*=" border-nova-500"] { border-color: ${s.accentColor} !important; }
[class*="hover:bg-[#772B91]"]:hover, [class*="hover:bg-nova-500"]:hover, .group:hover [class*="group-hover:bg-[#772B91]"] { background-color: ${s.accentColor} !important; }
[class*="hover:text-[#772B91]"]:hover, [class*="hover:text-nova-500"]:hover, .group:hover [class*="group-hover:text-[#772B91]"], .group:hover [class*="group-hover:text-nova-500"] { color: ${s.accentColor} !important; }
[class*="hover:border-[#772B91]"]:hover, [class*="hover:border-nova-500"]:hover, .group:hover [class*="group-hover:border-[#772B91]"] { border-color: ${s.accentColor} !important; }

/* Tools & Utility Pages Dynamic Primary/Accent Overrides */
[class^="bg-indigo-600"]:not([class*="bg-indigo-600/"]), [class*=" bg-indigo-600"]:not([class*="bg-indigo-600/"]),
[class^="bg-indigo-700"]:not([class*="bg-indigo-700/"]), [class*=" bg-indigo-700"]:not([class*="bg-indigo-700/"]),
[class^="bg-blue-600"]:not([class*="bg-blue-600/"]), [class*=" bg-blue-600"]:not([class*="bg-blue-600/"]),
[class^="bg-blue-700"]:not([class*="bg-blue-700/"]), [class*=" bg-blue-700"]:not([class*="bg-blue-700/"]),
[class^="bg-purple-600"]:not([class*="bg-purple-600/"]), [class*=" bg-purple-600"]:not([class*="bg-purple-600/"]),
[class^="bg-purple-700"]:not([class*="bg-purple-700/"]), [class*=" bg-purple-700"]:not([class*="bg-purple-700/"]) { background-color: ${s.accentColor} !important; }
[class*="hover:bg-indigo-700"]:hover, [class*="hover:bg-indigo-600"]:hover,
[class*="hover:bg-blue-700"]:hover, [class*="hover:bg-blue-600"]:hover,
[class*="hover:bg-purple-700"]:hover, [class*="hover:bg-purple-600"]:hover { background-color: ${s.secondaryColor} !important; }
[class^="text-indigo-600"], [class*=" text-indigo-600"],
[class^="text-indigo-700"], [class*=" text-indigo-700"],
[class^="text-blue-600"], [class*=" text-blue-600"],
[class^="text-blue-700"], [class*=" text-blue-700"],
[class^="text-purple-600"], [class*=" text-purple-600"],
[class^="text-purple-700"], [class*=" text-purple-700"] { color: ${s.accentColor} !important; }

[class^="bg-[#5e2173]"]:not([class*="bg-[#5e2173]/"]), [class*=" bg-[#5e2173]"]:not([class*="bg-[#5e2173]/"]), [class*="hover:bg-[#5e2173]"]:hover { background-color: ${s.secondaryColor} !important; }
[class^="bg-[#0a192f]"]:not([class*="bg-[#0a192f]/"]), [class*=" bg-[#0a192f]"]:not([class*="bg-[#0a192f]/"]),
[class^="bg-brand-700"]:not([class*="bg-brand-700/"]), [class*=" bg-brand-700"]:not([class*="bg-brand-700/"]) { background-color: ${s.primaryColor} !important; }
[class^="text-brand-700"], [class*=" text-brand-700"],
[class^="text-brand-800"], [class*=" text-brand-800"] { color: ${s.primaryColor} !important; }
[class^="bg-[#0F2C59]"]:not([class*="bg-[#0F2C59]/"]), [class*=" bg-[#0F2C59]"]:not([class*="bg-[#0F2C59]/"]),
[class^="bg-[#163E7A]"]:not([class*="bg-[#163E7A]/"]), [class*=" bg-[#163E7A]"]:not([class*="bg-[#163E7A]/"]),
[class^="bg-[#020D24]"]:not([class*="bg-[#020D24]/"]), [class*=" bg-[#020D24]"]:not([class*="bg-[#020D24]/"]),
[class^="bg-brand-800"]:not([class*="bg-brand-800/"]), [class*=" bg-brand-800"]:not([class*="bg-brand-800/"]) { background-color: ${s.secondaryColor} !important; }
[class*="hover:bg-[#0F2C59]"]:hover, [class*="hover:bg-[#051e36]"]:hover, [class*="hover:bg-[#163E7A]"]:hover { background-color: ${s.primaryColor} !important; }
[class*="bg-[#0F2C59]/5"], [class*="bg-[#0F2C59]/10"] { background-color: color-mix(in srgb, ${s.secondaryColor} 10%, transparent) !important; }
[class^="text-[#0F2C59]"], [class*=" text-[#0F2C59]"],
[class^="text-[#163E7A]"], [class*=" text-[#163E7A]"] { color: ${s.secondaryColor} !important; }
[class^="border-[#0F2C59]"], [class*=" border-[#0F2C59]"] { border-color: ${s.secondaryColor} !important; }

[class*="from-[#772B91]"], [class*="from-[#051e36]"], [class*="from-[#0F2C59]"], [class*="from-[#020D24]"], [class*="from-[#C8102E]"] {
  --tw-gradient-from: ${s.primaryColor} var(--tw-gradient-from-position) !important;
  --tw-gradient-to: ${s.secondaryColor} var(--tw-gradient-to-position) !important;
  --tw-gradient-stops: var(--tw-gradient-from), ${s.secondaryColor} var(--tw-gradient-via-position, 50%), var(--tw-gradient-to) !important;
}

[class^="bg-[#C8102E]"]:not([class*="bg-[#C8102E]/"]), [class*=" bg-[#C8102E]"]:not([class*="bg-[#C8102E]/"]),
[class^="bg-nova-600"]:not([class*="bg-nova-600/"]), [class*=" bg-nova-600"]:not([class*="bg-nova-600/"]) { background-color: ${s.highlightColor} !important; }
[class^="text-[#C8102E]"], [class*=" text-[#C8102E]"],
[class^="text-nova-600"], [class*=" text-nova-600"] { color: ${s.highlightColor} !important; }
[class*="hover:text-[#C8102E]"]:hover, [class*="hover:text-nova-600"]:hover { color: ${s.highlightColor} !important; }
[class^="border-[#C8102E]"], [class*=" border-[#C8102E]"],
[class^="border-nova-600"], [class*=" border-nova-600"] { border-color: ${s.highlightColor} !important; }
[class*="hover:bg-red-50"]:hover, [class*="hover:bg-nova-50"]:hover { background-color: color-mix(in srgb, ${s.accentColor} 12%, transparent) !important; }

/* Dynamic Red -> Active Theme Overrides (including bg-red-600/60 & hover:bg-red-600) */
[class*="bg-red-600/60"] { background-color: color-mix(in srgb, ${s.accentColor} 60%, transparent) !important; }
[class^="bg-red-500"], [class*=" bg-red-500"],
[class^="bg-red-600"]:not([class*="bg-red-600/"]), [class*=" bg-red-600"]:not([class*="bg-red-600/"]),
[class^="bg-red-700"], [class*=" bg-red-700"] { background-color: ${s.highlightColor} !important; }
[class*="hover:bg-red-500"]:hover,
[class*="hover:bg-red-600"]:hover,
[class*="hover:bg-red-700"]:hover { background-color: ${s.secondaryColor} !important; }
[class^="text-red-500"], [class*=" text-red-500"],
[class^="text-red-600"], [class*=" text-red-600"],
[class^="text-red-700"], [class*=" text-red-700"] { color: ${s.highlightColor} !important; }
[class*="hover:text-red-500"]:hover,
[class*="hover:text-red-600"]:hover,
[class*="hover:text-red-700"]:hover { color: ${s.highlightColor} !important; }
[class^="bg-red-50"], [class*=" bg-red-50"],
[class^="bg-red-100"], [class*=" bg-red-100"] { background-color: color-mix(in srgb, ${s.accentColor} 10%, white) !important; }
[class*="hover:bg-red-100"]:hover, [class*="hover:bg-red-200"]:hover { background-color: color-mix(in srgb, ${s.accentColor} 18%, white) !important; }
[class*="border-red-100"], [class*="border-red-200"], [class*="border-red-500"], [class*="border-red-600"] { border-color: color-mix(in srgb, ${s.accentColor} 35%, transparent) !important; }

[class^="bg-[#051e36]"], [class*=" bg-[#051e36]"], .admin-sidebar { background-color: ${s.sidebarColor} !important; }

/* Ensure hover:text-white / group-hover:text-white always wins over !important text-* overrides */
[class*="hover:text-white"]:hover, .group:hover [class*="group-hover:text-white"] { color: #ffffff !important; }
`;

  const cardRadiusCss =
    s.cardStyle === "sharp"
      ? `
.rounded-3xl { border-radius: 0.625rem !important; }
.rounded-2xl { border-radius: 0.5rem !important; }
.rounded-xl { border-radius: 0.375rem !important; }
`
      : s.cardStyle === "pill"
        ? `
.rounded-3xl { border-radius: 2rem !important; }
.rounded-2xl { border-radius: 1.35rem !important; }
.rounded-xl { border-radius: 0.95rem !important; }
`
        : "";

  return `${googleImportRule}${fontFaceRules}
:root {
  --sn-primary: ${s.primaryColor};
  --sn-secondary: ${s.secondaryColor};
  --sn-accent: ${s.accentColor};
  --sn-highlight: ${s.highlightColor};
  --sn-bg: ${s.backgroundColor};
  --sn-sidebar: ${s.sidebarColor};
  --sn-font-bn: ${bnStack};
  --sn-font-en: ${enStack};
  --sn-font-scale: ${scaleValue};
}
${s.fontScale !== "normal" ? `html { font-size: calc(16px * var(--sn-font-scale, 1)); }` : ""}
${cardRadiusCss}
${colorOverrides}
`;
}
