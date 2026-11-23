import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

function getFilesRecursively(dir: string, baseDir = dir): string[] {
  let results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(fullPath, baseDir));
    } else {
      results.push(path.relative(baseDir, fullPath).replace(/\\/g, '/'));
    }
  }
  return results;
}

export async function GET() {
  const publicDir = path.join(process.cwd(), 'public');
  const files = getFilesRecursively(publicDir);

  // Read all code/data files to check references
  const searchDirs = ['app', 'components', 'data', 'lib'];
  const allCodeFiles: string[] = [];
  for (const d of searchDirs) {
    const full = path.join(process.cwd(), d);
    allCodeFiles.push(...getFilesRecursively(full, process.cwd()));
  }

  const allCodeContent: string[] = [];
  for (const cf of allCodeFiles) {
    if (cf.endsWith('.tsx') || cf.endsWith('.ts') || cf.endsWith('.json') || cf.endsWith('.js') || cf.endsWith('.css')) {
      try {
        allCodeContent.push(fs.readFileSync(path.join(process.cwd(), cf), 'utf8'));
      } catch {}
    }
  }
  const combinedCode = allCodeContent.join('\n');

  const usedFiles: string[] = [];
  const unusedFiles: string[] = [];

  for (const f of files) {
    const basename = path.basename(f);
    const withoutExt = basename.replace(/\.[^/.]+$/, '');
    const relativeWebPath = '/' + f;

    // Check if referenced
    if (
      combinedCode.includes(relativeWebPath) ||
      combinedCode.includes(f) ||
      combinedCode.includes(basename) ||
      f.includes('favicon') ||
      f.includes('logo') ||
      f.includes('icon') ||
      f.includes('robots.txt') ||
      f.includes('sitemap') ||
      f.includes('manifest')
    ) {
      usedFiles.push(f);
    } else {
      unusedFiles.push(f);
    }
  }

  return NextResponse.json({
    totalPublicFiles: files.length,
    usedFiles,
    unusedFiles,
    allFiles: files,
  });
}
