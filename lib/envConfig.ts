import fs from "fs";
import path from "path";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";

export type EnvGroupId = "ai" | "email" | "sms" | "storage";

export interface ManagedEnvKeyDef {
  key: string;
  label: string;
  group: EnvGroupId;
  secret: boolean;
  placeholder: string;
  helper?: string;
}

export const MANAGED_ENV_KEYS: ManagedEnvKeyDef[] = [
  // AI Chatbot & Voice
  {
    key: "GEMINI_API_KEY",
    label: "Google Gemini API Key",
    group: "ai",
    secret: true,
    placeholder: "AIzaSy...",
    helper: "ফ্রি এবং ভিশন/বাংলা চ্যাটের জন্য প্রধান AI Key",
  },
  {
    key: "GROQ_API_KEY",
    label: "Groq API Key (Llama 3.3)",
    group: "ai",
    secret: true,
    placeholder: "gsk_...",
    helper: "দ্রুতগতির টেক্সট ও ভয়েস চ্যাট ব্যাকআপ Key",
  },
  {
    key: "OPENAI_API_KEY",
    label: "OpenAI API Key",
    group: "ai",
    secret: true,
    placeholder: "sk-...",
    helper: "GPT-4o / GPT-4o-mini মডেল ব্যাকআপ",
  },
  {
    key: "OPENROUTER_API_KEY",
    label: "OpenRouter API Key",
    group: "ai",
    secret: true,
    placeholder: "sk-or-v1-...",
    helper: "অতিরিক্ত ফ্রি/ব্যাকআপ LLM রাউটিং",
  },

  // Email & SMTP
  {
    key: "GMAIL_USER",
    label: "Gmail SMTP User",
    group: "email",
    secret: false,
    placeholder: "your-email@gmail.com",
  },
  {
    key: "GMAIL_PASS",
    label: "Gmail App Password",
    group: "email",
    secret: true,
    placeholder: "16-character App Password",
  },
  {
    key: "RESEND_API_KEY",
    label: "Resend API Key",
    group: "email",
    secret: true,
    placeholder: "re_...",
  },
  {
    key: "RESEND_FROM_EMAIL",
    label: "Resend From Email",
    group: "email",
    secret: false,
    placeholder: "Nilphamari Cadet Academy <onboarding@resend.dev>",
  },

  // SMS Gateway
  {
    key: "BULKSMSBD_API_KEY",
    label: "BulkSMSBD API Key",
    group: "sms",
    secret: true,
    placeholder: "BulkSMSBD API Key",
  },
  {
    key: "BULKSMSBD_SENDER_ID",
    label: "BulkSMSBD Sender ID",
    group: "sms",
    secret: false,
    placeholder: "880961761...",
  },
  {
    key: "BULKSMSBD_API_URL",
    label: "BulkSMSBD API URL",
    group: "sms",
    secret: false,
    placeholder: "http://bulksmsbd.net/api/smsapi",
  },

  // Cloud Storage
  {
    key: "CLOUDINARY_CLOUD_NAME",
    label: "Cloudinary Cloud Name",
    group: "storage",
    secret: false,
    placeholder: "cloud-name",
  },
  {
    key: "CLOUDINARY_API_KEY",
    label: "Cloudinary API Key",
    group: "storage",
    secret: true,
    placeholder: "123456789012345",
  },
  {
    key: "CLOUDINARY_API_SECRET",
    label: "Cloudinary API Secret",
    group: "storage",
    secret: true,
    placeholder: "Cloudinary Secret",
  },
  {
    key: "GOOGLE_DRIVE_CLIENT_ID",
    label: "Google Drive Client ID",
    group: "storage",
    secret: false,
    placeholder: "xxxx.apps.googleusercontent.com",
  },
  {
    key: "GOOGLE_DRIVE_CLIENT_SECRET",
    label: "Google Drive Client Secret",
    group: "storage",
    secret: true,
    placeholder: "GOCSPX-...",
  },
  {
    key: "GOOGLE_DRIVE_REFRESH_TOKEN",
    label: "Google Drive Refresh Token",
    group: "storage",
    secret: true,
    placeholder: "1//...",
  },
  {
    key: "GOOGLE_DRIVE_FOLDER_ID",
    label: "Google Drive Folder ID",
    group: "storage",
    secret: false,
    placeholder: "Drive Folder ID",
  },
];

