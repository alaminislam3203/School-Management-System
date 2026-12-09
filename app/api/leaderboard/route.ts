import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { computeRankInfo, type RankTierMeta } from "@/lib/streak";

export const dynamic = "force-dynamic";

export interface LeaderboardPerformer {
  id: string;
  studentId?: string | null;
  rank?: number;
  name: string;
  photoUrl: string;
  classGrade: number;
  rollNumber?: number;
  subject: string;
  period: "weekly" | "monthly";
  totalScore: number;
  examScorePercent: number;
  attendancePercent: number;
  attentiveMin: number;
  examsCount?: number;
  date?: string;
  displayScore?: number;
  currentStreak?: number;
  studyXp?: number;
  rankTier?: Pick<RankTierMeta, "id" | "name" | "bnName" | "emoji">;
}

const SUBJECT_MATCHERS: Record<string, string[]> = {
  Physics: ["physics", "পদার্থ"],
  Mathematics: ["math", "mathematics", "গণিত", "উচ্চতর গণিত"],
  Chemistry: ["chemistry", "রসায়ন", "রসায়ন"],
  Biology: ["biology", "জীববিজ্ঞান", "জীব"],
  English: ["english", "ইংরেজি"],
  Bangla: ["bangla", "বাংলা"],
  "General Science": ["general science", "science", "বিজ্ঞান", "সাধারণ বিজ্ঞান"],
};

function matchesSubjectName(rawName: string, targetSubject: string): boolean {
  const lower = rawName.toLowerCase();
  if (lower.includes(targetSubject.toLowerCase())) return true;
  const keywords = SUBJECT_MATCHERS[targetSubject] || [];
  return keywords.some((kw) => lower.includes(kw));
}

