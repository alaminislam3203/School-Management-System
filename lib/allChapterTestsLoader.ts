import fs from 'fs';
import path from 'path';
import { getAllBanglaChapterTests } from './banglaChapterTests';
import { getAllBangla5ChapterTests } from './bangla5ChapterTests';
import { getAllBanglaGrammarChapterTests } from './banglaGrammarChapterTests';
import { getAllBanglaGrammar6ChapterTests } from './banglaGrammar6ChapterTests';
import { getAllBanglaGrammar7ChapterTests } from './banglaGrammar7ChapterTests';
import { getAllBanglaGrammar8ChapterTests } from './banglaGrammar8ChapterTests';
import { getAllBdwpChapterTests } from './bdwpChapterTests';
import { getAllBdwp5ChapterTests } from './bdwp5ChapterTests';
import { getAllBdwp6ChapterTests } from './bdwp6ChapterTests';
import { getAllBdwp7ChapterTests } from './bdwp7ChapterTests';
import { getAllScience5ChapterTests } from './science5ChapterTests';
import { getAllMath5ChapterTests } from './math5ChapterTests';
import { getAllIslam5ChapterTests } from './islam5ChapterTests';
import { getAllHindu5ChapterTests } from './hindu5ChapterTests';

export interface ChapterQuestion {
  id: string;
  q: string;
  stem?: string;
  stemLabel?: string;
  items?: string[];
  options: [string, string, string, string];
  ans: number;
  explanation?: string;
  page?: string;
  category?: string;
}

export interface ChapterTest {
  id: string;
  type: string;
  ch: string;
  chNum: number;
  name: string;
  durationMinutes: number;
  mark: number;
  negativeMark: number;
  questions: ChapterQuestion[];
}

// In-memory cache for subject tests
const subjectCache = new Map<string, ChapterTest[]>();

/**
 * Maps subject name and paper parameter to a canonical subject key
 */
