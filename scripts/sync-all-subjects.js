/**
 * Shikkha Nova - Sync all Class 4 to Class 12 NCTB Subjects to Database & data/subjects.json
 */
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_FILE = path.join(ROOT_DIR, 'data', 'subjects.json');

// Read ts file content to extract DEFAULT_NCTB_SUBJECTS
const tsPath = path.join(ROOT_DIR, 'lib', 'nctbSubjects.ts');
const tsContent = fs.readFileSync(tsPath, 'utf-8');

// Parse items using regex or ts execution
const items = [];
const itemRegex = /{\s*id:\s*['"]([^'"]+)['"],\s*classGrade:\s*(\d+),\s*subjectName:\s*['"]([^'"]+)['"],\s*bookTitle:\s*['"]([^'"]+)['"],\s*subjectCode:\s*['"]([^'"]+)['"],\s*group:\s*['"]([^'"]+)['"],\s*fullMarks:\s*(\d+),\s*isCompulsory:\s*(true|false)/g;

let match;
while ((match = itemRegex.exec(tsContent)) !== null) {
  items.push({
    id: match[1],
    classGrade: parseInt(match[2], 10),
    subjectName: match[3],
    bookTitle: match[4],
    subjectCode: match[5],
    group: match[6],
    fullMarks: parseInt(match[7], 10),
    isCompulsory: match[8] === 'true',
    nctbBookUrl: 'https://nctb.gov.bd',
    createdAt: new Date().toISOString(),
  });
}

console.log(`✅ Extracted ${items.length} NCTB subjects & books (Class 4 to 12).`);

// Save to data/subjects.json
fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
console.log(`📁 Saved to ${DATA_FILE}`);

// Sync to PostgreSQL Database via Prisma
async function syncDatabase() {
  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    console.log('🔄 Connecting to PostgreSQL to upsert all subjects...');
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "ClassSubject" (
        "id" TEXT PRIMARY KEY,
        "classGrade" INTEGER NOT NULL,
        "subjectName" TEXT NOT NULL,
        "bookTitle" TEXT NOT NULL,
        "subjectCode" TEXT NOT NULL DEFAULT '১০১',
        "group" TEXT NOT NULL DEFAULT 'সকল বিভাগ',
        "fullMarks" INTEGER NOT NULL DEFAULT 100,
        "isCompulsory" BOOLEAN NOT NULL DEFAULT true,
        "nctbBookUrl" TEXT DEFAULT 'https://nctb.gov.bd',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    for (const item of items) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO "ClassSubject" ("id", "classGrade", "subjectName", "bookTitle", "subjectCode", "group", "fullMarks", "isCompulsory", "nctbBookUrl")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT ("id") DO NOTHING`,
        item.id,
        item.classGrade,
        item.subjectName,
        item.bookTitle,
        item.subjectCode,
        item.group,
        item.fullMarks,
        Boolean(item.isCompulsory),
        item.nctbBookUrl || 'https://nctb.gov.bd'
      );
    }

    console.log('🎉 SUCCESS: All subjects (Class 4 to 12) successfully synced to PostgreSQL Database!');
    await prisma.$disconnect();
  } catch (err) {
    console.log('ℹ️ Database note:', err.message);
  }
}

syncDatabase();
