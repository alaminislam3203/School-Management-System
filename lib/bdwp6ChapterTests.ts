import fs from 'fs';
import path from 'path';
import { ChapterTest, ChapterQuestion } from './allChapterTestsLoader';

let cachedClass6BdwpTests: ChapterTest[] | null = null;

function getBdwpCategory(chNum: number, chTitle: string = ''): string {
  const t = chTitle.toLowerCase();
  if (
    t.includes('মুক্তিসংগ্রাম') ||
    t.includes('আন্দোলন') ||
    t.includes('ইতিহাস') ||
    t.includes('রাষ্ট্র') ||
    t.includes('শাসন') ||
    t.includes('সংবিধান') ||
    t.includes('যুদ্ধ') ||
    t.includes('প্রাচীন')
  ) {
    return 'ইতিহাস ও রাষ্ট্র';
  }
  if (
    t.includes('ভূগোল') ||
    t.includes('পরিবেশ') ||
    t.includes('জলবায়ু') ||
    t.includes('জলবায়ু') ||
    t.includes('প্রাকৃতিক') ||
    t.includes('দুর্যোগ') ||
    t.includes('দুর্যোগ') ||
    t.includes('ভূপ্রকৃতি') ||
    t.includes('এশিয়া') ||
    t.includes('বিশ্ব')
  ) {
    return 'ভূগোল ও পরিবেশ';
  }
  if (
    t.includes('অর্থনীতি') ||
    t.includes('শিল্প') ||
    t.includes('বাণিজ্য') ||
    t.includes('সম্পদ') ||
    t.includes('উন্নয়ন')
  ) {
    return 'অর্থনীতি';
  }
  if (
    t.includes('সমাজ') ||
    t.includes('সংস্কৃতি') ||
    t.includes('পরিবার') ||
    t.includes('নাগরিক') ||
    t.includes('অধিকার') ||
    t.includes('শিশু')
  ) {
    return 'সমাজবিজ্ঞান';
  }
  if (chNum === 1 || chNum === 2 || (chNum >= 6 && chNum <= 9)) return 'ইতিহাস ও রাষ্ট্র';
  if (chNum === 4 || chNum === 5) return 'ভূগোল ও পরিবেশ';
  if (chNum >= 10 && chNum <= 12) return 'অর্থনীতি';
  return 'সমাজবিজ্ঞান';
}

