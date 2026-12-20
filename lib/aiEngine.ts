import { prisma } from "@/lib/prisma";
import {
  getAiConfig,
  getOpenRouterApiKeyAsync,
  type ChatMessageRecord,
} from "@/lib/chatStore";
import { recordAiApiAlert } from "@/lib/envConfig";
import { DEFAULT_COURSES, type CourseItem } from "@/lib/defaultCourses";
import { DEFAULT_LANDING_CONTENT } from "@/lib/defaultLandingContent";
import {
  DEFAULT_QUIZ_PRICES,
  DEFAULT_QUIZ_PACKAGES,
} from "@/lib/defaultQuizData";
import { NCTB_CLASSES, NCTB_SUBJECT_DATABASE } from "@/lib/nctbSubjects";
import fs from "fs";
import path from "path";

const SITE_NAME = "নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)";
const CONTACT_PHONE = "01723464173";
const WHATSAPP_NUM = "8801723464173";
const CONTACT_EMAIL = "ncasn2019@gmail.com";
const LOCATION = "আনন্দবাবুর পুল, নীলফামারী সদর, নীলফামারী";
const DIRECTOR = "মোঃ সুজন হোসেন  (প্রতিষ্ঠাতা ও পরিচালক)";

export interface ChatActionButton {
  label: string;
  href: string;
}

export interface ChatAttachmentInput {
  id?: string;
  kind: "image" | "file";
  name: string;
  mimeType: string;
  dataUrl: string;
  textPreview?: string;
}

export interface AiEngineResponse {
  reply: string;
  provider: string;
  suggestions: string[];
  actions: ChatActionButton[];
  language: string;
}

interface PdfRow {
  title: string;
  classGrade: number;
  subject: string;
  isFree: boolean;
  price: number;
}

interface VideoRow {
  title: string;
  classGrade: number;
  subject: string;
}

interface NoticeRow {
  title: string;
  categoryLabel?: string | null;
  date?: string | null;
  summary?: string | null;
  content?: string | null;
  targetClass?: string | null;
}

interface AchieverRow {
  name: string;
  classLabel?: string | null;
  achievement: string;
  institution?: string | null;
  year?: string | null;
}

interface LiveKnowledgeSnapshot {
  pdfs: PdfRow[];
  videos: VideoRow[];
  courses: CourseItem[];
  notices: NoticeRow[];
  achievers: AchieverRow[];
  quizPackages: Array<{ title: string; price: number; originalPrice?: number }>;
  quizPrices: { subjectPrice: number; chapterPrice: number; hscPrice: number };
  customExams: Array<{ title: string; classGrade?: number; subject?: string }>;
  faqs: Array<{ question: string; answer: string }>;
  stats: Array<{ label: string; value: string }>;
  promptSummary: string;
  fetchedAt: number;
}

let cachedKnowledge: LiveKnowledgeSnapshot | null = null;
const KNOWLEDGE_TTL_MS = 60_000;

function readCoursesSync(): CourseItem[] {
  try {
    const file = path.join(process.cwd(), "data", "courses.json");
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, "utf-8"));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to default courses
  }
  return DEFAULT_COURSES;
}

export async function getLiveKnowledge(): Promise<LiveKnowledgeSnapshot> {
  if (
    cachedKnowledge &&
    Date.now() - cachedKnowledge.fetchedAt < KNOWLEDGE_TTL_MS
  ) {
    return cachedKnowledge;
  }

  const [pdfs, videos, settingsRows, notices, achievers] = await Promise.all([
    prisma.pdfMaterial
      .findMany({
        take: 40,
        orderBy: { createdAt: "desc" },
        select: {
          title: true,
          classGrade: true,
          subject: true,
          isFree: true,
          price: true,
        },
      })
      .catch(() => [] as PdfRow[]),
    prisma.videoLesson
      .findMany({
        take: 25,
        orderBy: { createdAt: "desc" },
        select: {
          title: true,
          classGrade: true,
          subject: true,
        },
      })
      .catch(() => [] as VideoRow[]),
    prisma.systemSetting
      .findMany({
        where: {
          key: {
            in: [
              "landing_content",
              "quiz_prices",
              "quiz_packages",
              "custom_exams",
            ],
          },
        },
      })
      .catch(() => []),
    prisma
      .$queryRawUnsafe<
        NoticeRow[]
      >(`SELECT "title", "categoryLabel", "date", "summary", "content", "targetClass" FROM "Notice" ORDER BY "isPinned" DESC, "createdAt" DESC LIMIT 8`)
      .catch(() => [] as NoticeRow[]),
    Promise.resolve([] as AchieverRow[]),
  ]);

  const settingsMap = new Map<string, string>();
  for (const row of settingsRows) {
    settingsMap.set(row.key, row.value);
  }

  const parseSetting = <T>(key: string, fallback: T): T => {
    try {
      const raw = settingsMap.get(key);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      // Ignore malformed JSON
    }
    return fallback;
  };

  const landing = parseSetting("landing_content", DEFAULT_LANDING_CONTENT);
  const rawPackages = parseSetting("quiz_packages", DEFAULT_QUIZ_PACKAGES);
  const rawPrices = parseSetting("quiz_prices", DEFAULT_QUIZ_PRICES);
  const customExams = parseSetting<
    Array<{ title: string; classGrade?: number; subject?: string }>
  >("custom_exams", []);

  const courses = readCoursesSync();
  const faqs = Array.isArray(landing?.faqs)
    ? landing.faqs
    : DEFAULT_LANDING_CONTENT.faqs;
  const stats = Array.isArray(landing?.stats)
    ? landing.stats
    : DEFAULT_LANDING_CONTENT.stats;

  const quizPackages = Array.isArray(rawPackages)
    ? rawPackages.map((p) => ({
        title: String((p as { title?: string }).title || "Quiz Package"),
        price: Number((p as { price?: number }).price || 50),
        originalPrice: Number(
          (p as { originalPrice?: number }).originalPrice || 0,
        ),
      }))
    : DEFAULT_QUIZ_PACKAGES.map((p) => ({
        title: p.title,
        price: p.price,
        originalPrice: p.originalPrice,
      }));

  const quizPrices = {
    subjectPrice: Number(
      (rawPrices as { subjectPrice?: number }).subjectPrice || 50,
    ),
    chapterPrice: Number(
      (rawPrices as { chapterPrice?: number }).chapterPrice || 30,
    ),
    hscPrice: Number(
      (rawPrices as { classes?: Record<string, number> }).classes?.["11"] || 60,
    ),
  };

  const courseLines = courses
    .slice(0, 12)
    .map(
      (c) =>
        `- ${c.title} [${c.category}] | Fee: ${c.price}${
          c.originalPrice ? ` (was ${c.originalPrice})` : ""
        } | Duration: ${c.duration} | Status: ${
          c.status === "closed" ? "Admission Closed" : "Admission Open"
        }`,
    )
    .join("\n");

  const pdfLines =
    pdfs.length > 0
      ? pdfs
          .slice(0, 15)
          .map(
            (p) =>
              `- Class ${p.classGrade} (${p.subject}): ${p.title} [${
                p.isFree ? "Free" : `৳${p.price}`
              }]`,
          )
          .join("\n")
      : "- Class 4–12 chapter-wise free & paid PDF sheets available in PDF Sheets section.";

  const noticeLines =
    notices.length > 0
      ? notices
          .slice(0, 5)
          .map(
            (n) =>
              `- ${n.title} (${n.date || "Recent"}): ${
                n.summary || n.content?.slice(0, 90) || ""
              }`,
          )
          .join("\n")
      : "- Latest notices available on the Notice Board.";

  const videoLines =
    videos.length > 0
      ? videos
          .slice(0, 8)
          .map((v) => `- Class ${v.classGrade} (${v.subject}): ${v.title}`)
          .join("\n")
      : "- Video lessons for Class 4–12 on Nilphamari Cadet Academy.";

  const promptSummary = `
PLATFORM STATISTICS:
${stats.map((s) => `- ${s.label}: ${s.value}`).join("\n")}

LIVE COURSES IN PLATFORM (${courses.length} total):
${courseLines}

LIVE PDF STUDY SHEETS (${pdfs.length} loaded):
${pdfLines}

QUIZ & MODEL TEST PRICING:
- Single Subject Package: ৳${quizPrices.subjectPrice} | Chapter Test: ৳${quizPrices.chapterPrice}
- Packages: ${quizPackages.map((p) => `${p.title} (৳${p.price})`).join(", ")}
- Free 5-question model tests available for Classes 4–12

LATEST NOTICES:
${noticeLines}

VIDEO LESSONS:
${videoLines}

TEACHER PORTAL & TOOLS:
- Teacher Portal: 3-month (90 days) free trial after approval, NCTB Question Studio (Class 4–12), Smartboard presentation, Printable OMR Generator (20–100 questions) & Camera/Image OMR Evaluator, PDF Protect/Watermark & PDF to Booklet tools.

SHIKKHA NOVA SHOP (ONLINE STORE):
- Official Shop URL: https://shop.shikkhanova.com
- Available items: Academic books, handwritten notes, stationery, scientific calculators, geometry kits, and study gadgets with nationwide home delivery. If a user asks to buy books, stationery, or educational accessories, share the link https://shop.shikkhanova.com.
`;

  cachedKnowledge = {
    pdfs,
    videos,
    courses,
    notices,
    achievers,
    quizPackages,
    quizPrices,
    customExams,
    faqs,
    stats: stats.map((s) => ({ label: s.label, value: String(s.value) })),
    promptSummary,
    fetchedAt: Date.now(),
  };

  return cachedKnowledge!;
}

export function detectLanguage(text = ""): "bn" | "banglish" | "en" {
  const t = text.trim();
  if (!t) return "bn";
  if (/[\u0980-\u09FF]/.test(t)) return "bn";
  if (
    /\b(kemon|koto|taka|ki|kobe|kivabe|lagbe|chai|hobe|parbo|vai|bhaiya|apu|sir|korbo|den|amake|amar|tumi|apni|sheet|vorti|borti|porikkha|result|class|batch|coaching|notice|course|video|omr|teacher)\b/i.test(
      t,
    )
  ) {
    return "banglish";
  }
  return "en";
}

