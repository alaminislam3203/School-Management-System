import { NextResponse } from 'next/server';
import {
  resolveSubjectKey,
  getTestsBySubjectKey,
  findChapterTestById,
  ChapterTest,
} from '@/lib/allChapterTestsLoader';
import { getAllBangla5ChapterTests } from '@/lib/bangla5ChapterTests';
import { getAllBdwp5ChapterTests } from '@/lib/bdwp5ChapterTests';
import { getAllBdwp6ChapterTests } from '@/lib/bdwp6ChapterTests';
import { getAllBdwp7ChapterTests } from '@/lib/bdwp7ChapterTests';
import { getAllScience5ChapterTests } from '@/lib/science5ChapterTests';
import { getAllMath5ChapterTests } from '@/lib/math5ChapterTests';
import { getAllIslam5ChapterTests } from '@/lib/islam5ChapterTests';
import { getAllHindu5ChapterTests } from '@/lib/hindu5ChapterTests';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

// Pre-extract Class 5 Bangla, Math, Science & BGS, Class 6 and Class 7 BGS tests if HTML files exist and caches don't
try {
  getAllBangla5ChapterTests();
} catch (e) {
  console.error('Error auto-extracting Bangla 5:', e);
}
try {
  getAllMath5ChapterTests();
} catch (e) {
  console.error('Error auto-extracting Math 5:', e);
}
try {
  getAllIslam5ChapterTests();
} catch (e) {
  console.error('Error auto-extracting Islam 5:', e);
}
try {
  getAllHindu5ChapterTests();
} catch (e) {
  console.error('Error auto-extracting Hindu 5:', e);
}
try {
  getAllScience5ChapterTests();
} catch (e) {
  console.error('Error auto-extracting Science 5:', e);
}
try {
  getAllBdwp5ChapterTests();
} catch (e) {
  console.error('Error auto-extracting BGS 5:', e);
}
try {
  getAllBdwp6ChapterTests();
} catch (e) {
  console.error('Error auto-extracting BGS 6:', e);
}
try {
  getAllBdwp7ChapterTests();
} catch (e) {
  console.error('Error auto-extracting BGS 7:', e);
}

