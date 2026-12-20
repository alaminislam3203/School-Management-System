import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import {
  getEffectiveEnv,
  getEffectiveEnvBatch,
  resolveAiApiAlertsByProvider,
} from "@/lib/envConfig";

export interface ChatSessionRecord {
  id: string;
  visitorName: string | null;
  visitorEmail: string | null;
  visitorPhone: string | null;
  visitorImage: string | null;
  visitorIp: string | null;
  status: string;
  mode: string;
  needsHuman: boolean;
  unreadAdmin: number;
  unreadVisitor: number;
  language: string;
  detectedInterest: string | null;
  pageUrl: string | null;
  lastMessage: string | null;
  lastMessageAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessageRecord {
  id: string;
  sessionId: string;
  sender: "visitor" | "ai" | "admin" | "system";
  senderName: string | null;
  senderImage: string | null;
  senderRole: string | null;
  content: string;
  metadata: unknown;
  createdAt: Date;
}

export interface AiChatConfig {
  geminiApiKey?: string;
  groqApiKey?: string;
  openaiApiKey?: string;
  preferredModel?: "auto" | "gemini" | "groq" | "openai";
  customInstructions?: string;
  autoReplyEnabled?: boolean;
}

// Memory fallback if DB briefly drops
const memorySessions = new Map<string, ChatSessionRecord>();
const memoryMessages = new Map<string, ChatMessageRecord[]>();
let tablesReady = false;
let cachedAiConfig: { data: AiChatConfig; ts: number } | null = null;
const AI_CONFIG_TTL_MS = 60_000;

const CHAT_RETENTION_MS = 24 * 60 * 60 * 1000; // Auto-delete AI & chat history after 1 day (24 hours)
const CHAT_ATTACHMENT_RETENTION_MS = 12 * 60 * 60 * 1000; // Auto-delete uploaded chat images/files after 12 hours
const CLEANUP_THROTTLE_MS = 5 * 60 * 1000;
let lastCleanupAt = 0;

function stripExpiredAttachmentsFromMsgs(
  msgs: ChatMessageRecord[]
): ChatMessageRecord[] {
  const cutoffMs = Date.now() - CHAT_ATTACHMENT_RETENTION_MS;
  return msgs.map((m) => {
    const meta =
      m.metadata && typeof m.metadata === "object"
        ? (m.metadata as Record<string, unknown>)
        : null;
    if (!meta || !Array.isArray(meta.attachments) || meta.attachments.length === 0) {
      return m;
    }
    const createdMs = new Date(m.createdAt).getTime();
    if (Number.isFinite(createdMs) && createdMs < cutoffMs) {
      const { attachments: _removed, ...restMeta } = meta;
      return {
        ...m,
        metadata: { ...restMeta, attachmentsExpired: true },
      };
    }
    return m;
  });
}

export async function ensureChatTables(): Promise<void> {
  if (tablesReady) return;
  try {
    await Promise.all([
      prisma.$queryRawUnsafe(`SELECT "id", "visitorImage", "visitorIp" FROM "ChatSession" LIMIT 1`),
      prisma.$queryRawUnsafe(`SELECT "id", "senderImage", "senderRole" FROM "ChatMessage" LIMIT 1`),
    ]);
    tablesReady = true;
    return;
  } catch {
    // Missing table or column — run idempotent schema sync below
  }
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "ChatSession" (
        "id" TEXT NOT NULL,
        "visitorName" TEXT,
        "visitorEmail" TEXT,
        "visitorPhone" TEXT,
        "status" TEXT NOT NULL DEFAULT 'active',
        "mode" TEXT NOT NULL DEFAULT 'ai',
        "needsHuman" BOOLEAN NOT NULL DEFAULT false,
        "unreadAdmin" INTEGER NOT NULL DEFAULT 0,
        "unreadVisitor" INTEGER NOT NULL DEFAULT 0,
        "language" TEXT NOT NULL DEFAULT 'bn',
        "detectedInterest" TEXT,
        "pageUrl" TEXT,
        "lastMessage" TEXT,
        "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "ChatSession_pkey" PRIMARY KEY ("id")
      );
    `);
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "ChatSession" ADD COLUMN IF NOT EXISTS "visitorImage" TEXT;`
    );
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "ChatSession" ADD COLUMN IF NOT EXISTS "visitorIp" TEXT;`
    );

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "ChatMessage" (
        "id" TEXT NOT NULL,
        "sessionId" TEXT NOT NULL,
        "sender" TEXT NOT NULL,
        "senderName" TEXT,
        "senderImage" TEXT,
        "senderRole" TEXT,
        "content" TEXT NOT NULL,
        "metadata" JSONB,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "ChatMessage_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "ChatSession"("id") ON DELETE CASCADE ON UPDATE CASCADE
      );
    `);
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "ChatMessage" ADD COLUMN IF NOT EXISTS "senderName" TEXT;`
    );
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "ChatMessage" ADD COLUMN IF NOT EXISTS "senderImage" TEXT;`
    );
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "ChatMessage" ADD COLUMN IF NOT EXISTS "senderRole" TEXT;`
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "ChatMessage_sessionId_createdAt_idx" ON "ChatMessage"("sessionId", "createdAt");`
    );

    tablesReady = true;
  } catch (err) {
    console.warn("[ChatStore] ensureChatTables warning:", err);
  }
}