function extractSeedJson(htmlContent: string): any {
  // Method 1: Search for id="seed" or id='seed' script tag
  const seedMatch =
    htmlContent.match(/<script[^>]*id=["']seed["'][^>]*>([\s\S]*?)<\/script>/i) ||
    htmlContent.match(/id=["']seed["'][^>]*>([\s\S]*?)<\/script>/i);

  if (seedMatch && seedMatch[1]) {
    try {
      return JSON.parse(seedMatch[1].trim());
    } catch {}
  }

  // Method 2: Index-based extraction
  const seedIdx = htmlContent.search(/id=["']seed["']/i);
  if (seedIdx !== -1) {
    const tagEnd = htmlContent.indexOf('>', seedIdx);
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

  // Method 3: Search for {"cfg":
  const cfgIdx = htmlContent.indexOf('{"cfg":');
  if (cfgIdx !== -1) {
    const scriptEnd = htmlContent.indexOf('</script>', cfgIdx);
    if (scriptEnd !== -1) {
      const raw = htmlContent.slice(cfgIdx, scriptEnd).trim();
      try {
        return JSON.parse(raw);
      } catch {}
    }
  }

  throw new Error('Could not find seed JSON data in Class 6 BGS HTML file');
}

/**
 * Extracts and formats Class 6 Bangladesh and Global Studies (BGS) chapter tests
 */
export function getAllBdwp6ChapterTests(): ChapterTest[] {
  if (cachedClass6BdwpTests && cachedClass6BdwpTests.length > 0) {
    return cachedClass6BdwpTests;
  }

  const candidatePaths = [
    path.join(process.cwd(), 'data', 'class_6', 'bdwp.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class6_bdwp.json'),
    path.join(process.cwd(), 'data', 'bdwp_6_chapter_tests.json'),
  ];

  // 1. Try reading from pre-generated cache
  for (const cachePath of candidatePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass6BdwpTests = parsed;
          return cachedClass6BdwpTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  // 2. If cache not present, extract from HTML file
  const possibleHtmlPaths = [
    path.join(process.cwd(), 'MCQ-DATA-FILE', 'BGS6_Unified_Model_ ৬ষ্ঠ বাংলাদেশ ও বিশ্বপরিচয় (1).html'),
    path.join(process.cwd(), 'BGS6_Unified_Model_ ৬ষ্ঠ বাংলাদেশ ও বিশ্বপরিচয় (1).html'),
  ];

  for (const htmlPath of possibleHtmlPaths) {
    try {
      if (fs.existsSync(htmlPath)) {
        const htmlContent = fs.readFileSync(htmlPath, 'utf-8');
        const seedData = extractSeedJson(htmlContent);
        const rawTests: any[] = seedData.tests || [];
        const rawChs: any[] = seedData.ch || [];

        const chMap = new Map<number, string>();
        for (const c of rawChs) {
          const num = Number(c.n);
          if (!isNaN(num) && c.t) {
            chMap.set(num, String(c.t).trim());
          }
        }

        const formattedTests: ChapterTest[] = rawTests.map((t, tIdx) => {
          const chNum = Number(t.ch) || (t.chNo ? Number(t.chNo) : 1);
          const rawChTitle = chMap.get(chNum) || t.chapter || `অধ্যায় ${chNum}`;
          const chTitle =
            rawChTitle.startsWith('অধ্যায়') || rawChTitle.startsWith('অধ্যায়')
              ? rawChTitle
              : `অধ্যায় ${chNum}: ${rawChTitle}`;
          const category = getBdwpCategory(chNum, chTitle);

          const questions: ChapterQuestion[] = (t.qs || t.questions || []).map((q: any, qIdx: number) => {
            const rawItems = Array.isArray(q.st) && q.st.length > 0 ? q.st : (Array.isArray(q.s) && q.s.length > 0 ? q.s : undefined);
            return {
              id: `c6-bgs-${q.id || `${t.id || tIdx + 1}_q${qIdx + 1}`}`,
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
            id: `c6-bgs-${t.id || `t${tIdx + 1}`}`,
            type: category,
            ch: chTitle,
            chNum,
            name: t.name || `মডেল টেস্ট-${String(tIdx + 1).padStart(2, '0')}`,
            durationMinutes: Number(t.min || t.mins) || 30,
            mark: typeof t.mk === 'number' ? t.mk : 1,
            negativeMark: typeof t.neg === 'number' ? t.neg : 0.25,
            questions,
          };
        });

        if (formattedTests.length > 0) {
          cachedClass6BdwpTests = formattedTests;

          const cachePath = candidatePaths[0];
          const dataDir = path.dirname(cachePath);
          if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
          }
          fs.writeFileSync(cachePath, JSON.stringify(formattedTests, null, 2), 'utf-8');

          // Clean up original HTML file now that all data is extracted and cached
          try {
            fs.unlinkSync(htmlPath);
            console.log(`Successfully extracted and deleted: ${htmlPath}`);
            const mcqDataDir = path.join(process.cwd(), 'MCQ-DATA-FILE');
            if (fs.existsSync(mcqDataDir) && fs.readdirSync(mcqDataDir).length === 0) {
              fs.rmdirSync(mcqDataDir);
            }
          } catch (delErr) {
            console.warn(`Could not delete ${htmlPath}:`, delErr);
          }

          return cachedClass6BdwpTests;
        }
      }
    } catch (parseErr) {
      console.error(`Error parsing ${htmlPath}:`, parseErr);
    }
  }

  return [];
}

