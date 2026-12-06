import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import fs from 'fs';
import path from 'path';
import {
  DEFAULT_LANDING_CONTENT,
  LandingContent,
  normalizeLandingContent,
  parseStatNumericValue,
} from '@/lib/defaultLandingContent';
import { getDbSetting } from '@/lib/dbSettings';
import { DEFAULT_QUIZ_PACKAGES, DEFAULT_CUSTOM_QUIZ_CARDS } from '@/lib/defaultQuizData';

export const dynamic = 'force-dynamic';

function getStoredLandingContentFromFile(): LandingContent {
  try {
    const dataPath = path.join(process.cwd(), 'data', 'landing-content.json');
    if (fs.existsSync(dataPath)) {
      const raw = fs.readFileSync(dataPath, 'utf-8');
      return normalizeLandingContent(JSON.parse(raw));
    }
  } catch {}
  return DEFAULT_LANDING_CONTENT;
}

async function getLiveLandingContent(): Promise<LandingContent> {
  try {
    const dbData = await getDbSetting<LandingContent | null>('landing_content', null);
    if (dbData && typeof dbData === 'object' && Array.isArray(dbData.stats)) {
      return normalizeLandingContent(dbData);
    }
  } catch {}
  return getStoredLandingContentFromFile();
}

export async function GET() {
  try {
    const landingContent = await getLiveLandingContent();
    const landingStats = landingContent.stats;

    // 1. Live Students Count
    let dbStudentsCount = 0;
    try {
      dbStudentsCount = await prisma.user.count({ where: { role: 'STUDENT' } });
    } catch {}

    const configuredStudents = parseStatNumericValue(
      landingStats[0]?.value,
      1500,
      landingStats[0]?.suffix
    );
    const finalStudentCount = Math.max(configuredStudents.value, 1500 + dbStudentsCount);

    // 2. Live Pass / GPA-5 Rate
    let livePassRate = 98;
    try {
      const allResults = await prisma.examResult.findMany({
        select: { gpa: true, grade: true },
      });
      if (allResults.length > 0) {
        const passedCount = allResults.filter(
          (r) => (r.gpa && r.gpa >= 1.0) || r.grade !== 'F'
        ).length;
        livePassRate = Math.min(100, Math.round((passedCount / allResults.length) * 100));
      }
    } catch {}
    const configuredGpa = parseStatNumericValue(
      landingStats[1]?.value,
      livePassRate,
      landingStats[1]?.suffix
    );
    const finalGpaRate = configuredGpa.value || livePassRate;

    // 3. Live PDF Notes & Sheets Count
    let dbPdfCount = 0;
    try {
      dbPdfCount = await prisma.pdfMaterial.count();
    } catch {}
    const configuredSheets = parseStatNumericValue(
      landingStats[2]?.value,
      50,
      landingStats[2]?.suffix
    );
    const finalSheetsCount = Math.max(configuredSheets.value, 50 + dbPdfCount);

    // 4. Live Model Tests & Quizzes Count
    let customCardsCount = 0;
    try {
      const customCardsPath = path.join(process.cwd(), 'data', 'custom_quiz_cards.json');
      if (fs.existsSync(customCardsPath)) {
        const parsed = JSON.parse(fs.readFileSync(customCardsPath, 'utf-8'));
        if (Array.isArray(parsed)) customCardsCount = parsed.length;
      }
    } catch {}
    if (customCardsCount === 0) {
      customCardsCount = DEFAULT_CUSTOM_QUIZ_CARDS.length;
    }

    const baseQuizzes = 6 + DEFAULT_QUIZ_PACKAGES.length + customCardsCount * 10;
    const configuredQuizzes = parseStatNumericValue(
      landingStats[3]?.value,
      5700,
      landingStats[3]?.suffix
    );
    const finalQuizzesCount = Math.max(configuredQuizzes.value, baseQuizzes);

    return NextResponse.json({
      success: true,
      stats: [
        {
          id: 'stat-students',
          targetNumber: finalStudentCount,
          suffix: configuredStudents.suffix || '+',
          label: landingStats[0]?.label || 'সফল শিক্ষার্থী',
          badgeText: 'সক্রিয় ব্যাচ',
          description: landingStats[0]?.description || 'দেশসেরা প্রতিষ্ঠানে ভর্তির সুযোগ',
          icon: landingStats[0]?.icon || 'users',
        },
        {
          id: 'stat-gpa',
          targetNumber: finalGpaRate,
          suffix: configuredGpa.suffix || '%',
          label: landingStats[1]?.label || 'জিপিএ-৫ ও পাশের হার',
          badgeText: 'ধারাবাহিক সাফল্য',
          description: landingStats[1]?.description || 'বিগত ৫ বছরের ঈর্ষণীয় ফলাফল',
          icon: landingStats[1]?.icon || 'award',
        },
        {
          id: 'stat-sheets',
          targetNumber: finalSheetsCount,
          suffix: configuredSheets.suffix || '+',
          label: landingStats[2]?.label || 'এক্সক্লুসিভ শিট ও নোট',
          badgeText: 'আপডেটেড রিসোর্স',
          description: landingStats[2]?.description || 'অধ্যায়ভিত্তিক পূর্ণাঙ্গ রঙিন শিট',
          icon: landingStats[2]?.icon || 'book',
        },
        {
          id: 'stat-quizzes',
          targetNumber: finalQuizzesCount,
          suffix: configuredQuizzes.suffix || '+',
          label: landingStats[3]?.label || 'মডেল টেস্ট ও কুইজ',
          badgeText: 'রিয়েল-টাইম টেস্ট',
          description: landingStats[3]?.description || 'মেধা যাচাই ও লাইভ র‍্যাঙ্কিং',
          icon: landingStats[3]?.icon || 'clock',
        },
      ],
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'পরিসংখ্যান লোড করতে ব্যর্থ হয়েছে',
      },
      { status: 500 }
    );
  }
}
