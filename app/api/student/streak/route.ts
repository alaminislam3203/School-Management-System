import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  calculateStreakUpdate,
  computeRankInfo,
  diffDaysBetweenKeys,
  getDhakaDateKey,
  getLastNDaysKeys,
  parseStreakHistory,
  type StudyActivityType,
} from "@/lib/streak";

export const dynamic = "force-dynamic";

const BN_WEEKDAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"];

function buildWeekDays(history: string[], todayKey: string) {
  const keys = getLastNDaysKeys(7);
  const set = new Set(history);
  return keys.map((key) => {
    const [y, m, d] = key.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return {
      dateKey: key,
      dayLabel: BN_WEEKDAYS[dt.getUTCDay()] || "",
      active: set.has(key),
      isToday: key === todayKey,
    };
  });
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        currentStreak: true,
        longestStreak: true,
        lastActiveDate: true,
        streakFreezes: true,
        studyXp: true,
        streakHistory: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const todayKey = getDhakaDateKey();
    const history = parseStreakHistory(user.streakHistory);
    const activeToday = user.lastActiveDate === todayKey || history.includes(todayKey);

    // Effective current streak display (if missed >1 day and no freeze could save it, show 0 until next activity)
    let effectiveStreak = user.currentStreak;
    if (user.lastActiveDate) {
      const gap = diffDaysBetweenKeys(user.lastActiveDate, todayKey);
      if (gap > 2 || (gap === 2 && user.streakFreezes <= 0)) {
        effectiveStreak = 0;
      }
    }

    const rankInfo = computeRankInfo(user.longestStreak, user.studyXp);

    return NextResponse.json({
      success: true,
      currentStreak: effectiveStreak,
      longestStreak: user.longestStreak,
      lastActiveDate: user.lastActiveDate,
      streakFreezes: user.streakFreezes,
      studyXp: user.studyXp,
      activeToday,
      weekDays: buildWeekDays(history, todayKey),
      rankInfo,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch streak";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let activityType: StudyActivityType = "checkin";
    try {
      const body = await req.json();
      if (
        body?.type === "quiz" ||
        body?.type === "note" ||
        body?.type === "video" ||
        body?.type === "checkin"
      ) {
        activityType = body.type;
      }
    } catch {}

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        currentStreak: true,
        longestStreak: true,
        lastActiveDate: true,
        streakFreezes: true,
        studyXp: true,
        streakHistory: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updated = calculateStreakUpdate({
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      lastActiveDate: user.lastActiveDate,
      streakFreezes: user.streakFreezes,
      studyXp: user.studyXp,
      streakHistory: user.streakHistory,
      activityType,
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        currentStreak: updated.currentStreak,
        longestStreak: updated.longestStreak,
        lastActiveDate: updated.lastActiveDate,
        streakFreezes: updated.streakFreezes,
        studyXp: updated.studyXp,
        streakHistory: updated.streakHistory,
      },
    });

    const todayKey = getDhakaDateKey();
    const history = parseStreakHistory(updated.streakHistory);

    return NextResponse.json({
      success: true,
      currentStreak: updated.currentStreak,
      longestStreak: updated.longestStreak,
      lastActiveDate: updated.lastActiveDate,
      streakFreezes: updated.streakFreezes,
      studyXp: updated.studyXp,
      xpEarned: updated.xpEarned,
      freezeUsed: updated.freezeUsed,
      streakIncremented: updated.streakIncremented,
      leveledUpTier: updated.leveledUpTier,
      activeToday: true,
      weekDays: buildWeekDays(history, todayKey),
      rankInfo: updated.rankInfo,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to update streak";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
