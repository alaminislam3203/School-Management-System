import fs from 'fs';
import path from 'path';
import { ChapterTest } from './allChapterTestsLoader';

let cachedClass5MathTests: ChapterTest[] | null = null;

export function getAllMath5ChapterTests(): ChapterTest[] {
  if (cachedClass5MathTests && cachedClass5MathTests.length > 0) {
    return cachedClass5MathTests;
  }

  const candidatePaths = [
    path.join(process.cwd(), 'data', 'class_5', 'math.json'),
    path.join(process.cwd(), 'data', 'class_5', 'general_math.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class5_math.json'),
    path.join(process.cwd(), 'data', 'general_math_5_chapter_tests.json'),
  ];

  for (const cachePath of candidatePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass5MathTests = parsed;
          return cachedClass5MathTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  return [];
}