export async function cleanupExpiredChatSessions(): Promise<void> {
  const now = Date.now();
  if (now - lastCleanupAt < CLEANUP_THROTTLE_MS) return;
  lastCleanupAt = now;

  const cutoff = new Date(now - CHAT_RETENTION_MS);
  const attachmentCutoff = new Date(now - CHAT_ATTACHMENT_RETENTION_MS);

  // Clean in-memory fallback sessions, 12h expired attachments, & messages older than 1 day
  for (const [id, msgs] of Array.from(memoryMessages.entries())) {
    const freshMsgs = stripExpiredAttachmentsFromMsgs(
      msgs.filter((m) => new Date(m.createdAt) >= cutoff)
    );
    if (freshMsgs.length === 0) {
      memoryMessages.delete(id);
    } else {
      memoryMessages.set(id, freshMsgs);
    }
  }

  for (const [id, s] of Array.from(memorySessions.entries())) {
    if (new Date(s.lastMessageAt) < cutoff) {
      memorySessions.delete(id);
      memoryMessages.delete(id);
    }
  }

  try {
    await ensureChatTables();
    await prisma.$executeRaw`
      UPDATE "ChatMessage"
      SET "metadata" = ("metadata"::jsonb - 'attachments') || '{"attachmentsExpired":true}'::jsonb
      WHERE "createdAt" < ${attachmentCutoff}
        AND "metadata" IS NOT NULL
        AND ("metadata"::jsonb ? 'attachments')
    `;
    await prisma.$executeRaw`
      DELETE FROM "ChatMessage"
      WHERE "createdAt" < ${cutoff}
    `;
    await prisma.$executeRaw`
      DELETE FROM "ChatSession"
      WHERE "lastMessageAt" < ${cutoff}
    `;
  } catch {
    // Non-fatal
  }
}

