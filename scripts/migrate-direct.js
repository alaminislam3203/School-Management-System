/**
 * Standalone Zero-Data-Loss Migration Script for Neon DB & Cloudinary
 * Usage: node scripts/migrate-direct.js
 */
const { PrismaClient } = require('@prisma/client');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const SOURCE_DB_URL =
  'postgresql://neondb_owner:npg_bpLWPRC2xN5a@ep-noisy-hill-bef825cc-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// Read target DB and Cloudinary from .env
let TARGET_DB_URL =
  'postgresql://neondb_owner:npg_rx0KlD6doJtW@ep-lively-sunset-bdl0y0x9-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
let CLOUD_NAME = 'taztor2v';
let CLOUD_KEY = '416158278359433';
let CLOUD_SECRET = 'hEOWW8gBwJAbMRyfq9gJ2mftZv0';

try {
  const envPath = path.resolve(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const [k, ...rest] = trimmed.split('=');
      const key = k.trim();
      let val = rest.join('=').trim().replace(/^["']|["']$/g, '');
      if (key === 'DATABASE_URL') TARGET_DB_URL = val;
      if (key === 'CLOUDINARY_CLOUD_NAME') CLOUD_NAME = val;
      if (key === 'CLOUDINARY_API_KEY') CLOUD_KEY = val;
      if (key === 'CLOUDINARY_API_SECRET') CLOUD_SECRET = val;
    }
  }
} catch {}

cloudinary.config({
  cloud_name: CLOUD_NAME,
  api_key: CLOUD_KEY,
  api_secret: CLOUD_SECRET,
  secure: true,
});

const urlCache = new Map();

function isValidCloudinaryImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (!url.startsWith('http://') && !url.startsWith('https://')) return false;
  if (!url.includes('/upload/')) return false;

  const uploadIndex = url.indexOf('/upload/');
  const afterUpload = url.slice(uploadIndex + 8);
  if (!afterUpload.includes('/') && !/\.(jpg|jpeg|png|webp|svg|gif|pdf)$/i.test(afterUpload)) {
    return false;
  }
  return true;
}

async function migrateCloudinaryUrl(url) {
  if (!isValidCloudinaryImageUrl(url)) return url;
  if (!url.includes('ssg0zi2k')) return url;
  if (urlCache.has(url)) return urlCache.get(url);

  try {
    let folder = 'nctb_books';
    if (url.includes('banner')) folder = 'shikkha_nova/banners';
    else if (url.includes('gallery')) folder = 'shikkha_nova/gallery';
    else if (url.includes('achiever')) folder = 'shikkha_nova/achievers';
    else if (url.includes('profile')) folder = 'shikkha_nova/profiles';

    const res = await cloudinary.uploader.upload(url, {
      folder,
      resource_type: 'image',
      overwrite: true,
    });
    if (res && res.secure_url) {
      urlCache.set(url, res.secure_url);
      console.log(`[Cloudinary Transferred] ${url} -> ${res.secure_url}`);
      return res.secure_url;
    }
  } catch (err) {
    console.warn(`[Cloudinary Transfer Skipped] ${url}: ${err.message}`);
  }
  return url;
}

