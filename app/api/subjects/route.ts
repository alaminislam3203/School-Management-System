import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DEFAULT_NCTB_SUBJECTS, NctbSubjectItem } from '@/lib/nctbSubjects';
import { getQuizCoversFromDb, saveQuizCoversToDb } from '@/lib/dbSettings';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const LOCAL_SUBJECTS_FILE = path.join(process.cwd(), 'data', 'subjects.json');

function readLocalSubjects(): NctbSubjectItem[] {
  try {
    if (fs.existsSync(LOCAL_SUBJECTS_FILE)) {
      const raw = fs.readFileSync(LOCAL_SUBJECTS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {}
  return DEFAULT_NCTB_SUBJECTS;
}

function writeLocalSubjects(list: NctbSubjectItem[]) {
  try {
    const dir = path.dirname(LOCAL_SUBJECTS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(LOCAL_SUBJECTS_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch {}
}

async function ensureSubjectTableAndSeed(): Promise<NctbSubjectItem[]> {
  try {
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

    // Ensure coverImage column exists for existing tables
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "ClassSubject" ADD COLUMN IF NOT EXISTS "coverImage" TEXT;
    `);

    const existing: any[] = await prisma.$queryRawUnsafe(
      `SELECT * FROM "ClassSubject" ORDER BY "classGrade" ASC, "subjectCode" ASC, "createdAt" ASC`
    );

    // Upsert any missing default subjects (e.g. newly added Class 4, 11, 12)
    const existingIds = new Set((existing || []).map((e: any) => e.id));
    const missing = DEFAULT_NCTB_SUBJECTS.filter((item) => !existingIds.has(item.id));
    if (missing.length > 0) {
      for (const item of missing) {
        await prisma.$executeRawUnsafe(
          `INSERT INTO "ClassSubject" ("id", "classGrade", "subjectName", "bookTitle", "subjectCode", "group", "fullMarks", "isCompulsory", "nctbBookUrl", "coverImage")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT ("id") DO NOTHING`,
          item.id,
          item.classGrade,
          item.subjectName,
          item.bookTitle,
          item.subjectCode,
          item.group,
          item.fullMarks,
          Boolean(item.isCompulsory),
          item.nctbBookUrl || 'https://nctb.gov.bd',
          item.coverImage || null
        );
      }
      const updatedAll: any[] = await prisma.$queryRawUnsafe(
        `SELECT * FROM "ClassSubject" ORDER BY "classGrade" ASC, "subjectCode" ASC, "createdAt" ASC`
      );
      writeLocalSubjects(updatedAll);
      return updatedAll;
    }

    writeLocalSubjects(existing);
    return existing;
  } catch {
    return readLocalSubjects();
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const classGradeParam = searchParams.get('classGrade');
  const all = await ensureSubjectTableAndSeed();

  const filtered = classGradeParam
    ? all.filter((s) => Number(s.classGrade) === Number(classGradeParam))
    : all;

  return NextResponse.json({ subjects: filtered });
}

async function checkIsAdmin(): Promise<boolean> {
  const session = await getServerSession(authOptions);
  const adminEmail = (process.env.ADMIN_EMAIL || 'robiulnil101@gmail.com').toLowerCase().trim();
  const userRole = String(session?.user?.role || '').toUpperCase().trim();
  const userEmail = String(session?.user?.email || '').toLowerCase().trim();
  return userRole === 'ADMIN' || userEmail === adminEmail;
}

export async function POST(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json({ error: 'শুধুমাত্র অ্যাডমিন বিষয় যুক্ত করতে পারবেন' }, { status: 403 });
    }

    const body = await req.json();
    const {
      classGrade = 7,
      subjectName,
      bookTitle,
      subjectCode = '১০১',
      group = 'সকল বিভাগ',
      fullMarks = 100,
      isCompulsory = true,
      nctbBookUrl = 'https://nctb.gov.bd',
      coverImage = '',
    } = body;

    if (!subjectName?.trim()) {
      return NextResponse.json({ error: 'বিষয়ের নাম আবশ্যক' }, { status: 400 });
    }

    const newItem: NctbSubjectItem = {
      id: `sub-c${classGrade}-${Date.now()}`,
      classGrade: Number(classGrade),
      subjectName: subjectName.trim(),
      bookTitle: bookTitle?.trim() || `${subjectName.trim()} (${classGrade}ম শ্রেণি - NCTB)`,
      subjectCode: subjectCode?.trim() || '১০১',
      group: group || 'সকল বিভাগ',
      fullMarks: Number(fullMarks) || 100,
      isCompulsory: Boolean(isCompulsory),
      nctbBookUrl: nctbBookUrl?.trim() || 'https://nctb.gov.bd',
      coverImage: coverImage?.trim() || undefined,
    };

    try {
      await ensureSubjectTableAndSeed();
      await prisma.$executeRawUnsafe(
        `INSERT INTO "ClassSubject" ("id", "classGrade", "subjectName", "bookTitle", "subjectCode", "group", "fullMarks", "isCompulsory", "nctbBookUrl", "coverImage")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        newItem.id,
        newItem.classGrade,
        newItem.subjectName,
        newItem.bookTitle,
        newItem.subjectCode,
        newItem.group,
        newItem.fullMarks,
        newItem.isCompulsory,
        newItem.nctbBookUrl,
        newItem.coverImage || null
      );

      // Auto-sync to quiz_covers in PostgreSQL SystemSetting so /quiz page gets it immediately
      if (newItem.coverImage) {
        try {
          const currentCovers = await getQuizCoversFromDb();
          const subTrimmed = newItem.subjectName.trim();
          const cleanSub = subTrimmed.split(' (')[0].trim();
          const extraAliases: Record<string, string> = {};

          if (cleanSub === 'ইংরেজি' || subTrimmed === 'ইংরেজি') {
            extraAliases[`${newItem.classGrade}_English`] = newItem.coverImage;
            extraAliases[`${newItem.classGrade}_English for Today`] = newItem.coverImage;
            extraAliases['English'] = newItem.coverImage;
            extraAliases['English for Today'] = newItem.coverImage;
          } else if (cleanSub.toLowerCase() === 'english' || subTrimmed.toLowerCase() === 'english') {
            extraAliases[`${newItem.classGrade}_ইংরেজি`] = newItem.coverImage;
            extraAliases['ইংরেজি'] = newItem.coverImage;
          }

          const nextCovers = {
            ...currentCovers,
            subjects: {
              ...(currentCovers?.subjects || {}),
              [`${newItem.classGrade}_${subTrimmed}`]: newItem.coverImage,
              [`${newItem.classGrade}_${cleanSub}`]: newItem.coverImage,
              [subTrimmed]: newItem.coverImage,
              [cleanSub]: newItem.coverImage,
              ...extraAliases,
            },
          };
          await saveQuizCoversToDb(nextCovers);
        } catch {}
      }
    } catch {}

    const current = readLocalSubjects();
    writeLocalSubjects([...current, newItem]);

    return NextResponse.json({ message: 'নতুন বিষয় ও NCTB বই সফলভাবে যুক্ত হয়েছে!', subject: newItem });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'বিষয় যুক্ত করতে সমস্যা হয়েছে' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json({ error: 'অনুমতি নেই: শুধুমাত্র অ্যাডমিন বিষয় সম্পাদনা করতে পারবেন' }, { status: 403 });
    }

    const body = await req.json();
    const {
      id,
      classGrade,
      subjectName,
      bookTitle,
      subjectCode,
      group,
      fullMarks,
      isCompulsory,
      nctbBookUrl,
      coverImage,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'বিষয় আইডি প্রয়োজন' }, { status: 400 });
    }

    const cleanCover = typeof coverImage === 'string' ? coverImage.trim() : undefined;

    try {
      await ensureSubjectTableAndSeed();
      await prisma.$executeRawUnsafe(
        `UPDATE "ClassSubject"
         SET "classGrade" = $1, "subjectName" = $2, "bookTitle" = $3, "subjectCode" = $4,
             "group" = $5, "fullMarks" = $6, "isCompulsory" = $7, "nctbBookUrl" = $8,
             "coverImage" = $9
         WHERE "id" = $10`,
        Number(classGrade),
        subjectName.trim(),
        bookTitle.trim(),
        subjectCode.trim(),
        group,
        Number(fullMarks) || 100,
        Boolean(isCompulsory),
        nctbBookUrl?.trim() || 'https://nctb.gov.bd',
        cleanCover || null,
        id
      );

      // Auto-sync to quiz_covers in PostgreSQL SystemSetting so /quiz page gets it immediately
      if (cleanCover) {
        try {
          const currentCovers = await getQuizCoversFromDb();
          const subTrimmed = subjectName.trim();
          const cleanSub = subTrimmed.split(' (')[0].trim();
          const extraAliases: Record<string, string> = {};

          if (cleanSub === 'ইংরেজি' || subTrimmed === 'ইংরেজি') {
            extraAliases[`${Number(classGrade)}_English`] = cleanCover;
            extraAliases[`${Number(classGrade)}_English for Today`] = cleanCover;
            extraAliases['English'] = cleanCover;
            extraAliases['English for Today'] = cleanCover;
          } else if (cleanSub.toLowerCase() === 'english' || subTrimmed.toLowerCase() === 'english') {
            extraAliases[`${Number(classGrade)}_ইংরেজি`] = cleanCover;
            extraAliases['ইংরেজি'] = cleanCover;
          }

          const nextCovers = {
            ...currentCovers,
            subjects: {
              ...(currentCovers?.subjects || {}),
              [`${Number(classGrade)}_${subTrimmed}`]: cleanCover,
              [`${Number(classGrade)}_${cleanSub}`]: cleanCover,
              [subTrimmed]: cleanCover,
              [cleanSub]: cleanCover,
              ...extraAliases,
            },
          };
          await saveQuizCoversToDb(nextCovers);
        } catch {}
      }
    } catch {}

    const current = readLocalSubjects().map((s) =>
      s.id === id
        ? {
            ...s,
            classGrade: Number(classGrade),
            subjectName: subjectName.trim(),
            bookTitle: bookTitle.trim(),
            subjectCode: subjectCode.trim(),
            group,
            fullMarks: Number(fullMarks) || 100,
            isCompulsory: Boolean(isCompulsory),
            nctbBookUrl: nctbBookUrl?.trim() || 'https://nctb.gov.bd',
            coverImage: cleanCover !== undefined ? cleanCover : s.coverImage,
          }
        : s
    );
    writeLocalSubjects(current);

    return NextResponse.json({ message: 'বিষয় ও NCTB বই আপডেট হয়েছে!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'আপডেট ব্যর্থ হয়েছে' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json({ error: 'অনুমতি নেই: শুধুমাত্র অ্যাডমিন বিষয় মুছে ফেলতে পারবেন' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'বিষয় আইডি প্রয়োজন' }, { status: 400 });
    }

    try {
      await ensureSubjectTableAndSeed();
      await prisma.$executeRawUnsafe(`DELETE FROM "ClassSubject" WHERE "id" = $1`, id);
    } catch {}

    const current = readLocalSubjects().filter((s) => s.id !== id);
    writeLocalSubjects(current);

    return NextResponse.json({ message: 'বিষয়টি মুছে ফেলা হয়েছে!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'ডিলিট ব্যর্থ হয়েছে' }, { status: 500 });
  }
}