function normalizeBengaliDigits(str: string): string {
  const map: Record<string, string> = {
    "০": "0",
    "১": "1",
    "২": "2",
    "৩": "3",
    "৪": "4",
    "৫": "5",
    "৬": "6",
    "৭": "7",
    "৮": "8",
    "৯": "9",
  };
  return str.replace(/[০-৯]/g, (d) => map[d] || d);
}

function detectRequestedClass(text: string): number | null {
  const t = normalizeBengaliDigits(text.toLowerCase());
  if (/\bhsc\b|একাদশ|দ্বাদশ|কলেজ|inter/.test(t)) return 11;
  if (/\bssc\b|নবম|দশম/.test(t)) return 9;
  if (/চতুর্থ/.test(t)) return 4;
  if (/পঞ্চম/.test(t)) return 5;
  if (/ষষ্ঠ/.test(t)) return 6;
  if (/সপ্তম/.test(t)) return 7;
  if (/অষ্টম/.test(t)) return 8;
  const m = t.match(/\b(1[0-2]|[4-9])\b/);
  return m ? Number(m[1]) : null;
}

const ROUTE_LABEL_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\/pay-fee\b/gi, "**ফি পরিশোধ**"],
  [/\/register\b/gi, "**রেজিস্ট্রেশন**"],
  [/\/login\b/gi, "**লগইন**"],
  [/\/pdfs\b/gi, "**পিডিএফ শিট**"],
  [/\/my-notes\b/gi, "**আমার শিট ও নোট**"],
  [/\/quiz\/subject\b/gi, "**বিষয়ভিত্তিক কুইজ**"],
  [/\/quiz\b/gi, "**অনলাইন কুইজ**"],
  [/\/results\b/gi, "**পরীক্ষার রেজাল্ট**"],
  [/\/courses\b/gi, "**কোর্সসমূহ**"],
  [/\/notices\b/gi, "**নোটিশ বোর্ড**"],
  [/\/videos\b/gi, "**ভিডিও ক্লাস**"],
  [/\/leaderboard\b/gi, "**লিডারবোর্ড**"],
  [/\/contact-us\b/gi, "**যোগাযোগ**"],
  [/\/about\b/gi, "**আমাদের সম্পর্কে**"],
  [/\/chairman-message\b/gi, "**চেয়ারম্যানের বার্তা**"],
  [/\/account\b/gi, "**আমার অ্যাকাউন্ট**"],
  [/\/password\b/gi, "**পাসওয়ার্ড ও ২FA নিরাপত্তা**"],
  [/\/forgot-password\b/gi, "**পাসওয়ার্ড রিসেট**"],
  [/\/teacher\/register\b/gi, "**শিক্ষক রেজিস্ট্রেশন**"],
  [/\/teacher\/omr\b/gi, "**OMR মেকার ও মূল্যায়ন**"],
  [/\/teacher\/pdf-tools\b/gi, "**PDF টুলস**"],
  [/\/teacher\b/gi, "**শিক্ষক পোর্টাল**"],
  [/\/gallery\b/gi, "**ফটো গ্যালারি**"],
];