// Cleanup legacy HTML files and MCQ-MODEL-TEST DATA folder if cached data exists
try {
  const legacyHtml1 = path.join(process.cwd(), 'Bangla_Unified_Model_Test_App.html');
  if (fs.existsSync(legacyHtml1)) fs.unlinkSync(legacyHtml1);
} catch {}
try {
  const legacyHtml2 = path.join(process.cwd(), 'bangla-grammar-unified-app.html');
  const cachePath2 = path.join(process.cwd(), 'data', 'bangla_grammar_chapter_tests.json');
  if (fs.existsSync(legacyHtml2) && fs.existsSync(cachePath2)) {
    fs.unlinkSync(legacyHtml2);
  }
} catch {}
try {
  const legacyHtml3 = path.join(process.cwd(), 'bdwp_model_test_app (2) বাবি.html');
  const cachePath3 = path.join(process.cwd(), 'data', 'bdwp_chapter_tests.json');
  if (fs.existsSync(legacyHtml3) && fs.existsSync(cachePath3)) {
    fs.unlinkSync(legacyHtml3);
  }
} catch {}
try {
  const legacyHtml8_1 = path.join(process.cwd(), 'MCQ-DATA-FILE', 'Bangla_Grammar_৮ম বাংলা ব্যাকরণ.html');
  const legacyHtml8_2 = path.join(process.cwd(), 'Bangla_Grammar_৮ম বাংলা ব্যাকরণ.html');
  const cachePath8 = path.join(process.cwd(), 'data', 'bangla_grammar_8_chapter_tests.json');
  if (fs.existsSync(cachePath8)) {
    if (fs.existsSync(legacyHtml8_1)) fs.unlinkSync(legacyHtml8_1);
    if (fs.existsSync(legacyHtml8_2)) fs.unlinkSync(legacyHtml8_2);
  }
} catch {}
try {
  const legacyHtml6_1 = path.join(process.cwd(), 'MCQ-DATA-FILE', 'BGS6_Unified_Model_ ৬ষ্ঠ বাংলাদেশ ও বিশ্বপরিচয় (1).html');
  const legacyHtml6_2 = path.join(process.cwd(), 'BGS6_Unified_Model_ ৬ষ্ঠ বাংলাদেশ ও বিশ্বপরিচয় (1).html');
  const cachePath6 = path.join(process.cwd(), 'data', 'bdwp_6_chapter_tests.json');
  if (fs.existsSync(cachePath6)) {
    if (fs.existsSync(legacyHtml6_1)) fs.unlinkSync(legacyHtml6_1);
    if (fs.existsSync(legacyHtml6_2)) fs.unlinkSync(legacyHtml6_2);
  }
} catch {}
try {
  const legacyHtml5_1 = path.join(process.cwd(), 'MCQ-FILE', 'BGS5_Unified_Model_৫ম বাংলাদেশ ও বিশ্বপরিচয়.html');
  const legacyHtml5_2 = path.join(process.cwd(), 'BGS5_Unified_Model_৫ম বাংলাদেশ ও বিশ্বপরিচয়.html');
  const cachePath5 = path.join(process.cwd(), 'data', 'bdwp_5_chapter_tests.json');
  if (fs.existsSync(cachePath5)) {
    if (fs.existsSync(legacyHtml5_1)) fs.unlinkSync(legacyHtml5_1);
    if (fs.existsSync(legacyHtml5_2)) fs.unlinkSync(legacyHtml5_2);
  }
} catch {}
try {
  const mcqFileDir = path.join(process.cwd(), 'MCQ-FILE');
  if (fs.existsSync(mcqFileDir) && fs.readdirSync(mcqFileDir).length === 0) {
    fs.rmdirSync(mcqFileDir);
  }
} catch {}
try {
  const legacyHtml7_1 = path.join(process.cwd(), 'MCQ-DATA-FILE', 'bgs7_unified_model_ ৭ম বাংলাদেশ ও বিশ্বপরিচয়.html');
  const legacyHtml7_2 = path.join(process.cwd(), 'bgs7_unified_model_ ৭ম বাংলাদেশ ও বিশ্বপরিচয়.html');
  const cachePath7 = path.join(process.cwd(), 'data', 'bdwp_7_chapter_tests.json');
  if (fs.existsSync(cachePath7)) {
    if (fs.existsSync(legacyHtml7_1)) fs.unlinkSync(legacyHtml7_1);
    if (fs.existsSync(legacyHtml7_2)) fs.unlinkSync(legacyHtml7_2);
  }
} catch {}
try {
  const mcqDataDir = path.join(process.cwd(), 'MCQ-DATA-FILE');
  if (fs.existsSync(mcqDataDir) && fs.readdirSync(mcqDataDir).length === 0) {
    fs.rmdirSync(mcqDataDir);
  }
} catch {}

