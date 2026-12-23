import fs from "fs";
import path from "path";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";
import {
  DEFAULT_APPEARANCE,
  LocalFontFaceSpec,
  LocalFontFamilyOption,
  SiteAppearanceSettings,
  sanitizeAppearanceSettings,
} from "@/lib/appearance";

const APPEARANCE_KEY = "site_appearance_v1";

const FONT_ROOT_CANDIDATES = [
  { root: path.join(process.cwd(), "app", "fonts"), id: "app_fonts" },
  { root: path.join(process.cwd(), "public", "fonts"), id: "public_fonts" },
  { root: path.join(process.cwd(), "font"), id: "root_font" },
  { root: path.join(process.cwd(), "fonts"), id: "root_fonts" },
];

function detectWeightFromName(fileName: string): number {
  const lower = fileName.toLowerCase();
  if (lower.includes("thin")) return 100;
  if (lower.includes("extralight") || lower.includes("extra-light")) return 200;
  if (lower.includes("light")) return 300;
  if (lower.includes("medium")) return 500;
  if (lower.includes("semibold") || lower.includes("semi-bold")) return 600;
  if (lower.includes("extrabold") || lower.includes("extra-bold")) return 800;
  if (lower.includes("bold")) return 700;
  if (lower.includes("black")) return 900;
  return 400;
}

function detectFormat(
  ext: string
): "woff2" | "woff" | "truetype" | "opentype" | null {
  if (ext === ".woff2") return "woff2";
  if (ext === ".woff") return "woff";
  if (ext === ".ttf") return "truetype";
  if (ext === ".otf") return "opentype";
  return null;
}

function normalizeFamilyName(relPath: string): string {
  const lower = relPath.toLowerCase();
  if (lower.includes("ador") || lower.includes("noirrit")) {
    return "Li Ador Noirrit";
  }
  if (lower.includes("galada")) {
    return "Galada";
  }
  if (lower.includes("nikosh")) {
    return "Nikosh";
  }
  if (lower.includes("shohid") || lower.includes("tahmid")) {
    return "ShohidTahmidTamin";
  }
  if (lower.includes("hind")) {
    return "Hind Siliguri";
  }
  if (lower.includes("exo")) {
    return "Exo 2";
  }

  const base = path
    .basename(relPath, path.extname(relPath))
    .replace(/[-_]+(regular|bold|semibold|semi-bold|light|extralight|medium|italic|unicode|v2)$/i, "")
    .replace(/\s+(regular|bold|semibold|semi-bold|light|extralight|medium|italic|unicode|v2)$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();

  return base || "Custom Local Font";
}

function walkFontFiles(dir: string, acc: string[] = []): string[] {
  try {
    if (!fs.existsSync(dir)) return acc;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkFontFiles(fullPath, acc);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if ([".woff2", ".woff", ".ttf", ".otf"].includes(ext)) {
          acc.push(fullPath);
        }
      }
    }
  } catch {}
  return acc;
}

export function scanLocalFontFaces(): {
  faces: LocalFontFaceSpec[];
  families: LocalFontFamilyOption[];
} {
  const faces: LocalFontFaceSpec[] = [];
  const familyCounts = new Map<string, LocalFontFamilyOption>();

  for (const candidate of FONT_ROOT_CANDIDATES) {
    const files = walkFontFiles(candidate.root);
    for (const fullPath of files) {
      const rel = path.relative(candidate.root, fullPath).replace(/\\/g, "/");
      const lowerRel = rel.toLowerCase();

      // Skip special '১' glyph-only font & built-in app/fonts loaded via next/font
      if (
        lowerRel.includes("clear-bangla-one") ||
        lowerRel.startsWith("exo_2/") ||
        lowerRel.startsWith("hind_siliguri/") ||
        lowerRel.startsWith("li ador noirrit/")
      ) {
        continue;
      }
      // Skip legacy non-Unicode ANSI font variants when Unicode/normal exist
      if (lowerRel.includes("/ansi") || lowerRel.includes("ansi v")) continue;

      const ext = path.extname(fullPath).toLowerCase();
      const format = detectFormat(ext);
      if (!format) continue;

      const family = normalizeFamilyName(rel);
      const weight = detectWeightFromName(path.basename(fullPath));
      const style: "normal" | "italic" = lowerRel.includes("italic")
        ? "italic"
        : "normal";

      const url =
        candidate.id === "public_fonts"
          ? `/fonts/${rel.split("/").map(encodeURIComponent).join("/")}`
          : `/api/appearance/font-file?root=${candidate.id}&file=${encodeURIComponent(rel)}`;

      faces.push({
        id: `${candidate.id}:${rel}`,
        family,
        weight,
        style,
        url,
        format,
        fileName: path.basename(fullPath),
      });

      const famId = family.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const existing = familyCounts.get(family);
      if (existing) {
        existing.filesCount += 1;
      } else {
        familyCounts.set(family, {
          id: famId,
          label: `${family} (লোকাল ফন্ট ফোল্ডার)`,
          family,
          filesCount: 1,
        });
      }
    }
  }

  return {
    faces,
    families: Array.from(familyCounts.values()),
  };
}

export function resolveSafeFontFilePath(
  rootId: string,
  relFile: string
): { fullPath: string; contentType: string } | null {
  const candidate = FONT_ROOT_CANDIDATES.find((c) => c.id === rootId);
  if (!candidate) return null;

  const cleanRel = String(relFile || "").replace(/^[/\\]+/, "");
  const fullPath = path.resolve(candidate.root, cleanRel);
  const resolvedRoot = path.resolve(candidate.root);

  if (
    fullPath !== resolvedRoot &&
    !fullPath.startsWith(resolvedRoot + path.sep)
  ) {
    return null;
  }

  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    return null;
  }

  const ext = path.extname(fullPath).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
  };
  const contentType = mimeMap[ext];
  if (!contentType) return null;

  return { fullPath, contentType };
}

export async function getSiteAppearance(): Promise<SiteAppearanceSettings> {
  const saved = await getDbSetting<Partial<SiteAppearanceSettings> | null>(
    APPEARANCE_KEY,
    null
  );
  return sanitizeAppearanceSettings(saved || DEFAULT_APPEARANCE);
}

export async function saveSiteAppearance(
  next: Partial<SiteAppearanceSettings>
): Promise<SiteAppearanceSettings> {
  const merged = sanitizeAppearanceSettings({
    ...(await getSiteAppearance()),
    ...next,
    updatedAt: new Date().toISOString(),
  });
  await setDbSetting(APPEARANCE_KEY, merged);
  return merged;
}