export function extractLeadInfo(text = ""): {
  email?: string;
  phone?: string;
  name?: string;
  detectedInterest?: string;
} {
  const info: {
    email?: string;
    phone?: string;
    name?: string;
    detectedInterest?: string;
  } = {};

  const emailMatch = text.match(
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/
  );
  if (emailMatch) info.email = emailMatch[0];

  const phoneMatch = text.match(
    /(?:\+?880|0)?1[3-9]\d{8}|\+?\d{1,3}[\s-]?\d{3,4}[\s-]?\d{4,6}/
  );
  if (phoneMatch) {
    const cleaned = phoneMatch[0].replace(/[^\d+]/g, "");
    if (cleaned.length >= 10) info.phone = phoneMatch[0].trim();
  }

  const nameMatch = text.match(
    /(?:my name is|i am|i'm|this is|call me|amar nam|ami|আমার নাম|আমি)\s+([A-Za-z\u0980-\u09FF]{2,}(?:\s+[A-Za-z\u0980-\u09FF]{2,})?)/i
  );
  if (nameMatch) {
    const candidate = nameMatch[1].trim();
    const stopWords = new Set([
      "interested",
      "looking",
      "calling",
      "asking",
      "student",
      "here",
      "need",
      "want",
      "একজন",
    ]);
    if (!stopWords.has(candidate.toLowerCase())) {
      info.name = candidate;
    }
  }

  const t = text.toLowerCase();
  if (/hsc|11|12|একাদশ|দ্বাদশ|কলেজ|ict|physics|chemistry|higher math/i.test(t)) {
    info.detectedInterest = "HSC / College";
  } else if (/ssc|9|10|নবম|দশম|এসএসসি/i.test(t)) {
    info.detectedInterest = "SSC (Class 9-10)";
  } else if (/6|7|8|ষষ্ঠ|সপ্তম|অষ্টম|class\s*[678]/i.test(t)) {
    info.detectedInterest = "Class 6-8";
  } else if (/pdf|sheet|শিট|নোট|লেকচার/i.test(t)) {
    info.detectedInterest = "PDF Sheet / Notes";
  } else if (/mcq|quiz|কুইজ|পরীক্ষা|model test|মডেল টেস্ট/i.test(t)) {
    info.detectedInterest = "MCQ & Model Test";
  } else if (/result|রেজাল্ট|ফলাফল|marksheet|omr/i.test(t)) {
    info.detectedInterest = "Exam Results";
  } else if (/fee|ফি|payment|পেমেন্ট|bkash|nagad|ভর্তি|admission|batch|ব্যাচ/i.test(t)) {
    info.detectedInterest = "Admission & Fees";
  }

  return info;
}

export async function getOrCreateSession(
  sessionId?: string | null,
  defaults: {
    pageUrl?: string | null;
    language?: string;
    visitorName?: string | null;
    visitorEmail?: string | null;
    visitorPhone?: string | null;
    visitorImage?: string | null;
    visitorIp?: string | null;
  } = {}
): Promise<ChatSessionRecord> {
  await ensureChatTables();
  void cleanupExpiredChatSessions().catch(() => {});

  const id =
    sessionId && sessionId.length > 5 ? sessionId : `sn_${randomUUID()}`;
  const now = new Date();

  try {
    const existing = await prisma.$queryRaw<ChatSessionRecord[]>`
      SELECT * FROM "ChatSession" WHERE "id" = ${id} LIMIT 1
    `;
    if (existing.length > 0) {
      const cur = existing[0];
      const nextName = defaults.visitorName || cur.visitorName;
      const nextEmail = defaults.visitorEmail || cur.visitorEmail;
      const nextPhone = defaults.visitorPhone || cur.visitorPhone;
      const nextImage = defaults.visitorImage || cur.visitorImage;
      const nextIp = defaults.visitorIp || cur.visitorIp;
      const nextPage = defaults.pageUrl || cur.pageUrl;

      if (
        nextName !== cur.visitorName ||
        nextEmail !== cur.visitorEmail ||
        nextPhone !== cur.visitorPhone ||
        nextImage !== cur.visitorImage ||
        nextIp !== cur.visitorIp ||
        nextPage !== cur.pageUrl
      ) {
        await prisma.$executeRaw`
          UPDATE "ChatSession"
          SET
            "pageUrl" = ${nextPage},
            "visitorName" = ${nextName},
            "visitorEmail" = ${nextEmail},
            "visitorPhone" = ${nextPhone},
            "visitorImage" = ${nextImage},
            "visitorIp" = ${nextIp},
            "updatedAt" = ${now}
          WHERE "id" = ${id}
        `;
        cur.pageUrl = nextPage;
        cur.visitorName = nextName;
        cur.visitorEmail = nextEmail;
        cur.visitorPhone = nextPhone;
        cur.visitorImage = nextImage;
        cur.visitorIp = nextIp;
      }
      memorySessions.set(id, cur);
      return cur;
    }

    const inserted = await prisma.$queryRaw<ChatSessionRecord[]>`
      INSERT INTO "ChatSession" (
        "id", "visitorName", "visitorEmail", "visitorPhone", "visitorImage", "visitorIp",
        "status", "mode", "needsHuman", "unreadAdmin", "unreadVisitor",
        "language", "pageUrl", "lastMessageAt", "createdAt", "updatedAt"
      ) VALUES (
        ${id}, ${defaults.visitorName || null}, ${defaults.visitorEmail || null},
        ${defaults.visitorPhone || null}, ${defaults.visitorImage || null}, ${defaults.visitorIp || null},
        'active', 'ai', false, 0, 0,
        ${defaults.language || "bn"}, ${defaults.pageUrl || "/"},
        ${now}, ${now}, ${now}
      )
      ON CONFLICT ("id") DO UPDATE SET "updatedAt" = ${now}
      RETURNING *
    `;
    if (inserted.length > 0) {
      memorySessions.set(id, inserted[0]);
      return inserted[0];
    }
  } catch (err) {
    console.warn("[ChatStore] getOrCreateSession fallback:", err);
  }

  if (memorySessions.has(id)) return memorySessions.get(id)!;
  const fallback: ChatSessionRecord = {
    id,
    visitorName: defaults.visitorName || null,
    visitorEmail: defaults.visitorEmail || null,
    visitorPhone: defaults.visitorPhone || null,
    visitorImage: defaults.visitorImage || null,
    visitorIp: defaults.visitorIp || null,
    status: "active",
    mode: "ai",
    needsHuman: false,
    unreadAdmin: 0,
    unreadVisitor: 0,
    language: defaults.language || "bn",
    detectedInterest: null,
    pageUrl: defaults.pageUrl || "/",
    lastMessage: null,
    lastMessageAt: now,
    createdAt: now,
    updatedAt: now,
  };
  memorySessions.set(id, fallback);
  return fallback;
}

export async function addChatMessage({
  sessionId,
  sender,
  senderName = null,
  senderImage = null,
  senderRole = null,
  content,
  metadata = null,
  incrementAdminUnread = false,
  incrementVisitorUnread = false,
}: {
  sessionId: string;
  sender: "visitor" | "ai" | "admin" | "system";
  senderName?: string | null;
  senderImage?: string | null;
  senderRole?: string | null;
  content: string;
  metadata?: unknown;
  incrementAdminUnread?: boolean;
  incrementVisitorUnread?: boolean;
}): Promise<ChatMessageRecord> {
  await ensureChatTables();
  const msgId = `msg_${randomUUID()}`;
  const now = new Date();
  const metaJson = metadata ? JSON.stringify(metadata) : null;

  const fallbackMsg: ChatMessageRecord = {
    id: msgId,
    sessionId,
    sender,
    senderName,
    senderImage,
    senderRole,
    content,
    metadata,
    createdAt: now,
  };

  try {
    const adminInc = incrementAdminUnread ? 1 : 0;
    const visitorInc = incrementVisitorUnread ? 1 : 0;
    const truncated = content.slice(0, 140);
    const lead: ReturnType<typeof extractLeadInfo> =
      sender === "visitor" ? extractLeadInfo(content) : {};

    const [inserted] = await Promise.all([
      prisma.$queryRaw<ChatMessageRecord[]>`
        INSERT INTO "ChatMessage" (
          "id", "sessionId", "sender", "senderName", "senderImage", "senderRole", "content", "metadata", "createdAt"
        ) VALUES (
          ${msgId}, ${sessionId}, ${sender}, ${senderName}, ${senderImage}, ${senderRole}, ${content}, ${metaJson}::jsonb, ${now}
        )
        RETURNING *
      `,
      prisma.$executeRaw`
        UPDATE "ChatSession"
        SET
          "lastMessage" = ${truncated},
          "lastMessageAt" = ${now},
          "updatedAt" = ${now},
          "unreadAdmin" = "unreadAdmin" + ${adminInc},
          "unreadVisitor" = "unreadVisitor" + ${visitorInc},
          "visitorName" = COALESCE(NULLIF(${lead.name || ""}, ''), "visitorName"),
          "visitorEmail" = COALESCE(NULLIF(${lead.email || ""}, ''), "visitorEmail"),
          "visitorPhone" = COALESCE(NULLIF(${lead.phone || ""}, ''), "visitorPhone"),
          "detectedInterest" = COALESCE(NULLIF(${lead.detectedInterest || ""}, ''), "detectedInterest")
        WHERE "id" = ${sessionId}
      `,
    ]);

    const arr = memoryMessages.get(sessionId) || [];
    arr.push(inserted[0] || fallbackMsg);
    memoryMessages.set(sessionId, arr);

    return inserted[0] || fallbackMsg;
  } catch (err) {
    console.warn("[ChatStore] addChatMessage fallback:", err);
    const arr = memoryMessages.get(sessionId) || [];
    arr.push(fallbackMsg);
    memoryMessages.set(sessionId, arr);
    const s = memorySessions.get(sessionId);
    if (s) {
      s.lastMessage = content.slice(0, 140);
      s.lastMessageAt = now;
      if (incrementAdminUnread) s.unreadAdmin += 1;
      if (incrementVisitorUnread) s.unreadVisitor += 1;
    }
    return fallbackMsg;
  }
}

export async function updateVisitorChatMessage({
  sessionId,
  messageId,
  action,
  content,
}: {
  sessionId: string;
  messageId: string;
  action: "edit" | "remove_for_me" | "unsend";
  content?: string;
}): Promise<ChatMessageRecord | null> {
  await ensureChatTables();
  const cleanContent = (content || "").trim();

  // Update in-memory fallback if present
  const memList = memoryMessages.get(sessionId);
  if (memList) {
    const idx = memList.findIndex(
      (m) => m.id === messageId && m.sender === "visitor"
    );
    if (idx >= 0) {
      const cur = memList[idx];
      const curMeta =
        cur.metadata && typeof cur.metadata === "object"
          ? (cur.metadata as Record<string, unknown>)
          : {};
      if (action === "edit" && cleanContent) {
        memList[idx] = {
          ...cur,
          content: cleanContent,
          metadata: { ...curMeta, edited: true },
        };
      } else if (action === "remove_for_me") {
        memList[idx] = {
          ...cur,
          metadata: { ...curMeta, hiddenForVisitor: true },
        };
      } else if (action === "unsend") {
        const nextMeta: Record<string, any> = { ...curMeta, unsent: true };
        delete nextMeta.attachments;
        memList[idx] = {
          ...cur,
          content: "আপনি একটি মেসেজ আনসেন্ড করেছেন",
          metadata: nextMeta,
        };
      }
    }
  }

  try {
    if (action === "edit") {
      if (!cleanContent) return null;
      const rows = await prisma.$queryRaw<ChatMessageRecord[]>`
        UPDATE "ChatMessage"
        SET
          "content" = ${cleanContent},
          "metadata" = COALESCE("metadata", '{}'::jsonb) || '{"edited":true}'::jsonb
        WHERE "id" = ${messageId}
          AND "sessionId" = ${sessionId}
          AND "sender" = 'visitor'
        RETURNING *
      `;
      return rows[0] || null;
    }

    if (action === "remove_for_me") {
      const rows = await prisma.$queryRaw<ChatMessageRecord[]>`
        UPDATE "ChatMessage"
        SET
          "metadata" = COALESCE("metadata", '{}'::jsonb) || '{"hiddenForVisitor":true}'::jsonb
        WHERE "id" = ${messageId}
          AND "sessionId" = ${sessionId}
          AND "sender" = 'visitor'
        RETURNING *
      `;
      return rows[0] || null;
    }

    if (action === "unsend") {
      const unsentText = "আপনি একটি মেসেজ আনসেন্ড করেছেন";
      const rows = await prisma.$queryRaw<ChatMessageRecord[]>`
        UPDATE "ChatMessage"
        SET
          "content" = ${unsentText},
          "metadata" = (COALESCE("metadata", '{}'::jsonb) - 'attachments') || '{"unsent":true}'::jsonb
        WHERE "id" = ${messageId}
          AND "sessionId" = ${sessionId}
          AND "sender" = 'visitor'
        RETURNING *
      `;
      return rows[0] || null;
    }

    return null;
  } catch (err) {
    console.warn("[ChatStore] updateVisitorChatMessage fallback:", err);
    return null;
  }
}

export async function getSessionMessages(
  sessionId: string
): Promise<ChatMessageRecord[]> {
  await ensureChatTables();
  void cleanupExpiredChatSessions().catch(() => {});
  const cutoff = new Date(Date.now() - CHAT_RETENTION_MS);
  try {
    const msgs = await prisma.$queryRaw<ChatMessageRecord[]>`
      SELECT * FROM "ChatMessage"
      WHERE "sessionId" = ${sessionId}
        AND "createdAt" >= ${cutoff}
      ORDER BY "createdAt" ASC
      LIMIT 120
    `;
    if (msgs.length > 0) return stripExpiredAttachmentsFromMsgs(msgs);
  } catch (err) {
    console.warn("[ChatStore] getSessionMessages fallback:", err);
  }
  return stripExpiredAttachmentsFromMsgs(
    (memoryMessages.get(sessionId) || []).filter(
      (m) => new Date(m.createdAt) >= cutoff
    )
  );
}

export async function listAllChatSessions(): Promise<ChatSessionRecord[]> {
  await ensureChatTables();
  void cleanupExpiredChatSessions().catch(() => {});
  try {
    const sessions = await prisma.$queryRaw<ChatSessionRecord[]>`
      SELECT * FROM "ChatSession"
      ORDER BY "needsHuman" DESC, "lastMessageAt" DESC
      LIMIT 150
    `;
    return sessions;
  } catch (err) {
    console.warn("[ChatStore] listAllChatSessions fallback:", err);
    return Array.from(memorySessions.values()).sort(
      (a, b) =>
        new Date(b.lastMessageAt).getTime() -
        new Date(a.lastMessageAt).getTime()
    );
  }
}

export async function updateSessionState(
  sessionId: string,
  data: {
    mode?: string;
    needsHuman?: boolean;
    unreadAdmin?: number;
    unreadVisitor?: number;
    status?: string;
    language?: string;
    visitorName?: string | null;
    visitorEmail?: string | null;
    visitorPhone?: string | null;
    detectedInterest?: string | null;
  }
): Promise<ChatSessionRecord | null> {
  await ensureChatTables();
  const now = new Date();
  try {
    const existing = await prisma.$queryRaw<ChatSessionRecord[]>`
      SELECT * FROM "ChatSession" WHERE "id" = ${sessionId} LIMIT 1
    `;
    if (existing.length === 0) return null;
    const cur = existing[0];

    const updated = await prisma.$queryRaw<ChatSessionRecord[]>`
      UPDATE "ChatSession"
      SET
        "mode" = ${data.mode ?? cur.mode},
        "needsHuman" = ${data.needsHuman ?? cur.needsHuman},
        "unreadAdmin" = ${data.unreadAdmin ?? cur.unreadAdmin},
        "unreadVisitor" = ${data.unreadVisitor ?? cur.unreadVisitor},
        "status" = ${data.status ?? cur.status},
        "language" = ${data.language ?? cur.language},
        "visitorName" = ${data.visitorName !== undefined ? data.visitorName : cur.visitorName},
        "visitorEmail" = ${data.visitorEmail !== undefined ? data.visitorEmail : cur.visitorEmail},
        "visitorPhone" = ${data.visitorPhone !== undefined ? data.visitorPhone : cur.visitorPhone},
        "detectedInterest" = ${data.detectedInterest !== undefined ? data.detectedInterest : cur.detectedInterest},
        "updatedAt" = ${now}
      WHERE "id" = ${sessionId}
      RETURNING *
    `;
    if (updated[0]) {
      memorySessions.set(sessionId, updated[0]);
      return updated[0];
    }
  } catch (err) {
    console.warn("[ChatStore] updateSessionState fallback:", err);
  }

  const s = memorySessions.get(sessionId);
  if (s) {
    Object.assign(s, data, { updatedAt: now });
    return s;
  }
  return null;
}

export async function deleteChatSession(sessionId: string): Promise<boolean> {
  await ensureChatTables();
  try {
    await prisma.$executeRaw`
      DELETE FROM "ChatSession" WHERE "id" = ${sessionId}
    `;
    memorySessions.delete(sessionId);
    memoryMessages.delete(sessionId);
    return true;
  } catch (err) {
    console.warn("[ChatStore] deleteChatSession error:", err);
    return false;
  }
}

const AI_ENV_KEYS = new Set([
  "GEMINI_API_KEY",
  "GOOGLE_GENERATIVE_AI_API_KEY",
  "GOOGLE_API_KEY",
  "GROQ_API_KEY",
  "OPENAI_API_KEY",
  "OPENROUTER_API_KEY",
]);

function readAiEnvFromDisk(): Record<string, string> {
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
        if (!AI_ENV_KEYS.has(key)) continue;
        let val = line.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1).trim();
        }
        if (val) {
          result[key] = val;
        }
      }
    }
  } catch {
    // Ignore disk read errors on edge/serverless runtimes
  }
  return result;
}

