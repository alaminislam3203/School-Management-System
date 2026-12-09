export type RankTierId =
  | "STARTER"
  | "BRONZE"
  | "SILVER"
  | "TITANIUM"
  | "GOLD"
  | "PLATINUM"
  | "DIAMOND";

export interface RankTierMeta {
  id: RankTierId;
  name: string;
  bnName: string;
  emoji: string;
  minStreak: number;
  minXp: number;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  cardGradient: string;
  rewardText: string;
}

export const RANK_TIERS: RankTierMeta[] = [
  {
    id: "STARTER",
    name: "Starter",
    bnName: "নতুন শিক্ষার্থী",
    emoji: "🌱",
    minStreak: 0,
    minXp: 0,
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-700",
    badgeBorder: "border-slate-300",
    cardGradient: "from-slate-700 via-slate-800 to-slate-900",
    rewardText: "প্রতিদিন পড়াশোনা শুরু করুন",
  },
  {
    id: "BRONZE",
    name: "Bronze",
    bnName: "ব্রোঞ্জ",
    emoji: "🥉",
    minStreak: 3,
    minXp: 100,
    badgeBg: "bg-amber-900/20",
    badgeText: "text-amber-300",
    badgeBorder: "border-amber-600/50",
    cardGradient: "from-amber-800 via-orange-900 to-stone-900",
    rewardText: "প্রোফাইলে ব্রোঞ্জ ব্যাজ আনলক",
  },
  {
    id: "SILVER",
    name: "Silver",
    bnName: "সিলভার",
    emoji: "🥈",
    minStreak: 7,
    minXp: 350,
    badgeBg: "bg-slate-200/20",
    badgeText: "text-slate-200",
    badgeBorder: "border-slate-300/60",
    cardGradient: "from-slate-500 via-slate-700 to-slate-900",
    rewardText: "+১টি ফ্রি Streak Freeze বোনাস",
  },
  {
    id: "TITANIUM",
    name: "Titanium",
    bnName: "টাইটানিয়াম",
    emoji: "🛡️",
    minStreak: 14,
    minXp: 800,
    badgeBg: "bg-sky-500/20",
    badgeText: "text-sky-200",
    badgeBorder: "border-sky-400/50",
    cardGradient: "from-sky-700 via-slate-800 to-slate-950",
    rewardText: "লিডারবোর্ডে স্পেশাল টাইটানিয়াম ট্যাগ",
  },
  {
    id: "GOLD",
    name: "Gold",
    bnName: "গোল্ড",
    emoji: "🥇",
    minStreak: 30,
    minXp: 1800,
    badgeBg: "bg-yellow-400/20",
    badgeText: "text-yellow-300",
    badgeBorder: "border-yellow-400/60",
    cardGradient: "from-yellow-500 via-amber-700 to-amber-950",
    rewardText: "+২টি ফ্রি Streak Freeze + গোল্ড ফ্রেম",
  },
  {
    id: "PLATINUM",
    name: "Platinum",
    bnName: "প্ল্যাটিনাম",
    emoji: "💠",
    minStreak: 60,
    minXp: 3500,
    badgeBg: "bg-cyan-400/20",
    badgeText: "text-cyan-200",
    badgeBorder: "border-cyan-300/60",
    cardGradient: "from-cyan-500 via-blue-700 to-slate-950",
    rewardText: "প্রোফাইলে অ্যানিমেটেড প্ল্যাটিনাম শাইন",
  },
  {
    id: "DIAMOND",
    name: "Diamond",
    bnName: "ডায়মন্ড",
    emoji: "💎",
    minStreak: 100,
    minXp: 7000,
    badgeBg: "bg-indigo-400/25",
    badgeText: "text-indigo-200",
    badgeBorder: "border-indigo-300/70",
    cardGradient: "from-indigo-500 via-blue-700 to-slate-950",
    rewardText: "Hall of Fame ও সর্বোচ্চ ডায়মন্ড সম্মাননা",
  },
];

export const MAIN_RANK_TIERS = RANK_TIERS.filter((t) => t.id !== "STARTER");

/**
 * Returns YYYY-MM-DD in Asia/Dhaka timezone.
 */
export function getDhakaDateKey(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  } catch {
    const dhakaMs = date.getTime() + 6 * 60 * 60 * 1000;
    return new Date(dhakaMs).toISOString().slice(0, 10);
  }
}

