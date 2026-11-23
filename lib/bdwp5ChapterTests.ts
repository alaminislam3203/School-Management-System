import fs from 'fs';
import path from 'path';
import { ChapterTest, ChapterQuestion } from './allChapterTestsLoader';

let cachedClass5BdwpTests: ChapterTest[] | null = null;

function getBdwpCategory(chNum: number, chTitle: string = ''): string {
  const t = chTitle.toLowerCase();
  if (
    t.includes('মুক্তিযুদ্ধ') ||
    t.includes('নেতা') ||
    t.includes('ইতিহাস') ||
    t.includes('নিদর্শন') ||
    t.includes('স্মরণীয়') ||
    t.includes('স্মরণীয়') ||
    t.includes('প্রাচীন')
  ) {
    return 'ইতিহাস ও মুক্তিযুদ্ধ';
  }
  if (
    t.includes('ভূগোল') ||
    t.includes('পরিবেশ') ||
    t.includes('জলবায়ু') ||
    t.includes('জলবায়ু') ||
    t.includes('প্রাকৃতিক') ||
    t.includes('দুর্যোগ') ||
    t.includes('বনভূমি') ||
    t.includes('পর্যটন') ||
    t.includes('জরুরি') ||
    t.includes('যোগাযোগ')
  ) {
    return 'ভূগোল ও পরিবেশ';
  }
  if (
    t.includes('অর্থনীতি') ||
    t.includes('শিল্প') ||
    t.includes('বাণিজ্য') ||
    t.includes('সম্পদ') ||
    t.includes('বাজেট') ||
    t.includes('ব্যাংক') ||
    t.includes('জনসংখ্যা')
  ) {
    return 'অর্থনীতি ও জনসংখ্যা';
  }
  if (
    t.includes('সমাজ') ||
    t.includes('মানুষ') ||
    t.includes('নৃগোষ্ঠী') ||
    t.includes('সংস্কৃতি') ||
    t.includes('অধিকার') ||
    t.includes('কর্তব্য') ||
    t.includes('আচরণ') ||
    t.includes('নৈতিক')
  ) {
    return 'সমাজ ও নাগরিক অধিকার';
  }
  if (chNum === 4 || chNum === 5 || chNum === 6) return 'ইতিহাস ও মুক্তিযুদ্ধ';
  if (chNum === 1 || chNum === 11 || chNum === 12 || chNum === 16) return 'ভূগোল ও পরিবেশ';
  if (chNum === 8 || chNum === 13 || chNum === 14 || chNum === 15) return 'অর্থনীতি ও জনসংখ্যা';
  return 'সমাজ ও নাগরিক অধিকার';
}