const MANAGED_KEY_SET = new Set(MANAGED_ENV_KEYS.map((k) => k.key));
const ENV_OVERRIDES_DB_KEY = "admin_env_overrides";
const AI_ALERTS_DB_KEY = "ai_api_alerts";

let cachedOverrides: { data: Record<string, string>; ts: number } | null = null;
const OVERRIDES_TTL_MS = 15_000;

export function invalidateEnvOverridesCache() {
  cachedOverrides = null;
}

function readLocalEnvFileMap(): Record<string, string> {
  const result: Record<string, string> = {};
  try {
    const cwd = process.cwd();
    const files = [".env", ".env.production", ".env.local", ".env.production.local"];
    for (const file of files) {
      const fullPath = path.join(cwd, file);
      if (!fs.existsSync(fullPath)) continue;
      const content = fs.readFileSync(fullPath, "utf8");
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const eqIdx = line.indexOf("=");
        if (eqIdx <= 0) continue;
        const key = line.slice(0, eqIdx).trim();
        if (!MANAGED_KEY_SET.has(key)) continue;
        let val = line.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1).trim();
        }
        if (val) result[key] = val;
      }
    }
  } catch {
    // Ignore on read-only serverless filesystems
  }
  return result;
}

export async function getAdminEnvOverrides(): Promise<Record<string, string>> {
  if (cachedOverrides && Date.now() - cachedOverrides.ts < OVERRIDES_TTL_MS) {
    return cachedOverrides.data;
  }
  try {
    const data = await getDbSetting<Record<string, string>>(ENV_OVERRIDES_DB_KEY, {});
    const clean: Record<string, string> = {};
    if (data && typeof data === "object") {
      for (const [k, v] of Object.entries(data)) {
        if (MANAGED_KEY_SET.has(k) && typeof v === "string" && v.trim()) {
          clean[k] = v.trim();
        }
      }
    }
    cachedOverrides = { data: clean, ts: Date.now() };
    return clean;
  } catch {
    return {};
  }
}

export async function getEffectiveEnv(key: string): Promise<string> {
  const overrides = await getAdminEnvOverrides();
  if (overrides[key]) return overrides[key];
  const fromProcess = (process.env[key] || "").trim();
  if (fromProcess) return fromProcess;
  const fromDisk = readLocalEnvFileMap()[key];
  return (fromDisk || "").trim();
}

export async function getEffectiveEnvBatch(
  keys: string[]
): Promise<Record<string, string>> {
  const overrides = await getAdminEnvOverrides();
  const disk = readLocalEnvFileMap();
  const out: Record<string, string> = {};
  for (const key of keys) {
    out[key] = (
      overrides[key] ||
      process.env[key] ||
      disk[key] ||
      ""
    ).trim();
  }
  return out;
}

function maskEnvValue(val: string, secret: boolean): string {
  const trimmed = val.trim();
  if (!trimmed) return "";
  if (!secret) return trimmed;
  if (trimmed.length <= 8) return "••••••••";
  return `${trimmed.slice(0, 5)}••••${trimmed.slice(-4)}`;
}

export interface AdminEnvStatusItem {
  key: string;
  label: string;
  group: EnvGroupId;
  secret: boolean;
  placeholder: string;
  helper?: string;
  isConfigured: boolean;
  source: "admin_db" | "env" | "none";
  maskedValue: string;
}

export async function getAdminEnvStatusList(): Promise<AdminEnvStatusItem[]> {
  const overrides = await getAdminEnvOverrides();
  const disk = readLocalEnvFileMap();

  return MANAGED_ENV_KEYS.map((def) => {
    const dbVal = overrides[def.key] || "";
    const envVal = (process.env[def.key] || disk[def.key] || "").trim();
    const effective = dbVal || envVal;
    const isPlaceholder =
      effective.includes("your-cloudinary") ||
      effective.includes("your-gmail") ||
      effective.includes("123456789_your_resend");
    const valid = Boolean(effective) && !isPlaceholder;

    return {
      ...def,
      isConfigured: valid,
      source: dbVal ? "admin_db" : envVal ? "env" : "none",
      maskedValue: valid ? maskEnvValue(effective, def.secret) : "",
    };
  });
}

