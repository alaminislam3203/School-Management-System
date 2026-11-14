import fs from 'fs';
import path from 'path';
import { ChapterTest, ChapterQuestion } from './allChapterTestsLoader';

let cachedClass6GrammarTests: ChapterTest[] | null = null;

/**
 * Loads Class 6 Bangla Grammar chapter tests from cached JSON
 */
export function getAllBanglaGrammar6ChapterTests(): ChapterTest[] {
  if (cachedClass6GrammarTests && cachedClass6GrammarTests.length > 0) {
    return cachedClass6GrammarTests;
  }

  const cachePaths = [
    path.join(process.cwd(), 'data', 'class_6', 'bangla_grammar.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class6_bangla_grammar.json'),
    path.join(process.cwd(), 'data', 'bangla_grammar_6_chapter_tests.json'),
  ];

  for (const cachePath of cachePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass6GrammarTests = parsed;
          return cachedClass6GrammarTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  return [];
}