export function invalidateAiConfigCache() {
  cachedAiConfig = null;
}

export function getOpenRouterApiKey(): string {
  const fromProcess = (process.env.OPENROUTER_API_KEY || "").trim();
  if (fromProcess) return fromProcess;
  return (readAiEnvFromDisk().OPENROUTER_API_KEY || "").trim();
}

export async function getOpenRouterApiKeyAsync(): Promise<string> {
  return await getEffectiveEnv("OPENROUTER_API_KEY");
}

export async function getAiConfig(): Promise<AiChatConfig> {
  if (cachedAiConfig && Date.now() - cachedAiConfig.ts < AI_CONFIG_TTL_MS) {
    return cachedAiConfig.data;
  }

  const [diskEnv, effectiveBatch] = await Promise.all([
    Promise.resolve(readAiEnvFromDisk()),
    getEffectiveEnvBatch(["GEMINI_API_KEY", "GROQ_API_KEY", "OPENAI_API_KEY"]),
  ]);

  const defaults: AiChatConfig = {
    geminiApiKey: (
      effectiveBatch.GEMINI_API_KEY ||
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      diskEnv.GEMINI_API_KEY ||
      diskEnv.GOOGLE_GENERATIVE_AI_API_KEY ||
      diskEnv.GOOGLE_API_KEY ||
      ""
    ).trim(),
    groqApiKey: (
      effectiveBatch.GROQ_API_KEY ||
      process.env.GROQ_API_KEY ||
      diskEnv.GROQ_API_KEY ||
      ""
    ).trim(),
    openaiApiKey: (
      effectiveBatch.OPENAI_API_KEY ||
      process.env.OPENAI_API_KEY ||
      diskEnv.OPENAI_API_KEY ||
      ""
    ).trim(),
    preferredModel: "auto",
    customInstructions: "",
    autoReplyEnabled: true,
  };

  try {
    const row = await prisma.systemSetting.findUnique({
      where: { key: "ai_chat_config" },
    });
    if (row?.value) {
      const parsed = JSON.parse(row.value) as Partial<AiChatConfig>;
      const resolved: AiChatConfig = {
        geminiApiKey: effectiveBatch.GEMINI_API_KEY || parsed.geminiApiKey?.trim() || defaults.geminiApiKey,
        groqApiKey: effectiveBatch.GROQ_API_KEY || parsed.groqApiKey?.trim() || defaults.groqApiKey,
        openaiApiKey: effectiveBatch.OPENAI_API_KEY || parsed.openaiApiKey?.trim() || defaults.openaiApiKey,
        preferredModel: parsed.preferredModel || "auto",
        customInstructions: parsed.customInstructions || "",
        autoReplyEnabled: parsed.autoReplyEnabled !== false,
      };
      cachedAiConfig = { data: resolved, ts: Date.now() };
      return resolved;
    }
  } catch {
    // Fallback to env defaults
  }
  cachedAiConfig = { data: defaults, ts: Date.now() };
  return defaults;
}