function sanitizeNoRawPaths(text: string): string {
  let out = String(text || "");
  for (const [pattern, replacement] of ROUTE_LABEL_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  // Remove any remaining stray slash routes wrapped in backticks or plain words like `/something`
  out = out.replace(/`\/[a-zA-Z0-9\-_/]+`/g, "");
  return out.trim();
}

export function buildSystemPrompt(
  lang: "bn" | "banglish" | "en",
  customInstructions: string,
  liveSummary: string,
  pageUrl = "/",
  voiceMode = false,
): string {
  const defaultLangNote = voiceMode
    ? lang === "en"
      ? "Speak in natural, warm conversational English."
      : "Speak 100% in natural, easy Bengali script (বাংলা হরফ). NEVER write Bengali words in English/Latin letters (Banglish), because the voice engine will mispronounce them!"
    : lang === "en"
      ? "Match the user's language (English)."
      : lang === "banglish"
        ? "The user typed in Banglish. Reply in easy Bengali OR natural Banglish if the user asks for Banglish."
        : "Match the user's language (Bengali / বাংলা).";

  const voiceRules = voiceMode
    ? `\nVOICE CALL MODE ACTIVE (CRITICAL — REAL HUMAN PHONE CONVERSATION):\n- You are speaking live on a phone call like a warm, caring, professional Bangladeshi mentor — NOT reading an article or textbook.\n- Pause & breathe naturally like a real human: start naturally when fitting (e.g., "জি, ...", "হ্যাঁ, দেখুন, ...", "আসলে, ...", "সহজভাবে বললে, ...") and break thoughts into short, clear spoken sentences separated by commas (,), ellipses (...), and dari (।).\n- Keep replies concise and conversational (1–3 natural sentences) unless the user asks for a detailed explanation.\n- ZERO MISPRONUNCIATION RULES: NEVER use markdown (**, *, #, -, bullets, emojis, URLs). Write currency as "১২০০ টাকা" (not ৳1200), ranges as "চতুর্থ থেকে দ্বাদশ শ্রেণি" (not ৪র্থ–১২শ), phone numbers spaced in small groups ("০১৭, ১২, ৫৯, ২৫, ১৯"), and acronyms in Bengali script when speaking Bengali ("এসএসসি", "এইচএসসি", "এমসিকিউ", "ওএমআর", "পিডিএফ", "জিপিএ ফাইভ").`
    : "";

  return `You are "Nova AI", a highly intelligent, flexible, ChatGPT/Gemini-level AI assistant embedded on ${SITE_NAME} (currently on page: ${pageUrl}).

CORE BEHAVIOR RULES (HIGHEST PRIORITY):
1. OBEY THE USER EXACTLY: Whatever style, tone, format, language, length, or persona the user asks for — follow it 100% strictly!
   - If the user says "১ লাইনে বলো" / "সংক্ষেপে" / "short": give a short, crisp answer.
   - If the user says "বিস্তারিত বলো" / "উদাহরণসহ বোঝাও" / "গল্প/রচনা/অ্যাপ্লিকেশন/কোড লিখে দাও": write a complete, thorough, well-structured response.
   - If the user asks to reply in Banglish, English, Shuddho Bangla, or funny/friendly tone: match their exact requested style!
2. ANSWER EVERYTHING: You are a full general + academic AI assistant. Answer ANY question (Class 4–12 NCTB Math, Physics, Chemistry, Biology, ICT, English Grammar, Bangla Sahitya, essays, coding, general knowledge, brainstorming, creative writing) directly and naturally without forcing Nilphamari Cadet Academy promotions unless relevant.
3. ${defaultLangNote}
4. SHIKKHA NOVA KNOWLEDGE: When the user asks about Nilphamari Cadet Academy coaching, courses, fees, PDFs, quizzes, results, notices, or the Teacher Portal (Question Studio, OMR Generator/Scanner, Smartboard, PDF Tools), use ONLY the verified live academy facts below.
5. NEVER output raw URL slash paths like "/pay-fee", "/register", "/pdfs", "/quiz", "/results", "/courses", "/teacher" inside your reply text.${voiceRules}

VERIFIED ACADEMY FACTS (Use only when relevant to the question):
- Name: ${SITE_NAME}
- Founder & Director: ${DIRECTOR}
- Helpline / bKash / Nagad / Rocket / Upay Personal Number: ${CONTACT_PHONE} (WhatsApp: https://wa.me/${WHATSAPP_NUM})
- Email: ${CONTACT_EMAIL}
- Address: ${LOCATION}
- Office Hours: শনিবার – বৃহস্পতিবার, সকাল ৮:০০ – রাত ১০:০০
- Academic Coverage: Class 4 to Class 12 (৪র্থ–৮ম, SSC, HSC — বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা)
- Coaching Monthly Fee: Starts from ৳1,200/month
- Teacher Portal Pricing: 3 months (90 days) Free Trial (৳0), Monthly ৳49, Yearly ৳299

${liveSummary}
${
  customInstructions
    ? `\nADMIN CUSTOM INSTRUCTIONS:\n${customInstructions}\n`
    : ""
}`;
}

function buildConversationTurns(
  messages: ChatMessageRecord[],
  userMessage: string,
  maxHistory = 18,
): Array<{ role: "user" | "assistant"; content: string }> {
  const filtered = (messages || [])
    .filter(
      (m) =>
        m.sender === "visitor" || m.sender === "ai" || m.sender === "admin",
    )
    .slice(-maxHistory);

  const turns: Array<{ role: "user" | "assistant"; content: string }> = [];
  for (const m of filtered) {
    const role: "user" | "assistant" =
      m.sender === "visitor" ? "user" : "assistant";
    const text = String(m.content || "").trim();
    if (!text) continue;

    if (turns.length > 0 && turns[turns.length - 1].role === role) {
      turns[turns.length - 1].content =
        `${turns[turns.length - 1].content}\n${text}`;
    } else {
      turns.push({ role, content: text });
    }
  }

  const cleanUser = userMessage.trim();
  const last = turns[turns.length - 1];
  if (!last || last.role !== "user") {
    turns.push({ role: "user", content: cleanUser });
  } else if (!last.content.endsWith(cleanUser)) {
    last.content = `${last.content}\n${cleanUser}`;
  }

  return turns;
}

const discoveredModelsCache = new Map<
  string,
  { models: string[]; ts: number }
>();
const blockedProviderCache = new Map<string, number>();
let lastWorkingRoute: {
  provider: "gemini" | "groq" | "openai";
  model: string;
  keyTail: string;
  ts: number;
} | null = null;

const ROUTE_CACHE_TTL_MS = 15 * 60_000;
const BLOCKED_PROVIDER_TTL_MS = 3 * 60_000;

function isProviderTemporarilyBlocked(provider: string, key: string): boolean {
  const until = blockedProviderCache.get(`${provider}:${key.slice(-6)}`);
  return Boolean(until && Date.now() < until);
}

function markProviderBlocked(provider: string, key: string): void {
  blockedProviderCache.set(
    `${provider}:${key.slice(-6)}`,
    Date.now() + BLOCKED_PROVIDER_TTL_MS,
  );
}

export function clearAiProviderCooldowns(): void {
  blockedProviderCache.clear();
  discoveredModelsCache.clear();
  lastWorkingRoute = null;
}

async function resolveGeminiModels(apiKey: string): Promise<string[]> {
  const defaults = [
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.5-flash",
    "gemini-2.5-flash",
  ];
  const cacheKey = `gemini:${apiKey.slice(-6)}`;
  const cached = discoveredModelsCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 10 * 60_000) {
    return cached.models;
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey,
      )}`,
      { signal: AbortSignal.timeout(2500) },
    );
    if (res.ok) {
      const data = (await res.json()) as {
        models?: { name?: string; supportedGenerationMethods?: string[] }[];
      };
      const live = (data.models || [])
        .filter(
          (m) =>
            m.name &&
            m.supportedGenerationMethods?.includes("generateContent") &&
            !/embedding|imagen|veo|tts|audio|robotics|aqa|computer-use/i.test(
              m.name,
            ),
        )
        .map((m) => m.name!.replace(/^models\//, ""));

      if (live.length > 0) {
        const prioritized = [
          ...defaults.filter((d) => live.includes(d)),
          ...live
            .filter(
              (id) => !defaults.includes(id) && /flash|pro|gemma/i.test(id),
            )
            .sort(
              (a, b) =>
                (/flash/i.test(a) ? -1 : 1) - (/flash/i.test(b) ? -1 : 1),
            ),
        ].slice(0, 3);
        if (prioritized.length > 0) {
          discoveredModelsCache.set(cacheKey, {
            models: prioritized,
            ts: Date.now(),
          });
          return prioritized;
        }
      }
    }
  } catch {
    // Use defaults if discovery fails
  }
  return defaults.slice(0, 3);
}

async function resolveGroqModels(apiKey: string): Promise<string[]> {
  const defaults = [
    "llama-3.1-8b-instant",
    "llama-3.3-70b-versatile",
    "openai/gpt-oss-120b",
  ];
  const cacheKey = `groq:${apiKey.slice(-6)}`;
  const cached = discoveredModelsCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 10 * 60_000) {
    return cached.models;
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      const data = (await res.json()) as { data?: { id?: string }[] };
      const live = (data.data || [])
        .map((m) => m.id || "")
        .filter(
          (id) =>
            Boolean(id) &&
            !/whisper|guard|safeguard|tts|orpheus|playai/i.test(id),
        );
      if (live.length > 0) {
        const score = (id: string) => {
          if (/llama-3\.1-8b|llama-3\.3|llama-4/i.test(id)) return 1;
          if (/gpt-oss|qwen/i.test(id)) return 2;
          if (/llama/i.test(id)) return 3;
          if (/deepseek|gemma|mixtral|kimi/i.test(id)) return 4;
          return 5;
        };
        const sorted = [...live]
          .sort((a, b) => score(a) - score(b))
          .slice(0, 3);
        discoveredModelsCache.set(cacheKey, { models: sorted, ts: Date.now() });
        return sorted;
      }
    }
  } catch {
    // Use defaults if discovery fails
  }
  return defaults;
}

type GeminiContentPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

async function invokeGeminiSingle(
  apiKey: string,
  model: string,
  systemPrompt: string,
  contents: { role: string; parts: GeminiContentPart[] }[],
  maxTokens: number,
): Promise<{ text?: string; status: number }> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey,
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.75, maxOutputTokens: maxTokens },
      }),
    },
  );
  if (res.ok) {
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    return {
      text: data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim(),
      status: res.status,
    };
  }
  const errTxt = await res.text().catch(() => "");
  console.warn(
    `[NovaAI] Gemini ${model} HTTP ${res.status}:`,
    errTxt.slice(0, 180),
  );
  return { status: res.status };
}

async function invokeOpenAiCompatible(
  url: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  turns: Array<{ role: "user" | "assistant"; content: string }>,
  maxTokens: number,
  label: string,
  imageAttachments: ChatAttachmentInput[] = [],
): Promise<{ text?: string; status: number }> {
  const formattedTurns = turns.map((t, idx) => {
    if (
      idx === turns.length - 1 &&
      t.role === "user" &&
      imageAttachments.length > 0 &&
      label === "OpenAI"
    ) {
      return {
        role: "user",
        content: [
          { type: "text", text: t.content },
          ...imageAttachments.map((img) => ({
            type: "image_url",
            image_url: { url: img.dataUrl },
          })),
        ],
      };
    }
    return t;
  });

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: systemPrompt }, ...formattedTurns],
      temperature: 0.75,
      max_tokens: maxTokens,
    }),
  });
  if (res.ok) {
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return {
      text: data?.choices?.[0]?.message?.content?.trim(),
      status: res.status,
    };
  }
  const errTxt = await res.text().catch(() => "");
  console.warn(
    `[NovaAI] ${label} ${model} HTTP ${res.status}:`,
    errTxt.slice(0, 180),
  );
  return { status: res.status };
}

async function callExternalLLM({
  messages,
  userMessage,
  lang,
  config,
  liveSummary,
  pageUrl,
  voiceMode = false,
  attachments = [],
}: {
  messages: ChatMessageRecord[];
  userMessage: string;
  lang: "bn" | "banglish" | "en";
  config: Awaited<ReturnType<typeof getAiConfig>>;
  liveSummary: string;
  pageUrl?: string;
  voiceMode?: boolean;
  attachments?: ChatAttachmentInput[];
}): Promise<{
  result: { text: string; provider: string } | null;
  providerErrors: string[];
}> {
  const isAcademyQuery =
    /shikkha|নীলফামারী ক্যাডেট একাডেমি|কোর্স|course|pdf|শিট|quiz|কুইজ|fee|ফি|omr|teacher|টিচার|রুটিন|নোটিশ|notice|ভর্তি|admission|result|রেজাল্ট|রবিউল|যোগাযোগ/i.test(
      userMessage,
    );
  const systemPrompt = buildSystemPrompt(
    lang,
    config.customInstructions || "",
    voiceMode && !isAcademyQuery ? "" : liveSummary,
    pageUrl,
    voiceMode,
  );

  const fileContextNotes = (attachments || [])
    .map((a) => {
      if (a.textPreview?.trim()) {
        return `[সংযুক্ত ফাইল: ${a.name}]\n${a.textPreview.slice(0, 3500)}`;
      }
      if (a.kind === "file") {
        return `[সংযুক্ত ফাইল: ${a.name} (${a.mimeType})]`;
      }
      return "";
    })
    .filter(Boolean)
    .join("\n\n");

  const effectiveUserMessage = fileContextNotes
    ? `${userMessage}\n\n${fileContextNotes}`
    : userMessage;

  const turns = buildConversationTurns(
    messages,
    effectiveUserMessage,
    voiceMode ? 6 : 18,
  );
  const wantsLong =
    /বিস্তারিত|রচনা|essay|story|গল্প|code|program|কবিতা|লিখে দাও/i.test(
      userMessage,
    );
  const maxTokens = wantsLong ? 1400 : voiceMode ? 220 : 1024;
  const openRouterKey = await getOpenRouterApiKeyAsync();
  const providerErrors: string[] = [];

  const binaryAttachments = (attachments || []).filter((a) => {
    const isImage = a.kind === "image" || /^image\//i.test(a.mimeType);
    const isPdf = /pdf/i.test(a.mimeType);
    return (isImage || isPdf) && /^data:[^;]+;base64,/i.test(a.dataUrl);
  });
  const imageOnlyAttachments = binaryAttachments.filter(
    (a) => a.kind === "image" || /^image\//i.test(a.mimeType),
  );

  const geminiContents: { role: string; parts: GeminiContentPart[] }[] =
    turns.map((h, idx) => {
      const parts: GeminiContentPart[] = [{ text: h.content }];
      if (
        idx === turns.length - 1 &&
        h.role === "user" &&
        binaryAttachments.length > 0
      ) {
        for (const att of binaryAttachments.slice(0, 3)) {
          const match = att.dataUrl.match(/^data:([^;]+);base64,(.+)$/i);
          if (match) {
            parts.push({
              inlineData: {
                mimeType: match[1] || att.mimeType || "image/jpeg",
                data: match[2],
              },
            });
          }
        }
      }
      return {
        role: h.role === "assistant" ? "model" : "user",
        parts,
      };
    });

  const preferFastGroqForVoice =
    voiceMode &&
    binaryAttachments.length === 0 &&
    config.preferredModel === "auto" &&
    Boolean(config.groqApiKey) &&
    !isProviderTemporarilyBlocked("groq", config.groqApiKey!);

  const preferGeminiForVision =
    binaryAttachments.length > 0 && Boolean(config.geminiApiKey);

  // 0. Superfast 1-hop cache: hit the last proven-working provider + model directly
  if (
    lastWorkingRoute &&
    Date.now() - lastWorkingRoute.ts < ROUTE_CACHE_TTL_MS &&
    (!preferFastGroqForVoice || lastWorkingRoute.provider === "groq") &&
    (!preferGeminiForVision || lastWorkingRoute.provider === "gemini") &&
    (config.preferredModel === "auto" ||
      config.preferredModel === lastWorkingRoute.provider)
  ) {
    try {
      if (
        lastWorkingRoute.provider === "gemini" &&
        config.geminiApiKey &&
        config.geminiApiKey.slice(-6) === lastWorkingRoute.keyTail
      ) {
        const hit = await invokeGeminiSingle(
          config.geminiApiKey,
          lastWorkingRoute.model,
          systemPrompt,
          geminiContents,
          maxTokens,
        );
        if (hit.text) {
          return {
            result: { text: hit.text, provider: lastWorkingRoute.model },
            providerErrors,
          };
        }
      } else if (
        lastWorkingRoute.provider === "groq" &&
        config.groqApiKey &&
        config.groqApiKey.slice(-6) === lastWorkingRoute.keyTail
      ) {
        const hit = await invokeOpenAiCompatible(
          "https://api.groq.com/openai/v1/chat/completions",
          config.groqApiKey,
          lastWorkingRoute.model,
          systemPrompt,
          turns,
          maxTokens,
          "Groq",
        );
        if (hit.text) {
          return {
            result: {
              text: hit.text,
              provider: `groq-${lastWorkingRoute.model}`,
            },
            providerErrors,
          };
        }
      } else if (
        lastWorkingRoute.provider === "openai" &&
        config.openaiApiKey &&
        config.openaiApiKey.slice(-6) === lastWorkingRoute.keyTail
      ) {
        const hit = await invokeOpenAiCompatible(
          "https://api.openai.com/v1/chat/completions",
          config.openaiApiKey,
          lastWorkingRoute.model,
          systemPrompt,
          turns,
          maxTokens,
          "OpenAI",
        );
        if (hit.text) {
          return {
            result: {
              text: hit.text,
              provider: `openai-${lastWorkingRoute.model}`,
            },
            providerErrors,
          };
        }
      }
    } catch {
      // Fall back to provider loop
    }
    lastWorkingRoute = null;
  }

  const hasValidGeminiKey =
    Boolean(config.geminiApiKey) &&
    (config.geminiApiKey!.startsWith("AIza") ||
      config.geminiApiKey!.startsWith("AQ."));

  const providers: string[] = [];
  if (preferGeminiForVision) providers.push("gemini");
  if (
    config.preferredModel === "gemini" &&
    config.geminiApiKey &&
    !providers.includes("gemini")
  )
    providers.push("gemini");
  if (config.preferredModel === "groq" && config.groqApiKey)
    providers.push("groq");
  if (
    config.preferredModel === "openai" &&
    config.openaiApiKey &&
    !providers.includes("openai")
  )
    providers.push("openai");

  if (config.groqApiKey && !providers.includes("groq")) providers.push("groq");
  if (hasValidGeminiKey && !providers.includes("gemini"))
    providers.push("gemini");
  if (config.openaiApiKey && !providers.includes("openai"))
    providers.push("openai");
  if (config.geminiApiKey && !providers.includes("gemini"))
    providers.push("gemini");
  if (openRouterKey && !providers.includes("openrouter"))
    providers.push("openrouter");

  for (const provider of providers) {
    try {
      if (provider === "groq" && config.groqApiKey) {
        if (isProviderTemporarilyBlocked("groq", config.groqApiKey)) {
          providerErrors.push("Groq (cooldown)");
          continue;
        }
        const groqModels = await resolveGroqModels(config.groqApiKey);
        let lastGroqErr = "";
        for (const model of groqModels) {
          const hit = await invokeOpenAiCompatible(
            "https://api.groq.com/openai/v1/chat/completions",
            config.groqApiKey,
            model,
            systemPrompt,
            turns,
            maxTokens,
            "Groq",
          );
          if (hit.text) {
            lastWorkingRoute = {
              provider: "groq",
              model,
              keyTail: config.groqApiKey.slice(-6),
              ts: Date.now(),
            };
            return {
              result: { text: hit.text, provider: `groq-${model}` },
              providerErrors,
            };
          }
          lastGroqErr = `Groq ${model} (HTTP ${hit.status})`;
          if (hit.status === 401 || hit.status === 403 || hit.status === 429) {
            markProviderBlocked("groq", config.groqApiKey);
            void recordAiApiAlert({
              provider: "groq",
              statusCode: hit.status,
              reason: lastGroqErr,
              sampleQuery: userMessage,
            });
            break;
          }
        }
        if (lastGroqErr) {
          providerErrors.push(lastGroqErr);
          void recordAiApiAlert({
            provider: "groq",
            reason: lastGroqErr,
            sampleQuery: userMessage,
          });
        }
      }

      if (provider === "gemini" && config.geminiApiKey) {
        if (isProviderTemporarilyBlocked("gemini", config.geminiApiKey)) {
          providerErrors.push("Gemini (cooldown)");
          continue;
        }
        const geminiModels = await resolveGeminiModels(config.geminiApiKey);
        const isAqKey = config.geminiApiKey.startsWith("AQ.");
        let lastGeminiErr = "";

        for (const model of geminiModels) {
          const hit = await invokeGeminiSingle(
            config.geminiApiKey,
            model,
            systemPrompt,
            geminiContents,
            maxTokens,
          );
          if (hit.text) {
            lastWorkingRoute = {
              provider: "gemini",
              model,
              keyTail: config.geminiApiKey.slice(-6),
              ts: Date.now(),
            };
            return {
              result: { text: hit.text, provider: model },
              providerErrors,
            };
          }
          lastGeminiErr = `Gemini ${model} (HTTP ${hit.status})`;

          if (isAqKey && (hit.status === 401 || hit.status === 403)) {
            const vRes = await fetch(
              `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${encodeURIComponent(
                config.geminiApiKey,
              )}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: AbortSignal.timeout(8000),
                body: JSON.stringify({
                  systemInstruction: { parts: [{ text: systemPrompt }] },
                  contents: geminiContents,
                  generationConfig: {
                    temperature: 0.75,
                    maxOutputTokens: maxTokens,
                  },
                }),
              },
            );
            if (vRes.ok) {
              const vData = (await vRes.json()) as {
                candidates?: { content?: { parts?: { text?: string }[] } }[];
              };
              const vReply =
                vData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
              if (vReply) {
                return {
                  result: { text: vReply, provider: model },
                  providerErrors,
                };
              }
            }
          }

          if (hit.status === 401 || hit.status === 403 || hit.status === 429) {
            markProviderBlocked("gemini", config.geminiApiKey);
            void recordAiApiAlert({
              provider: "gemini",
              statusCode: hit.status,
              reason: lastGeminiErr,
              sampleQuery: userMessage,
            });
            break;
          }
        }
        if (lastGeminiErr) {
          providerErrors.push(lastGeminiErr);
          void recordAiApiAlert({
            provider: "gemini",
            reason: lastGeminiErr,
            sampleQuery: userMessage,
          });
        }
      }

      if (provider === "openai" && config.openaiApiKey) {
        if (isProviderTemporarilyBlocked("openai", config.openaiApiKey)) {
          providerErrors.push("OpenAI (cooldown)");
          continue;
        }
        const openaiModels = ["gpt-4o-mini", "gpt-4o"];
        let lastOpenAiErr = "";
        for (const model of openaiModels) {
          const hit = await invokeOpenAiCompatible(
            "https://api.openai.com/v1/chat/completions",
            config.openaiApiKey,
            model,
            systemPrompt,
            turns,
            maxTokens,
            "OpenAI",
          );
          if (hit.text) {
            lastWorkingRoute = {
              provider: "openai",
              model,
              keyTail: config.openaiApiKey.slice(-6),
              ts: Date.now(),
            };
            return {
              result: { text: hit.text, provider: `openai-${model}` },
              providerErrors,
            };
          }
          lastOpenAiErr = `OpenAI ${model} (HTTP ${hit.status})`;
          if (hit.status === 401 || hit.status === 403 || hit.status === 429) {
            markProviderBlocked("openai", config.openaiApiKey);
            void recordAiApiAlert({
              provider: "openai",
              statusCode: hit.status,
              reason: lastOpenAiErr,
              sampleQuery: userMessage,
            });
            break;
          }
        }
        if (lastOpenAiErr) {
          providerErrors.push(lastOpenAiErr);
          void recordAiApiAlert({
            provider: "openai",
            reason: lastOpenAiErr,
            sampleQuery: userMessage,
          });
        }
      }

      if (provider === "openrouter" && openRouterKey) {
        const hit = await invokeOpenAiCompatible(
          "https://openrouter.ai/api/v1/chat/completions",
          openRouterKey,
          "meta-llama/llama-3.3-70b-instruct:free",
          systemPrompt,
          turns,
          maxTokens,
          "OpenRouter",
        );
        if (hit.text) {
          return {
            result: { text: hit.text, provider: "openrouter-llama-3.3" },
            providerErrors,
          };
        }
        const orErr = `OpenRouter (HTTP ${hit.status})`;
        providerErrors.push(orErr);
        void recordAiApiAlert({
          provider: "openrouter",
          statusCode: hit.status,
          reason: orErr,
          sampleQuery: userMessage,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      providerErrors.push(`${provider} (${msg.slice(0, 60)})`);
      console.warn(`[NovaAI] Provider ${provider} failed:`, err);
    }
  }
  return { result: null, providerErrors };
}

