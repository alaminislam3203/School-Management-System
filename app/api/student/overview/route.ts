import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { computeRankInfo, getDhakaDateKey } from "@/lib/streak";

export const dynamic = "force-dynamic";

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
        name: true,
        email: true,
        image: true,
        classGrade: true,
        rollNumber: true,
        currentStreak: true,
        longestStreak: true,
        lastActiveDate: true,
        streakFreezes: true,
        studyXp: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const resultWhere =
      user.classGrade && user.rollNumber
        ? {
            OR: [
              { studentId: user.id },
              { classGrade: user.classGrade, rollNumber: user.rollNumber },
            ],
          }
        : { studentId: user.id };

    const [examResults, attendanceRows] = await Promise.all([
      prisma.examResult.findMany({
        where: resultWhere,
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.attendance.findMany({
        where: resultWhere,
        orderBy: { date: "desc" },
        take: 120,
      }),
    ]);

    // Aggregate exam stats & subject breakdown
    let totalPctSum = 0;
    let bestPct = 0;
    const subjectAgg = new Map<string, { sum: number; count: number }>();

    for (const r of examResults) {
      const pct = r.totalMarks
        ? Math.min(100, Math.max(0, Math.round((r.obtainedMarks / r.totalMarks) * 100)))
        : 0;
      totalPctSum += pct;
      if (pct > bestPct) bestPct = pct;

      if (r.subjectMarks) {
        try {
          const parsed = JSON.parse(r.subjectMarks);
          if (Array.isArray(parsed)) {
            for (const s of parsed) {
              const label = String(s.subject || s.name || "").trim();
              if (!label) continue;
              const max = Number(s.totalMarks ?? s.total) || 100;
              const obt = Number(s.obtainedMarks ?? s.marks) || 0;
              const subPct = Math.min(100, Math.max(0, Math.round((obt / max) * 100)));
              const cur = subjectAgg.get(label) || { sum: 0, count: 0 };
              cur.sum += subPct;
              cur.count += 1;
              subjectAgg.set(label, cur);
            }
          }
        } catch {}
      }
    }

    const avgExamPercent =
      examResults.length > 0 ? Math.round(totalPctSum / examResults.length) : 0;

    const subjectBreakdown = Array.from(subjectAgg.entries())
      .map(([subject, stat]) => ({
        subject,
        averagePercent: Math.round(stat.sum / stat.count),
        examsCount: stat.count,
      }))
      .sort((a, b) => a.averagePercent - b.averagePercent);

    // Aggregate attendance stats
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    for (const a of attendanceRows) {
      if (a.status === "PRESENT") presentCount++;
      else if (a.status === "LATE") lateCount++;
      else absentCount++;
    }
    const totalAttendance = attendanceRows.length;
    const attendancePercent =
      totalAttendance > 0
        ? Math.round(((presentCount + lateCount) / totalAttendance) * 100)
        : 100;

    const rankInfo = computeRankInfo(user.longestStreak, user.studyXp);
    const todayKey = getDhakaDateKey();

    return NextResponse.json({
      success: true,
      student: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        classGrade: user.classGrade,
        rollNumber: user.rollNumber,
      },
      streak: {
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        streakFreezes: user.streakFreezes,
        studyXp: user.studyXp,
        activeToday: user.lastActiveDate === todayKey,
        rankInfo,
      },
      stats: {
        totalExams: examResults.length,
        avgExamPercent,
        bestPct,
        attendancePercent,
        presentCount,
        absentCount,
        lateCount,
        totalAttendance,
      },
      subjectBreakdown,
      recentResults: examResults.slice(0, 10),
      recentAttendance: attendanceRows.slice(0, 30),
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to load student overview";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
