import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";
import {
  ensureVisitorTables,
  getRealIp,
  parseUserAgent,
  parseTrafficSource,
  resolveGeoAndIsp,
} from "@/lib/visitorStore";

export const dynamic = "force-dynamic";

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function POST(req: Request) {
  try {
    await ensureVisitorTables();

    const body = (await req.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    const visitorId = String(body.visitorId || "").slice(0, 100);
    const page = String(body.page || "/").slice(0, 260);
    const referrer = String(body.referrer || "").slice(0, 400);
    const language = String(body.language || "").slice(0, 20);
    const screenSize = String(body.screenSize || "").slice(0, 30);
    const utmSource = String(body.utmSource || "").slice(0, 80);
    const utmMedium = String(body.utmMedium || "").slice(0, 80);
    const utmCampaign = String(body.utmCampaign || "").slice(0, 100);
    const chatSessionId = body.chatSessionId
      ? String(body.chatSessionId).slice(0, 100)
      : null;
    const type = body.type === "heartbeat" ? "heartbeat" : "pageview";

    if (!visitorId) {
      return NextResponse.json(
        { ok: false, error: "Missing visitorId" },
        { status: 400 }
      );
    }

    if (page.startsWith("/admin") || page.startsWith("/api")) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const ip = getRealIp(req);
    const ua = req.headers.get("user-agent") || "";
    const parsedUa = parseUserAgent(ua);

    if (parsedUa.isBot) {
      return NextResponse.json({ ok: true, bot: true });
    }

    // 1. Check Blocked IP Firewall
    const blockedRows = await prisma.$queryRaw<
      { ip: string; reason: string | null }[]
    >`SELECT "ip", "reason" FROM "BlockedIp" WHERE "ip" = ${ip} LIMIT 1`.catch(
      () => []
    );

    if (blockedRows.length > 0) {
      return NextResponse.json(
        {
          blocked: true,
          ip,
          reason:
            blockedRows[0].reason ||
            "Access restricted by Nilphamari Cadet Academy Security Firewall.",
        },
        { status: 403 }
      );
    }

    const now = new Date();

    // 2. Heartbeat update
    if (type === "heartbeat") {
      await prisma.$executeRaw`
        UPDATE "VisitorSession"
        SET
          "lastSeen" = ${now},
          "currentPage" = ${page},
          "totalSeconds" = "totalSeconds" + 20,
          "chatSessionId" = COALESCE(${chatSessionId}, "chatSessionId")
        WHERE "visitorId" = ${visitorId}
      `.catch(() => {});

      let proactiveChat: {
        sessionId: string;
        unreadCount: number;
        latestMessage: {
          senderName: string | null;
          content: string;
          createdAt: Date;
        } | null;
      } | null = null;

      try {
        const linkedChatId =
          chatSessionId ||
          (
            await prisma.$queryRaw<{ chatSessionId: string | null }[]>`
              SELECT "chatSessionId" FROM "VisitorSession" WHERE "visitorId" = ${visitorId} LIMIT 1
            `
          )[0]?.chatSessionId;

        if (linkedChatId) {
          const cs = await prisma.$queryRaw<
            { id: string; unreadVisitor: number }[]
          >`
            SELECT "id", "unreadVisitor" FROM "ChatSession"
            WHERE "id" = ${linkedChatId} AND "unreadVisitor" > 0
            LIMIT 1
          `;
          if (cs.length > 0) {
            const latestMsgs = await prisma.$queryRaw<
              { senderName: string | null; content: string; createdAt: Date }[]
            >`
              SELECT "senderName", "content", "createdAt"
              FROM "ChatMessage"
              WHERE "sessionId" = ${linkedChatId} AND "sender" = 'admin'
              ORDER BY "createdAt" DESC
              LIMIT 1
            `;
            proactiveChat = {
              sessionId: cs[0].id,
              unreadCount: cs[0].unreadVisitor,
              latestMessage: latestMsgs[0] || null,
            };
          }
        }
      } catch {
        // Non-fatal
      }

      return NextResponse.json({
        ok: true,
        ip,
        blocked: false,
        proactiveChat,
      });
    }

    // 3. Full Pageview tracking
    const source = parseTrafficSource(referrer, utmSource);
    const existingRows = await prisma.$queryRaw<
      {
        id: string;
        ip: string;
        country: string | null;
        city: string | null;
        region: string | null;
        isp: string | null;
        pagesVisited: unknown;
        lastSeen: Date;
        visitCount: number;
      }[]
    >`
      SELECT "id", "ip", "country", "city", "region", "isp", "pagesVisited", "lastSeen", "visitCount"
      FROM "VisitorSession"
      WHERE "visitorId" = ${visitorId}
      LIMIT 1
    `.catch(() => []);

    const existing = existingRows[0];
    let geo = {
      country: existing?.country || "Unknown",
      countryCode: "",
      city: existing?.city || "Unknown",
      region: existing?.region || "",
      timezone: "",
      isp: existing?.isp || "Unknown ISP",
      lat: null as number | null,
      lon: null as number | null,
    };

    if (!existing || !existing.country || existing.ip !== ip) {
      geo = await resolveGeoAndIsp(ip);
    }

    let pagesArr: string[] = [];
    if (Array.isArray(existing?.pagesVisited)) {
      pagesArr = (existing.pagesVisited as unknown[]).map(String);
    }
    if (pagesArr[pagesArr.length - 1] !== page) {
      pagesArr.push(page);
      if (pagesArr.length > 30) pagesArr = pagesArr.slice(-30);
    }
    const pagesJson = JSON.stringify(pagesArr);

    let isNewSession = false;
    let isNewVisitorToday = false;

    if (!existing) {
      isNewSession = true;
      isNewVisitorToday = true;

      await prisma.$executeRaw`
        INSERT INTO "VisitorSession" (
          "id", "visitorId", "ip", "country", "countryCode", "city", "region",
          "timezone", "isp", "lat", "lon", "device", "os", "browser", "userAgent",
          "language", "screenSize", "referrer", "source", "utmSource", "utmMedium",
          "utmCampaign", "currentPage", "pagesVisited", "pageViewCount", "totalSeconds",
          "visitCount", "firstSeen", "lastSeen", "chatSessionId", "isBot"
        ) VALUES (
          ${`vs_${randomUUID()}`}, ${visitorId}, ${ip}, ${geo.country}, ${geo.countryCode},
          ${geo.city}, ${geo.region}, ${geo.timezone}, ${geo.isp}, ${geo.lat}, ${geo.lon},
          ${parsedUa.device}, ${parsedUa.os}, ${parsedUa.browser}, ${ua.slice(0, 300)},
          ${language}, ${screenSize}, ${referrer || null}, ${source}, ${utmSource || null},
          ${utmMedium || null}, ${utmCampaign || null}, ${page}, ${pagesJson}::jsonb,
          1, 0, 1, ${now}, ${now}, ${chatSessionId}, false
        )
        ON CONFLICT ("visitorId") DO UPDATE SET
          "ip" = ${ip},
          "currentPage" = ${page},
          "lastSeen" = ${now}
      `;
    } else {
      const thirtyMinAgo = new Date(Date.now() - 30 * 60 * 1000);
      if (new Date(existing.lastSeen) < thirtyMinAgo) {
        isNewSession = true;
      }
      const lastDate = new Date(existing.lastSeen).toISOString().slice(0, 10);
      if (lastDate !== getTodayDateString()) {
        isNewVisitorToday = true;
      }

      const nextVisitCount = existing.visitCount + (isNewSession ? 1 : 0);

      await prisma.$executeRaw`
        UPDATE "VisitorSession"
        SET
          "ip" = ${ip},
          "country" = ${geo.country},
          "city" = ${geo.city},
          "region" = COALESCE(NULLIF(${geo.region}, ''), "region"),
          "isp" = ${geo.isp},
          "device" = ${parsedUa.device},
          "os" = ${parsedUa.os},
          "browser" = ${parsedUa.browser},
          "currentPage" = ${page},
          "pagesVisited" = ${pagesJson}::jsonb,
          "pageViewCount" = "pageViewCount" + 1,
          "visitCount" = ${nextVisitCount},
          "lastSeen" = ${now},
          "chatSessionId" = COALESCE(${chatSessionId}, "chatSessionId")
        WHERE "visitorId" = ${visitorId}
      `;
    }

    // Insert detailed VisitorLog row
    await prisma.$executeRaw`
      INSERT INTO "VisitorLog" (
        "id", "visitorId", "ip", "page", "referrer", "source",
        "country", "city", "region", "isp", "device", "os", "browser", "userAgent", "createdAt"
      ) VALUES (
        ${`vl_${randomUUID()}`}, ${visitorId}, ${ip}, ${page}, ${referrer || null}, ${source},
        ${geo.country}, ${geo.city}, ${geo.region}, ${geo.isp},
        ${parsedUa.device}, ${parsedUa.os}, ${parsedUa.browser}, ${ua.slice(0, 300)}, ${now}
      )
    `.catch(() => {});

    // Update DailyVisitor stats
    const today = getTodayDateString();
    const uniqInc = isNewVisitorToday ? 1 : 0;
    const deskInc =
      isNewVisitorToday && parsedUa.device === "Desktop" ? 1 : 0;
    const mobInc = isNewVisitorToday && parsedUa.device === "Mobile" ? 1 : 0;
    const tabInc = isNewVisitorToday && parsedUa.device === "Tablet" ? 1 : 0;

    await prisma.$executeRaw`
      INSERT INTO "DailyVisitor" (
        "id", "date", "uniqueCount", "totalHits", "desktopCount", "mobileCount", "tabletCount", "updatedAt"
      ) VALUES (
        ${`dv_${today}`}, ${today}, 1, 1,
        ${parsedUa.device === "Desktop" ? 1 : 0},
        ${parsedUa.device === "Mobile" ? 1 : 0},
        ${parsedUa.device === "Tablet" ? 1 : 0},
        ${now}
      )
      ON CONFLICT ("date") DO UPDATE SET
        "totalHits" = "DailyVisitor"."totalHits" + 1,
        "uniqueCount" = "DailyVisitor"."uniqueCount" + ${uniqInc},
        "desktopCount" = "DailyVisitor"."desktopCount" + ${deskInc},
        "mobileCount" = "DailyVisitor"."mobileCount" + ${mobInc},
        "tabletCount" = "DailyVisitor"."tabletCount" + ${tabInc},
        "updatedAt" = ${now}
    `.catch(() => {});

    return NextResponse.json({ ok: true, ip, blocked: false });
  } catch (err) {
    console.error("[/api/track POST] error:", err);
    return NextResponse.json({ ok: true, fallback: true });
  }
}