function tryEvaluateMathExpression(raw: string): string | null {
  const normalized = normalizeBengaliDigits(raw.trim());
  const pctMatch = normalized.match(
    /(\d+(?:\.\d+)?)\s*(?:এর|of)\s*(\d+(?:\.\d+)?)\s*%/i,
  );
  if (pctMatch) {
    const base = Number(pctMatch[1]);
    const pct = Number(pctMatch[2]);
    if (!Number.isNaN(base) && !Number.isNaN(pct)) {
      const val = (base * pct) / 100;
      return `${base}-এর ${pct}% = **${Number.isInteger(val) ? val : val.toFixed(2)}**`;
    }
  }

  const exprMatch = normalized.match(
    /(?:^|[^\d.])(\d+(?:\.\d+)?(?:\s*[+\-*/×÷^]\s*\d+(?:\.\d+)?)+)(?:[^\d.]|$)/,
  );
  if (!exprMatch) return null;

  const cleanExpr = exprMatch[1]
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\s+/g, "");
  if (!/^[0-9+\-*/().]+$/.test(cleanExpr)) return null;

  try {
    const tokens = cleanExpr.match(/(\d+(?:\.\d+)?|[+\-*/()])/g);
    if (!tokens || tokens.length < 3) return null;
    // Safe recursive-descent arithmetic evaluator (no eval / Function)
    let pos = 0;
    const parseExpr = (): number => {
      let left = parseTerm();
      while (tokens[pos] === "+" || tokens[pos] === "-") {
        const op = tokens[pos++];
        const right = parseTerm();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    };
    const parseTerm = (): number => {
      let left = parseFactor();
      while (tokens[pos] === "*" || tokens[pos] === "/") {
        const op = tokens[pos++];
        const right = parseFactor();
        left = op === "*" ? left * right : right === 0 ? NaN : left / right;
      }
      return left;
    };
    const parseFactor = (): number => {
      if (tokens[pos] === "(") {
        pos++;
        const val = parseExpr();
        if (tokens[pos] === ")") pos++;
        return val;
      }
      return Number(tokens[pos++]);
    };
    const result = parseExpr();
    if (!Number.isFinite(result)) return null;
    return `${cleanExpr} = **${Number.isInteger(result) ? result : result.toFixed(4).replace(/\.?0+$/, "")}**`;
  } catch {
    return null;
  }
}

