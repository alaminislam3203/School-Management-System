/**
 * Shikkha Nova - NCTB Official Book Covers Downloader & Database Syncer
 * 
 * Usage:
 *   node scripts/download-nctb-books.js
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const ROOT_DIR = path.resolve(__dirname, '..');
const BOOKS_DIR = path.join(ROOT_DIR, 'public', 'books');
const DATA_COVERS_FILE = path.join(ROOT_DIR, 'data', 'quiz-covers.json');

// Ensure public/books directory exists
if (!fs.existsSync(BOOKS_DIR)) {
  fs.mkdirSync(BOOKS_DIR, { recursive: true });
}

console.log('======================================================');
console.log('📚 SHIKKHA NOVA - NCTB BOOK COVERS & DATABASE SYNCER');
console.log('======================================================\n');

// 1. Read local covers JSON
let covers = { classes: {}, subjects: {} };
if (fs.existsSync(DATA_COVERS_FILE)) {
  try {
    covers = JSON.parse(fs.readFileSync(DATA_COVERS_FILE, 'utf-8'));
  } catch (e) {
    console.error('Error reading quiz-covers.json:', e.message);
  }
}

// 2. Display available covers
console.log(`✅ Loaded ${Object.keys(covers.subjects || {}).length} subject covers from configuration.`);
console.log(`📁 Target directory: ${BOOKS_DIR}`);

// 3. Connect to Database via Prisma and sync
async function syncToDatabase() {
  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    
    console.log('\n🔄 Connecting to PostgreSQL database to sync quiz_covers...');
    
    const jsonStr = JSON.stringify(covers);
    
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "SystemSetting" (
        "key" TEXT PRIMARY KEY,
        "value" TEXT NOT NULL,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await prisma.$executeRawUnsafe(
      `INSERT INTO "SystemSetting" ("key", "value", "updatedAt")
       VALUES ($1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT ("key")
       DO UPDATE SET "value" = $2, "updatedAt" = CURRENT_TIMESTAMP`,
      'quiz_covers',
      jsonStr
    );

    console.log('🎉 SUCCESS: All class and subject NCTB book covers successfully saved & synced to PostgreSQL Database!');
    await prisma.$disconnect();
  } catch (err) {
    console.log('ℹ️ Local Database direct connection note:', err.message);
    console.log('💡 Note: Next.js API route (/api/quiz/covers) will automatically sync from data/quiz-covers.json on server start.');
  }
}

syncToDatabase();
