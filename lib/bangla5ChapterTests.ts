import fs from 'fs';
import path from 'path';
import { ChapterTest } from './allChapterTestsLoader';

let cachedClass5BanglaTests: ChapterTest[] | null = null;

export function getAllBangla5ChapterTests(): ChapterTest[] {
  if (cachedClass5BanglaTests && cachedClass5BanglaTests.length > 0) {
    return cachedClass5BanglaTests;
  }

  const candidatePaths = [
    path.join(process.cwd(), 'data', 'class_5', 'bangla.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class5_bangla.json'),
    path.join(process.cwd(), 'data', 'bangla_5_chapter_tests.json'),
  ];

  for (const cachePath of candidatePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass5BanglaTests = parsed;
          return cachedClass5BanglaTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  return [];
}