/**
 * Difference in whole calendar days between two YYYY-MM-DD keys (b - a).
 */
export function diffDaysBetweenKeys(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  if (!ay || !am || !ad || !by || !bm || !bd) return 999;
  const utcA = Date.UTC(ay, am - 1, ad);
  const utcB = Date.UTC(by, bm - 1, bd);
  return Math.round((utcB - utcA) / (24 * 60 * 60 * 1000));
}

export function getLastNDaysKeys(n = 7, fromDate: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(fromDate.getTime() - i * 24 * 60 * 60 * 1000);
    keys.push(getDhakaDateKey(d));
  }
  return keys;
}

export function computeRankInfo(longestStreak: number, studyXp: number) {
  let currentIdx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    const tier = RANK_TIERS[i];
    if (longestStreak >= tier.minStreak || studyXp >= tier.minXp) {
      currentIdx = i;
    }
  }
  const current = RANK_TIERS[currentIdx];
  const next =
    currentIdx < RANK_TIERS.length - 1 ? RANK_TIERS[currentIdx + 1] : null;

  let progressPercent = 100;
  if (next) {
    const streakSpan = Math.max(1, next.minStreak - current.minStreak);
    const xpSpan = Math.max(1, next.minXp - current.minXp);
    const streakProg = Math.min(
      1,
      Math.max(0, (longestStreak - current.minStreak) / streakSpan)
    );
    const xpProg = Math.min(
      1,
      Math.max(0, (studyXp - current.minXp) / xpSpan)
    );
    progressPercent = Math.round(Math.max(streakProg, xpProg) * 100);
  }

  return { current, next, progressPercent };
}

export type StudyActivityType = "quiz" | "note" | "video" | "checkin";

export const ACTIVITY_XP: Record<StudyActivityType, number> = {
  quiz: 25,
  note: 15,
  video: 15,
  checkin: 10,
};

export function parseStreakHistory(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

export function calculateStreakUpdate(params: {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  streakFreezes: number;
  studyXp: number;
  streakHistory: string | null;
  activityType: StudyActivityType;
  now?: Date;
}) {
  const today = getDhakaDateKey(params.now || new Date());
  const xpEarned = ACTIVITY_XP[params.activityType] ?? 10;
  const newXp = params.studyXp + xpEarned;

  const prevRank = computeRankInfo(params.longestStreak, params.studyXp).current;

  let nextStreak = params.currentStreak;
  let nextFreezes = params.streakFreezes;
  let freezeUsed = false;
  let streakIncremented = false;

  if (!params.lastActiveDate) {
    nextStreak = 1;
    streakIncremented = true;
  } else {
    const gap = diffDaysBetweenKeys(params.lastActiveDate, today);
    if (gap <= 0) {
      // Already active today — keep current streak (minimum 1)
      nextStreak = Math.max(1, params.currentStreak);
    } else if (gap === 1) {
      nextStreak = params.currentStreak + 1;
      streakIncremented = true;
    } else if (gap === 2 && params.streakFreezes > 0) {
      // Missed 1 day, auto-consume 1 Streak Freeze to preserve streak!
      nextFreezes = params.streakFreezes - 1;
      nextStreak = params.currentStreak + 1;
      freezeUsed = true;
      streakIncremented = true;
    } else {
      // Streak broken
      nextStreak = 1;
      streakIncremented = true;
    }
  }

  const nextLongest = Math.max(params.longestStreak, nextStreak);
  const nextRank = computeRankInfo(nextLongest, newXp).current;
  const leveledUpTier =
    nextRank.id !== prevRank.id ? nextRank : null;

  // Award bonus Streak Freezes on reaching Silver (+1) or Gold (+2)
  if (leveledUpTier?.id === "SILVER") nextFreezes += 1;
  if (leveledUpTier?.id === "GOLD") nextFreezes += 2;

  const historySet = new Set(parseStreakHistory(params.streakHistory));
  historySet.add(today);
  const nextHistory = Array.from(historySet).sort().slice(-35);

  return {
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    lastActiveDate: today,
    streakFreezes: nextFreezes,
    studyXp: newXp,
    streakHistory: JSON.stringify(nextHistory),
    xpEarned,
    freezeUsed,
    streakIncremented,
    leveledUpTier,
    rankInfo: computeRankInfo(nextLongest, newXp),
  };
}