// Cleanup MCQ-MODEL-TEST DATA directory if all JSON files exist
try {
  const mcqDir = path.join(process.cwd(), 'MCQ-MODEL-TEST DATA');
  const destDir = path.join(process.cwd(), 'data', 'chapter_tests');
  if (fs.existsSync(mcqDir) && fs.existsSync(destDir)) {
    const requiredFiles = [
      'chemistry.json',
      'physics.json',
      'geography.json',
      'higher_math.json',
      'hindu.json',
      'history.json',
      'economics.json',
      'biology.json',
      'islam.json',
      'agriculture.json',
      'ict.json',
      'general_science.json',
      'general_math.json',
      'home_science.json',
    ];
    const allReady = requiredFiles.every((f) => fs.existsSync(path.join(destDir, f)));
    if (allReady) {
      const files = fs.readdirSync(mcqDir);
      for (const file of files) {
        try {
          fs.unlinkSync(path.join(mcqDir, file));
        } catch {}
      }
      try {
        fs.rmdirSync(mcqDir);
      } catch {}
    }
  }
} catch {}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action') || 'summary';
    const typeFilter = searchParams.get('type');
    const chapterFilter = searchParams.get('chapter');
    const testId = searchParams.get('id');
    const searchQuery = (searchParams.get('q') || '').trim().toLowerCase();
    const subjectParam = searchParams.get('subject') || '';
    const paperParam = searchParams.get('paper');
    const classGradeParam = searchParams.get('classGrade') || searchParams.get('class');
    const classGrade = classGradeParam ? parseInt(classGradeParam, 10) : null;

    // 1. Single Test by ID (with full questions)
    if (action === 'test' && testId) {
      const found = findChapterTestById(testId);
      if (!found) {
        return NextResponse.json({ success: false, message: 'টেস্ট পাওয়া যায়নি' }, { status: 404 });
      }
      const isPaid = typeof found.chNum === 'number' && found.chNum > 0 ? found.chNum > 2 : false;
      return NextResponse.json({ success: true, test: { ...found, isPaid } });
    }

    // Resolve subject key
    const subjectKey = resolveSubjectKey(subjectParam, paperParam, classGrade);
    const allTests: ChapterTest[] = getTestsBySubjectKey(subjectKey, classGrade);

    // 2. Chapters List with Summary
    if (action === 'chapters') {
      const chapterMap = new Map<
        string,
        {
          name: string;
          type: string;
          author?: string;
          chNum?: number;
          testCount: number;
          totalQuestions: number;
          tests: { id: string; name: string; min: number; questionCount: number }[];
        }
      >();

      for (const t of allTests) {
        const key = `${t.type}|${t.ch}`;
        const existing: {
          name: string;
          type: string;
          author?: string;
          chNum?: number;
          testCount: number;
          totalQuestions: number;
          tests: { id: string; name: string; min: number; questionCount: number }[];
        } = chapterMap.get(key) || {
          name: t.ch,
          type: t.type,
          author: (t as any).author,
          chNum: (t as any).chNum,
          testCount: 0,
          totalQuestions: 0,
          tests: [],
        };
        existing.testCount += 1;
        existing.totalQuestions += (t.questions || []).length;
        existing.tests.push({
          id: t.id,
          name: t.name,
          min: t.durationMinutes,
          questionCount: (t.questions || []).length,
        });
        chapterMap.set(key, existing);
      }

      let chapters = Array.from(chapterMap.values());

      // Filter by type if provided
      if (typeFilter && typeFilter !== 'all') {
        chapters = chapters.filter((c) => c.type === typeFilter);
      }

      // Filter by search query
      if (searchQuery) {
        chapters = chapters.filter(
          (c) =>
            c.name.toLowerCase().includes(searchQuery) ||
            (c.author && c.author.toLowerCase().includes(searchQuery))
        );
      }

      // Sort chapters numerically if chNum is present
      chapters.sort((a, b) => {
        if (typeof a.chNum === 'number' && typeof b.chNum === 'number') {
          return a.chNum - b.chNum;
        }
        return a.name.localeCompare(b.name, 'bn');
      });

      // Mark chapters: 1st and 2nd chapters are FREE, 3rd onwards are PAID!
      chapters = chapters.map((c, index) => {
        const isFree = typeof c.chNum === 'number' && c.chNum > 0 ? c.chNum <= 2 : index < 2;
        return {
          ...c,
          chapterIndex: index + 1,
          isFree,
          isPaid: !isFree,
        };
      });

      return NextResponse.json({
        success: true,
        subjectKey,
        totalChapters: chapters.length,
        totalTests: allTests.length,
        chapters,
      });
    }

    // 3. Tests List (optionally filtered by chapter, type, or search)
    let filtered = allTests;

    if (chapterFilter) {
      filtered = filtered.filter((t) => t.ch === chapterFilter);
    }
    if (typeFilter && typeFilter !== 'all') {
      filtered = filtered.filter((t) => t.type === typeFilter);
    }
    if (searchQuery) {
      filtered = filtered.filter(
        (t) =>
          t.name.toLowerCase().includes(searchQuery) ||
          t.ch.toLowerCase().includes(searchQuery)
      );
    }

    // 4. Default: Summary stats
    return NextResponse.json({
      success: true,
      subjectKey,
      totalTests: allTests.length,
      filteredCount: filtered.length,
      tests: filtered.map((t) => ({
        id: t.id,
        name: t.name,
        type: t.type,
        ch: t.ch,
        chNum: t.chNum,
        min: t.durationMinutes,
        mark: t.mark,
        negativeMark: t.negativeMark,
        questionCount: (t.questions || []).length,
      })),
    });
  } catch (error: any) {
    console.error('Chapter tests API error:', error);
    return NextResponse.json(
      { success: false, message: 'সার্ভার ত্রুটি ঘটেছে', error: error?.message },
      { status: 500 }
    );
  }
}
