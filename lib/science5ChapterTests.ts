import fs from 'fs';
import path from 'path';
import { ChapterTest } from './allChapterTestsLoader';

let cachedClass5ScienceTests: ChapterTest[] | null = null;

export function getAllScience5ChapterTests(): ChapterTest[] {
  if (cachedClass5ScienceTests && cachedClass5ScienceTests.length > 0) {
    return cachedClass5ScienceTests;
  }

  const candidatePaths = [
    path.join(process.cwd(), 'data', 'class_5', 'science.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class5_science.json'),
    path.join(process.cwd(), 'data', 'science_5_chapter_tests.json'),
  ];

  for (const cachePath of candidatePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass5ScienceTests = parsed;
          return cachedClass5ScienceTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  return [];
}
