import fs from 'fs';
import path from 'path';
import { ChapterTest, ChapterQuestion } from './allChapterTestsLoader';

let cachedClass8GrammarTests: ChapterTest[] | null = null;

/**
 * Extracts and formats Class 8 Bangla Grammar chapter tests from the standalone HTML file or cached JSON
 */
export function getAllBanglaGrammar8ChapterTests(): ChapterTest[] {
  if (cachedClass8GrammarTests && cachedClass8GrammarTests.length > 0) {
    return cachedClass8GrammarTests;
  }

  const candidatePaths = [
    path.join(process.cwd(), 'data', 'class_8', 'bangla_grammar.json'),
    path.join(process.cwd(), 'data', 'chapter_tests', 'class8_bangla_grammar.json'),
    path.join(process.cwd(), 'data', 'bangla_grammar_8_chapter_tests.json'),
  ];

  // 1. Try reading from pre-generated cache
  for (const cachePath of candidatePaths) {
    try {
      if (fs.existsSync(cachePath)) {
        const content = fs.readFileSync(cachePath, 'utf-8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedClass8GrammarTests = parsed;
          return cachedClass8GrammarTests;
        }
      }
    } catch (err) {
      console.error(`Error loading ${cachePath}:`, err);
    }
  }

  // 2. If cache not present, extract from Bangla_Grammar_৮ম বাংলা ব্যাকরণ.html
  const possibleHtmlPaths = [
    path.join(process.cwd(), 'MCQ-DATA-FILE', 'Bangla_Grammar_৮ম বাংলা ব্যাকরণ.html'),
    path.join(process.cwd(), 'Bangla_Grammar_৮ম বাংলা ব্যাকরণ.html'),
  ];

  for (const htmlPath of possibleHtmlPaths) {
    try {
      if (fs.existsSync(htmlPath)) {
        const htmlContent = fs.readFileSync(htmlPath, 'utf-8');
        const startTag = '<script id="DATA" type="application/json">';
        const endTag = '</script>';
        const startIdx = htmlContent.indexOf(startTag);
        if (startIdx !== -1) {
          const jsonStart = startIdx + startTag.length;
          const jsonEnd = htmlContent.indexOf(endTag, jsonStart);
          if (jsonEnd !== -1) {
            const rawJson = htmlContent.slice(jsonStart, jsonEnd);
            const data = JSON.parse(rawJson);
            const rawTests: any[] = data.tests || [];

            const formattedTests: ChapterTest[] = rawTests.map((t) => {
              const chNo = t.chapterNo || 1;
              const isNirmiti = chNo >= 10 || (t.chapter && t.chapter.includes('নির্মিতি'));
              const typeStr = isNirmiti ? 'নির্মিতি' : 'ব্যাকরণ';

              const questions: ChapterQuestion[] = (t.questions || []).map((q: any) => ({
                id: `c8-bn2-${q.id || Math.random().toString(36).substring(2, 7)}`,
                q: q.text || '',
                options: [
                  q.options?.[0] || '',
                  q.options?.[1] || '',
                  q.options?.[2] || '',
                  q.options?.[3] || '',
                ],
                ans: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
                explanation: q.explanation || '',
                page: q.pageReference ? String(q.pageReference) : undefined,
                category: typeStr,
              }));

              return {
                id: `c8-bn2-${t.id}`,
                type: typeStr,
                ch: t.chapter || `অধ্যায় ${chNo}`,
                chNum: chNo,
                name: t.name || 'মডেল টেস্ট',
                durationMinutes: Number(t.mins) || 30,
                mark: typeof t.mark === 'number' ? t.mark : 1,
                negativeMark: typeof t.neg === 'number' ? t.neg : 0.25,
                questions,
              };
            });

            if (formattedTests.length > 0) {
              cachedClass8GrammarTests = formattedTests;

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
              } catch (unlinkErr) {
                console.warn('Could not delete original HTML file:', unlinkErr);
              }

              return cachedClass8GrammarTests;
            }
          }
        }
      }
    } catch (extractErr) {
      console.error(`Error extracting from ${htmlPath}:`, extractErr);
    }
  }

  return [];
}