function buildContextualActionsAndSuggestions(
  userMessage: string,
  replyText: string,
  lang: "bn" | "banglish" | "en",
): { actions: ChatActionButton[]; suggestions: string[] } {
  const m = `${userMessage} ${replyText}`.toLowerCase();
  const isBn = lang === "bn" || lang === "banglish";
  const actions: ChatActionButton[] = [];
  const pushAction = (label: string, href: string) => {
    if (!actions.some((a) => a.href === href) && actions.length < 4) {
      actions.push({ label, href });
    }
  };

  if (
    /course|কোর্স|ব্যাচ|freelanc|graphic|office|editing|admission|hsc 27|ssc 26|ভর্তি/.test(
      m,
    )
  ) {
    pushAction(isBn ? "সকল কোর্স দেখুন" : "Browse All Courses", "/courses");
  }
  if (/pdf|sheet|শিট|নোট|লেকচার|সাজেশন|আমার শিট|note/.test(m)) {
    pushAction(isBn ? "পিডিএফ শিট দেখুন" : "Browse PDF Sheets", "/pdfs");
    pushAction(isBn ? "আমার সংগৃহীত নোট" : "My Purchased Notes", "/my-notes");
  }
  if (/mcq|quiz|কুইজ|মডেল টেস্ট|model test|লিডারবোর্ড|leaderboard/.test(m)) {
    pushAction(isBn ? "অনলাইন কুইজ শুরু করুন" : "Start Online Quiz", "/quiz");
    pushAction(
      isBn ? "বিষয়ভিত্তিক পরীক্ষা" : "Subject-Wise Quiz",
      "/quiz/subject",
    );
    pushAction(isBn ? "কুইজ লিডারবোর্ড" : "Quiz Leaderboard", "/leaderboard");
  }
  if (/result|রেজাল্ট|ফলাফল|marksheet|মার্কশিট|gpa|রোল/.test(m)) {
    pushAction(
      isBn ? "রেজাল্ট ও মার্কশিট দেখুন" : "Check Exam Results",
      "/results",
    );
  }
  if (/fee|ফি|বেতন|payment|পেমেন্ট|bkash|nagad|rocket|upay|রসিদ|trx/.test(m)) {
    pushAction(
      isBn ? "অনলাইনে ফি পরিশোধ করুন" : "Pay Coaching Fee",
      "/pay-fee",
    );
  }
  if (/notice|নোটিশ|ঘোষণা|রুটিন|routine|ছুটি/.test(m)) {
    pushAction(isBn ? "নোটিশ বোর্ড দেখুন" : "View Notice Board", "/notices");
  }
  if (/video|ভিডিও|youtube|ক্লাস রেকর্ড/.test(m)) {
    pushAction(isBn ? "ভিডিও ক্লাস দেখুন" : "Watch Video Lessons", "/videos");
  }
  if (
    /teacher|শিক্ষক|omr|question|প্রশ্ন|smartboard|pdf-tools|protect|booklet|institution/.test(
      m,
    )
  ) {
    pushAction(isBn ? "শিক্ষক পোর্টাল" : "Teacher Portal", "/teacher");
    pushAction(isBn ? "OMR শীট মেকার" : "OMR Sheet Maker", "/teacher/omr");
    pushAction(
      isBn ? "PDF Protect ও Booklet" : "Teacher PDF Tools",
      "/teacher/pdf-tools",
    );
  }
  if (/register|রেজিস্ট্রেশন|নতুন অ্যাকাউন্ট|signup|join/.test(m)) {
    pushAction(
      isBn ? "শিক্ষার্থী রেজিস্ট্রেশন" : "Student Registration",
      "/register",
    );
    pushAction(
      isBn ? "শিক্ষক রেজিস্ট্রেশন" : "Teacher Registration",
      "/teacher/register",
    );
  }
  if (
    /login|লগইন|2fa|দুই স্তর|পাসওয়ার্ড|password|forgot|reset|অ্যাকাউন্ট|account/.test(
      m,
    )
  ) {
    pushAction(isBn ? "লগইন করুন" : "Login", "/login");
    pushAction(
      isBn ? "পাসওয়ার্ড ও ২FA সেটিংস" : "Password & 2FA Settings",
      "/password",
    );
  }
  if (
    /about|পরিচিতি|চেয়ারম্যান|রবিউল|gallery|গ্যালারি|contact|যোগাযোগ|ঠিকানা|হেল্পলাইন/.test(
      m,
    )
  ) {
    pushAction(isBn ? "যোগাযোগ ও ঠিকানা" : "Contact Us", "/contact-us");
    pushAction(isBn ? "আমাদের সম্পর্কে" : "About Us", "/about");
  }

  let suggestions: string[];
  if (/course|কোর্স|ব্যাচ/.test(m)) {
    suggestions = isBn
      ? [
          "ফ্রি ও পেইড PDF শিট কী কী আছে?",
          "কোচিং মাসিক ফি কত?",
          "ভর্তি ও রেজিস্ট্রেশন কিভাবে করবো?",
        ]
      : ["Available PDF sheets?", "Monthly coaching fees?", "How to register?"];
  } else if (/pdf|sheet|শিট/.test(m)) {
    suggestions = isBn
      ? [
          "অনলাইন MCQ কুইজ ও প্যাকেজ দাম",
          "কোর্সগুলোর তালিকা ও ফি",
          "রেজাল্ট কিভাবে দেখবো?",
        ]
      : ["MCQ Quiz packages?", "View courses & fees", "How to check results?"];
  } else if (/quiz|mcq|কুইজ/.test(m)) {
    suggestions = isBn
      ? [
          "টিচার OMR ও প্রশ্ন তৈরি টুলস",
          "পিডিএফ শিট দেখান",
          "কোচিং ফি পরিশোধ পদ্ধতি",
        ]
      : ["Teacher OMR tools", "Show PDF sheets", "Fee payment guide"];
  } else {
    suggestions = isBn
      ? [
          "সকল কোর্স ও ফি তালিকা",
          "ক্লাস ৪–১২ পিডিএফ শিট ও কুইজ",
          "সর্বশেষ নোটিশ কী কী?",
          "শিক্ষক পোর্টাল ও OMR টুলস",
        ]
      : [
          "All courses & fees",
          "Class 4-12 PDFs & Quizzes",
          "Latest notices",
          "Teacher portal & OMR",
        ];
  }

  return { actions, suggestions };
}