export async function saveAiConfig(
  config: Partial<AiChatConfig>
): Promise<AiChatConfig> {
  const current = await getAiConfig();
  const nextConfig: AiChatConfig = {
    geminiApiKey:
      config.geminiApiKey !== undefined
        ? config.geminiApiKey.trim()
        : current.geminiApiKey || "",
    groqApiKey:
      config.groqApiKey !== undefined
        ? config.groqApiKey.trim()
        : current.groqApiKey || "",
    openaiApiKey:
      config.openaiApiKey !== undefined
        ? config.openaiApiKey.trim()
        : current.openaiApiKey || "",
    preferredModel: config.preferredModel || current.preferredModel || "auto",
    customInstructions:
      config.customInstructions !== undefined
        ? config.customInstructions
        : current.customInstructions || "",
    autoReplyEnabled:
      config.autoReplyEnabled !== undefined
        ? Boolean(config.autoReplyEnabled)
        : current.autoReplyEnabled !== false,
  };

  try {
    await prisma.systemSetting.upsert({
      where: { key: "ai_chat_config" },
      update: { value: JSON.stringify(nextConfig) },
      create: { key: "ai_chat_config", value: JSON.stringify(nextConfig) },
    });
    cachedAiConfig = { data: nextConfig, ts: Date.now() };
    if (config.geminiApiKey?.trim()) {
      await resolveAiApiAlertsByProvider("gemini");
    }
    if (config.groqApiKey?.trim()) {
      await resolveAiApiAlertsByProvider("groq");
    }
    if (config.openaiApiKey?.trim()) {
      await resolveAiApiAlertsByProvider("openai");
    }
  } catch (err) {
    console.warn("[ChatStore] saveAiConfig DB warning:", err);
  }
  return nextConfig;
}
