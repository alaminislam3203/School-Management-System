import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import prisma from "@/lib/prisma";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { generateSubjectAliases } from "@/lib/subjectCoverResolver";
import { getQuizCoversFromDb, saveQuizCoversToDb } from "@/lib/dbSettings";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const OLD_DATABASE_URL =
  "postgresql://neondb_owner:npg_bpLWPRC2xN5a@ep-noisy-hill-bef825cc-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

// Paired classes map: Class 9 ↔ 10, Class 11 ↔ 12
const PAIRED_CLASSES: Record<number, number> = {
  9: 10,
  10: 9,
  11: 12,
  12: 11,
};

export async function GET(request: Request) {
  return handleMigration();
}

export async function POST(request: Request) {
  return handleMigration();
}

async function handleMigration() {
  const oldPrisma = new PrismaClient({
    datasources: {
      db: {
        url: OLD_DATABASE_URL,
      },
    },
  });

  const migrated: any[] = [];
  const errors: any[] = [];
  const alreadyMigrated: string[] = [];

  try {
    // 1. Ensure ClassSubject table exists in the current database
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
        "coverImage" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "coverImage" TEXT;
    `);

    // 2. Query old database using raw SQL (ClassSubject is a dynamic table)
    let oldDbSubjects: any[] = [];
    try {
      oldDbSubjects = await oldPrisma.$queryRawUnsafe(`
        SELECT * FROM "ClassSubject" WHERE "coverImage" IS NOT NULL AND "coverImage" != ''
      `);
    } catch (oldDbErr: any) {
      console.warn("Could not query old DB directly:", oldDbErr?.message);
    }

    // 3. Read data/subjects.json
    const subjectsJsonPath = path.join(process.cwd(), "data", "subjects.json");
    let localSubjects: any[] = [];
    if (fs.existsSync(subjectsJsonPath)) {
      try {
        const raw = fs.readFileSync(subjectsJsonPath, "utf-8");
        localSubjects = JSON.parse(raw);
      } catch (err) {
        console.warn("Could not read local data/subjects.json:", err);
      }
    }

    // 4. Query current DB subjects
    let currentDbSubjects: any[] = [];
    try {
      currentDbSubjects = await prisma.$queryRawUnsafe(
        `SELECT * FROM "ClassSubject" WHERE "coverImage" IS NOT NULL AND "coverImage" != ''`
      );
    } catch {}

    // Build unified candidate map: key = `${classGrade}_${subjectName}`
    interface CandidateItem {
      id?: string;
      classGrade: number;
      subjectName: string;
      subjectCode?: string;
      bookTitle?: string;
      coverImage: string;
    }
    const candidateMap = new Map<string, CandidateItem>();

    // Priority A: Old Database rows
    (oldDbSubjects || []).forEach((row: any) => {
      const sName = (row.subjectName || row.name || "").trim();
      const cGrade = Number(row.classGrade);
      const img = (row.coverImage || "").trim();
      if (sName && cGrade && img.length > 0) {
        const key = `${cGrade}_${sName}`;
        candidateMap.set(key, {
          id: row.id,
          classGrade: cGrade,
          subjectName: sName,
          subjectCode: row.subjectCode,
          bookTitle: row.bookTitle,
          coverImage: img,
        });
      }
    });

    // Priority B: Current Database rows that might have old Cloudinary URL
    (currentDbSubjects || []).forEach((row: any) => {
      const sName = (row.subjectName || row.name || "").trim();
      const cGrade = Number(row.classGrade);
      const img = (row.coverImage || "").trim();
      if (sName && cGrade && img.length > 0) {
        const key = `${cGrade}_${sName}`;
        if (!candidateMap.has(key)) {
          candidateMap.set(key, {
            id: row.id,
            classGrade: cGrade,
            subjectName: sName,
            subjectCode: row.subjectCode,
            bookTitle: row.bookTitle,
            coverImage: img,
          });
        }
      }
    });

    // Priority C: local data/subjects.json
    (localSubjects || []).forEach((sub: any) => {
      const sName = (sub.subjectName || sub.name || "").trim();
      const cGrade = Number(sub.classGrade);
      const img = (sub.coverImage || "").trim();
      if (sName && cGrade && img.length > 0) {
        const key = `${cGrade}_${sName}`;
        if (!candidateMap.has(key)) {
          candidateMap.set(key, {
            id: sub.id,
            classGrade: cGrade,
            subjectName: sName,
            subjectCode: sub.subjectCode,
            bookTitle: sub.bookTitle,
            coverImage: img,
          });
        }
      }
    });

    // Load current quiz_covers from DB
    let quizCovers = await getQuizCoversFromDb();
    if (!quizCovers.subjects) quizCovers.subjects = {};

    // 5. Migrate each cover
    for (const [key, item] of candidateMap.entries()) {
      const oldUrl = item.coverImage;

      // Already on target Cloudinary account
      if (oldUrl.includes("taztor2v")) {
        alreadyMigrated.push(item.subjectName);
        continue;
      }

      try {
        // Download image buffer first for 100% reliable upload
        let fileInput: Buffer | string = oldUrl;
        try {
          const fetchRes = await fetch(oldUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
            },
          });
          if (fetchRes.ok) {
            const arrayBuf = await fetchRes.arrayBuffer();
            fileInput = Buffer.from(arrayBuf);
          }
        } catch (downloadErr) {
          // Fall back to direct URL passing
          fileInput = oldUrl;
        }

        const publicIdPrefix = `nctb-c${item.classGrade}-${(item.subjectCode || item.subjectName).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 20)}`;

        const newUrl = await uploadToCloudinary(
          fileInput,
          "shikkha_nova/subject_covers",
          publicIdPrefix
        );

        if (newUrl) {
          // A. Update in Current Database
          if (item.id) {
            await prisma.$executeRawUnsafe(
              `UPDATE "ClassSubject" SET "coverImage" = $1 WHERE "id" = $2`,
              newUrl,
              item.id
            );
          }

          await prisma.$executeRawUnsafe(
            `UPDATE "ClassSubject" SET "coverImage" = $1 WHERE "classGrade" = $2 AND ("subjectName" = $3 OR "bookTitle" = $4)`,
            newUrl,
            item.classGrade,
            item.subjectName,
            item.bookTitle || item.subjectName
          );

          // Paired class sync (9 ↔ 10, 11 ↔ 12)
          const pairedGrade = PAIRED_CLASSES[item.classGrade];
          if (pairedGrade) {
            await prisma.$executeRawUnsafe(
              `UPDATE "ClassSubject" SET "coverImage" = $1 WHERE "classGrade" = $2 AND "subjectName" = $3`,
              newUrl,
              pairedGrade,
              item.subjectName
            );
          }

          // B. Update local data/subjects.json
          localSubjects.forEach((s: any) => {
            const sName = (s.subjectName || s.name || "").trim();
            if (
              (s.id && item.id && s.id === item.id) ||
              (Number(s.classGrade) === item.classGrade && sName === item.subjectName)
            ) {
              s.coverImage = newUrl;
            }
            if (
              pairedGrade &&
              Number(s.classGrade) === pairedGrade &&
              sName === item.subjectName
            ) {
              s.coverImage = newUrl;
            }
          });

          // C. Update quiz_covers aliases
          try {
            const aliases = generateSubjectAliases(item.subjectName);
            aliases.forEach((alias) => {
              quizCovers.subjects[alias.toLowerCase()] = newUrl;
            });
          } catch {}

          migrated.push({
            id: item.id,
            classGrade: item.classGrade,
            subjectName: item.subjectName,
            pairedGrade,
            oldUrl,
            newUrl,
          });
        }
      } catch (err: any) {
        errors.push({
          subjectName: item.subjectName,
          classGrade: item.classGrade,
          error: err?.message || String(err),
        });
      }
    }

    // 6. Save updated data/subjects.json to disk
    if (migrated.length > 0 && localSubjects.length > 0) {
      try {
        fs.writeFileSync(subjectsJsonPath, JSON.stringify(localSubjects, null, 2), "utf-8");
      } catch (writeErr) {
        console.warn("Could not write updated data/subjects.json:", writeErr);
      }

      // Save updated quiz_covers to Database
      try {
        await saveQuizCoversToDb(quizCovers);
      } catch {}
    }

    return NextResponse.json({
      success: true,
      message: `মোট ${migrated.length}টি বিষয়ের কভার ইমেজ সফলভাবে নতুন Cloudinary (taztor2v) এবং বর্তমান ডেটাবেসে মাইগ্রেট ও সিঙ্ক করা হয়েছে।`,
      migratedCount: migrated.length,
      alreadyMigratedCount: alreadyMigrated.length,
      candidateCount: candidateMap.size,
      migrated,
      errors,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Migration failed",
        errors,
      },
      { status: 500 }
    );
  } finally {
    await oldPrisma.$disconnect().catch(() => {});
  }
}