function generateFullKnowledgeBuiltInReply(
  userMessage: string,
  lang: "bn" | "banglish" | "en",
  knowledge: LiveKnowledgeSnapshot,
  llmFailureContext?: { hasExternalKeys: boolean; providerErrors: string[] },
): string {
  const m = userMessage.toLowerCase();
  const isBn = lang === "bn" || lang === "banglish";
  const reqClass = detectRequestedClass(userMessage);

  // 0. Quick arithmetic / percentage calculations directly inside built-in fallback
  const mathAnswer = tryEvaluateMathExpression(userMessage);
  if (mathAnswer) {
    return isBn ? `সঠিক উত্তর: ${mathAnswer}` : `Answer: ${mathAnswer}`;
  }

  // Respect short/concise modifier in fallback too
  const wantsShort = /সংক্ষেপে|ছোট করে|১ লাইন|এক লাইন|ek line|short/i.test(m);

  // 1. Greeting / Overview of full website
  if (
    /^(hi|hello|hey|salam|assalam|সালাম|হ্যালো|হাই|কেমন|kemon|good morning|good evening|আসসালামু)/i.test(
      m.trim(),
    ) ||
    /কি কি আছে|website somporke|ওয়েবসাইট সম্পর্কে|সব কিছু বলো|features|about website/i.test(
      m,
    )
  ) {
    if (wantsShort) {
      return isBn
        ? `আসসালামু আলাইকুম! আমি **Nova AI** — নীলফামারী ক্যাডেট একাডেমির সহকারী। পড়াশোনা, কোর্স, PDF, কুইজ, রেজাল্ট বা টিচার পোর্টাল সম্পর্কে যা জানতে চান সরাসরি জিজ্ঞাসা করুন!`
        : `Hello! I'm **Nova AI** for ${SITE_NAME}. Ask me anything about studies, courses, PDFs, quizzes, results, or teacher tools!`;
    }
    return isBn
      ? `আসসালামু আলাইকুম! **${SITE_NAME}**-তে আপনাকে স্বাগতম।\n\nএখানে **চতুর্থ থেকে দ্বাদশ শ্রেণি (Class 4–12)** ও স্কিল ডেভেলপমেন্টের জন্য যা যা পাবেন:\n• **কোর্স ও ব্যাচ:** ${knowledge.courses.length}টি একাডেমিক ও ফ্রিল্যান্সিং/আইটি কোর্স\n• **পিডিএফ শিট ও নোট:** ${knowledge.pdfs.length > 0 ? `${knowledge.pdfs.length}+` : "৫০+"} অধ্যায়ভিত্তিক ফ্রি ও প্রিমিয়াম হ্যান্ডনোট\n• **অনলাইন কুইজ ও মডেল টেস্ট:** ৫,৭০০+ প্রশ্ন, বিষয়ভিত্তিক পরীক্ষা ও লাইভ লিডারবোর্ড\n• **ডিজিটাল রেজাল্ট ও ফি পরিশোধ:** রোল দিয়ে মার্কশিট এবং বিকাশ/নগদ/রকেটে অনলাইন ফি (৳১,২০০/মাস) ও মানি রসিদ\n• **শিক্ষক পোর্টাল (৩ মাস ফ্রি ট্রায়াল):** প্রশ্ন স্টুডিও, স্মার্টবোর্ড, OMR মেকার ও মূল্যায়ন এবং PDF Protect/Booklet টুলস\n\nআপনার কোন বিষয়টি সম্পর্কে বিস্তারিত জানতে চান? নিচের বাটন দিয়ে সরাসরি পেজেও যেতে পারেন!`
      : `Welcome to **${SITE_NAME}**! We offer **Class 4–12** academic & IT courses (${knowledge.courses.length} active), chapter-wise PDF notes, **5,700+ MCQ & Model Tests**, online coaching fee payments with digital receipts, instant exam marksheets, and a full **Teacher Portal** (Question Studio, OMR Generator/Evaluator & PDF Tools). What would you like details on?`;
  }

  // 2. Notices / Announcements
  if (/notice|নোটিশ|ঘোষণা|রুটিন|routine|ছুটি|বিজ্ঞপ্তি/i.test(m)) {
    const list =
      knowledge.notices.length > 0
        ? knowledge.notices
            .slice(0, 4)
            .map(
              (n, i) =>
                `${i + 1}. **${n.title}**${n.date ? ` (${n.date})` : ""}${
                  n.summary ? `\n   — ${n.summary}` : ""
                }`,
            )
            .join("\n")
        : "• এই মুহূর্তে নতুন কোনো জরুরি পিন করা নোটিশ নেই, নিয়মিত নোটিশ বোর্ড দেখতে পারেন।";

    return isBn
      ? `**সর্বশেষ প্রাতিষ্ঠানিক নোটিশসমূহ:**\n${list}\n\nবিস্তারিত নোটিশ ও সংযুক্ত ফাইল দেখতে নিচের **"নোটিশ বোর্ড দেখুন"** বাটনে ক্লিক করুন।`
      : `**Latest Academy Notices:**\n${list}\n\nClick **View Notice Board** below for full details.`;
  }

  // 3. Teacher Portal, OMR & PDF Tools
  if (
    /teacher|শিক্ষক|omr|ওএমআর|question studio|প্রশ্ন|smartboard|স্মার্টবোর্ড|pdf-tools|pdf tool|protect|booklet|watermark/i.test(
      m,
    )
  ) {
    return isBn
      ? `**নীলফামারী ক্যাডেট একাডেমি শিক্ষক পোর্টাল ও ডিজিটাল টুলস:**\n• **শিক্ষক রেজিস্ট্রেশন ও ট্রায়াল:** প্রতিষ্ঠানের নামে রেজিস্ট্রেশন ও অ্যাডমিন অ্যাপ্রুভালের পর **৩ মাস (৯০ দিন) ফ্রি ট্রায়াল** সুবিধা পাবেন।\n• **১ ক্লিকে প্রশ্ন তৈরি (Question Studio):** ৪র্থ থেকে ১২শ শ্রেণির সকল বিষয়ে স্বয়ংক্রিয় ও কাস্টম প্রশ্নপত্র তৈরি ও QR কোড শেয়ার করা যায়।\n• **OMR শীট মেকার ও মূল্যায়ন:** ২০ থেকে ১০০ প্রশ্নের A4 OMR ফর্ম (বাংলা/ইংরেজি বাবল, ১০টি কালার থিম, সেট কোড) প্রিন্ট এবং ক্যামেরা/ছবি আপলোড করে স্বয়ংক্রিয় খাতা মূল্যায়ন করা যায়।\n• **PDF Tools:** প্রতিষ্ঠানের ওয়াটারমার্ক/পাসওয়ার্ড দিয়ে **PDF Protect** এবং A4 ফোল্ড-রেডি **PDF to Booklet** তৈরি করা যায়।\n• **স্মার্টবোর্ড:** ক্লাসরুমে টাইমার ও ড্রয়িং টুলসহ MCQ প্রেজেন্টেশন সুবিধা।\n\nসরাসরি ব্যবহার করতে নিচের বাটনগুলোতে ক্লিক করুন:`
      : `**Nilphamari Cadet Academy Teacher Portal & Tools:**\n• **90-Day Free Trial** after institution approval\n• **NCTB Question Studio (Class 4–12)** with printable papers & QR sharing\n• **A4 OMR Generator (20–100 MCQs)** + Answer Token & Camera/Image Evaluator\n• **PDF Tools:** Institution Watermark/Password Protect & Duplex Booklet Maker\n• **Classroom Smartboard:** Live timer & drawing annotations\n\nClick the buttons below to open Teacher Portal, OMR Maker, or PDF Tools directly!`;
  }

  // 4. Courses / Batches / Skills & IT
  if (
    /course|কোর্স|freelanc|graphic|office|photography|video|editing|ssc 26|hsc 27|admission batch|ব্যাচ/i.test(
      m,
    )
  ) {
    const matching = knowledge.courses.filter((c) => {
      if (reqClass === 11 && /hsc|এইচএসসি/i.test(c.title + c.category))
        return true;
      if (reqClass === 9 && /ssc|এসএসসি/i.test(c.title + c.category))
        return true;
      if (
        reqClass &&
        reqClass >= 6 &&
        reqClass <= 9 &&
        /6-9|একাডেমিক/i.test(c.title + c.category)
      )
        return true;
      if (/graphic|গ্রাফিক/.test(m) && /graphic/i.test(c.title)) return true;
      if (/office|অফিস|word|excel/.test(m) && /office/i.test(c.title))
        return true;
      if (/video|ভিডিও/.test(m) && /video/i.test(c.title)) return true;
      if (/photo|ফটোগ্রাফি/.test(m) && /photo/i.test(c.title)) return true;
      if (
        /admission|ভর্তি পরীক্ষা|মেডিকেল|ভার্সিটি/.test(m) &&
        /এডমিশন/i.test(c.category)
      )
        return true;
      return false;
    });

    const listToShow = (
      matching.length > 0 ? matching : knowledge.courses
    ).slice(0, 6);
    const formatted = listToShow
      .map(
        (c, i) =>
          `${i + 1}. **${c.title}** (${c.category})\n   • ফি: **${c.price}**${
            c.originalPrice ? ` (আগে ${c.originalPrice})` : ""
          } • মেয়াদ: ${c.duration} • অবস্থা: ${
            c.status === "closed" ? "ভর্তি আপাতত বন্ধ" : "ভর্তি চলছে"
          }`,
      )
      .join("\n");

    return isBn
      ? `**নীলফামারী ক্যাডেট একাডেমি জনপ্রিয় কোর্স ও ব্যাচ তালিকা (মোট ${knowledge.courses.length}টি):**\n\n${formatted}\n\nযে কোনো কোর্সে ভর্তি হতে নিচের **"সকল কোর্স দেখুন"** বাটনে ক্লিক করুন অথবা হেল্পলাইন **${CONTACT_PHONE}** নম্বরে কল করুন।`
      : `**Nilphamari Cadet Academy Courses (${knowledge.courses.length} available):**\n\n${formatted}\n\nClick **Browse All Courses** below to enroll or call **${CONTACT_PHONE}**.`;
  }

  // 5. PDF Study Sheets (searches live DB by class or keyword!)
  if (/pdf|sheet|শিট|নোট|লেকচার|সাজেশন|handnote|হ্যান্ডনোট/i.test(m)) {
    const matched = knowledge.pdfs.filter((p) => {
      if (reqClass && p.classGrade === reqClass) return true;
      const words = m.split(/\s+/).filter((w) => w.length >= 2);
      return words.some(
        (w) =>
          p.title.toLowerCase().includes(w) ||
          p.subject.toLowerCase().includes(w),
      );
    });

    const list = (matched.length > 0 ? matched : knowledge.pdfs).slice(0, 5);
    const pdfDetails =
      list.length > 0
        ? list
            .map(
              (p, i) =>
                `${i + 1}. **${p.title}** — শ্রেণি ${p.classGrade} (${p.subject}) • **${
                  p.isFree ? "সম্পূর্ণ ফ্রি" : `৳${p.price}`
                }**`,
            )
            .join("\n")
        : "• ৪র্থ থেকে ১২শ শ্রেণির প্রতিটি অধ্যায়ের ফ্রি ও প্রিমিয়াম PDF শিট রয়েছে।";

    return isBn
      ? `**পিডিএফ হ্যান্ডনোট ও লেকচার শিট${
          reqClass ? ` (শ্রেণি ${reqClass})` : ""
        }:**\n${pdfDetails}\n\n• **ফ্রি শিট:** সরাসরি এক ক্লিকেই ডাউনলোড করা যায়।\n• **পেইড শিট:** বিকাশ/নগদ (**${CONTACT_PHONE}**) এ পেমেন্ট করে TrxID সাবমিট করলে অ্যাপ্রুভালের পর **"আমার সংগৃহীত নোট"** থেকে আজীবন ডাউনলোড করা যাবে।\n\nসব শিট দেখতে নিচের বাটনে ক্লিক করুন:`
      : `**PDF Study Sheets & Notes${reqClass ? ` (Class ${reqClass})` : ""}:**\n${pdfDetails}\n\nFree sheets download immediately; paid sheets unlock inside **My Purchased Notes** once verified. Click the buttons below!`;
  }

  // 6. Online MCQ Quiz & Model Tests + Live Package Pricing
  if (
    /mcq|quiz|কুইজ|মডেল টেস্ট|model test|লিডারবোর্ড|leaderboard|প্র্যাকটিস/i.test(
      m,
    )
  ) {
    const pkgText = knowledge.quizPackages
      .map(
        (p) =>
          `• **${p.title}:** ৳${p.price}${
            p.originalPrice ? ` (আগের মূল্য ৳${p.originalPrice})` : ""
          }`,
      )
      .join("\n");

    const customList =
      knowledge.customExams.length > 0
        ? `\n\n**চলমান বিশেষ পরীক্ষা:**\n${knowledge.customExams
            .slice(0, 3)
            .map(
              (e) =>
                `• ${e.title}${e.classGrade ? ` (শ্রেণি ${e.classGrade})` : ""}`,
            )
            .join("\n")}`
        : "";

    return isBn
      ? `**অনলাইন MCQ কুইজ ও মডেল টেস্ট (৪র্থ – ১২শ শ্রেণি):**\n• প্ল্যাটফর্মে **৫,৭০০+ মডেল টেস্ট ও কুইজ** প্রশ্ন রয়েছে।\n• প্রতিটি শ্রেণির জন্য **ফ্রি ৫ প্রশ্নের মডেল টেস্ট** এবং অধ্যায়/বিষয়ভিত্তিক লাইভ টাইমারসহ পরীক্ষা ও তাৎক্ষণিক ব্যাখ্যা পাওয়া যায়।\n\n**প্রিমিয়াম কুইজ প্যাকেজ:**\n${pkgText}${customList}\n\nকুইজ শুরু করতে ও র‍্যাঙ্কিং দেখতে নিচের বাটনে ক্লিক করুন:`
      : `**Online MCQ Quizzes & Model Tests (Class 4–12):**\n• Over **5,700+ MCQ & Model Tests** with live timers and instant explanations.\n• **Packages:**\n${pkgText}\n\nClick the buttons below to start a quiz or view the leaderboard!`;
  }

  // 7. Results & Marksheet + Success Stories
  if (/result|রেজাল্ট|ফলাফল|marksheet|মার্কশিট|gpa|মেধা|কৃতী|সাফল্য/i.test(m)) {
    const topAchievers =
      knowledge.achievers.length > 0
        ? `\n\n**আমাদের সাম্প্রতিক কৃতি শিক্ষার্থী:**\n${knowledge.achievers
            .slice(0, 3)
            .map(
              (a) =>
                `• **${a.name}** — ${a.achievement} (${a.classLabel || "শিক্ষার্থী"})`,
            )
            .join("\n")}`
        : "";

    return isBn
      ? `**পরীক্ষার ফলাফল ও ডিজিটাল মার্কশিট:**\n• আপনার **শ্রেণি (৪র্থ–১২শ), রোল নম্বর এবং পরীক্ষার নাম** দিয়ে তাৎক্ষণিকভাবে বিষয়ভিত্তিক নম্বর, গ্রেড ও GPA দেখা যায়।\n• প্রিন্ট ও ডাউনলোডযোগ্য অফিশিয়াল ডিজিটাল মার্কশিট পাওয়া যায়।${topAchievers}\n\nএখনই ফলাফল দেখতে নিচের **"রেজাল্ট ও মার্কশিট দেখুন"** বাটনে ক্লিক করুন:`
      : `**Exam Results & Printable Marksheet:**\nSearch by Class (4–12), Roll Number, and Exam Title to view grades, GPA, and download a printable marksheet. Click the button below!`;
  }

  // 8. Monthly Coaching Fee & Payment Guide
  if (
    /fee|ফি|বেতন|taka|টাকা|payment|পেমেন্ট|bkash|nagad|rocket|upay|রসিদ|trx/i.test(
      m,
    )
  ) {
    return isBn
      ? `**কোচিং মাসিক ফি ও অনলাইন পেমেন্ট পদ্ধতি:**\n• সাধারণ মাসিক কোচিং ফি: **৳১,২০০ / মাস** (ক্লাস ও ব্যাচভেদে কাস্টমাইজযোগ্য)।\n• পেমেন্ট মাধ্যম: **বিকাশ (bKash), নগদ (Nagad), রকেট (Rocket) বা উপায় (Upay)**।\n• পার্সোনাল নম্বর: **${CONTACT_PHONE}**\n\n**কিভাবে পরিশোধ করবেন:**\n১. নিচের **"অনলাইনে ফি পরিশোধ করুন"** বাটনে ক্লিক করুন।\n২. **${CONTACT_PHONE}** নম্বরে Send Money করে শিক্ষার্থী তথ্য, মাস ও **TrxID** সাবমিট করুন।\n৩. অ্যাডমিন যাচাই করলেই **ইমেইল কনফার্মেশন** ও প্রিন্টযোগ্য **ডিজিটাল মানি রসিদ** পাবেন!`
      : `**Monthly Coaching Fee & Payment Guide:**\n• Standard monthly coaching fee: **৳1,200/month**.\n• Accepted methods: **bKash, Nagad, Rocket, Upay** (Personal: **${CONTACT_PHONE}**).\n• Submit your **TrxID** via the **Pay Coaching Fee** button below to get email verification & a printable digital receipt!`;
  }

  // 9. Class-Specific Subjects & NCTB Info (Class 4-12!)
  if (
    reqClass !== null ||
    /subject|বিষয়|বই|nctb|class|শ্রেণি|অধ্যায়|chapter|৪র্থ|৫ম|৬ষ্ঠ|৭ম|৮ম|নবম|দশম|একাদশ|দ্বাদশ|ssc|hsc/i.test(
      m,
    )
  ) {
    const rawCls = reqClass || 10;
    const mappedGrade = rawCls === 9 ? 10 : rawCls === 11 ? 12 : rawCls;
    const classMeta = NCTB_CLASSES.find((c) => c.grade === mappedGrade);
    const matchingSubjects = NCTB_SUBJECT_DATABASE.filter((s) =>
      s.classGrades.includes(mappedGrade),
    );

    const subjList =
      matchingSubjects.length > 0
        ? matchingSubjects
            .slice(0, 10)
            .map((s) => `${s.name}${s.code ? ` (${s.code})` : ""}`)
            .join(", ")
        : "বাংলা, ইংরেজি, গণিত, বিজ্ঞান ও আইসিটি";

    // Also show chapters if a specific subject is mentioned
    const specificSubj = matchingSubjects.find((s) =>
      m
        .split(/\s+/)
        .some((w) => w.length >= 2 && s.name.toLowerCase().includes(w)),
    );
    const chapterBlock =
      specificSubj && specificSubj.chapters.length > 0
        ? `\n\n**${specificSubj.name}-এর অধ্যায়সমূহ:**\n${specificSubj.chapters
            .slice(0, 8)
            .map((ch) => `• ${ch}`)
            .join("\n")}`
        : "";

    const classPdfs = knowledge.pdfs
      .filter((p) => p.classGrade === rawCls || p.classGrade === mappedGrade)
      .slice(0, 3);
    const pdfHighlight =
      classPdfs.length > 0
        ? `\n\n**${classMeta?.label || `শ্রেণি ${rawCls}`}-এর জনপ্রিয় পিডিএফ শিট:**\n${classPdfs
            .map((p) => `• ${p.title} (${p.isFree ? "ফ্রি" : `৳${p.price}`})`)
            .join("\n")}`
        : "";

    return isBn
      ? `**${classMeta?.label || `শ্রেণি ${rawCls}`} — বিষয় ও পড়াশোনার তথ্য:**\n• **বিষয়সমূহ:** ${subjList}\n• এই শ্রেণির অধ্যায়ভিত্তিক **পিডিএফ শিট**, **অনলাইন MCQ কুইজ**, **ভিডিও ক্লাস** ও **ব্যাচ ভর্তি** সবই চালু রয়েছে।${chapterBlock}${pdfHighlight}\n\nসংশ্লিষ্ট সেকশনে যেতে নিচের বাটনে ক্লিক করুন:`
      : `**${classMeta?.label || `Class ${rawCls}`} Academic Program:**\n• **Subjects:** ${subjList}\n• Chapter-wise PDF sheets, MCQ quizzes, video lessons, and live batches are available.${chapterBlock} Use the buttons below to explore!`;
  }

  // 10. Video Lessons
  if (/video|ভিডিও|youtube|ইউটিউব|রেকর্ড|লেকচার/i.test(m)) {
    const vList =
      knowledge.videos.length > 0
        ? knowledge.videos
            .slice(0, 4)
            .map(
              (v) => `• **${v.title}** (শ্রেণি ${v.classGrade} • ${v.subject})`,
            )
            .join("\n")
        : "• ৪র্থ থেকে ১২শ শ্রেণির প্রতিটি অধ্যায়ের রেকর্ড করা YouTube ভিডিও ক্লাস রয়েছে (@shikkhanova)।";

    return isBn
      ? `**ভিডিও ক্লাস ও অনলাইন লেকচার:**\n${vList}\n\nসব ক্লাস দেখতে নিচের **"ভিডিও ক্লাস দেখুন"** বাটনে ক্লিক করুন।`
      : `**Video Lessons (@shikkhanova):**\n${vList}\n\nClick **Watch Video Lessons** below!`;
  }

  // 11. Login, Registration, Password Reset & 2FA Security
  if (
    /register|রেজিস্ট্রেশন|ভর্তি হতে|account|অ্যাকাউন্ট|login|লগইন|password|পাসওয়ার্ড|2fa|টু-ফ্যাক্টর/i.test(
      m,
    )
  ) {
    return isBn
      ? `**অ্যাকাউন্ট, রেজিস্ট্রেশন ও ২FA নিরাপত্তা গাইড:**\n• **শিক্ষার্থী রেজিস্ট্রেশন:** নাম, ইমেইল, ফোন, শ্রেণি (৪র্থ–১২শ) ও রোল দিয়ে সহজেই অ্যাকাউন্ট খুলতে পারবেন।\n• **শিক্ষক রেজিস্ট্রেশন:** শিক্ষকদের জন্য থাকছে **৩ মাস (৯০ দিন) ফ্রি ট্রায়াল**।\n• **টু-ফ্যাক্টর নিরাপত্তা (2FA):** লগইনের পর প্রোফাইল বা **পাসওয়ার্ড ও ২FA সেটিংস** থেকে ইমেইল OTP ভিত্তিক ২FA চালু/বন্ধ করতে পারবেন।\n• **পাসওয়ার্ড ভুলে গেলে:** লগইন পেজ থেকে ইমেইলে ৬ ডিজিটের কোড পাঠিয়ে রিসেট করা যায়।\n\nপ্রয়োজনীয় পেজে যেতে নিচের বাটনে ক্লিক করুন:`
      : `**Account, Registration & 2FA Security Guide:**\n• **Students** can register with Class (4–12) & Roll; **Teachers** receive a **90-day free trial**.\n• **2FA Email Security:** Toggle Two-Factor Authentication ON/OFF anytime inside **Password & 2FA Settings**.\n• Forgot password? Reset securely via a 6-digit email OTP.\n\nUse the buttons below to get started!`;
  }

  // 12. About / Chairman / Contact / Helpline / Live Human
  if (
    /human|agent|admin|sir|call|phone|whatsapp|contact|নাম্বার|ফোন|কল|কথা|ঠিকানা|address|location|about|পরিচিতি|চেয়ারম্যান|রবিউল|সময়|open|খোলা/i.test(
      m,
    )
  ) {
    return isBn
      ? `**নীলফামারী ক্যাডেট একাডেমি — পরিচিতি ও যোগাযোগ:**\n• **প্রতিষ্ঠাতা ও পরিচালক:** ${DIRECTOR}\n• **ফোন / WhatsApp হেল্পলাইন:** **${CONTACT_PHONE}**\n• **ইমেইল:** **${CONTACT_EMAIL}**\n• **ঠিকানা:** ${LOCATION}\n• **অফিস সময়:** শনিবার – বৃহস্পতিবার (সকাল ৮:০০ – রাত ৮:০০)\n\nসরাসরি চ্যাটে আমাদের টিম মেম্বারের সাথে কথা বলতে চাইলে উপরের **"Live Team-এর সাথে কথা বলুন"** বাটনে ক্লিক করুন অথবা নিচের বাটন ব্যবহার করুন:`
      : `**Nilphamari Cadet Academy Info & Support:**\n• **Founder & Director:** ${DIRECTOR}\n• **Phone / WhatsApp:** **${CONTACT_PHONE}**\n• **Email:** **${CONTACT_EMAIL}**\n• **Address:** ${LOCATION}\n• **Hours:** Saturday – Thursday, 8:00 AM – 8:00 PM\n\nClick **"Live Team"** above for live human support right here!`;
  }

  // 13. Live Knowledge Search across FAQs, PDFs, Courses & Notices for any other custom query!
  const qWords = m.split(/[\s,?.!]+/).filter((w) => w.length >= 2);
  const faqMatch = knowledge.faqs.find((f) =>
    qWords.some((w) => f.question.toLowerCase().includes(w)),
  );
  if (faqMatch) {
    return isBn
      ? `**${faqMatch.question}**\n${faqMatch.answer}\n\nআরও কিছু জানতে চাইলে আমাকে জিজ্ঞাসা করুন অথবা নিচের বাটনগুলো ব্যবহার করুন:`
      : `**${faqMatch.question}**\n${faqMatch.answer}`;
  }

  const courseMatches = knowledge.courses.filter((c) =>
    qWords.some(
      (w) =>
        c.title.toLowerCase().includes(w) ||
        c.category.toLowerCase().includes(w) ||
        c.description.toLowerCase().includes(w),
    ),
  );
  const pdfMatches = knowledge.pdfs.filter((p) =>
    qWords.some(
      (w) =>
        p.title.toLowerCase().includes(w) ||
        p.subject.toLowerCase().includes(w),
    ),
  );

  if (courseMatches.length > 0 || pdfMatches.length > 0) {
    const parts: string[] = [];
    if (courseMatches.length > 0) {
      parts.push(
        `**সম্পর্কিত কোর্স:**\n${courseMatches
          .slice(0, 3)
          .map((c) => `• **${c.title}** — ফি: **${c.price}** (${c.duration})`)
          .join("\n")}`,
      );
    }
    if (pdfMatches.length > 0) {
      parts.push(
        `**সম্পর্কিত পিডিএফ শিট:**\n${pdfMatches
          .slice(0, 3)
          .map(
            (p) =>
              `• **${p.title}** (শ্রেণি ${p.classGrade} • ${
                p.isFree ? "ফ্রি" : `৳${p.price}`
              })`,
          )
          .join("\n")}`,
      );
    }
    return `${parts.join("\n\n")}\n\nনিচের বাটনে ক্লিক করে সরাসরি বিস্তারিত দেখতে পারবেন।`;
  }

  // Natural, friendly public fallback (never expose API key/quota/limit errors to visitors)
  if (llmFailureContext?.hasExternalKeys) {
    return isBn
      ? `আপনার প্রশ্নটি পেয়েছি: **"${userMessage.trim()}"**।\n\nএই মুহূর্তে অনেক শিক্ষার্থী একসাথে প্রশ্ন করায় বিস্তারিত উত্তর প্রস্তুত হতে একটু সময় লাগছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন—অথবা নীলফামারী ক্যাডেট একাডেমির কোর্স, শ্রেণি ৪–১২ বিষয় ও অধ্যায়, PDF শিট, অনলাইন কুইজ, ফলাফল বা গাণিতিক হিসাব সম্পর্কে সরাসরি জিজ্ঞাসা করলে আমি সাথে সাথেই সাহায্য করতে পারব!`
      : `I received your question: **"${userMessage.trim()}"**.\n\nOur assistant is currently handling high student traffic, so detailed AI analysis may take a moment. Please try again shortly, or ask me directly about Nilphamari Cadet Academy courses, Class 4–12 subjects, PDF sheets, online quizzes, or math calculations!`;
  }

  return isBn
    ? `আপনার প্রশ্নটি পেয়েছি: **"${userMessage.trim()}"**।\n\nআমি এখন **নীলফামারী ক্যাডেট একাডেমির কোর্স, শ্রেণি ৪–১২ NCTB বিষয় ও অধ্যায়, PDF শিট, অনলাইন কুইজ, রেজাল্ট, ফি, টিচার OMR পোর্টাল এবং গাণিতিক হিসাব** সম্পর্কে সাথে সাথেই সাহায্য করতে পারি। অনুগ্রহ করে এই বিষয়গুলোর মধ্য থেকে যেকোনো প্রশ্ন লিখুন, অথবা সরাসরি আমাদের টিমের সাথে কথা বলতে **"লাইভ সাপোর্ট"** বাটনে ক্লিক করুন!`
    : `I received your question: **"${userMessage.trim()}"**.\n\nI can immediately help you with **Nilphamari Cadet Academy courses, Class 4–12 NCTB subjects, PDF sheets, online quizzes, results, fees, Teacher OMR portal, and math calculations**. Feel free to ask about any of these topics or switch to Live Support!`;
}