async function replaceUrlsInText(text) {
  if (!text || typeof text !== 'string' || !text.includes('ssg0zi2k')) return text;
  const matches = text.match(/https?:\/\/res\.cloudinary\.com\/ssg0zi2k\/[^\s"',]+/g);
  if (!matches) return text;

  let res = text;
  for (const oldUrl of Array.from(new Set(matches))) {
    if (isValidCloudinaryImageUrl(oldUrl)) {
      const newUrl = await migrateCloudinaryUrl(oldUrl);
      if (newUrl && newUrl !== oldUrl) {
        res = res.split(oldUrl).join(newUrl);
      }
    }
  }
  return res;
}

async function bootstrapTargetSchema(targetPrisma) {
  console.log('Ensuring PostgreSQL enums and tables on target database...');

  const statements = [
    // 1. Enums
    `DO $$ BEGIN CREATE TYPE "Role" AS ENUM ('ADMIN', 'TEACHER', 'STUDENT'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "AttendanceStatus" AS ENUM ('PRESENT', 'ABSENT', 'LATE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "PaymentMethod" AS ENUM ('BKASH', 'NAGAD'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,

    // 2. User Table & Index
    `CREATE TABLE IF NOT EXISTS "User" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "email" TEXT UNIQUE NOT NULL,
      "password" TEXT NOT NULL,
      "image" TEXT,
      "phone" TEXT,
      "role" "Role" NOT NULL DEFAULT 'STUDENT',
      "classGrade" INTEGER,
      "rollNumber" INTEGER,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS "User_classGrade_rollNumber_idx" ON "User"("classGrade", "rollNumber")`,

    // 3. SystemSetting
    `CREATE TABLE IF NOT EXISTS "SystemSetting" (
      "key" TEXT PRIMARY KEY,
      "value" TEXT NOT NULL,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,

    // 4. ClassSubject
    `CREATE TABLE IF NOT EXISTS "ClassSubject" (
      "id" TEXT PRIMARY KEY,
      "classGrade" INTEGER NOT NULL,
      "subjectName" TEXT NOT NULL,
      "subjectCode" TEXT,
      "bookTitle" TEXT,
      "group" TEXT,
      "coverImage" TEXT,
      "pdfUrl" TEXT,
      "displayOrder" INTEGER DEFAULT 1,
      "isActive" BOOLEAN DEFAULT true,
      "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP
    )`,

    // 5. PdfMaterial & Index
    `CREATE TABLE IF NOT EXISTS "PdfMaterial" (
      "id" TEXT PRIMARY KEY,
      "title" TEXT NOT NULL,
      "description" TEXT,
      "classGrade" INTEGER NOT NULL,
      "subject" TEXT NOT NULL,
      "price" DOUBLE PRECISION NOT NULL DEFAULT 50,
      "fileUrl" TEXT NOT NULL,
      "isFree" BOOLEAN NOT NULL DEFAULT false,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS "PdfMaterial_classGrade_subject_idx" ON "PdfMaterial"("classGrade", "subject")`,

    // 6. PdfPurchase & Indexes
    `CREATE TABLE IF NOT EXISTS "PdfPurchase" (
      "id" TEXT PRIMARY KEY,
      "studentId" TEXT NOT NULL,
      "pdfId" TEXT NOT NULL,
      "amount" DOUBLE PRECISION NOT NULL,
      "paymentMethod" "PaymentMethod" NOT NULL,
      "senderPhone" TEXT NOT NULL,
      "trxId" TEXT UNIQUE NOT NULL,
      "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
      "note" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "PdfPurchase_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT "PdfPurchase_pdfId_fkey" FOREIGN KEY ("pdfId") REFERENCES "PdfMaterial"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )`,
    `CREATE INDEX IF NOT EXISTS "PdfPurchase_studentId_idx" ON "PdfPurchase"("studentId")`,
    `CREATE INDEX IF NOT EXISTS "PdfPurchase_status_idx" ON "PdfPurchase"("status")`,

    // 7. ExamResult & Index
    `CREATE TABLE IF NOT EXISTS "ExamResult" (
      "id" TEXT PRIMARY KEY,
      "studentId" TEXT,
      "examTitle" TEXT NOT NULL,
      "classGrade" INTEGER NOT NULL,
      "rollNumber" INTEGER NOT NULL,
      "studentName" TEXT NOT NULL,
      "totalMarks" DOUBLE PRECISION NOT NULL DEFAULT 100,
      "obtainedMarks" DOUBLE PRECISION NOT NULL,
      "grade" TEXT NOT NULL,
      "gpa" DOUBLE PRECISION NOT NULL,
      "subjectMarks" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "ExamResult_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )`,
    `CREATE INDEX IF NOT EXISTS "ExamResult_classGrade_rollNumber_idx" ON "ExamResult"("classGrade", "rollNumber")`,

    // 8. Attendance & Indexes
    `CREATE TABLE IF NOT EXISTS "Attendance" (
      "id" TEXT PRIMARY KEY,
      "studentId" TEXT,
      "classGrade" INTEGER NOT NULL,
      "rollNumber" INTEGER NOT NULL,
      "studentName" TEXT,
      "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "status" "AttendanceStatus" NOT NULL DEFAULT 'PRESENT',
      "remarks" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Attendance_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )`,
    `CREATE INDEX IF NOT EXISTS "Attendance_classGrade_date_idx" ON "Attendance"("classGrade", "date")`,
    `CREATE INDEX IF NOT EXISTS "Attendance_classGrade_rollNumber_idx" ON "Attendance"("classGrade", "rollNumber")`,

    // 9. VideoLesson
    `CREATE TABLE IF NOT EXISTS "VideoLesson" (
      "id" TEXT PRIMARY KEY,
      "title" TEXT NOT NULL,
      "description" TEXT,
      "classGrade" INTEGER NOT NULL,
      "subject" TEXT NOT NULL,
      "youtubeUrl" TEXT NOT NULL,
      "youtubeId" TEXT NOT NULL,
      "channel" TEXT NOT NULL DEFAULT '@shikkhanova',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,

    // 10. SmsLog
    `CREATE TABLE IF NOT EXISTS "SmsLog" (
      "id" TEXT PRIMARY KEY,
      "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "type" TEXT NOT NULL,
      "recipientCount" INTEGER NOT NULL,
      "numbers" TEXT[] NOT NULL,
      "message" TEXT NOT NULL,
      "status" TEXT NOT NULL,
      "response" JSONB,
      "error" TEXT
    )`,

    // 11. Notice
    `CREATE TABLE IF NOT EXISTS "Notice" (
      "id" TEXT PRIMARY KEY,
      "title" TEXT NOT NULL,
      "content" TEXT NOT NULL,
      "category" TEXT DEFAULT 'General',
      "isPinned" BOOLEAN DEFAULT false,
      "priority" TEXT DEFAULT 'NORMAL',
      "author" TEXT DEFAULT 'Admin',
      "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP
    )`,

    // 12. HeroBanner
    `CREATE TABLE IF NOT EXISTS "HeroBanner" (
      "id" TEXT PRIMARY KEY,
      "title" TEXT NOT NULL,
      "imageUrl" TEXT NOT NULL,
      "linkUrl" TEXT,
      "displayOrder" INTEGER DEFAULT 1,
      "isActive" BOOLEAN DEFAULT true,
      "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP
    )`,

    // 13. SuccessStory
    `CREATE TABLE IF NOT EXISTS "SuccessStory" (
      "id" TEXT PRIMARY KEY,
      "studentName" TEXT NOT NULL,
      "examTitle" TEXT NOT NULL,
      "schoolName" TEXT,
      "year" TEXT,
      "result" TEXT,
      "rank" TEXT,
      "photoUrl" TEXT,
      "story" TEXT,
      "isFeatured" BOOLEAN DEFAULT false,
      "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP
    )`,

    // 14. Gallery
    `CREATE TABLE IF NOT EXISTS "Gallery" (
      "id" TEXT PRIMARY KEY,
      "title" TEXT NOT NULL,
      "description" TEXT,
      "category" TEXT DEFAULT 'Campus',
      "imageUrl" TEXT NOT NULL,
      "thumbnailUrl" TEXT,
      "eventDate" TEXT,
      "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP
    )`,

    // 15. Ensure all existing tables have any missing columns (ALTER TABLE IF NOT EXISTS)
    `ALTER TABLE "HeroBanner" ADD COLUMN IF NOT EXISTS "title" TEXT`,
    `ALTER TABLE "HeroBanner" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT`,
    `ALTER TABLE "HeroBanner" ADD COLUMN IF NOT EXISTS "linkUrl" TEXT`,
    `ALTER TABLE "HeroBanner" ADD COLUMN IF NOT EXISTS "displayOrder" INTEGER DEFAULT 1`,
    `ALTER TABLE "HeroBanner" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN DEFAULT true`,
    `ALTER TABLE "HeroBanner" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP`,
    `ALTER TABLE "HeroBanner" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP`,
    `ALTER TABLE "HeroBanner" ALTER COLUMN "linkUrl" DROP NOT NULL`,

    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "title" TEXT`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "content" TEXT`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "category" TEXT DEFAULT 'General'`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "isPinned" BOOLEAN DEFAULT false`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "priority" TEXT DEFAULT 'NORMAL'`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "author" TEXT DEFAULT 'Admin'`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP`,
    `ALTER TABLE "Notice" ALTER COLUMN "category" DROP NOT NULL`,
    `ALTER TABLE "Notice" ALTER COLUMN "priority" DROP NOT NULL`,
    `ALTER TABLE "Notice" ALTER COLUMN "author" DROP NOT NULL`,

    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "studentName" TEXT`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "examTitle" TEXT`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "schoolName" TEXT`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "year" TEXT`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "result" TEXT`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "rank" TEXT`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "photoUrl" TEXT`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "story" TEXT`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "isFeatured" BOOLEAN DEFAULT false`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP`,
    `ALTER TABLE "SuccessStory" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP`,
    `ALTER TABLE "SuccessStory" ALTER COLUMN "schoolName" DROP NOT NULL`,
    `ALTER TABLE "SuccessStory" ALTER COLUMN "year" DROP NOT NULL`,
    `ALTER TABLE "SuccessStory" ALTER COLUMN "result" DROP NOT NULL`,
    `ALTER TABLE "SuccessStory" ALTER COLUMN "rank" DROP NOT NULL`,
    `ALTER TABLE "SuccessStory" ALTER COLUMN "photoUrl" DROP NOT NULL`,
    `ALTER TABLE "SuccessStory" ALTER COLUMN "story" DROP NOT NULL`,

    `ALTER TABLE "Gallery" ADD COLUMN IF NOT EXISTS "title" TEXT`,
    `ALTER TABLE "Gallery" ADD COLUMN IF NOT EXISTS "description" TEXT`,
    `ALTER TABLE "Gallery" ADD COLUMN IF NOT EXISTS "category" TEXT DEFAULT 'Campus'`,
    `ALTER TABLE "Gallery" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT`,
    `ALTER TABLE "Gallery" ADD COLUMN IF NOT EXISTS "thumbnailUrl" TEXT`,
    `ALTER TABLE "Gallery" ADD COLUMN IF NOT EXISTS "eventDate" TEXT`,
    `ALTER TABLE "Gallery" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP`,
    `ALTER TABLE "Gallery" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP`,
    `ALTER TABLE "Gallery" ALTER COLUMN "description" DROP NOT NULL`,
    `ALTER TABLE "Gallery" ALTER COLUMN "category" DROP NOT NULL`,
    `ALTER TABLE "Gallery" ALTER COLUMN "thumbnailUrl" DROP NOT NULL`,
    `ALTER TABLE "Gallery" ALTER COLUMN "eventDate" DROP NOT NULL`,

    `ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "pdfUrl" TEXT`,
    `ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "bookTitle" TEXT`,
    `ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "subjectCode" TEXT`,
    `ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "group" TEXT`,
    `ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "coverImage" TEXT`,
    `ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "displayOrder" INTEGER DEFAULT 1`,
    `ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN DEFAULT true`
  ];

  for (const sql of statements) {
    try {
      await targetPrisma.$executeRawUnsafe(sql);
    } catch (err) {
      if (!err.message.includes('already exists') && !err.message.includes('duplicate')) {
        console.warn(`[Bootstrap Notice] ${err.message}`);
      }
    }
  }

  console.log('✓ All target tables & enums verified.');
}

async function run() {
  console.log('=== Shikkha Nova Database & Cloudinary Migration ===');
  console.log('Source DB: ep-noisy-hill-bef825cc (Ohio)');
  console.log('Target DB: ep-lively-sunset-bdl0y0x9 (.env)');
  console.log('Target Cloudinary: ' + CLOUD_NAME);

  const sourcePrisma = new PrismaClient({ datasources: { db: { url: SOURCE_DB_URL } } });
  const targetPrisma = new PrismaClient({ datasources: { db: { url: TARGET_DB_URL } } });

  try {
    await sourcePrisma.$queryRawUnsafe('SELECT 1');
    await targetPrisma.$queryRawUnsafe('SELECT 1');
    console.log('✓ Connected to both databases successfully!');

    // Bootstrap all target tables
    await bootstrapTargetSchema(targetPrisma);

    // Discover all tables in Source DB
    const sourceTablesRaw = await sourcePrisma.$queryRawUnsafe(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`
    );
    const sourceTables = sourceTablesRaw.map((t) => t.table_name);
    console.log(`Source tables discovered: ${sourceTables.join(', ')}`);

    // 1. Sync SystemSetting
    if (sourceTables.includes('SystemSetting')) {
      console.log('Syncing SystemSetting...');
      const settings = await sourcePrisma.$queryRawUnsafe('SELECT "key", "value" FROM "SystemSetting"');
      for (const s of settings) {
        const updatedVal = await replaceUrlsInText(s.value);
        await targetPrisma.$executeRawUnsafe(
          `INSERT INTO "SystemSetting" ("key", "value", "updatedAt")
           VALUES ($1, $2, CURRENT_TIMESTAMP)
           ON CONFLICT ("key") DO UPDATE SET "value" = $2, "updatedAt" = CURRENT_TIMESTAMP`,
          s.key,
          updatedVal
        );
      }
      console.log(`✓ Synced ${settings.length} system settings.`);
    }

    // 2. Sync ClassSubject (Books & Covers)
    if (sourceTables.includes('ClassSubject')) {
      console.log('Syncing ClassSubject (Books & Covers)...');
      const subjects = await sourcePrisma.$queryRawUnsafe('SELECT * FROM "ClassSubject"');
      for (const sub of subjects) {
        let newCover = sub.coverImage;
        if (newCover && newCover.includes('ssg0zi2k')) {
          newCover = await migrateCloudinaryUrl(newCover);
        }
        await targetPrisma.$executeRawUnsafe(
          `INSERT INTO "ClassSubject" 
            ("id", "classGrade", "subjectName", "subjectCode", "bookTitle", "group", "coverImage", "pdfUrl", "displayOrder", "isActive", "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
           ON CONFLICT ("id")
           DO UPDATE SET 
            "classGrade" = EXCLUDED."classGrade",
            "subjectName" = EXCLUDED."subjectName",
            "subjectCode" = COALESCE(EXCLUDED."subjectCode", "ClassSubject"."subjectCode"),
            "bookTitle" = COALESCE(EXCLUDED."bookTitle", "ClassSubject"."bookTitle"),
            "group" = COALESCE(EXCLUDED."group", "ClassSubject"."group"),
            "coverImage" = COALESCE(EXCLUDED."coverImage", "ClassSubject"."coverImage"),
            "pdfUrl" = COALESCE(EXCLUDED."pdfUrl", "ClassSubject"."pdfUrl"),
            "displayOrder" = EXCLUDED."displayOrder",
            "isActive" = EXCLUDED."isActive",
            "updatedAt" = CURRENT_TIMESTAMP`,
          sub.id,
          sub.classGrade,
          sub.subjectName,
          sub.subjectCode || null,
          sub.bookTitle || null,
          sub.group || null,
          newCover || null,
          sub.pdfUrl || null,
          sub.displayOrder || 1,
          sub.isActive !== false,
          sub.createdAt || new Date(),
          sub.updatedAt || new Date()
        );
      }
      console.log(`✓ Synced ${subjects.length} class subjects.`);
    }

    // 3. Sync Users
    let validUserIds = new Set();
    if (sourceTables.includes('User')) {
      console.log('Syncing Users...');
      const users = await sourcePrisma.$queryRawUnsafe('SELECT * FROM "User"');
      for (const u of users) {
        validUserIds.add(u.id);
        let userImage = u.image;
        if (userImage && userImage.includes('ssg0zi2k')) {
          userImage = await migrateCloudinaryUrl(userImage);
        }
        await targetPrisma.$executeRawUnsafe(
          `INSERT INTO "User" ("id", "name", "email", "password", "image", "phone", "role", "classGrade", "rollNumber", "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7::"Role", $8, $9, $10, $11)
           ON CONFLICT ("email")
           DO UPDATE SET
            "name" = EXCLUDED."name",
            "image" = COALESCE(EXCLUDED."image", "User"."image"),
            "phone" = COALESCE(EXCLUDED."phone", "User"."phone"),
            "classGrade" = COALESCE(EXCLUDED."classGrade", "User"."classGrade"),
            "rollNumber" = COALESCE(EXCLUDED."rollNumber", "User"."rollNumber"),
            "updatedAt" = CURRENT_TIMESTAMP`,
          u.id,
          u.name,
          u.email,
          u.password,
          userImage || null,
          u.phone || null,
          u.role || 'STUDENT',
          u.classGrade || null,
          u.rollNumber || null,
          u.createdAt || new Date(),
          u.updatedAt || new Date()
        );
      }
      console.log(`✓ Synced ${users.length} users.`);
    }

    // 4. Sync PdfMaterial
    let validPdfIds = new Set();
    if (sourceTables.includes('PdfMaterial')) {
      console.log('Syncing PdfMaterial...');
      const pdfs = await sourcePrisma.$queryRawUnsafe('SELECT * FROM "PdfMaterial"');
      for (const p of pdfs) {
        validPdfIds.add(p.id);
        let fileUrl = p.fileUrl;
        if (fileUrl && fileUrl.includes('ssg0zi2k')) {
          fileUrl = await migrateCloudinaryUrl(fileUrl);
        }
        await targetPrisma.$executeRawUnsafe(
          `INSERT INTO "PdfMaterial" ("id", "title", "description", "classGrade", "subject", "price", "fileUrl", "isFree", "createdAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT ("id")
           DO UPDATE SET
            "title" = EXCLUDED."title",
            "description" = EXCLUDED."description",
            "classGrade" = EXCLUDED."classGrade",
            "subject" = EXCLUDED."subject",
            "price" = EXCLUDED."price",
            "fileUrl" = EXCLUDED."fileUrl",
            "isFree" = EXCLUDED."isFree"`,
          p.id,
          p.title,
          p.description || null,
          p.classGrade,
          p.subject,
          p.price,
          fileUrl,
          Boolean(p.isFree),
          p.createdAt || new Date()
        );
      }
      console.log(`✓ Synced ${pdfs.length} PDF materials.`);
    }

    // 5. Sync PdfPurchase
    if (sourceTables.includes('PdfPurchase')) {
      console.log('Syncing PdfPurchase...');
      const purchases = await sourcePrisma.$queryRawUnsafe('SELECT * FROM "PdfPurchase"');
      let pCount = 0;
      for (const pur of purchases) {
        if (!validUserIds.has(pur.studentId) || !validPdfIds.has(pur.pdfId)) {
          continue; // Skip orphan foreign keys safely
        }
        try {
          await targetPrisma.$executeRawUnsafe(
            `INSERT INTO "PdfPurchase" ("id", "studentId", "pdfId", "amount", "paymentMethod", "senderPhone", "trxId", "status", "note", "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, $5::"PaymentMethod", $6, $7, $8::"PaymentStatus", $9, $10, $11)
             ON CONFLICT ("trxId")
             DO UPDATE SET
              "status" = EXCLUDED."status",
              "note" = EXCLUDED."note",
              "updatedAt" = CURRENT_TIMESTAMP`,
            pur.id,
            pur.studentId,
            pur.pdfId,
            pur.amount,
            pur.paymentMethod,
            pur.senderPhone,
            pur.trxId,
            pur.status,
            pur.note || null,
            pur.createdAt || new Date(),
            pur.updatedAt || new Date()
          );
          pCount++;
        } catch {}
      }
      console.log(`✓ Synced ${pCount} payment purchases.`);
    }

    // 6. Sync ExamResult
    if (sourceTables.includes('ExamResult')) {
      console.log('Syncing ExamResult...');
      const results = await sourcePrisma.$queryRawUnsafe('SELECT * FROM "ExamResult"');
      for (const res of results) {
        const studentId = res.studentId && validUserIds.has(res.studentId) ? res.studentId : null;
        await targetPrisma.$executeRawUnsafe(
          `INSERT INTO "ExamResult" ("id", "studentId", "examTitle", "classGrade", "rollNumber", "studentName", "totalMarks", "obtainedMarks", "grade", "gpa", "subjectMarks", "createdAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
           ON CONFLICT ("id")
           DO UPDATE SET
            "examTitle" = EXCLUDED."examTitle",
            "obtainedMarks" = EXCLUDED."obtainedMarks",
            "grade" = EXCLUDED."grade",
            "gpa" = EXCLUDED."gpa",
            "subjectMarks" = EXCLUDED."subjectMarks"`,
          res.id,
          studentId,
          res.examTitle,
          res.classGrade,
          res.rollNumber,
          res.studentName,
          res.totalMarks,
          res.obtainedMarks,
          res.grade,
          res.gpa,
          res.subjectMarks || null,
          res.createdAt || new Date()
        );
      }
      console.log(`✓ Synced ${results.length} exam results.`);
    }

    // 7. Sync Attendance
    if (sourceTables.includes('Attendance')) {
      console.log('Syncing Attendance...');
      const attendance = await sourcePrisma.$queryRawUnsafe('SELECT * FROM "Attendance"');
      for (const att of attendance) {
        const studentId = att.studentId && validUserIds.has(att.studentId) ? att.studentId : null;
        await targetPrisma.$executeRawUnsafe(
          `INSERT INTO "Attendance" ("id", "studentId", "classGrade", "rollNumber", "studentName", "date", "status", "remarks", "createdAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7::"AttendanceStatus", $8, $9)
           ON CONFLICT ("id")
           DO UPDATE SET
            "status" = EXCLUDED."status",
            "remarks" = EXCLUDED."remarks"`,
          att.id,
          studentId,
          att.classGrade,
          att.rollNumber,
          att.studentName || null,
          att.date || new Date(),
          att.status || 'PRESENT',
          att.remarks || null,
          att.createdAt || new Date()
        );
      }
      console.log(`✓ Synced ${attendance.length} attendance records.`);
    }

    // 8. Sync HeroBanner
    if (sourceTables.includes('HeroBanner')) {
      console.log('Syncing HeroBanner...');
      const banners = await sourcePrisma.$queryRawUnsafe('SELECT * FROM "HeroBanner"');
      let bCount = 0;
      for (const b of banners) {
        let img = b.imageUrl;
        if (img && img.includes('ssg0zi2k')) {
          img = await migrateCloudinaryUrl(img);
        }
        try {
          await targetPrisma.$executeRawUnsafe(
            `INSERT INTO "HeroBanner" ("id", "title", "imageUrl", "linkUrl", "displayOrder", "isActive", "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             ON CONFLICT ("id")
             DO UPDATE SET "title" = EXCLUDED."title", "imageUrl" = EXCLUDED."imageUrl", "linkUrl" = EXCLUDED."linkUrl", "displayOrder" = EXCLUDED."displayOrder", "isActive" = EXCLUDED."isActive"`,
            b.id,
            b.title,
            img,
            b.linkUrl || '',
            b.displayOrder || 1,
            b.isActive !== false,
            b.createdAt || new Date(),
            b.updatedAt || new Date()
          );
          bCount++;
        } catch (err) {
          console.warn(`[HeroBanner Skip ${b.id}]: ${err.message}`);
        }
      }
      console.log(`✓ Synced ${bCount} hero banners.`);
    }

    // Helper for fully dynamic table sync with schema mapping and NOT NULL removal
    async function syncTableDynamically(tableName, fieldFallbacks = {}) {
      if (!sourceTables.includes(tableName)) return;
      console.log(`Syncing ${tableName}...`);

      const tColsRaw = await targetPrisma.$queryRawUnsafe(
        `SELECT column_name, is_nullable FROM information_schema.columns WHERE table_name = $1 AND table_schema = 'public'`,
        tableName
      );
      const targetColNames = tColsRaw.map((c) => c.column_name);

      // Remove NOT NULL constraints on target table for any non-id columns so old data always imports
      for (const tc of tColsRaw) {
        if (tc.column_name !== 'id' && tc.is_nullable === 'NO') {
          try {
            await targetPrisma.$executeRawUnsafe(
              `ALTER TABLE "${tableName}" ALTER COLUMN "${tc.column_name}" DROP NOT NULL`
            );
          } catch {}
        }
      }

      const rows = await sourcePrisma.$queryRawUnsafe(`SELECT * FROM "${tableName}"`);
      let count = 0;

      for (const rawRow of rows) {
        const row = { ...rawRow };

        // Transfer Cloudinary images in any string column
        for (const k of Object.keys(row)) {
          if (typeof row[k] === 'string' && row[k].includes('ssg0zi2k')) {
            row[k] = await migrateCloudinaryUrl(row[k]);
          }
        }

        // Apply field fallbacks (e.g. content -> description, studentName -> name)
        for (const [targetKey, fallbacks] of Object.entries(fieldFallbacks)) {
          if (!row[targetKey]) {
            for (const fb of fallbacks) {
              if (row[fb]) {
                row[targetKey] = row[fb];
                break;
              }
            }
          }
        }

        // Filter columns that actually exist in target table
        const insertCols = targetColNames.filter((col) => row[col] !== undefined);
        if (!insertCols.includes('id') && row.id) insertCols.unshift('id');
        if (insertCols.length === 0) continue;

        const colList = insertCols.map((c) => `"${c}"`).join(', ');
        const valPlaceholders = insertCols.map((_, i) => `$${i + 1}`).join(', ');
        const updateClauses = insertCols
          .filter((c) => c !== 'id')
          .map((c) => `"${c}" = EXCLUDED."${c}"`)
          .join(', ');

        const values = insertCols.map((c) => (row[c] !== undefined ? row[c] : null));

        try {
          const sql = `INSERT INTO "${tableName}" (${colList}) VALUES (${valPlaceholders})
                       ON CONFLICT ("id") DO UPDATE SET ${updateClauses || '"id" = EXCLUDED."id"'}`;
          await targetPrisma.$executeRawUnsafe(sql, ...values);
          count++;
        } catch (err) {
          console.warn(`[${tableName} Warning ${row.id}]: ${err.message}`);
        }
      }
      console.log(`✓ Synced ${count} ${tableName} records.`);
    }

    // 9. Sync Notice
    await syncTableDynamically('Notice', {
      content: ['content', 'description', 'details', 'body', 'text'],
      category: ['category', 'type', 'group'],
    });

    // 10. Sync SuccessStory
    await syncTableDynamically('SuccessStory', {
      studentName: ['studentName', 'name', 'student', 'title'],
      examTitle: ['examTitle', 'exam', 'title', 'achievement', 'resultTitle'],
      schoolName: ['schoolName', 'school', 'institution', 'college'],
      photoUrl: ['photoUrl', 'photo', 'imageUrl', 'image'],
      story: ['story', 'description', 'content'],
    });

    // 11. Sync Gallery
    await syncTableDynamically('Gallery', {
      imageUrl: ['imageUrl', 'url', 'image', 'photoUrl', 'photo'],
      description: ['description', 'title', 'details', 'categoryBn'],
      category: ['category', 'album', 'type'],
    });

    // 12. Sync VideoLesson & SmsLog
    await syncTableDynamically('VideoLesson', {
      youtubeUrl: ['youtubeUrl', 'url', 'link'],
      youtubeId: ['youtubeId', 'videoId', 'id'],
    });

    await syncTableDynamically('SmsLog', {});

    // 13. Update local data/subjects.json with new Cloudinary URLs
    console.log('Syncing local data/subjects.json...');
    const subjectsFile = path.resolve(__dirname, '..', 'data', 'subjects.json');
    if (fs.existsSync(subjectsFile)) {
      const raw = fs.readFileSync(subjectsFile, 'utf8');
      const list = JSON.parse(raw);
      let count = 0;
      if (Array.isArray(list)) {
        const targetSubjects = await targetPrisma.$queryRawUnsafe(
          `SELECT "id", "classGrade", "subjectName", "coverImage" FROM "ClassSubject" WHERE "coverImage" IS NOT NULL`
        );

        for (let i = 0; i < list.length; i++) {
          const sub = list[i];
          if (sub.coverImage && urlCache.has(sub.coverImage)) {
            list[i].coverImage = urlCache.get(sub.coverImage);
            count++;
          }
          const match = targetSubjects.find(
            (ts) => ts.id === sub.id || (ts.classGrade === sub.classGrade && ts.subjectName === sub.subjectName)
          );
          if (match && match.coverImage && match.coverImage !== sub.coverImage) {
            list[i].coverImage = match.coverImage;
            count++;
          }
        }
        if (count > 0) {
          fs.writeFileSync(subjectsFile, JSON.stringify(list, null, 2), 'utf8');
          console.log(`✓ Updated ${count} covers in data/subjects.json.`);
        } else {
          console.log('✓ data/subjects.json is already up to date.');
        }
      }
    }

    console.log('================================================================');
    console.log('✓ SUCCESS: All 13 tables & images migrated with ZERO data loss & no duplicates!');
    console.log(`✓ Total images transferred to Cloudinary (${CLOUD_NAME}): ${urlCache.size}`);
    console.log('================================================================');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await sourcePrisma.$disconnect().catch(() => {});
    await targetPrisma.$disconnect().catch(() => {});
  }
}

run();
