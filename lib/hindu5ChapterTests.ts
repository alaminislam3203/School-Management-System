import fs from 'fs';
import path from 'path';
import { ChapterTest } from './allChapterTestsLoader';

let cachedClass5HinduTests: ChapterTest[] | null = null;

export function getAllHindu5ChapterTests(): ChapterTest[] {
  if (cachedClass5HinduTests && cachedClass5HinduTests.length > 0) {
    return cachedClass5HinduTests;
  }

  const candidatePaths = [
    path.join(process.cwd(), 'data', 'class_5', 'hindu.json'),
    path.join(process.cwd(), 'data', 'hindu_5_chapter_tests.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class5_hindu.json'),
  ];

  for (const cachePath of candidatePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass5HinduTests = parsed;
          return cachedClass5HinduTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  return [];
}