function formatBnDate(dt: Date): string {
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(dt);
  } catch {
    return dt.toISOString().slice(0, 10);
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const subject = searchParams.get("subject") || "all";
    const classGradeParam = searchParams.get("classGrade");
    const period =
      (searchParams.get("period") as "weekly" | "monthly") === "monthly"
        ? "monthly"
        : "weekly";

    const now = Date.now();
    const cutoffDays = period === "weekly" ? 7 : 30;
    const cutoffDate = new Date(now - cutoffDays * 24 * 60 * 60 * 1000);

    const classFilter =
      classGradeParam && classGradeParam !== "all"
        ? Number.parseInt(classGradeParam, 10)
        : undefined;

    // 1. Fetch real ExamResult records from PostgreSQL
    const allResults = await prisma.examResult.findMany({
      where: Number.isFinite(classFilter) ? { classGrade: classFilter } : undefined,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            image: true,
            currentStreak: true,
            longestStreak: true,
            studyXp: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 400,
    });

    // Apply period filter, with graceful fallback to all available DB results if none in window
    let periodFallback = false;
    let scopedResults = allResults.filter((r) => r.createdAt >= cutoffDate);
    if (scopedResults.length === 0 && allResults.length > 0) {
      scopedResults = allResults;
      periodFallback = true;
    }

    // 2. Fetch real Attendance records for accurate attendance %
    const attendanceRows = await prisma.attendance.findMany({
      where: Number.isFinite(classFilter) ? { classGrade: classFilter } : undefined,
      select: {
        studentId: true,
        classGrade: true,
        rollNumber: true,
        status: true,
      },
      take: 2000,
    });

    const attendanceMap = new Map<string, { present: number; total: number }>();
    for (const row of attendanceRows) {
      const keys = [
        row.studentId ? `uid:${row.studentId}` : "",
        `cr:${row.classGrade}-${row.rollNumber}`,
      ].filter(Boolean);
      for (const k of keys) {
        const cur = attendanceMap.get(k) || { present: 0, total: 0 };
        cur.total += 1;
        if (row.status === "PRESENT" || row.status === "LATE") {
          cur.present += 1;
        }
        attendanceMap.set(k, cur);
      }
    }

    // 3. Fallback avatar lookup from User table by classGrade + rollNumber
    const studentUsers = await prisma.user.findMany({
      where: {
        role: "STUDENT",
        ...(Number.isFinite(classFilter) ? { classGrade: classFilter } : {}),
      },
      select: {
        id: true,
        name: true,
        image: true,
        classGrade: true,
        rollNumber: true,
        currentStreak: true,
        longestStreak: true,
        studyXp: true,
      },
      take: 500,
    });
    const userAvatarByClassRoll = new Map<string, string>();
    const userStatsByClassRoll = new Map<
      string,
      { currentStreak: number; longestStreak: number; studyXp: number }
    >();
    for (const u of studentUsers) {
      if (u.classGrade && u.rollNumber) {
        const crKey = `${u.classGrade}-${u.rollNumber}`;
        if (u.image) userAvatarByClassRoll.set(crKey, u.image);
        userStatsByClassRoll.set(crKey, {
          currentStreak: u.currentStreak,
          longestStreak: u.longestStreak,
          studyXp: u.studyXp,
        });
      }
    }

    // 4. Aggregate real exam results per student
    const studentAgg = new Map<
      string,
      {
        id: string;
        studentId: string | null;
        name: string;
        photoUrl: string;
        classGrade: number;
        rollNumber: number;
        pctSum: number;
        count: number;
        latestDate: Date;
        currentStreak: number;
        longestStreak: number;
        studyXp: number;
      }
    >();

    for (const r of scopedResults) {
      let subjectMarks: Array<Record<string, unknown>> = [];
      try {
        if (typeof r.subjectMarks === "string" && r.subjectMarks.trim()) {
          const parsed = JSON.parse(r.subjectMarks);
          if (Array.isArray(parsed)) subjectMarks = parsed;
        } else if (Array.isArray(r.subjectMarks)) {
          subjectMarks = r.subjectMarks;
        }
      } catch {}

      let examPct: number | null = null;

      if (subject !== "all") {
        if (subjectMarks.length > 0) {
          const foundSub = subjectMarks.find((s) => {
            const subLabel = String(s.subject || s.name || "");
            return subLabel ? matchesSubjectName(subLabel, subject) : false;
          });
          if (foundSub) {
            const max = Number(foundSub.totalMarks ?? foundSub.total) || 100;
            const obt = Number(foundSub.obtainedMarks ?? foundSub.marks) || 0;
            examPct = Math.min(100, Math.max(0, Math.round((obt / max) * 100)));
          } else {
            // Skip this result if filtering by a specific subject not present in subjectMarks
            continue;
          }
        } else {
          // If examTitle mentions the subject, include it; otherwise skip when filtering by specific subject
          if (!matchesSubjectName(r.examTitle || "", subject)) {
            continue;
          }
          examPct = r.totalMarks
            ? Math.min(100, Math.max(0, Math.round((r.obtainedMarks / r.totalMarks) * 100)))
            : 0;
        }
      } else {
        examPct = r.totalMarks
          ? Math.min(100, Math.max(0, Math.round((r.obtainedMarks / r.totalMarks) * 100)))
          : 0;
      }

      const key = r.studentId
        ? `uid:${r.studentId}`
        : `cr:${r.classGrade}-${r.rollNumber}-${r.studentName.trim().toLowerCase()}`;

      const avatar =
        r.student?.image ||
        userAvatarByClassRoll.get(`${r.classGrade}-${r.rollNumber}`) ||
        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(r.studentName || "S")}&backgroundColor=0a1e3c`;

      const existing = studentAgg.get(key);
      if (existing) {
        existing.pctSum += examPct;
        existing.count += 1;
        if (r.createdAt > existing.latestDate) existing.latestDate = r.createdAt;
      } else {
        const crStats = userStatsByClassRoll.get(`${r.classGrade}-${r.rollNumber}`);
        studentAgg.set(key, {
          id: `stu-${r.studentId || `${r.classGrade}-${r.rollNumber}-${r.id}`}`,
          studentId: r.studentId || null,
          name: r.student?.name || r.studentName,
          photoUrl: avatar,
          classGrade: r.classGrade,
          rollNumber: r.rollNumber,
          pctSum: examPct,
          count: 1,
          latestDate: r.createdAt,
          currentStreak: r.student?.currentStreak ?? crStats?.currentStreak ?? 0,
          longestStreak: r.student?.longestStreak ?? crStats?.longestStreak ?? 0,
          studyXp: r.student?.studyXp ?? crStats?.studyXp ?? 0,
        });
      }
    }

    const performers: LeaderboardPerformer[] = Array.from(studentAgg.values()).map(
      (s) => {
        const avgExamPct = Math.round(s.pctSum / s.count);
        const att =
          (s.studentId ? attendanceMap.get(`uid:${s.studentId}`) : undefined) ||
          attendanceMap.get(`cr:${s.classGrade}-${s.rollNumber}`);
        const attendancePercent =
          att && att.total > 0 ? Math.round((att.present / att.total) * 100) : 100;
        const totalScore = Math.round((avgExamPct * 0.85 + attendancePercent * 0.15) * 10) / 10;
        const attentiveMin = s.count * 35 + (att?.present || 0) * 15;
        const tier = computeRankInfo(s.longestStreak, s.studyXp).current;

        return {
          id: s.id,
          studentId: s.studentId,
          name: s.name,
          photoUrl: s.photoUrl,
          classGrade: s.classGrade,
          rollNumber: s.rollNumber,
          subject: subject === "all" ? "সকল বিষয়" : subject,
          period,
          totalScore,
          examScorePercent: avgExamPct,
          attendancePercent,
          attentiveMin,
          examsCount: s.count,
          date: formatBnDate(s.latestDate),
          displayScore: totalScore,
          currentStreak: s.currentStreak,
          studyXp: s.studyXp,
          rankTier: {
            id: tier.id,
            name: tier.name,
            bnName: tier.bnName,
            emoji: tier.emoji,
          },
        };
      }
    );

    performers.sort((a, b) => b.totalScore - a.totalScore);

    const ranked = performers.map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));

    return NextResponse.json({
      success: true,
      performers: ranked,
      count: ranked.length,
      periodFallback,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load leaderboard";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
