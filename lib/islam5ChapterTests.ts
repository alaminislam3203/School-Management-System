import fs from 'fs';
import path from 'path';
import { ChapterTest } from './allChapterTestsLoader';

let cachedClass5IslamTests: ChapterTest[] | null = null;

export function getAllIslam5ChapterTests(): ChapterTest[] {
  if (cachedClass5IslamTests && cachedClass5IslamTests.length > 0) {
    return cachedClass5IslamTests;
  }

  const candidatePaths = [
    path.join(process.cwd(), 'data', 'class_5', 'islam.json'),
    path.join(process.cwd(), 'data', 'islam_5_chapter_tests.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class5_islam.json'),
  ];

  for (const cachePath of candidatePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass5IslamTests = parsed;
          return cachedClass5IslamTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  return [];
}