function trySyncLocalDotEnv(updates: Record<string, string>): boolean {
  try {
    if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
      return false;
    }
    const envPath = path.join(process.cwd(), ".env");
    if (!fs.existsSync(envPath)) return false;

    const raw = fs.readFileSync(envPath, "utf8");
    const lines = raw.split(/\r?\n/);
    const seen = new Set<string>();

    const nextLines = lines.map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx <= 0) return line;
      const k = trimmed.slice(0, eqIdx).trim();
      if (Object.prototype.hasOwnProperty.call(updates, k)) {
        seen.add(k);
        const safeVal = updates[k].replace(/"/g, '\\"');
        return `${k}="${safeVal}"`;
      }
      return line;
    });

    for (const [k, v] of Object.entries(updates)) {
      if (!seen.has(k) && v) {
        const safeVal = v.replace(/"/g, '\\"');
        nextLines.push(`${k}="${safeVal}"`);
      }
    }

    fs.writeFileSync(envPath, nextLines.join("\n"), "utf8");
    return true;
  } catch {
    return false;
  }
}

export async function saveAdminEnvOverrides(
  updates: Record<string, string>,
  options?: { syncLocalEnv?: boolean }
): Promise<{
  success: boolean;
  syncedLocalEnv: boolean;
  updatedKeys: string[];
}> {
  const current = await getAdminEnvOverrides();
  const next: Record<string, string> = { ...current };
  const localUpdates: Record<string, string> = {};
  const updatedKeys: string[] = [];

  for (const [rawKey, rawVal] of Object.entries(updates)) {
    const key = rawKey.trim();
    if (!MANAGED_KEY_SET.has(key) || typeof rawVal !== "string") continue;
    const val = rawVal.trim();
    if (val === "__CLEAR__") {
      delete next[key];
      updatedKeys.push(key);
    } else if (val) {
      next[key] = val;
      process.env[key] = val;
      localUpdates[key] = val;
      updatedKeys.push(key);
    }
  }

  const saved = await setDbSetting(ENV_OVERRIDES_DB_KEY, next);
  invalidateEnvOverridesCache();

  // Auto-resolve AI alerts for updated AI keys
  const aiKeyToProvider: Record<string, AiAlertProvider> = {
    GEMINI_API_KEY: "gemini",
    GROQ_API_KEY: "groq",
    OPENAI_API_KEY: "openai",
    OPENROUTER_API_KEY: "openrouter",
  };
  for (const k of updatedKeys) {
    const prov = aiKeyToProvider[k];
    if (prov && next[k]) {
      await resolveAiApiAlertsByProvider(prov);
    }
  }

  let syncedLocalEnv = false;
  if (options?.syncLocalEnv && Object.keys(localUpdates).length > 0) {
    syncedLocalEnv = trySyncLocalDotEnv(localUpdates);
  }

  return {
    success: saved,
    syncedLocalEnv,
    updatedKeys,
  };
}

// ─────────────────────────────────────────────────────────────
// 🚨 AI API LIMIT / QUOTA ALERTS FOR ADMIN PANEL
// ─────────────────────────────────────────────────────────────

export type AiAlertProvider =
  | "gemini"
  | "groq"
  | "openai"
  | "openrouter"
  | "all";

export type AiAlertType = "quota_exceeded" | "invalid_key" | "rate_limit" | "error";

export interface AiApiAlertItem {
  id: string;
  provider: AiAlertProvider;
  type: AiAlertType;
  statusCode?: number;
  message: string;
  technicalDetail: string;
  sampleQuery?: string;
  count: number;
  resolved: boolean;
  createdAt: string;
  lastOccurredAt: string;
}

const alertThrottleMap = new Map<string, number>();
const ALERT_THROTTLE_MS = 90_000;

const PROVIDER_LABELS: Record<AiAlertProvider, string> = {
  gemini: "Google Gemini",
  groq: "Groq (Llama)",
  openai: "OpenAI",
  openrouter: "OpenRouter",
  all: "সকল AI প্রোভাইডার",
};

