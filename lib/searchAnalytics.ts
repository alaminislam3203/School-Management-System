import prisma from "@/lib/prisma";

let tableEnsured = false;

async function ensureSearchLogTable() {
  if (tableEnsured) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "SearchQueryLog" (
        "id" TEXT PRIMARY KEY,
        "query" TEXT NOT NULL,
        "source" TEXT NOT NULL DEFAULT 'SITE_SEARCH',
        "userRole" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    tableEnsured = true;
  } catch {}
}

export type SearchSourceType =
  | "AI_CHAT"
  | "SITE_SEARCH"
  | "PDF_SEARCH"
  | "QUIZ_SEARCH"
  | "COURSE_SEARCH";

export async function logSearchQuery(
  rawQuery: string,
  source: SearchSourceType = "SITE_SEARCH",
  userRole?: string | null
) {
  const query = String(rawQuery || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
  if (query.length < 2) return;

  try {
    await ensureSearchLogTable();
    const id = `sq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await prisma.$executeRawUnsafe(
      `INSERT INTO "SearchQueryLog" ("id", "query", "source", "userRole") VALUES ($1, $2, $3, $4)`,
      id,
      query,
      source,
      userRole || null
    );
  } catch {}
}

export async function getSearchAnalyticsReport(days = 30) {
  await ensureSearchLogTable();
  const safeDays = Math.min(365, Math.max(1, days));
  const cutoff = new Date(Date.now() - safeDays * 24 * 60 * 60 * 1000);

  const rows = (await prisma.$queryRawUnsafe(
    `SELECT "id", "query", "source", "userRole", "createdAt"
     FROM "SearchQueryLog"
     WHERE "createdAt" >= $1
     ORDER BY "createdAt" DESC
     LIMIT 1000`,
    cutoff
  )) as Array<{
    id: string;
    query: string;
    source: string;
    userRole: string | null;
    createdAt: Date;
  }>;

  const keywordMap = new Map<
    string,
    {
      query: string;
      count: number;
      sources: Record<string, number>;
      lastSeen: string;
    }
  >();
  const sourceCounts: Record<string, number> = {};

  for (const r of rows) {
    const key = r.query.trim().toLowerCase();
    sourceCounts[r.source] = (sourceCounts[r.source] || 0) + 1;

    const existing = keywordMap.get(key);
    const iso =
      r.createdAt instanceof Date
        ? r.createdAt.toISOString()
        : String(r.createdAt);

    if (existing) {
      existing.count += 1;
      existing.sources[r.source] = (existing.sources[r.source] || 0) + 1;
    } else {
      keywordMap.set(key, {
        query: r.query,
        count: 1,
        sources: { [r.source]: 1 },
        lastSeen: iso,
      });
    }
  }

  const topKeywords = Array.from(keywordMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 30);

  return {
    totalQueries: rows.length,
    uniqueQueries: keywordMap.size,
    bySource: Object.entries(sourceCounts).map(([source, count]) => ({
      source,
      count,
    })),
    topKeywords,
    recentQueries: rows.slice(0, 25).map((r) => ({
      id: r.id,
      query: r.query,
      source: r.source,
      createdAt:
        r.createdAt instanceof Date
          ? r.createdAt.toISOString()
          : String(r.createdAt),
    })),
  };
}