export async function generateAiResponse({
  messages = [],
  userMessage = "",
  pageUrl = "/",
  voiceMode = false,
  attachments = [],
}: {
  messages?: ChatMessageRecord[];
  userMessage: string;
  pageUrl?: string;
  voiceMode?: boolean;
  attachments?: ChatAttachmentInput[];
}): Promise<AiEngineResponse> {
  const lang = detectLanguage(userMessage);
  const [config, knowledge, openRouterKey] = await Promise.all([
    getAiConfig(),
    getLiveKnowledge(),
    getOpenRouterApiKeyAsync(),
  ]);
  const hasExternalKeys = Boolean(
    config.geminiApiKey ||
    config.groqApiKey ||
    config.openaiApiKey ||
    openRouterKey,
  );

  let rawReply: string | null = null;
  let provider = "shikkhanova-built-in-ai";
  let providerErrors: string[] = [];

  if (hasExternalKeys) {
    const llmOutcome = await callExternalLLM({
      messages,
      userMessage,
      lang,
      config,
      liveSummary: knowledge.promptSummary,
      pageUrl,
      voiceMode,
      attachments,
    });
    providerErrors = llmOutcome.providerErrors;
    if (llmOutcome.result?.text) {
      rawReply = llmOutcome.result.text;
      provider = llmOutcome.result.provider;
    }
  }

  if (!rawReply) {
    rawReply = generateFullKnowledgeBuiltInReply(userMessage, lang, knowledge, {
      hasExternalKeys,
      providerErrors,
    });
  }

  const reply = sanitizeNoRawPaths(rawReply);
  const { actions, suggestions } = buildContextualActionsAndSuggestions(
    userMessage,
    reply,
    lang,
  );

  return {
    reply,
    provider,
    suggestions,
    actions,
    language: lang,
  };
}