export async function getAiApiAlerts(): Promise<AiApiAlertItem[]> {
  try {
    const rows = await getDbSetting<AiApiAlertItem[]>(AI_ALERTS_DB_KEY, []);
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export async function recordAiApiAlert(params: {
  provider: AiAlertProvider;
  statusCode?: number;
  reason?: string;
  sampleQuery?: string;
}): Promise<void> {
  try {
    const reason = (params.reason || "").trim();
    const statusCode = params.statusCode;

    let type: AiAlertType = "error";
    if (
      statusCode === 429 ||
      /quota|limit|exhausted|billing|insufficient_quota|RESOURCE_EXHAUSTED|rate_limit/i.test(
        reason
      )
    ) {
      type = "quota_exceeded";
    } else if (statusCode === 401 || statusCode === 403 || /invalid|unauthorized|forbidden|api_key/i.test(reason)) {
      type = "invalid_key";
    }

    const throttleKey = `${params.provider}:${type}`;
    const lastTs = alertThrottleMap.get(throttleKey) || 0;
    if (Date.now() - lastTs < ALERT_THROTTLE_MS) {
      return;
    }
    alertThrottleMap.set(throttleKey, Date.now());

    const label = PROVIDER_LABELS[params.provider] || params.provider;
    let message = "";
    if (type === "quota_exceeded") {
      message = `${label} API Key-এর লিমিট বা ফ্রি কোটা শেষ হয়ে গেছে${statusCode ? ` (HTTP ${statusCode})` : ""}। ভিজিটরদের কোনো এরর দেখানো হয়নি—দ্রুত নতুন API Key সেট করুন।`;
    } else if (type === "invalid_key") {
      message = `${label} API Key সঠিক নয় বা বাতিল হয়ে গেছে${statusCode ? ` (HTTP ${statusCode})` : ""}। অনুগ্রহ করে নতুন API Key আপডেট করুন।`;
    } else {
      message = `${label} API থেকে রেসপন্স পাওয়া যায়নি (${reason || "Unknown error"})।`;
    }

    const nowIso = new Date().toISOString();
    const existing = await getAiApiAlerts();
    const matchIdx = existing.findIndex(
      (a) => !a.resolved && a.provider === params.provider && a.type === type
    );

    if (matchIdx >= 0) {
      const cur = existing[matchIdx];
      existing[matchIdx] = {
        ...cur,
        statusCode: statusCode || cur.statusCode,
        technicalDetail: reason || cur.technicalDetail,
        sampleQuery: params.sampleQuery?.slice(0, 120) || cur.sampleQuery,
        count: (cur.count || 1) + 1,
        lastOccurredAt: nowIso,
      };
    } else {
      existing.unshift({
        id: `aialert_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        provider: params.provider,
        type,
        statusCode,
        message,
        technicalDetail: reason.slice(0, 240),
        sampleQuery: params.sampleQuery?.slice(0, 120),
        count: 1,
        resolved: false,
        createdAt: nowIso,
        lastOccurredAt: nowIso,
      });
    }

    await setDbSetting(AI_ALERTS_DB_KEY, existing.slice(0, 30));
  } catch (err) {
    console.error("[recordAiApiAlert] error:", err);
  }
}

export async function resolveAiApiAlert(alertId?: string): Promise<void> {
  try {
    const existing = await getAiApiAlerts();
    const updated = existing.map((a) =>
      !alertId || a.id === alertId ? { ...a, resolved: true } : a
    );
    await setDbSetting(AI_ALERTS_DB_KEY, updated);
  } catch (err) {
    console.error("[resolveAiApiAlert] error:", err);
  }
}

export async function resolveAiApiAlertsByProvider(
  provider: AiAlertProvider
): Promise<void> {
  try {
    const existing = await getAiApiAlerts();
    const updated = existing.map((a) =>
      a.provider === provider || a.provider === "all"
        ? { ...a, resolved: true }
        : a
    );
    await setDbSetting(AI_ALERTS_DB_KEY, updated);
  } catch (err) {
    console.error("[resolveAiApiAlertsByProvider] error:", err);
  }
}

export async function clearResolvedAiApiAlerts(): Promise<void> {
  try {
    const existing = await getAiApiAlerts();
    const activeOnly = existing.filter((a) => !a.resolved);
    await setDbSetting(AI_ALERTS_DB_KEY, activeOnly);
  } catch (err) {
    console.error("[clearResolvedAiApiAlerts] error:", err);
  }
}
