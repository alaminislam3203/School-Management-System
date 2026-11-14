import fs from 'fs';
import path from 'path';
import { ChapterTest, ChapterQuestion } from './allChapterTestsLoader';

let cachedClass7GrammarTests: ChapterTest[] | null = null;

/**
 * Loads Class 7 Bangla Grammar chapter tests from cached JSON
 */
export function getAllBanglaGrammar7ChapterTests(): ChapterTest[] {
  if (cachedClass7GrammarTests && cachedClass7GrammarTests.length > 0) {
    return cachedClass7GrammarTests;
  }

  const cachePaths = [
    path.join(process.cwd(), 'data', 'class_7', 'bangla_grammar.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class7_bangla_grammar.json'),
    path.join(process.cwd(), 'data', 'bangla_grammar_7_chapter_tests.json'),
  ];

  for (const cachePath of cachePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass7GrammarTests = parsed;
          return cachedClass7GrammarTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  return [];
}

