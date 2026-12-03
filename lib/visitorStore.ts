import { prisma } from "@/lib/prisma";

const geoCache = new Map<string, { data: GeoData; expiresAt: number }>();
const GEO_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
let tablesReady = false;

export interface GeoData {
  country: string;
  countryCode: string;
  city: string;
  region: string;
  timezone: string;
  isp: string;
  lat: number | null;
  lon: number | null;
}

export interface ParsedUserAgent {
  device: "Desktop" | "Mobile" | "Tablet" | "Bot";
  os: string;
  browser: string;
  isBot: boolean;
}

export async function ensureVisitorTables(): Promise<void> {
  if (tablesReady) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "DailyVisitor" (
        "id" TEXT NOT NULL,
        "date" TEXT NOT NULL,
        "uniqueCount" INTEGER NOT NULL DEFAULT 0,
        "totalHits" INTEGER NOT NULL DEFAULT 0,
        "desktopCount" INTEGER NOT NULL DEFAULT 0,
        "mobileCount" INTEGER NOT NULL DEFAULT 0,
        "tabletCount" INTEGER NOT NULL DEFAULT 0,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "DailyVisitor_pkey" PRIMARY KEY ("id")
      );
    `);
    await prisma.$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "DailyVisitor_date_key" ON "DailyVisitor"("date");`
    );

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "VisitorLog" (
        "id" TEXT NOT NULL,
        "visitorId" TEXT NOT NULL,
        "ip" TEXT NOT NULL,
        "page" TEXT NOT NULL,
        "referrer" TEXT,
        "source" TEXT,
        "country" TEXT,
        "city" TEXT,
        "region" TEXT,
        "isp" TEXT,
        "device" TEXT,
        "os" TEXT,
        "browser" TEXT,
        "userAgent" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "VisitorLog_pkey" PRIMARY KEY ("id")
      );
    `);
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "VisitorLog_visitorId_idx" ON "VisitorLog"("visitorId");`
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "VisitorLog_ip_idx" ON "VisitorLog"("ip");`
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "VisitorLog_createdAt_idx" ON "VisitorLog"("createdAt");`
    );

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "VisitorSession" (
        "id" TEXT NOT NULL,
        "visitorId" TEXT NOT NULL,
        "ip" TEXT NOT NULL,
        "country" TEXT,
        "countryCode" TEXT,
        "city" TEXT,
        "region" TEXT,
        "timezone" TEXT,
        "isp" TEXT,
        "lat" DOUBLE PRECISION,
        "lon" DOUBLE PRECISION,
        "device" TEXT,
        "os" TEXT,
        "browser" TEXT,
        "userAgent" TEXT,
        "language" TEXT,
        "screenSize" TEXT,
        "referrer" TEXT,
        "source" TEXT,
        "utmSource" TEXT,
        "utmMedium" TEXT,
        "utmCampaign" TEXT,
        "currentPage" TEXT,
        "pagesVisited" JSONB,
        "pageViewCount" INTEGER NOT NULL DEFAULT 1,
        "totalSeconds" INTEGER NOT NULL DEFAULT 0,
        "visitCount" INTEGER NOT NULL DEFAULT 1,
        "firstSeen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "lastSeen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "chatSessionId" TEXT,
        "visitorName" TEXT,
        "visitorEmail" TEXT,
        "visitorPhone" TEXT,
        "isBot" BOOLEAN NOT NULL DEFAULT false,
        CONSTRAINT "VisitorSession_pkey" PRIMARY KEY ("id")
      );
    `);
    await prisma.$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "VisitorSession_visitorId_key" ON "VisitorSession"("visitorId");`
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "VisitorSession_ip_idx" ON "VisitorSession"("ip");`
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "VisitorSession_lastSeen_idx" ON "VisitorSession"("lastSeen");`
    );

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "BlockedIp" (
        "id" TEXT NOT NULL,
        "ip" TEXT NOT NULL,
        "reason" TEXT,
        "blockedBy" TEXT NOT NULL DEFAULT 'Admin',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "BlockedIp_pkey" PRIMARY KEY ("id")
      );
    `);
    await prisma.$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "BlockedIp_ip_key" ON "BlockedIp"("ip");`
    );

    tablesReady = true;
  } catch (err) {
    console.warn("[VisitorStore] ensureVisitorTables warning:", err);
  }
}

export function getRealIp(req: Request): string {
  const headers = req.headers;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0].trim();
    if (first) return first.replace(/^::ffff:/, "");
  }
  const realIp =
    headers.get("x-real-ip") || headers.get("cf-connecting-ip") || "";
  if (realIp) return realIp.replace(/^::ffff:/, "");
  return "127.0.0.1";
}

export function isLocalOrPrivateIp(ip: string): boolean {
  if (!ip) return true;
  const clean = ip.trim();
  return (
    clean === "::1" ||
    clean === "127.0.0.1" ||
    clean === "localhost" ||
    clean.startsWith("192.168.") ||
    clean.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(clean)
  );
}

