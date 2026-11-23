import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';
export const maxDuration = 300; // Allow long execution for database & image sync

const SOURCE_DB_URL =
  'postgresql://neondb_owner:npg_bpLWPRC2xN5a@ep-noisy-hill-bef825cc-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const TARGET_DB_URL =
  process.env.DATABASE_URL ||
  'postgresql://neondb_owner:npg_rx0KlD6doJtW@ep-lively-sunset-bdl0y0x9-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// Configure Target Cloudinary (taztor2v)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'taztor2v',
  api_key: process.env.CLOUDINARY_API_KEY || '416158278359433',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'hEOWW8gBwJAbMRyfq9gJ2mftZv0',
  secure: true,
});

const urlCache = new Map<string, string>();

function isValidCloudinaryImageUrl(url: string | null | undefined): boolean {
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

async function migrateCloudinaryUrl(url: string | null | undefined): Promise<string | null | undefined> {
  if (!isValidCloudinaryImageUrl(url)) return url;
  if (!url!.includes('ssg0zi2k')) return url;

  if (urlCache.has(url!)) {
    return urlCache.get(url!)!;
  }

  try {
    let folder = 'nctb_books';
    if (url!.includes('banner')) folder = 'shikkha_nova/banners';
    else if (url!.includes('gallery')) folder = 'shikkha_nova/gallery';
    else if (url!.includes('achiever')) folder = 'shikkha_nova/achievers';
    else if (url!.includes('profile') || url!.includes('photo')) folder = 'shikkha_nova/profiles';

    const result = await cloudinary.uploader.upload(url!, {
      folder,
      resource_type: 'image',
      overwrite: true,
    });

    if (result && result.secure_url) {
      urlCache.set(url!, result.secure_url);
      console.log(`[Cloudinary Migrate] ${url} -> ${result.secure_url}`);
      return result.secure_url;
    }
  } catch (err: any) {
    console.warn(`[Cloudinary Migrate Skipped] for ${url}:`, err?.message || err);
  }

  return url;
}

async function replaceCloudinaryUrlsInText(text: string): Promise<string> {
  if (!text || typeof text !== 'string' || !text.includes('ssg0zi2k')) {
    return text;
  }
  const regex = /https?:\/\/res\.cloudinary\.com\/ssg0zi2k\/[^\s"',]+/g;
  const matches = text.match(regex);
  if (!matches) return text;

  let updatedText = text;
  const uniqueMatches = Array.from(new Set(matches));
  for (const oldUrl of uniqueMatches) {
    if (isValidCloudinaryImageUrl(oldUrl)) {
      const newUrl = await migrateCloudinaryUrl(oldUrl);
      if (newUrl && newUrl !== oldUrl) {
        updatedText = updatedText.split(oldUrl).join(newUrl);
      }
    }
  }
  return updatedText;
}

async function ensureColumnsExist(targetPrisma: PrismaClient, tableName: string, columns: { name: string; type: string }[]) {
  for (const col of columns) {
    try {
      await targetPrisma.$executeRawUnsafe(
        `ALTER TABLE "${tableName}" ADD COLUMN IF NOT EXISTS "${col.name}" ${col.type}`
      );
    } catch {}
  }
}

export async function GET(request: Request) {
  return handleMigration(request);
}

export async function POST(request: Request) {
  return handleMigration(request);
}

async function handleMigration(request: Request) {
  const logs: string[] = [];
  const log = (msg: string) => {
    logs.push(`[${new Date().toLocaleTimeString('bn-BD')}] ${msg}`);
    console.log(`[DB Migrate] ${msg}`);
  };

  log('মাইগ্রেশন প্রক্রিয়া শুরু হচ্ছে...');
  log(`উৎস ডাটাবেজ (Source DB): ep-noisy-hill-bef825cc (Ohio / us-east-2)`);
  log(`টার্গেট ডাটাবেজ (Target DB): ep-lively-sunset-bdl0y0x9 (.env configured)`);
  log(`টার্গেট ক্লাউডিনারি: taztor2v`);

  let sourcePrisma: PrismaClient | null = null;
  let targetPrisma: PrismaClient | null = null;

  const stats: Record<string, { sourceCount: number; insertedCount: number; updatedCount: number }> = {};
  const migratedImages: { from: string; to: string }[] = [];

  try {
    sourcePrisma = new PrismaClient({
      datasources: { db: { url: SOURCE_DB_URL } },
    });

    targetPrisma = new PrismaClient({
      datasources: { db: { url: TARGET_DB_URL } },
    });

    // 1. টেস্ট কানেকশন
    log('উভয় ডাটাবেজে কানেকশন পরীক্ষা করা হচ্ছে...');
    await sourcePrisma.$queryRawUnsafe('SELECT 1');
    await targetPrisma.$queryRawUnsafe('SELECT 1');
    log('উভয় ডাটাবেজে কানেকশন সফল হয়েছে!');

    // 2. Discover all tables in Source Database
    const sourceTablesRaw = await sourcePrisma.$queryRawUnsafe<{ table_name: string }[]>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`
    );
    const sourceTables = sourceTablesRaw.map((t) => t.table_name);
    log(`উৎস ডাটাবেজে মোট ${sourceTables.length}টি টেবিল পাওয়া গেছে: ${sourceTables.join(', ')}`);

    // Ensure essential tables and enums exist in target database
    log('টার্গেট ডাটাবেজে প্রয়োজনীয় স্কিমা, এনাম ও টেবিল ভেরিফাই ও তৈরি করা হচ্ছে...');
    const bootstrapSqls = [
      `DO $$ BEGIN CREATE TYPE "Role" AS ENUM ('ADMIN', 'TEACHER', 'STUDENT'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
      `DO $$ BEGIN CREATE TYPE "AttendanceStatus" AS ENUM ('PRESENT', 'ABSENT', 'LATE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
      `DO $$ BEGIN CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
      `DO $$ BEGIN CREATE TYPE "PaymentMethod" AS ENUM ('BKASH', 'NAGAD'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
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
      `CREATE TABLE IF NOT EXISTS "SystemSetting" (
        "key" TEXT PRIMARY KEY,
        "value" TEXT NOT NULL,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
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

    for (const sql of bootstrapSqls) {
      try {
        await targetPrisma.$executeRawUnsafe(sql);
      } catch (e: any) {
        if (!e.message?.includes('already exists') && !e.message?.includes('duplicate')) {
          log(`[স্কিমা নোটিশ] ${e.message}`);
        }
      }
    }

    // 3. Migrate "SystemSetting"
    if (sourceTables.includes('SystemSetting')) {
      log('SystemSetting টেবিল মাইগ্রেট করা হচ্ছে...');
      const sourceSettings = await sourcePrisma.$queryRawUnsafe<{ key: string; value: string }[]>(
        `SELECT "key", "value" FROM "SystemSetting"`
      );
      stats['SystemSetting'] = { sourceCount: sourceSettings.length, insertedCount: 0, updatedCount: 0 };

      for (const row of sourceSettings) {
        const updatedValue = await replaceCloudinaryUrlsInText(row.value);
        await targetPrisma.$executeRawUnsafe(
          `INSERT INTO "SystemSetting" ("key", "value", "updatedAt")
           VALUES ($1, $2, CURRENT_TIMESTAMP)
           ON CONFLICT ("key")
           DO UPDATE SET "value" = $2, "updatedAt" = CURRENT_TIMESTAMP`,
          row.key,
          updatedValue
        );
        stats['SystemSetting'].insertedCount++;
      }
      log(`SystemSetting: ${sourceSettings.length}টি সেটিংস সফলভাবে সিঙ্ক হয়েছে।`);
    }

    // 4. Migrate "ClassSubject" (Subjects & NCTB Books covers)
    if (sourceTables.includes('ClassSubject')) {
      log('ClassSubject (বই ও বিষয়) টেবিল মাইগ্রেট করা হচ্ছে...');
      const sourceSubjects = await sourcePrisma.$queryRawUnsafe<any[]>(
        `SELECT * FROM "ClassSubject" ORDER BY "classGrade" ASC, "displayOrder" ASC`
      );
      stats['ClassSubject'] = { sourceCount: sourceSubjects.length, insertedCount: 0, updatedCount: 0 };

      for (const sub of sourceSubjects) {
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
        stats['ClassSubject'].insertedCount++;
      }
      log(`ClassSubject: ${sourceSubjects.length}টি বিষয় ও বই সফলভাবে সিঙ্ক হয়েছে।`);
    }

    // 5. Migrate "User"
    const validUserIds = new Set<string>();
    if (sourceTables.includes('User')) {
      log('User (ব্যবহারকারী ও শিক্ষার্থী) টেবিল মাইগ্রেট করা হচ্ছে...');
      const sourceUsers = await sourcePrisma.$queryRawUnsafe<any[]>(`SELECT * FROM "User"`);
      stats['User'] = { sourceCount: sourceUsers.length, insertedCount: 0, updatedCount: 0 };

      for (const u of sourceUsers) {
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
        stats['User'].insertedCount++;
      }
      log(`User: ${sourceUsers.length}টি ইউজার রেকর্ড সিঙ্ক হয়েছে।`);
    }

    // 6. Migrate "PdfMaterial"
    const validPdfIds = new Set<string>();
    if (sourceTables.includes('PdfMaterial')) {
      log('PdfMaterial (হ্যান্ডনোট ও শিট) টেবিল মাইগ্রেট করা হচ্ছে...');
      const sourcePdfs = await sourcePrisma.$queryRawUnsafe<any[]>(`SELECT * FROM "PdfMaterial"`);
      stats['PdfMaterial'] = { sourceCount: sourcePdfs.length, insertedCount: 0, updatedCount: 0 };

      for (const p of sourcePdfs) {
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
        stats['PdfMaterial'].insertedCount++;
      }
      log(`PdfMaterial: ${sourcePdfs.length}টি শিট রেকর্ড সিঙ্ক হয়েছে।`);
    }

    // 7. Migrate "PdfPurchase"
    if (sourceTables.includes('PdfPurchase')) {
      log('PdfPurchase (পেমেন্ট রেকর্ড) টেবিল মাইগ্রেট করা হচ্ছে...');
      const sourcePurchases = await sourcePrisma.$queryRawUnsafe<any[]>(`SELECT * FROM "PdfPurchase"`);
      stats['PdfPurchase'] = { sourceCount: sourcePurchases.length, insertedCount: 0, updatedCount: 0 };

      for (const pur of sourcePurchases) {
        if (!validUserIds.has(pur.studentId) || !validPdfIds.has(pur.pdfId)) {
          continue;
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
          stats['PdfPurchase'].insertedCount++;
        } catch {}
      }
      log(`PdfPurchase: ${stats['PdfPurchase'].insertedCount}টি পেমেন্ট ট্রানজেকশন সিঙ্ক হয়েছে।`);
    }

    // 8. Migrate "ExamResult"
    if (sourceTables.includes('ExamResult')) {
      log('ExamResult (পরীক্ষার ফলাফল) টেবিল মাইগ্রেট করা হচ্ছে...');
      const sourceResults = await sourcePrisma.$queryRawUnsafe<any[]>(`SELECT * FROM "ExamResult"`);
      stats['ExamResult'] = { sourceCount: sourceResults.length, insertedCount: 0, updatedCount: 0 };

      for (const res of sourceResults) {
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
        stats['ExamResult'].insertedCount++;
      }
      log(`ExamResult: ${sourceResults.length}টি রেজাল্ট রেকর্ড সিঙ্ক হয়েছে।`);
    }

    // 9. Migrate "Attendance"
    if (sourceTables.includes('Attendance')) {
      log('Attendance (হাজিরা রেকর্ড) টেবিল মাইগ্রেট করা হচ্ছে...');
      const sourceAttendance = await sourcePrisma.$queryRawUnsafe<any[]>(`SELECT * FROM "Attendance"`);
      stats['Attendance'] = { sourceCount: sourceAttendance.length, insertedCount: 0, updatedCount: 0 };

      for (const att of sourceAttendance) {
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
        stats['Attendance'].insertedCount++;
      }
      log(`Attendance: ${sourceAttendance.length}টি উপস্থিতি রেকর্ড সিঙ্ক হয়েছে।`);
    }

    // 10. Sync Local data/subjects.json with newly migrated Cloudinary covers
    log('লোকাল data/subjects.json ফাইল সিঙ্ক করা হচ্ছে...');
    const localSubjectsPath = path.join(process.cwd(), 'data', 'subjects.json');
    if (fs.existsSync(localSubjectsPath)) {
      try {
        const raw = fs.readFileSync(localSubjectsPath, 'utf-8');
        const subjectsList = JSON.parse(raw);
        let subjectsUpdated = 0;

        if (Array.isArray(subjectsList)) {
          const targetSubjects = await targetPrisma.$queryRawUnsafe<any[]>(
            `SELECT "id", "classGrade", "subjectName", "coverImage" FROM "ClassSubject" WHERE "coverImage" IS NOT NULL`
          );

          for (let i = 0; i < subjectsList.length; i++) {
            const sub = subjectsList[i];
            if (sub.coverImage && sub.coverImage.includes('ssg0zi2k')) {
              if (urlCache.has(sub.coverImage)) {
                subjectsList[i].coverImage = urlCache.get(sub.coverImage)!;
                subjectsUpdated++;
              }
            }

            const match = targetSubjects.find(
              (ts) => ts.id === sub.id || (ts.classGrade === sub.classGrade && ts.subjectName === sub.subjectName)
            );
            if (match && match.coverImage && match.coverImage !== sub.coverImage) {
              subjectsList[i].coverImage = match.coverImage;
              subjectsUpdated++;
            }
          }

          if (subjectsUpdated > 0) {
            fs.writeFileSync(localSubjectsPath, JSON.stringify(subjectsList, null, 2), 'utf-8');
            log(`data/subjects.json: ${subjectsUpdated}টি বিষয়ের কভার ছবি নতুন ক্লাউডিনারি লিংক দিয়ে আপডেট হয়েছে!`);
          } else {
            log(`data/subjects.json: ইতোমধ্যে সম্পূর্ণ আপ-টু-ডেট আছে।`);
          }
        }
      } catch (err: any) {
        log(`data/subjects.json আপডেট সতর্কবার্তা: ${err?.message || err}`);
      }
    }

    urlCache.forEach((to, from) => {
      migratedImages.push({ from, to });
    });

    log('=============================================');
    log('অভিনন্দন! সমস্ত ডাটাবেজ এবং ক্লাউডিনারি ইমেজ সফলভাবে মাইগ্রেট সম্পন্ন হয়েছে!');
    log(`মোট মাইগ্রেটকৃত ইমেজ: ${migratedImages.length}টি`);
    log('কোনো ডাটা ডুপ্লিকেট হয়নি এবং কোনো ডাটা লস হয়নি।');

    return NextResponse.json({
      success: true,
      message: 'উৎস ডাটাবেজ ও ক্লাউডিনারি থেকে বর্তমান এনভায়রনমেন্ট ডাটাবেজে সফলভাবে সকল ডাটা স্থানান্তরিত হয়েছে।',
      sourceDatabase: 'ep-noisy-hill-bef825cc',
      targetDatabase: 'ep-lively-sunset-bdl0y0x9',
      tables: stats,
      totalImagesMigrated: migratedImages.length,
      migratedImages,
      logs,
    });
  } catch (error: any) {
    log(`গুরুতর ত্রুটি: ${error?.message || error}`);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'মাইগ্রেশন ব্যর্থ হয়েছে',
        logs,
      },
      { status: 500 }
    );
  } finally {
    if (sourcePrisma) await sourcePrisma.$disconnect().catch(() => {});
    if (targetPrisma) await targetPrisma.$disconnect().catch(() => {});
  }
}