export function resolveSubjectKey(
  subjectName: string = '',
  paperParam?: string | null,
  classGrade?: number | null
): string {
  const s = (subjectName || '').trim().toLowerCase();
  const p = (paperParam || '').trim();

  // 1. Bangladesh & Global Studies (BDWP) - Must check before Bangla because "বাংলাদেশ" includes the substring "বাংলা"
  if (
    s.includes('বাংলাদেশ ও বিশ্বপরিচয়') ||
    s.includes('বাংলাদেশ ও বিশ্ব পরিচয়') ||
    s.includes('বাংলাদেশ ও বিশ্ব') ||
    s.includes('বাবি') ||
    s.includes('bdwp') ||
    s === 'বাংলাদেশ'
  ) {
    if (classGrade === 5) {
      return 'bdwp_5';
    }
    if (classGrade === 6) {
      return 'bdwp_6';
    }
    if (classGrade === 7) {
      return 'bdwp_7';
    }
    return 'bdwp';
  }

  // 2. Bangla 2nd / Grammar
  if (
    !s.includes('বাংলাদেশ') &&
    !s.includes('bdwp') &&
    !s.includes('বাবি') &&
    (p === '2' ||
      s.includes('ব্যাকরণ') ||
      (s.includes('বাংলা') && (s.includes('২') || s.includes('2') || s.includes('দ্বিতীয়') || s.includes('দ্বিতীয়'))))
  ) {
    if (classGrade === 6) {
      return 'bangla_grammar_6';
    }
    if (classGrade === 7) {
      return 'bangla_grammar_7';
    }
    if (classGrade === 8) {
      return 'bangla_grammar_8';
    }
    return 'bangla_grammar';
  }

  // 3. Bangla 1st
  if (
    !s.includes('বাংলাদেশ') &&
    !s.includes('bdwp') &&
    !s.includes('বাবি') &&
    s.includes('বাংলা') &&
    (p === '1' || s.includes('১') || s.includes('1') || s.includes('প্রথম') || (!s.includes('২') && !s.includes('2')))
  ) {
    if (classGrade === 5) {
      return 'bangla_5';
    }
    if (classGrade === 11 || classGrade === 12) {
      return 'hsc_bangla_1st';
    }
    return 'bangla_1st';
  }

  // 4. Chemistry
  if (s.includes('রসায়ন') || s.includes('রসায়ন') || s.includes('chemistry')) {
    return 'chemistry';
  }

  // 5. Physics
  if (s.includes('পদার্থ') || s.includes('physics')) {
    return 'physics';
  }

  // 6. Biology
  if (s.includes('জীব') || s.includes('biology')) {
    return 'biology';
  }

  // 7. Higher Math
  if (s.includes('উচ্চতর') || s.includes('higher math')) {
    return 'higher_math';
  }

  // 8. General Math
  if (s.includes('গণিত') || s.includes('math')) {
    if (classGrade === 5) {
      return 'general_math_5';
    }
    return 'general_math';
  }

  // 9. Geography
  if (s.includes('ভূগোল') || s.includes('geography')) {
    return 'geography';
  }

  // 10. History
  if (s.includes('ইতিহাস') || s.includes('history')) {
    return 'history';
  }

  // 11. Economics
  if (s.includes('অর্থনীতি') || s.includes('economics')) {
    return 'economics';
  }

  // 12. ICT
  if (s.includes('তথ্য ও যোগাযোগ') || s.includes('আইসিটি') || s.includes('ict')) {
    if (classGrade === 11 || classGrade === 12) {
      return 'hsc_ict';
    }
    return 'ict';
  }

  // 13. General Science
  if (s.includes('সাধারণ বিজ্ঞান') || (s.includes('বিজ্ঞান') && !s.includes('জীব') && !s.includes('গার্হস্থ্য'))) {
    if (classGrade === 5) {
      return 'science_5';
    }
    return 'general_science';
  }

  // 14. Agriculture
  if (s.includes('কৃষি') || s.includes('agriculture')) {
    return 'agriculture';
  }

  // 15. Home Science
  if (s.includes('গার্হস্থ্য') || s.includes('home science')) {
    return 'home_science';
  }

  // 16. Islam & Moral Education
  if (s.includes('ইসলাম') || s.includes('islam')) {
    if (classGrade === 5) {
      return 'islam_5';
    }
    return 'islam';
  }

  // 17. Hindu Religion & Moral Education
  if (s.includes('হিন্দু') || s.includes('hindu')) {
    if (classGrade === 5) {
      return 'hindu_5';
    }
    return 'hindu';
  }

  return '';
}

/**
 * Load all tests for a given canonical subject key
 */