export function parseUserAgent(ua = ""): ParsedUserAgent {
  const s = String(ua);

  const isBot =
    /bot|crawler|spider|headless|curl|wget|python-requests|slurp|googlebot|bingbot|yandex|facebookexternalhit|whatsapp/i.test(
      s
    );

  let device: ParsedUserAgent["device"] = "Desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(s)) {
    device = "Tablet";
  } else if (
    /mobile|iphone|ipod|android|blackberry|iemobile|opera mini|windows phone/i.test(
      s
    )
  ) {
    device = "Mobile";
  }
  if (isBot) device = "Bot";

  let os = "Unknown";
  if (/windows nt 10\.0/i.test(s)) os = "Windows 10/11";
  else if (/windows/i.test(s)) os = "Windows";
  else if (/android/i.test(s)) {
    const m = s.match(/Android\s([\d.]+)/i);
    os = m ? `Android ${m[1]}` : "Android";
  } else if (/iphone|ipad|ipod/i.test(s)) {
    const m = s.match(/OS\s([\d_]+)/i);
    os = m ? `iOS ${m[1].replace(/_/g, ".")}` : "iOS";
  } else if (/mac os x/i.test(s)) os = "macOS";
  else if (/linux/i.test(s)) os = "Linux";
  else if (/cros/i.test(s)) os = "ChromeOS";

  let browser = "Unknown";
  if (/edg\//i.test(s)) browser = "Edge";
  else if (/opr\/|opera/i.test(s)) browser = "Opera";
  else if (/samsungbrowser/i.test(s)) browser = "Samsung Internet";
  else if (/chrome|crios/i.test(s) && !/edg/i.test(s)) browser = "Chrome";
  else if (/firefox|fxios/i.test(s)) browser = "Firefox";
  else if (/safari/i.test(s) && !/chrome|crios/i.test(s)) browser = "Safari";
  else if (isBot) browser = "Crawler/Bot";

  return { device, os, browser, isBot };
}

export function parseTrafficSource(
  referrer = "",
  utmSource = ""
): string {
  if (utmSource) {
    const u = utmSource.toLowerCase();
    if (u.includes("facebook") || u === "fb") return "Facebook";
    if (u.includes("instagram") || u === "ig") return "Instagram";
    if (u.includes("youtube") || u === "yt") return "YouTube";
    if (u.includes("google")) return "Google";
    if (u.includes("whatsapp")) return "WhatsApp";
    return `Campaign (${utmSource})`;
  }

  if (!referrer) return "Direct";
  const r = referrer.toLowerCase();
  if (r.includes("shikkhanova.com") || r.includes("localhost")) {
    return "Internal";
  }
  if (r.includes("google.")) return "Google Search";
  if (r.includes("bing.com")) return "Bing Search";
  if (r.includes("facebook.com") || r.includes("fb.com") || r.includes("l.facebook"))
    return "Facebook";
  if (r.includes("instagram.com")) return "Instagram";
  if (r.includes("youtube.com") || r.includes("youtu.be")) return "YouTube";
  if (r.includes("tiktok.com")) return "TikTok";
  if (r.includes("whatsapp.com") || r.includes("wa.me")) return "WhatsApp";
  if (r.includes("t.me") || r.includes("telegram")) return "Telegram";

  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    return host || "Referral";
  } catch {
    return "Referral";
  }
}

export async function resolveGeoAndIsp(ip: string): Promise<GeoData> {
  if (isLocalOrPrivateIp(ip)) {
    return {
      country: "Bangladesh (Local)",
      countryCode: "BD",
      city: "Nilphamari",
      region: "Rangpur Division",
      timezone: "Asia/Dhaka",
      isp: "Local Development Network",
      lat: 25.9317,
      lon: 88.856,
    };
  }

  const cached = geoCache.get(ip);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  let data: GeoData | null = null;

  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 3200);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (res.ok) {
      const json = (await res.json()) as Record<string, unknown>;
      if (json && json.success !== false && json.country) {
        const conn = (json.connection || {}) as Record<string, unknown>;
        const tz = (json.timezone || {}) as Record<string, unknown>;
        data = {
          country: String(json.country || "Unknown"),
          countryCode: String(json.country_code || ""),
          city: String(json.city || "Unknown"),
          region: String(json.region || ""),
          timezone: String(tz.id || ""),
          isp: String(conn.isp || conn.org || "Unknown ISP"),
          lat: typeof json.latitude === "number" ? json.latitude : null,
          lon: typeof json.longitude === "number" ? json.longitude : null,
        };
      }
    }
  } catch {
    // Fallback below
  }

  if (!data) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 3200);
      const res = await fetch(
        `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,countryCode,regionName,city,timezone,isp,org,lat,lon`,
        { signal: ctrl.signal }
      );
      clearTimeout(t);
      if (res.ok) {
        const json = (await res.json()) as Record<string, unknown>;
        if (json && json.status === "success") {
          data = {
            country: String(json.country || "Unknown"),
            countryCode: String(json.countryCode || ""),
            city: String(json.city || "Unknown"),
            region: String(json.regionName || ""),
            timezone: String(json.timezone || ""),
            isp: String(json.isp || json.org || "Unknown ISP"),
            lat: typeof json.lat === "number" ? json.lat : null,
            lon: typeof json.lon === "number" ? json.lon : null,
          };
        }
      }
    } catch {
      // Ignore fallback error
    }
  }

  const finalData: GeoData = data || {
    country: "Unknown",
    countryCode: "",
    city: "Unknown",
    region: "",
    timezone: "",
    isp: "Unknown ISP",
    lat: null,
    lon: null,
  };

  geoCache.set(ip, { data: finalData, expiresAt: Date.now() + GEO_CACHE_TTL_MS });
  return finalData;
}