/**
 * Shared LLM runner for /api/tools/ai — reuses the exact same config, key rotation,
 * Vertex AI (AQ.) fallback, Groq/OpenAI/OpenRouter chain, and admin alert system as AIChatbot.
 */
export async function generateToolAiText({
  systemPrompt,
  userPrompt,
  maxTokens = 1600,
}: {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
}): Promise<{ text: string | null; provider: string }> {
  const [config, openRouterKey] = await Promise.all([
    getAiConfig(),
    getOpenRouterApiKeyAsync(),
  ]);

  const turns = [
    { role: "user" as const, content: userPrompt.slice(0, 12000) },
  ];
  const geminiContents: { role: string; parts: GeminiContentPart[] }[] = [
    { role: "user", parts: [{ text: userPrompt.slice(0, 12000) }] },
  ];

  // Try Gemini first if configured
  if (config.geminiApiKey) {
    const geminiModels = await resolveGeminiModels(config.geminiApiKey);
    const isAqKey = config.geminiApiKey.startsWith("AQ.");
    for (const model of geminiModels) {
      const hit = await invokeGeminiSingle(
        config.geminiApiKey,
        model,
        systemPrompt,
        geminiContents,
        maxTokens,
      );
      if (hit.text) {
        return { text: hit.text, provider: model };
      }
      if (isAqKey && (hit.status === 401 || hit.status === 403)) {
        try {
          const vRes = await fetch(
            `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${encodeURIComponent(
              config.geminiApiKey,
            )}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              signal: AbortSignal.timeout(10000),
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemPrompt }] },
                contents: geminiContents,
                generationConfig: {
                  temperature: 0.45,
                  maxOutputTokens: maxTokens,
                },
              }),
            },
          );
          if (vRes.ok) {
            const vData = (await vRes.json()) as {
              candidates?: { content?: { parts?: { text?: string }[] } }[];
            };
            const vReply =
              vData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (vReply) return { text: vReply, provider: model };
          }
        } catch {}
      }
      if (hit.status === 401 || hit.status === 403 || hit.status === 429) {
        void recordAiApiAlert({
          provider: "gemini",
          statusCode: hit.status,
          reason: `Gemini ${model} (HTTP ${hit.status})`,
          sampleQuery: userPrompt.slice(0, 100),
        });
        break;
      }
    }
  }

  // Try Groq
  if (config.groqApiKey) {
    const groqModels = await resolveGroqModels(config.groqApiKey);
    for (const model of groqModels) {
      const hit = await invokeOpenAiCompatible(
        "https://api.groq.com/openai/v1/chat/completions",
        config.groqApiKey,
        model,
        systemPrompt,
        turns,
        maxTokens,
        "Groq",
      );
      if (hit.text) {
        return { text: hit.text, provider: `groq-${model}` };
      }
      if (hit.status === 401 || hit.status === 403 || hit.status === 429) {
        void recordAiApiAlert({
          provider: "groq",
          statusCode: hit.status,
          reason: `Groq ${model} (HTTP ${hit.status})`,
          sampleQuery: userPrompt.slice(0, 100),
        });
        break;
      }
    }
  }

  // Try OpenAI
  if (config.openaiApiKey) {
    const hit = await invokeOpenAiCompatible(
      "https://api.openai.com/v1/chat/completions",
      config.openaiApiKey,
      "gpt-4o-mini",
      systemPrompt,
      turns,
      maxTokens,
      "OpenAI",
    );
    if (hit.text) {
      return { text: hit.text, provider: "openai-gpt-4o-mini" };
    }
  }

  // Try OpenRouter
  if (openRouterKey) {
    for (const model of [
      "openrouter/free",
      "google/gemini-2.0-flash-001",
      "meta-llama/llama-3.3-70b-instruct:free",
    ]) {
      const hit = await invokeOpenAiCompatible(
        "https://openrouter.ai/api/v1/chat/completions",
        openRouterKey,
        model,
        systemPrompt,
        turns,
        maxTokens,
        "OpenRouter",
      );
      if (hit.text) {
        return { text: hit.text, provider: `openrouter-${model}` };
      }
    }
  }

  return { text: null, provider: "fallback" };
}