export function getTestsBySubjectKey(key: string, classGrade?: number | null): ChapterTest[] {
  if (!key) return [];

  let actualKey = key;
  if (key === 'bangla_grammar' && classGrade === 6) {
    actualKey = 'bangla_grammar_6';
  } else if (key === 'bangla_grammar' && classGrade === 7) {
    actualKey = 'bangla_grammar_7';
  } else if (key === 'bangla_grammar' && classGrade === 8) {
    actualKey = 'bangla_grammar_8';
  } else if (key === 'bdwp' && classGrade === 5) {
    actualKey = 'bdwp_5';
  } else if (key === 'bdwp' && classGrade === 6) {
    actualKey = 'bdwp_6';
  } else if (key === 'bdwp' && classGrade === 7) {
    actualKey = 'bdwp_7';
  } else if ((key === 'bangla_1st' || key === 'hsc_bangla_1st') && (classGrade === 11 || classGrade === 12)) {
    actualKey = 'hsc_bangla_1st';
  } else if ((key === 'ict' || key === 'hsc_ict') && (classGrade === 11 || classGrade === 12)) {
    actualKey = 'hsc_ict';
  }

  const cacheKey = classGrade ? `${actualKey}_${classGrade}` : actualKey;

  // Check cache first
  if (subjectCache.has(cacheKey)) {
    return subjectCache.get(cacheKey) || [];
  }

  let tests: ChapterTest[] = [];

  // 1. Try class-specific load from data/class_{grade}/{key}.json or data/class_11_12/{key}.json
  if (classGrade) {
    const gradeNum = Number(classGrade);
    const subKey = actualKey.replace(/_\d+$/, ''); // e.g. bdwp_6 -> bdwp, bangla_grammar_6 -> bangla_grammar
    const candidatePaths = [
      path.join(process.cwd(), 'data', 'class_11_12', `${subKey}.json`),
      path.join(process.cwd(), 'data', 'class_11_12', `${actualKey}.json`),
      path.join(process.cwd(), 'data', 'class_11_12', 'bangla_1st.json'),
      path.join(process.cwd(), 'data', 'class_11_12', 'ict.json'),
      path.join(process.cwd(), 'data', `class_${gradeNum}`, `${subKey}.json`),
      path.join(process.cwd(), 'data', `class_${gradeNum}`, `${actualKey}.json`),
      path.join(process.cwd(), 'data', `class_${gradeNum}`, 'bangla_1st.json'),
      path.join(process.cwd(), 'data', `class_${gradeNum}`, 'ict.json'),
      path.join(process.cwd(), 'data', 'chapter_tests', `class${gradeNum}_${actualKey}.json`),
      path.join(process.cwd(), 'data', 'chapter_tests', `class${gradeNum}_${subKey}.json`),
      path.join(process.cwd(), 'data', 'chapter_tests', `class${gradeNum}_ict.json`),
      path.join(process.cwd(), 'data', 'chapter_tests', `class11_12_${subKey}.json`),
      path.join(process.cwd(), 'data', 'chapter_tests', `class11_12_${actualKey}.json`),
      path.join(process.cwd(), 'data', `${actualKey}_${gradeNum}_chapter_tests.json`),
      path.join(process.cwd(), 'data', `${actualKey}_chapter_tests.json`),
      path.join(process.cwd(), 'data', 'hsc_bangla_1st_chapter_tests.json'),
      path.join(process.cwd(), 'data', 'hsc_ict_chapter_tests.json'),
      path.join(process.cwd(), 'data', `science_${gradeNum}_chapter_tests.json`),
      path.join(process.cwd(), 'data', `general_math_${gradeNum}_chapter_tests.json`),
      path.join(process.cwd(), 'data', `islam_${gradeNum}_chapter_tests.json`),
      path.join(process.cwd(), 'data', `hindu_${gradeNum}_chapter_tests.json`),
    ];
    for (const cp of candidatePaths) {
      try {
        if (fs.existsSync(cp)) {
          const content = fs.readFileSync(cp, 'utf-8');
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed) && parsed.length > 0) {
            subjectCache.set(cacheKey, parsed);
            return parsed;
          }
        }
      } catch {}
    }
  }

  // 2. Pre-existing subjects with specialized loaders (primarily Secondary / Class 9-10)
  if (actualKey === 'bangla_5') {
    tests = getAllBangla5ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'bangla_1st') {
    tests = getAllBanglaChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'bangla_grammar_6') {
    tests = getAllBanglaGrammar6ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'bangla_grammar_7') {
    tests = getAllBanglaGrammar7ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'bangla_grammar_8') {
    tests = getAllBanglaGrammar8ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'bangla_grammar') {
    tests = getAllBanglaGrammarChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'bdwp_5') {
    tests = getAllBdwp5ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'bdwp_6') {
    tests = getAllBdwp6ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'bdwp_7') {
    tests = getAllBdwp7ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'bdwp') {
    tests = getAllBdwpChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'science_5') {
    tests = getAllScience5ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'general_math_5') {
    tests = getAllMath5ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'islam_5') {
    tests = getAllIslam5ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }
  if (actualKey === 'hindu_5') {
    tests = getAllHindu5ChapterTests() as ChapterTest[];
    subjectCache.set(actualKey, tests);
    return tests;
  }

  // 3. Dynamic load from data/class_9_10/{key}.json or data/chapter_tests/{key}.json
  const candidateSecondaryPaths = [
    path.join(process.cwd(), 'data', 'class_9_10', `${actualKey}.json`),
    path.join(process.cwd(), 'data', 'chapter_tests', `${actualKey}.json`),
  ];
  for (const jsonPath of candidateSecondaryPaths) {
    try {
      if (fs.existsSync(jsonPath)) {
        const content = fs.readFileSync(jsonPath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          tests = parsed;
          subjectCache.set(cacheKey, tests);
          return tests;
        }
      }
    } catch (err) {
      console.error(`Error loading chapter tests from ${jsonPath}:`, err);
    }
  }

  return [];
}

