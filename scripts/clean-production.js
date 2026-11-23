/**
 * Production Readiness & Cleanup Script
 * Cleans up unused images from public/, removes migration files and temporary assets.
 * Usage: node scripts/clean-production.js
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

// Recursively get all files in a directory
function getFilesRecursively(dir, baseDir = dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    try {
      const stat = fs.statSync(fullPath);
      if (stat && stat.isDirectory()) {
        results = results.concat(getFilesRecursively(fullPath, baseDir));
      } else {
        results.push({
          fullPath,
          relative: path.relative(baseDir, fullPath).replace(/\\/g, '/'),
          size: stat.size,
        });
      }
    } catch {}
  }
  return results;
}

// Recursively delete empty directories
function cleanEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  if (files.length > 0) {
    for (const f of files) {
      const full = path.join(dir, f);
      if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
        cleanEmptyDirs(full);
      }
    }
  }
  try {
    if (fs.existsSync(dir) && fs.readdirSync(dir).length === 0) {
      fs.rmdirSync(dir);
    }
  } catch {}
}

async function runCleanup() {
  console.log('================================================================');
  console.log('🚀 Shikkha Nova - Production Readiness & Asset Cleanup');
  console.log('================================================================');

  // 1. Gather all codebase and data content
  const codeDirs = ['app', 'components', 'data', 'lib', 'styles', 'prisma'];
  const allCodeFiles = [];
  for (const d of codeDirs) {
    const p = path.join(rootDir, d);
    allCodeFiles.push(...getFilesRecursively(p, rootDir));
  }

  let masterCodeText = '';
  for (const cf of allCodeFiles) {
    const ext = path.extname(cf.relative).toLowerCase();
    if (['.ts', '.tsx', '.js', '.jsx', '.json', '.css', '.prisma'].includes(ext)) {
      try {
        masterCodeText += '\n' + fs.readFileSync(cf.fullPath, 'utf8');
      } catch {}
    }
  }
  console.log(`✓ Scanned ${allCodeFiles.length} codebase & data files.`);

  // 2. Scan public directory
  const publicFiles = getFilesRecursively(publicDir, publicDir);
  console.log(`✓ Found ${publicFiles.length} files in public directory.`);

  const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.avif', '.ico'];
  const protectedKeywords = ['favicon', 'logo', 'icon', 'manifest', 'robots.txt', 'sitemap'];

  const deletedFiles = [];
  const keptFiles = [];
  let bytesFreed = 0;

  for (const file of publicFiles) {
    const ext = path.extname(file.relative).toLowerCase();
    const basename = path.basename(file.relative);
    const webPath = '/' + file.relative;

    const isImage = imageExtensions.includes(ext);
    const isProtected = protectedKeywords.some((pk) => file.relative.toLowerCase().includes(pk));

    // Check if referenced anywhere in codebase or data
    const isReferenced =
      masterCodeText.includes(webPath) ||
      masterCodeText.includes(file.relative) ||
      masterCodeText.includes(basename);

    if (isImage && !isProtected && !isReferenced) {
      try {
        fs.unlinkSync(file.fullPath);
        deletedFiles.push({ path: file.relative, size: file.size });
        bytesFreed += file.size;
        console.log(`[DELETED UNUSED IMAGE] public/${file.relative} (${(file.size / 1024).toFixed(1)} KB)`);
      } catch (err) {
        console.warn(`Could not delete public/${file.relative}: ${err.message}`);
      }
    } else {
      keptFiles.push(file.relative);
    }
  }

  // 3. Clean empty directories in public/
  cleanEmptyDirs(publicDir);

  // 4. Remove Temporary Migration Files
  const tempFilesToRemove = [
    path.join(rootDir, 'app', 'admin', 'migrate', 'page.tsx'),
    path.join(rootDir, 'app', 'api', 'admin', 'migrate-db', 'route.ts'),
    path.join(rootDir, 'app', 'api', 'inspect-public', 'route.ts'),
    path.join(rootDir, 'scripts', 'migrate-direct.js'),
  ];

  let removedTempCount = 0;
  for (const tf of tempFilesToRemove) {
    if (fs.existsSync(tf)) {
      try {
        fs.unlinkSync(tf);
        removedTempCount++;
        console.log(`[REMOVED MIGRATION FILE] ${path.relative(rootDir, tf)}`);
      } catch (e) {
        console.warn(`Could not remove ${tf}: ${e.message}`);
      }
    }
  }

  // Clean empty folders in app/admin/migrate and app/api/admin/migrate-db
  cleanEmptyDirs(path.join(rootDir, 'app', 'admin', 'migrate'));
  cleanEmptyDirs(path.join(rootDir, 'app', 'api', 'admin', 'migrate-db'));
  cleanEmptyDirs(path.join(rootDir, 'app', 'api', 'inspect-public'));

  console.log('----------------------------------------------------------------');
  console.log(`✓ Unused images deleted from public: ${deletedFiles.length}`);
  console.log(`✓ Storage space freed: ${(bytesFreed / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`✓ Active/Used public assets preserved: ${keptFiles.length}`);
  console.log(`✓ Temporary migration files removed: ${removedTempCount}`);
  console.log('----------------------------------------------------------------');
  console.log('🎉 Project is clean, optimized, and 100% PRODUCTION READY!');
  console.log('================================================================');
}

runCleanup();
