import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';
export const maxDuration = 300; // Allow up to 5 minutes for full migration

const SOURCE_DB_URL =
  'postgresql://neondb_owner:npg_bpLWPRC2xN5a@ep-noisy-hill-bef825cc-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

function getLiveTargetDbUrl(): string {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf-8');
      const match = content.match(/^DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
      if (match && match[1]?.trim()) {
        return match[1].trim();
      }
    }
  } catch {}
  return (
    process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_rx0KlD6doJtW@ep-lively-sunset-bdl0y0x9-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
  );
}

const TARGET_DB_URL = getLiveTargetDbUrl();

const SOURCE_CLOUD = {
  cloud_name: 'ssg0zi2k',
  api_key: '169879886481327',
  api_secret: 'WiSjEJMQ07G5VOictuxQ3pTVl44',
};

const TARGET_CLOUD = {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'taztor2v',
  api_key: process.env.CLOUDINARY_API_KEY || '416158278359433',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'hEOWW8gBwJAbMRyfq9gJ2mftZv0',
};

// Map of oldUrl -> newUrl
const urlMap = new Map<string, string>();

async function migrateCloudinaryImage(oldUrl: string): Promise<string> {
  if (!oldUrl || typeof oldUrl !== 'string') return oldUrl;
  if (!oldUrl.includes('res.cloudinary.com') || !oldUrl.includes('ssg0zi2k')) {
    return oldUrl; // Not an old cloudinary URL
  }

  if (urlMap.has(oldUrl)) {
    return urlMap.get(oldUrl)!;
  }

  try {
    // Extract public_id and folder from URL if possible
    // e.g. https://res.cloudinary.com/ssg0zi2k/image/upload/v12345/nctb_books/book1.jpg
    const match = oldUrl.match(/\/upload\/(?:v\d+\/)?([^?#]+)/);
    let publicIdWithExt = match ? match[1] : '';
    // Strip file extension for public_id
    const lastDot = publicIdWithExt.lastIndexOf('.');
    let publicId = lastDot > 0 ? publicIdWithExt.substring(0, lastDot) : publicIdWithExt;

    // Direct upload from URL to target cloudinary
    const uploadResult = await cloudinary.uploader.upload(oldUrl, {
      ...TARGET_CLOUD,
      public_id: publicId || undefined,
      overwrite: true,
      resource_type: 'auto',
    });

    const newUrl = uploadResult.secure_url || uploadResult.url;
    urlMap.set(oldUrl, newUrl);
    return newUrl;
  } catch (err: any) {
    console.error(`Failed to migrate image ${oldUrl}:`, err.message);
    // If upload with public_id fails, try without custom public_id
    try {
      const fallbackResult = await cloudinary.uploader.upload(oldUrl, {
        ...TARGET_CLOUD,
        folder: 'migrated_uploads',
        resource_type: 'auto',
      });
      const newUrl = fallbackResult.secure_url || fallbackResult.url;
      urlMap.set(oldUrl, newUrl);
      return newUrl;
    } catch (err2: any) {
      console.error(`Fallback failed for ${oldUrl}:`, err2.message);
      return oldUrl; // Keep old as last resort
    }
  }
}

function replaceUrlsInString(text: string): string {
  if (!text || typeof text !== 'string') return text;
  let result = text;
  for (const [oldUrl, newUrl] of urlMap.entries()) {
    result = result.split(oldUrl).join(newUrl);
  }
  return result;
}

export async function GET() {
  return runMigration();
}

export async function POST() {
  return runMigration();
}

export async function runMigration() {
  const startTime = Date.now();
  const summary: any = {
    status: 'IN_PROGRESS',
    sourceDatabase: SOURCE_DB_URL.replace(/:[^:@]+@/, ':***@'),
    targetDatabase: TARGET_DB_URL.replace(/:[^:@]+@/, ':***@'),
    sourceCloudinary: SOURCE_CLOUD.cloud_name,
    targetCloudinary: TARGET_CLOUD.cloud_name,
    stats: {},
    imagesMigrated: 0,
    errors: [],
  };

  const sourcePrisma = new PrismaClient({
    datasources: { db: { url: SOURCE_DB_URL } },
  });

  const targetPrisma = new PrismaClient({
    datasources: { db: { url: TARGET_DB_URL } },
  });

  try {
    // -------------------------------------------------------------
    // Step 1: Ensure Target Database Tables Exist
    // -------------------------------------------------------------
    await targetPrisma.$executeRawUnsafe(`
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
        "coverImage" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await targetPrisma.$executeRawUnsafe(`
      ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "coverImage" TEXT;
    `);

    // -------------------------------------------------------------
    // Step 2: Fetch and Migrate ClassSubject (NCTB Books & Covers)
    // -------------------------------------------------------------
    let sourceSubjects: any[] = [];
    try {
      sourceSubjects = await sourcePrisma.$queryRawUnsafe(
        `SELECT * FROM "ClassSubject" ORDER BY "classGrade" ASC, "subjectCode" ASC`
      );
    } catch (e: any) {
      summary.errors.push(`Failed to read ClassSubject from source: ${e.message}`);
    }

    let subjectsMigrated = 0;
    if (Array.isArray(sourceSubjects) && sourceSubjects.length > 0) {
      for (const sub of sourceSubjects) {
        let cover = sub.coverImage;
        if (cover && cover.includes('ssg0zi2k')) {
          cover = await migrateCloudinaryImage(cover);
        }

        await targetPrisma.$executeRawUnsafe(
          `INSERT INTO "ClassSubject" ("id", "classGrade", "subjectName", "bookTitle", "subjectCode", "group", "fullMarks", "isCompulsory", "nctbBookUrl", "coverImage")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT ("id") DO UPDATE SET
             "classGrade" = EXCLUDED."classGrade",
             "subjectName" = EXCLUDED."subjectName",
             "bookTitle" = EXCLUDED."bookTitle",
             "subjectCode" = EXCLUDED."subjectCode",
             "group" = EXCLUDED."group",
             "fullMarks" = EXCLUDED."fullMarks",
             "isCompulsory" = EXCLUDED."isCompulsory",
             "nctbBookUrl" = EXCLUDED."nctbBookUrl",
             "coverImage" = COALESCE(EXCLUDED."coverImage", "ClassSubject"."coverImage");`,
          sub.id,
          sub.classGrade,
          sub.subjectName,
          sub.bookTitle,
          sub.subjectCode || '১০১',
          sub.group || 'সকল বিভাগ',
          sub.fullMarks || 100,
          Boolean(sub.isCompulsory),
          sub.nctbBookUrl || 'https://nctb.gov.bd',
          cover || null
        );
        subjectsMigrated++;
      }
    }
    summary.stats.classSubjects = subjectsMigrated;

    // -------------------------------------------------------------
    // Step 3: Fetch and Migrate SystemSetting (quiz_covers, prices, etc.)
    // -------------------------------------------------------------
    let sourceSettings: any[] = [];
    try {
      sourceSettings = await sourcePrisma.systemSetting.findMany();
    } catch (e: any) {
      summary.errors.push(`Failed to read SystemSetting from source: ${e.message}`);
    }

    let settingsMigrated = 0;
    if (Array.isArray(sourceSettings) && sourceSettings.length > 0) {
      for (const setting of sourceSettings) {
        let val = setting.value;

        // If setting contains ssg0zi2k URLs, extract and migrate them
        const matches = val.match(/https?:\/\/res\.cloudinary\.com\/ssg0zi2k\/[^\s"'}\],]+/g);
        if (matches) {
          for (const oldUrl of matches) {
            await migrateCloudinaryImage(oldUrl);
          }
          val = replaceUrlsInString(val);
        }

        // Upsert into target
        await targetPrisma.systemSetting.upsert({
          where: { key: setting.key },
          update: { value: val },
          create: { key: setting.key, value: val },
        });
        settingsMigrated++;
      }
    }
    summary.stats.systemSettings = settingsMigrated;

    // -------------------------------------------------------------
    // Step 4: Fetch and Migrate Users
    // -------------------------------------------------------------
    let sourceUsers: any[] = [];
    try {
      sourceUsers = await sourcePrisma.user.findMany();
    } catch (e: any) {
      summary.errors.push(`Failed to read User from source: ${e.message}`);
    }

    let usersMigrated = 0;
    if (Array.isArray(sourceUsers) && sourceUsers.length > 0) {
      for (const user of sourceUsers) {
        let img = user.image;
        if (img && img.includes('ssg0zi2k')) {
          img = await migrateCloudinaryImage(img);
        }

        await targetPrisma.user.upsert({
          where: { email: user.email },
          update: {
            name: user.name,
            image: img || undefined,
            phone: user.phone || undefined,
            role: user.role,
            classGrade: user.classGrade,
            rollNumber: user.rollNumber,
          },
          create: {
            id: user.id,
            name: user.name,
            email: user.email,
            password: user.password,
            image: img,
            phone: user.phone,
            role: user.role,
            classGrade: user.classGrade,
            rollNumber: user.rollNumber,
          },
        });
        usersMigrated++;
      }
    }
    summary.stats.users = usersMigrated;

    // -------------------------------------------------------------
    // Step 5: Fetch and Migrate PdfMaterial
    // -------------------------------------------------------------
    let sourcePdfs: any[] = [];
    try {
      sourcePdfs = await sourcePrisma.pdfMaterial.findMany();
    } catch (e: any) {
      summary.errors.push(`Failed to read PdfMaterial from source: ${e.message}`);
    }

    let pdfsMigrated = 0;
    if (Array.isArray(sourcePdfs) && sourcePdfs.length > 0) {
      for (const pdf of sourcePdfs) {
        let fileUrl = pdf.fileUrl;
        if (fileUrl && fileUrl.includes('ssg0zi2k')) {
          fileUrl = await migrateCloudinaryImage(fileUrl);
        }

        await targetPrisma.pdfMaterial.upsert({
          where: { id: pdf.id },
          update: {
            title: pdf.title,
            description: pdf.description,
            classGrade: pdf.classGrade,
            subject: pdf.subject,
            price: pdf.price,
            fileUrl,
            isFree: pdf.isFree,
          },
          create: {
            id: pdf.id,
            title: pdf.title,
            description: pdf.description,
            classGrade: pdf.classGrade,
            subject: pdf.subject,
            price: pdf.price,
            fileUrl,
            isFree: pdf.isFree,
          },
        });
        pdfsMigrated++;
      }
    }
    summary.stats.pdfMaterials = pdfsMigrated;

    // -------------------------------------------------------------
    // Step 6: Fetch and Migrate PdfPurchase
    // -------------------------------------------------------------
    let sourcePurchases: any[] = [];
    try {
      sourcePurchases = await sourcePrisma.pdfPurchase.findMany();
    } catch (e: any) {
      summary.errors.push(`Failed to read PdfPurchase from source: ${e.message}`);
    }

    let purchasesMigrated = 0;
    if (Array.isArray(sourcePurchases) && sourcePurchases.length > 0) {
      for (const pur of sourcePurchases) {
        await targetPrisma.pdfPurchase.upsert({
          where: { trxId: pur.trxId },
          update: {
            status: pur.status,
            amount: pur.amount,
            note: pur.note,
          },
          create: {
            id: pur.id,
            studentId: pur.studentId,
            pdfId: pur.pdfId,
            amount: pur.amount,
            paymentMethod: pur.paymentMethod,
            senderPhone: pur.senderPhone,
            trxId: pur.trxId,
            status: pur.status,
            note: pur.note,
            createdAt: pur.createdAt,
          },
        });
        purchasesMigrated++;
      }
    }
    summary.stats.pdfPurchases = purchasesMigrated;

    // -------------------------------------------------------------
    // Step 7: Fetch and Migrate ExamResult
    // -------------------------------------------------------------
    let sourceResults: any[] = [];
    try {
      sourceResults = await sourcePrisma.examResult.findMany();
    } catch (e: any) {
      summary.errors.push(`Failed to read ExamResult from source: ${e.message}`);
    }

    let resultsMigrated = 0;
    if (Array.isArray(sourceResults) && sourceResults.length > 0) {
      for (const res of sourceResults) {
        await targetPrisma.examResult.upsert({
          where: { id: res.id },
          update: {
            obtainedMarks: res.obtainedMarks,
            grade: res.grade,
            gpa: res.gpa,
            subjectMarks: res.subjectMarks,
          },
          create: {
            id: res.id,
            studentId: res.studentId,
            examTitle: res.examTitle,
            classGrade: res.classGrade,
            rollNumber: res.rollNumber,
            studentName: res.studentName,
            totalMarks: res.totalMarks,
            obtainedMarks: res.obtainedMarks,
            grade: res.grade,
            gpa: res.gpa,
            subjectMarks: res.subjectMarks,
            createdAt: res.createdAt,
          },
        });
        resultsMigrated++;
      }
    }
    summary.stats.examResults = resultsMigrated;

    // -------------------------------------------------------------
    // Step 8: Fetch and Migrate Attendance
    // -------------------------------------------------------------
    let sourceAttendances: any[] = [];
    try {
      sourceAttendances = await sourcePrisma.attendance.findMany();
    } catch (e: any) {
      summary.errors.push(`Failed to read Attendance from source: ${e.message}`);
    }

    let attendancesMigrated = 0;
    if (Array.isArray(sourceAttendances) && sourceAttendances.length > 0) {
      for (const att of sourceAttendances) {
        await targetPrisma.attendance.upsert({
          where: { id: att.id },
          update: {
            status: att.status,
            remarks: att.remarks,
          },
          create: {
            id: att.id,
            studentId: att.studentId,
            classGrade: att.classGrade,
            rollNumber: att.rollNumber,
            studentName: att.studentName,
            date: att.date,
            status: att.status,
            remarks: att.remarks,
            createdAt: att.createdAt,
          },
        });
        attendancesMigrated++;
      }
    }
    summary.stats.attendances = attendancesMigrated;

    // -------------------------------------------------------------
    // Step 9: Update Local subjects.json File
    // -------------------------------------------------------------
    try {
      const subjectsFile = path.join(process.cwd(), 'data', 'subjects.json');
      if (fs.existsSync(subjectsFile)) {
        let content = fs.readFileSync(subjectsFile, 'utf-8');
        const matches = content.match(/https?:\/\/res\.cloudinary\.com\/ssg0zi2k\/[^\s"'}\],]+/g);
        if (matches) {
          for (const oldUrl of matches) {
            await migrateCloudinaryImage(oldUrl);
          }
          content = replaceUrlsInString(content);
          fs.writeFileSync(subjectsFile, content, 'utf-8');
        }
      }
    } catch (e: any) {
      summary.errors.push(`Failed to update local subjects.json: ${e.message}`);
    }

    // -------------------------------------------------------------
    // Step 10: Fetch all target subjects & write fresh to subjects.json
    // -------------------------------------------------------------
    try {
      const allTargetSubjects: any[] = await targetPrisma.$queryRawUnsafe(
        `SELECT * FROM "ClassSubject" ORDER BY "classGrade" ASC, "subjectCode" ASC`
      );
      if (Array.isArray(allTargetSubjects) && allTargetSubjects.length > 0) {
        const subjectsFile = path.join(process.cwd(), 'data', 'subjects.json');
        fs.writeFileSync(subjectsFile, JSON.stringify(allTargetSubjects, null, 2), 'utf-8');
      }
    } catch {}

    summary.imagesMigrated = urlMap.size;
    summary.urlMapping = Object.fromEntries(urlMap);
    summary.status = 'SUCCESS';
    summary.durationMs = Date.now() - startTime;

    return NextResponse.json(summary);
  } catch (error: any) {
    summary.status = 'FAILED';
    summary.error = error.message;
    summary.stack = error.stack;
    return NextResponse.json(summary, { status: 500 });
  } finally {
    await sourcePrisma.$disconnect().catch(() => {});
    await targetPrisma.$disconnect().catch(() => {});
  }
}