function extractSeedJson(htmlContent: string): any {
  // Method 1: Search for id="d" script tag
  const dMatch =
    htmlContent.match(/<script[^>]*id=["']d["'][^>]*>([\s\S]*?)<\/script>/i) ||
    htmlContent.match(/id=["']d["'][^>]*>([\s\S]*?)<\/script>/i);

  if (dMatch && dMatch[1]) {
    try {
      return JSON.parse(dMatch[1].trim());
    } catch {}
  }

  // Method 2: Index-based extraction
  const dIdx = htmlContent.search(/id=["']d["']/i);
  if (dIdx !== -1) {
    const tagEnd = htmlContent.indexOf('>', dIdx);
    if (tagEnd !== -1) {
      const scriptEnd = htmlContent.indexOf('</script>', tagEnd);
      if (scriptEnd !== -1) {
        const raw = htmlContent.slice(tagEnd + 1, scriptEnd).trim();
        try {
          return JSON.parse(raw);
        } catch {}
      }
    }
  }

  // Method 3: Search for {"tests":
  const testsIdx = htmlContent.indexOf('{"tests":');
  if (testsIdx !== -1) {
    const scriptEnd = htmlContent.indexOf('</script>', testsIdx);
    if (scriptEnd !== -1) {
      const raw = htmlContent.slice(testsIdx, scriptEnd).trim();
      try {
        return JSON.parse(raw);
      } catch {}
    }
  }

  throw new Error('Could not find seed JSON data in Class 5 BGS HTML file');
}

/**
 * Extracts and formats Class 5 Bangladesh and Global Studies (BGS) chapter tests
 */
export function getAllBdwp5ChapterTests(): ChapterTest[] {
  if (cachedClass5BdwpTests && cachedClass5BdwpTests.length > 0) {
    return cachedClass5BdwpTests;
  }

  const candidatePaths = [
    path.join(process.cwd(), 'data', 'class_5', 'bdwp.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class5_bdwp.json'),
    path.join(process.cwd(), 'data', 'bdwp_5_chapter_tests.json'),
  ];

  // 1. Try reading from pre-generated cache
  for (const cachePath of candidatePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass5BdwpTests = parsed;
          return cachedClass5BdwpTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  // 2. If cache not present, extract from HTML file
  const possibleHtmlPaths = [
    path.join(process.cwd(), 'MCQ-FILE', 'BGS5_Unified_Model_৫ম বাংলাদেশ ও বিশ্বপরিচয়.html'),
    path.join(process.cwd(), 'BGS5_Unified_Model_৫ম বাংলাদেশ ও বিশ্বপরিচয়.html'),
    path.join(process.cwd(), 'MCQ-DATA-FILE', 'BGS5_Unified_Model_৫ম বাংলাদেশ ও বিশ্বপরিচয়.html'),
  ];

  for (const htmlPath of possibleHtmlPaths) {
    try {
      if (fs.existsSync(htmlPath)) {
        const htmlContent = fs.readFileSync(htmlPath, 'utf-8');
        const seedData = extractSeedJson(htmlContent);
        const rawTests: any[] = seedData.tests || [];
        const rawChapters: Record<string, string> = seedData.chapters || {};

        const formattedTests: ChapterTest[] = rawTests.map((t, tIdx) => {
          const chNum = Number(t.ch) || (t.chNo ? Number(t.chNo) : 1);
          let rawChTitle = rawChapters[String(chNum)] || t.chapter || `অধ্যায় ${chNum}`;
          if (chNum === 8 || rawChTitle.includes('নাম উৎসে নেই')) {
            rawChTitle = 'অধ্যায় ৮: নারী ও পুরুষ সমতা';
          }
          const chTitle =
            rawChTitle.startsWith('অধ্যায়') || rawChTitle.startsWith('অধ্যায়')
              ? rawChTitle
              : `অধ্যায় ${chNum}: ${rawChTitle}`;
          const category = getBdwpCategory(chNum, chTitle);

          const questions: ChapterQuestion[] = (t.qs || t.questions || []).map((q: any, qIdx: number) => {
            const rawItems = Array.isArray(q.st) && q.st.length > 0 ? q.st : (Array.isArray(q.s) && q.s.length > 0 ? q.s : undefined);
            return {
              id: `c5-bgs-${q.id || `${t.id || tIdx + 1}_q${qIdx + 1}`}`,
              q: q.q || q.text || '',
              stem: rawItems ? rawItems.join('\n') : undefined,
              items: rawItems,
              options: [
                q.o?.[0] || q.options?.[0] || '',
                q.o?.[1] || q.options?.[1] || '',
                q.o?.[2] || q.options?.[2] || '',
                q.o?.[3] || q.options?.[3] || '',
              ],
              ans: typeof q.a === 'number' ? q.a : (typeof q.correctAnswer === 'number' ? q.correctAnswer : 0),
              explanation: q.e || q.explanation || '',
              page: q.p ? String(q.p) : (q.page ? String(q.page) : undefined),
              category,
            };
          });

          return {
            id: `c5-bgs-${t.id || `t${tIdx + 1}`}`,
            type: category,
            ch: chTitle,
            chNum,
            name: t.title || t.name || `মডেল টেস্ট-${String(tIdx + 1).padStart(2, '0')}`,
            durationMinutes: Number(t.time || t.mins || t.min) || 30,
            mark: typeof t.mark === 'number' ? t.mark : 1,
            negativeMark: typeof t.neg === 'number' ? t.neg : 0.25,
            classGrade: 5,
            subject: 'বাংলাদেশ ও বিশ্বপরিচয়',
            questions,
          };
        });

        if (formattedTests.length > 0) {
          cachedClass5BdwpTests = formattedTests;

          // Save to data/bdwp_5_chapter_tests.json
          const dataDir = path.join(process.cwd(), 'data');
          if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
          }
          const primaryCache = path.join(dataDir, 'bdwp_5_chapter_tests.json');
          fs.writeFileSync(primaryCache, JSON.stringify(formattedTests, null, 2), 'utf-8');

          // Also save to data/class_5/bdwp.json
          const class5Dir = path.join(dataDir, 'class_5');
          if (!fs.existsSync(class5Dir)) {
            fs.mkdirSync(class5Dir, { recursive: true });
          }
          fs.writeFileSync(path.join(class5Dir, 'bdwp.json'), JSON.stringify(formattedTests, null, 2), 'utf-8');

          // Clean up original HTML file now that all data is extracted and cached
          try {
            fs.unlinkSync(htmlPath);
            console.log(`Successfully extracted and deleted: ${htmlPath}`);
            const mcqDir = path.join(process.cwd(), 'MCQ-FILE');
            if (fs.existsSync(mcqDir) && fs.readdirSync(mcqDir).length === 0) {
              fs.rmdirSync(mcqDir);
            }
          } catch (delErr) {
            console.warn(`Could not delete ${htmlPath}:`, delErr);
          }

          return cachedClass5BdwpTests;
        }
      }
    } catch (parseErr) {
      console.error(`Error parsing ${htmlPath}:`, parseErr);
    }
  }

  return [];
}