/**
 * Find a single test by ID across all available subjects
 */
export function findChapterTestById(testId: string): ChapterTest | null {
  if (!testId) return null;

  // Check already cached subjects first
  for (const tests of Array.from(subjectCache.values())) {
    const found = tests.find(
      (t: ChapterTest) =>
        t.id === testId ||
        t.id === `c5-math-${testId}` ||
        t.id === `c5-sci-${testId}` ||
        t.id === `c5-bn-${testId}` ||
        t.id === `c5-bgs-${testId}` ||
        t.id === `c5-islam-${testId}` ||
        t.id === `c5-hindu-${testId}` ||
        t.id === `c6-bn2-${testId}` ||
        t.id === `c7-bn2-${testId}` ||
        t.id === `c8-bn2-${testId}` ||
        t.id === `c6-bgs-${testId}` ||
        t.id === `c7-bgs-${testId}` ||
        t.id === `c11-ict-${testId}` ||
        t.id === `c12-ict-${testId}` ||
        t.id === `c11_12-bn1-${testId}` ||
        testId.endsWith(t.id) ||
        t.id.endsWith(testId)
    );
    if (found) return found;
  }

  // Check standard subject keys
  const allKeys = [
    'hsc_bangla_1st',
    'bangla_5',
    'bangla_1st',
    'bangla_grammar_6',
    'bangla_grammar_7',
    'bangla_grammar_8',
    'bangla_grammar',
    'bdwp_5',
    'bdwp_6',
    'bdwp_7',
    'bdwp',
    'science_5',
    'general_science',
    'general_math_5',
    'general_math',
    'islam_5',
    'hindu_5',
    'chemistry',
    'physics',
    'biology',
    'higher_math',
    'geography',
    'history',
    'economics',
    'hsc_ict',
    'ict',
    'agriculture',
    'home_science',
    'islam',
    'hindu',
  ];

  // Check by class grades if not in top-level cache
  const gradesToSearch: (number | null)[] = [null, 5, 6, 7, 8, 11, 12];
  if (testId.includes('c5') || testId.includes('class5')) {
    gradesToSearch.unshift(5);
  } else if (testId.includes('c6') || testId.includes('class6')) {
    gradesToSearch.unshift(6);
  } else if (testId.includes('c7') || testId.includes('class7')) {
    gradesToSearch.unshift(7);
  } else if (testId.includes('c8') || testId.includes('class8')) {
    gradesToSearch.unshift(8);
  } else if (testId.includes('c11') || testId.includes('class11')) {
    gradesToSearch.unshift(11);
  } else if (testId.includes('c12') || testId.includes('class12') || testId.includes('hsc') || testId.includes('11_12')) {
    gradesToSearch.unshift(12);
  }

  for (const g of Array.from(new Set(gradesToSearch))) {
    for (const k of allKeys) {
      const tests = getTestsBySubjectKey(k, g);
      const found = tests.find(
        (t: ChapterTest) =>
          t.id === testId ||
          t.id === `c5-math-${testId}` ||
          t.id === `c5-sci-${testId}` ||
          t.id === `c5-bn-${testId}` ||
          t.id === `c5-bgs-${testId}` ||
          t.id === `c5-islam-${testId}` ||
          t.id === `c5-hindu-${testId}` ||
          t.id === `c6-bn2-${testId}` ||
          t.id === `c7-bn2-${testId}` ||
          t.id === `c8-bn2-${testId}` ||
          t.id === `c6-bgs-${testId}` ||
          t.id === `c7-bgs-${testId}` ||
          t.id === `c11-ict-${testId}` ||
          t.id === `c12-ict-${testId}` ||
          t.id === `c11_12-bn1-${testId}` ||
          testId.endsWith(t.id) ||
          t.id.endsWith(testId)
      );
      if (found) return found;
    }
  }

  return null;
}

/**
 * Returns whether a given subject name has chapter tests available
 */
export function hasChapterTests(
  subjectName: string,
  paperParam?: string | null,
  classGrade?: number | null
): boolean {
  const key = resolveSubjectKey(subjectName, paperParam, classGrade);
  return Boolean(key);
}
