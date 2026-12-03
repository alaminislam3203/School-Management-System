import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";
import { ensureVisitorTables } from "@/lib/visitorStore";
import {
  ensureChatTables,
  getOrCreateSession,
  addChatMessage,
  updateSessionState,
} from "@/lib/chatStore";
import { requireAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

interface VisitorSessionRow {
  id: string;
  visitorId: string;
  ip: string;
  country: string | null;
  countryCode: string | null;
  city: string | null;
  region: string | null;
  timezone: string | null;
  isp: string | null;
  lat: number | null;
  lon: number | null;
  device: string | null;
  os: string | null;
  browser: string | null;
  userAgent: string | null;
  language: string | null;
  screenSize: string | null;
  referrer: string | null;
  source: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  currentPage: string | null;
  pagesVisited: unknown;
  pageViewCount: number;
  totalSeconds: number;
  visitCount: number;
  firstSeen: Date;
  lastSeen: Date;
  chatSessionId: string | null;
  visitorName: string | null;
  visitorEmail: string | null;
  visitorPhone: string | null;
}

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    await ensureVisitorTables();
    const { searchParams } = new URL(req.url);
    const chatSessionId = searchParams.get("chatSessionId");
    const ipParam = searchParams.get("ip");

    if (chatSessionId || ipParam) {
      let visitor: VisitorSessionRow | null = null;
      if (chatSessionId) {
        const rows = await prisma.$queryRaw<VisitorSessionRow[]>`
          SELECT * FROM "VisitorSession" WHERE "chatSessionId" = ${chatSessionId} ORDER BY "lastSeen" DESC LIMIT 1
        `;
        visitor = rows[0] || null;
      }
      if (!visitor && ipParam) {
        const rows = await prisma.$queryRaw<VisitorSessionRow[]>`
          SELECT * FROM "VisitorSession" WHERE "ip" = ${ipParam} ORDER BY "lastSeen" DESC LIMIT 1
        `;
        visitor = rows[0] || null;
      }
      if (!visitor) {
        return NextResponse.json({ visitor: null, logs: [], isBlocked: false });
      }
      const [logs, blocked] = await Promise.all([
        prisma.$queryRaw<
          { id: string; page: string; source: string | null; createdAt: Date }[]
        >`
          SELECT "id", "page", "source", "createdAt"
          FROM "VisitorLog"
          WHERE "visitorId" = ${visitor.visitorId}
          ORDER BY "createdAt" DESC
          LIMIT 25
        `,
        prisma.$queryRaw<{ ip: string }[]>`
          SELECT "ip" FROM "BlockedIp" WHERE "ip" = ${visitor.ip} LIMIT 1
        `,
      ]);
      const threeMinAgo = Date.now() - 3 * 60 * 1000;
      return NextResponse.json({
        visitor: {
          ...visitor,
          isOnline: new Date(visitor.lastSeen).getTime() >= threeMinAgo,
        },
        logs,
        isBlocked: blocked.length > 0,
      });
    }

    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const filter = searchParams.get("filter") || "all";

    const [visitors, blockedIps, dailyRows, recentLogs] = await Promise.all([
      prisma.$queryRaw<VisitorSessionRow[]>`
        SELECT * FROM "VisitorSession"
        ORDER BY "lastSeen" DESC
        LIMIT 250
      `,
      prisma.$queryRaw<
        {
          id: string;
          ip: string;
          reason: string | null;
          blockedBy: string;
          createdAt: Date;
        }[]
      >`SELECT * FROM "BlockedIp" ORDER BY "createdAt" DESC`,
      prisma.$queryRaw<
        {
          date: string;
          uniqueCount: number;
          totalHits: number;
          desktopCount: number;
          mobileCount: number;
          tabletCount: number;
        }[]
      >`SELECT * FROM "DailyVisitor" ORDER BY "date" DESC LIMIT 14`,
      prisma.$queryRaw<
        {
          id: string;
          visitorId: string;
          ip: string;
          page: string;
          source: string | null;
          country: string | null;
          city: string | null;
          device: string | null;
          createdAt: Date;
        }[]
      >`SELECT "id", "visitorId", "ip", "page", "source", "country", "city", "device", "createdAt" FROM "VisitorLog" ORDER BY "createdAt" DESC LIMIT 40`,
    ]);

    const blockedSet = new Set(blockedIps.map((b) => b.ip));
    const threeMinAgo = Date.now() - 3 * 60 * 1000;
    const todayStr = new Date().toISOString().slice(0, 10);

    // Enrich with linked ChatSession contact info if missing
    const chatIds = Array.from(
      new Set(
        visitors.map((v) => v.chatSessionId).filter((x): x is string => Boolean(x))
      )
    );
    const chatMap = new Map<
      string,
      {
        visitorName: string | null;
        visitorEmail: string | null;
        visitorPhone: string | null;
        detectedInterest: string | null;
      }
    >();

    if (chatIds.length > 0) {
      await ensureChatTables();
      try {
        const chatRows = await prisma.$queryRaw<
          {
            id: string;
            visitorName: string | null;
            visitorEmail: string | null;
            visitorPhone: string | null;
            detectedInterest: string | null;
          }[]
        >`
          SELECT "id", "visitorName", "visitorEmail", "visitorPhone", "detectedInterest"
          FROM "ChatSession"
        `;
        for (const c of chatRows) {
          chatMap.set(c.id, c);
        }
      } catch {
        // Non-fatal
      }
    }

    const enriched = visitors.map((v) => {
      const chat = v.chatSessionId ? chatMap.get(v.chatSessionId) : undefined;
      return {
        ...v,
        visitorName: v.visitorName || chat?.visitorName || null,
        visitorEmail: v.visitorEmail || chat?.visitorEmail || null,
        visitorPhone: v.visitorPhone || chat?.visitorPhone || null,
        detectedInterest: chat?.detectedInterest || null,
        isOnline: new Date(v.lastSeen).getTime() >= threeMinAgo,
        isBlocked: blockedSet.has(v.ip),
      };
    });

    const filtered = enriched.filter((v) => {
      if (filter === "online" && !v.isOnline) return false;
      if (filter === "returning" && v.visitCount < 2) return false;
      if (
        filter === "identified" &&
        !v.visitorName &&
        !v.visitorEmail &&
        !v.visitorPhone
      ) {
        return false;
      }
      if (!search) return true;
      return [
        v.ip,
        v.country,
        v.city,
        v.isp,
        v.currentPage,
        v.source,
        v.device,
        v.os,
        v.browser,
        v.visitorName,
        v.visitorEmail,
        v.visitorPhone,
      ]
        .filter(Boolean)
        .some((f) => String(f).toLowerCase().includes(search));
    });

    const countryCounts: Record<string, number> = {};
    const pageCounts: Record<string, number> = {};
    const sourceCounts: Record<string, number> = {};
    const deviceCounts: Record<string, number> = {};

    for (const v of enriched) {
      const c = v.country || "Unknown";
      countryCounts[c] = (countryCounts[c] || 0) + 1;
      const p = v.currentPage || "/";
      pageCounts[p] = (pageCounts[p] || 0) + 1;
      const s = v.source || "Direct";
      sourceCounts[s] = (sourceCounts[s] || 0) + 1;
      const d = v.device || "Desktop";
      deviceCounts[d] = (deviceCounts[d] || 0) + 1;
    }

    const toSorted = (obj: Record<string, number>, max = 8) =>
      Object.entries(obj)
        .sort((a, b) => b[1] - a[1])
        .slice(0, max)
        .map(([name, count]) => ({ name, count }));

    const todayRow = dailyRows.find((d) => d.date === todayStr);
    const totalPageViews = enriched.reduce(
      (sum, v) => sum + (v.pageViewCount || 1),
      0
    );

    return NextResponse.json({
      visitors: filtered,
      blockedIps,
      daily: dailyRows,
      recentLogs,
      stats: {
        onlineNow: enriched.filter((v) => v.isOnline).length,
        todayUnique:
          todayRow?.uniqueCount ||
          enriched.filter(
            (v) => new Date(v.lastSeen).toISOString().slice(0, 10) === todayStr
          ).length,
        todayHits: todayRow?.totalHits || 0,
        totalTracked: enriched.length,
        totalPageViews,
        blockedCount: blockedIps.length,
        returningCount: enriched.filter((v) => v.visitCount >= 2).length,
        identifiedCount: enriched.filter(
          (v) => v.visitorName || v.visitorEmail || v.visitorPhone
        ).length,
      },
      breakdowns: {
        countries: toSorted(countryCounts, 8),
        pages: toSorted(pageCounts, 8),
        sources: toSorted(sourceCounts, 8),
        devices: toSorted(deviceCounts, 4),
      },
    });
  } catch (err) {
    console.error("[/api/admin/visitors GET] error:", err);
    return NextResponse.json(
      { error: "Failed to load visitor analytics" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    await ensureVisitorTables();
    const body = (await req.json()) as {
      action?: string;
      ip?: string;
      reason?: string;
      visitorId?: string;
      message?: string;
    };
    const { action } = body;

    if (action === "block_ip") {
      const cleanIp = String(body.ip || "").trim();
      if (!cleanIp) {
        return NextResponse.json(
          { error: "Valid IP address required" },
          { status: 400 }
        );
      }
      const cleanReason =
        String(body.reason || "").trim() ||
        "Suspicious / abusive activity blocked by Admin";
      const now = new Date();
      await prisma.$executeRaw`
        INSERT INTO "BlockedIp" ("id", "ip", "reason", "blockedBy", "createdAt")
        VALUES (${`bip_${randomUUID()}`}, ${cleanIp}, ${cleanReason}, ${auth.admin.name}, ${now})
        ON CONFLICT ("ip") DO UPDATE SET
          "reason" = ${cleanReason},
          "blockedBy" = ${auth.admin.name}
      `;
      return NextResponse.json({ success: true, blockedIp: cleanIp });
    }

    if (action === "unblock_ip") {
      const cleanIp = String(body.ip || "").trim();
      if (!cleanIp) {
        return NextResponse.json(
          { error: "Valid IP address required" },
          { status: 400 }
        );
      }
      await prisma.$executeRaw`
        DELETE FROM "BlockedIp" WHERE "ip" = ${cleanIp}
      `;
      return NextResponse.json({ success: true, unblockedIp: cleanIp });
    }

    if (action === "delete_visitor") {
      const vid = String(body.visitorId || "").trim();
      if (!vid) {
        return NextResponse.json(
          { error: "Missing visitorId" },
          { status: 400 }
        );
      }
      await prisma.$executeRaw`
        DELETE FROM "VisitorLog" WHERE "visitorId" = ${vid}
      `;
      await prisma.$executeRaw`
        DELETE FROM "VisitorSession" WHERE "visitorId" = ${vid}
      `;
      return NextResponse.json({ success: true });
    }

    if (action === "proactive_message") {
      const vid = String(body.visitorId || "").trim();
      const msg = String(body.message || "").trim();
      if (!vid || !msg) {
        return NextResponse.json(
          { error: "visitorId and message are required" },
          { status: 400 }
        );
      }

      await ensureChatTables();
      const vRows = await prisma.$queryRaw<
        { chatSessionId: string | null; currentPage: string | null; language: string | null }[]
      >`
        SELECT "chatSessionId", "currentPage", "language"
        FROM "VisitorSession"
        WHERE "visitorId" = ${vid}
        LIMIT 1
      `;
      const existingVisitor = vRows[0];
      const chatSession = await getOrCreateSession(
        existingVisitor?.chatSessionId || `pro_${vid.slice(0, 12)}`,
        {
          pageUrl: existingVisitor?.currentPage || "/",
          language: "bn",
        }
      );

      if (!existingVisitor?.chatSessionId) {
        await prisma.$executeRaw`
          UPDATE "VisitorSession"
          SET "chatSessionId" = ${chatSession.id}
          WHERE "visitorId" = ${vid}
        `.catch(() => {});
      }

      await updateSessionState(chatSession.id, {
        mode: "live",
        needsHuman: false,
        unreadAdmin: 0,
      });

      const savedMsg = await addChatMessage({
        sessionId: chatSession.id,
        sender: "admin",
        senderName: auth.admin.name,
        senderImage: auth.admin.image || "/logo.png",
        senderRole: "Support Team",
        content: msg,
        incrementVisitorUnread: true,
      });

      return NextResponse.json({
        success: true,
        chatSessionId: chatSession.id,
        message: savedMsg,
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("[/api/admin/visitors POST] error:", err);
    return NextResponse.json(
      { error: "Failed to execute visitor action" },
      { status: 500 }
    );
  }
}
