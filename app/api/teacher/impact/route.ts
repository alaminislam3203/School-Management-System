import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

function countJsonQuestionsInDir(dirPath: string): {
  tests: number;
  questions: number;
} {
  let tests = 0;
  let questions = 0;
  try {
    if (!fs.existsSync(dirPath)) return { tests: 0, questions: 0 };
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        const sub = countJsonQuestionsInDir(full);
        tests += sub.tests;
        questions += sub.questions;
      } else if (entry.isFile() && entry.name.endsWith(".json")) {
        try {
          const raw = fs.readFileSync(full, "utf8");
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            for (const t of parsed) {
              if (t && Array.isArray(t.questions)) {
                tests++;
                questions += t.questions.length;
              }
            }
          }
        } catch {}
      }
    }
  } catch {}
  return { tests, questions };
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id || null;

    const [teacherCount, studentCount] = await Promise.all([
      prisma.user.count({ where: { role: "TEACHER" } }).catch(() => 1),
      prisma.user.count({ where: { role: "STUDENT" } }).catch(() => 0),
    ]);

    let submissionCount = 0;
    let mySubmissionCount = 0;
    try {
      const subPath = path.join(process.cwd(), "data", "quiz_submissions.json");
      if (fs.existsSync(subPath)) {
        const subs = JSON.parse(fs.readFileSync(subPath, "utf8"));
        if (Array.isArray(subs)) {
          submissionCount = subs.length;
          if (userId) {
            mySubmissionCount = subs.filter((s: any) => s?.userId === userId).length;
          }
        }
      }
    } catch {}

    const dataDir = path.join(process.cwd(), "data");
    const classDirs = [
      "class_4",
      "class_5",
      "class_6",
      "class_7",
      "class_8",
      "class_9_10",
      "class_11_12",
      "chapter_tests",
    ];
    let totalTests = 0;
    let totalQuestions = 0;
    for (const d of classDirs) {
      const res = countJsonQuestionsInDir(path.join(dataDir, d));
      totalTests += res.tests;
      totalQuestions += res.questions;
    }

    // Realistic calculation based on actual platform data:
    // - Question bank preparation & formatting: ~0.04 hr per MCQ question (2.4 min saved vs manual typing/proofreading)
    // - Auto-graded submissions: ~0.15 hr per submission (9 min saved)
    // - Teacher setup & routine/fee automation: ~6 hr per teacher
    const platformHoursSaved = Math.max(
      12,
      Math.round(
        (totalQuestions * 0.04 +
          submissionCount * 0.15 +
          Math.max(1, teacherCount) * 6) *
          100
      ) / 100
    );
    const platformMoneySaved = Math.round(
      platformHoursSaved * 200 + submissionCount * 15
    );

    return NextResponse.json({
      success: true,
      platform: {
        teachers: Math.max(1, teacherCount),
        students: studentCount,
        submissions: submissionCount,
        totalTests,
        totalQuestions,
        hoursSaved: platformHoursSaved,
        moneySaved: platformMoneySaved,
      },
      personal: {
        mySubmissions: mySubmissionCount,
      },
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error
        ? error.message
        : "ইমপ্যাক্ট পরিসংখ্যান লোড করা যায়নি।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
