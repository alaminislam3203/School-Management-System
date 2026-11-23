import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DEFAULT_NCTB_SUBJECTS, NctbSubjectItem } from '@/lib/nctbSubjects';
import { getQuizCoversFromDb, saveQuizCoversToDb } from '@/lib/dbSettings';
import { generateSubjectAliases } from '@/lib/subjectCoverResolver';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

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

export function getPairedClassGrade(grade: number): number | null {
  if (grade === 9) return 10;
  if (grade === 10) return 9;
  if (grade === 11) return 12;
  if (grade === 12) return 11;
  return null;
}

export function isMatchingSubject(
  subA: { subjectName: string; bookTitle?: string; subjectCode?: string },
  subB: { subjectName: string; bookTitle?: string; subjectCode?: string }
): boolean {
  const codeA = (subA.subjectCode || '').trim();
  const codeB = (subB.subjectCode || '').trim();
  if (codeA && codeB) {
    if (codeA === codeB) return true;
    return false; // Different non-empty subject codes never match (e.g. '১০৯' vs '১২৬')
  }

  const normA = subA.subjectName.trim().toLowerCase();
  const normB = subB.subjectName.trim().toLowerCase();
  if (normA === normB) return true;

  const cleanNameA = normA.replace(/[\s\-_()（）\d]/g, '');
  const cleanNameB = normB.replace(/[\s\-_()（）\d]/g, '');
  if (cleanNameA === cleanNameB) return true;

  // Prevent cross-matching 1st paper and 2nd paper
  const is1stA = normA.includes('১ম') || normA.includes('1st') || normA.includes('প্রথম');
  const is1stB = normB.includes('১ম') || normB.includes('1st') || normB.includes('প্রথম');
  const is2ndA = normA.includes('২য়') || normA.includes('2nd') || normA.includes('দ্বিতীয়') || normA.includes('২য়');
  const is2ndB = normB.includes('২য়') || normB.includes('2nd') || normB.includes('দ্বিতীয়') || normB.includes('২য়');

  if (is1stA !== is1stB || is2ndA !== is2ndB) {
    return false;
  }

  // Prevent cross-matching General Mathematics and Higher Mathematics!
  const isHigherA = normA.includes('উচ্চতর') || normA.includes('higher');
  const isHigherB = normB.includes('উচ্চতর') || normB.includes('higher');
  if (isHigherA !== isHigherB) {
    return false;
  }

  // Prevent cross-matching Agriculture and Home Science!
  const isAgriA = normA.includes('কৃষি') || normA.includes('agri');
  const isAgriB = normB.includes('কৃষি') || normB.includes('agri');
  if (isAgriA !== isAgriB) {
    return false;
  }

  const isHomeA = normA.includes('গার্হস্থ্য') || normA.includes('home science');
  const isHomeB = normB.includes('গার্হস্থ্য') || normB.includes('home science');
  if (isHomeA !== isHomeB) {
    return false;
  }

  // Common root subjects check for SSC & HSC
  // Longer/specific keywords MUST be checked before shorter substrings
  const baseWords = [
    'উচ্চতর গণিত', 'পদার্থবিজ্ঞান', 'ব্যবসায় উদ্যোগ', 'তথ্য ও যোগাযোগ প্রযুক্তি',
    'ইসলাম ও নৈতিক', 'হিন্দুধর্ম', 'কৃষি শিক্ষা', 'কৃষিশিক্ষা', 'গার্হস্থ্য বিজ্ঞান',
    'বাংলা', 'ইংরেজি', 'গণিত', 'পদার্থ', 'রসায়ন', 'জীববিজ্ঞান',
    'হিসাববিজ্ঞান', 'ফিন্যান্স', 'ব্যবসায়', 'ইতিহাস', 'পৌরনীতি',
    'অর্থনীতি', 'ভূগোল', 'বিজ্ঞান', 'আইসিটি', 'ict'
  ];
  for (const w of baseWords) {
    if (normA.includes(w) && normB.includes(w)) return true;
  }

  return false;
}

export function syncPairedSubjectsInList(list: any[]): any[] {
  if (!Array.isArray(list) || list.length === 0) return list;
  const result = [...list];
  let changed = false;

  for (let i = 0; i < result.length; i++) {
    const s = result[i];
    const pairedGrade = getPairedClassGrade(Number(s.classGrade));
    if (!pairedGrade) continue;

    // If current subject has no cover, see if paired subject has one
    if (!s.coverImage) {
      const match = result.find(
        (other) =>
          Number(other.classGrade) === pairedGrade &&
          other.coverImage &&
          isMatchingSubject(s, other)
      );
      if (match && match.coverImage) {
        result[i] = { ...s, coverImage: match.coverImage };
        changed = true;
      }
    }
  }

  if (changed) {
    try {
      writeLocalSubjects(result);
    } catch {}
  }

  return result;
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
  const syncedAll = syncPairedSubjectsInList(all);

  const filtered = classGradeParam
    ? syncedAll.filter((s) => Number(s.classGrade) === Number(classGradeParam))
    : syncedAll;

  // Sanitize out non-existent legacy mock URLs so client cleanly falls back to NCTB SVG covers
  const cleaned = filtered.map((s: any) => {
    if (typeof s.coverImage === 'string' && s.coverImage.includes('/shikkha_nova/subject_covers/')) {
      return { ...s, coverImage: null };
    }
    return s;
  });

  return NextResponse.json(
    { subjects: cleaned },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    }
  );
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

    let numericGrade = 7;
    if (String(classGrade) === '9-10') numericGrade = 9;
    else if (String(classGrade) === '11-12') numericGrade = 11;
    else numericGrade = Number(classGrade) || 7;

    const newItem: NctbSubjectItem = {
      id: `sub-c${numericGrade}-${Date.now()}`,
      classGrade: numericGrade,
      subjectName: subjectName.trim(),
      bookTitle:
        bookTitle?.trim() ||
        `${subjectName.trim()} (${
          numericGrade === 9
            ? '৯ম-১০ম'
            : numericGrade === 11
            ? 'একাদশ-দ্বাদশ'
            : numericGrade + 'ম'
        } শ্রেণি - NCTB)`,
      subjectCode: subjectCode?.trim() || '১০১',
      group: group || 'সকল বিভাগ',
      fullMarks: Number(fullMarks) || 100,
      isCompulsory: Boolean(isCompulsory),
      nctbBookUrl: nctbBookUrl?.trim() || 'https://nctb.gov.bd',
      coverImage: coverImage?.trim() || undefined,
    };

    const pairedClass = getPairedClassGrade(newItem.classGrade);
    let pairedSubjectId: string | null = null;
    let pairedSyncMessage: string | null = null;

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

      // Auto-sync or create in paired class (9 ↔ 10 and 11 ↔ 12)
      if (pairedClass) {
        try {
          const allDbSubjects: any[] = await prisma.$queryRawUnsafe(
            `SELECT * FROM "ClassSubject" WHERE "classGrade" = $1`,
            pairedClass
          );

          const matchedPaired = (allDbSubjects || []).find((s) =>
            isMatchingSubject(
              { subjectName: newItem.subjectName, bookTitle: newItem.bookTitle, subjectCode: newItem.subjectCode },
              { subjectName: s.subjectName, bookTitle: s.bookTitle, subjectCode: s.subjectCode }
            )
          );

          if (matchedPaired) {
            pairedSubjectId = matchedPaired.id;
            if (newItem.coverImage) {
              await prisma.$executeRawUnsafe(
                `UPDATE "ClassSubject" SET "coverImage" = $1 WHERE "id" = $2`,
                newItem.coverImage,
                matchedPaired.id
              );
            }
            pairedSyncMessage = `${newItem.classGrade === 9 || newItem.classGrade === 10 ? '৯ম ও ১০ম' : 'একাদশ ও দ্বাদশ'} শ্রেণির উভয় বিষয়ে কভার ফটো সফলভাবে সিঙ্ক হয়েছে!`;
          } else {
            // Also create in paired class so both 9 & 10 (or 11 & 12) have this subject!
            const pairedItem: NctbSubjectItem = {
              ...newItem,
              id: `sub-c${pairedClass}-${Date.now()}`,
              classGrade: pairedClass,
              bookTitle: newItem.bookTitle.replace(`${newItem.classGrade}`, `${pairedClass}`),
            };
            await prisma.$executeRawUnsafe(
              `INSERT INTO "ClassSubject" ("id", "classGrade", "subjectName", "bookTitle", "subjectCode", "group", "fullMarks", "isCompulsory", "nctbBookUrl", "coverImage")
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
              pairedItem.id,
              pairedItem.classGrade,
              pairedItem.subjectName,
              pairedItem.bookTitle,
              pairedItem.subjectCode,
              pairedItem.group,
              pairedItem.fullMarks,
              pairedItem.isCompulsory,
              pairedItem.nctbBookUrl,
              pairedItem.coverImage || null
            );
            pairedSubjectId = pairedItem.id;
            pairedSyncMessage = `${newItem.classGrade === 9 || newItem.classGrade === 10 ? '৯ম ও ১০ম' : 'একাদশ ও দ্বাদশ'} উভয় শ্রেণিতে বিষয় সফলভাবে তৈরি ও সিঙ্ক হয়েছে!`;
          }
        } catch (syncErr) {
          console.error('Error syncing paired subject in POST:', syncErr);
        }
      }

      // Auto-sync to quiz_covers in PostgreSQL SystemSetting so /quiz page gets it immediately for both classes
      if (newItem.coverImage) {
        try {
          const currentCovers = await getQuizCoversFromDb();
          const aliasMap: Record<string, string> = {};

          // Current class aliases
          const allAliases = generateSubjectAliases(newItem.classGrade, newItem.subjectName, newItem.bookTitle);
          allAliases.forEach((aliasKey) => {
            aliasMap[aliasKey] = newItem.coverImage!;
          });

          // Paired class aliases
          if (pairedClass) {
            const pairedAliases = generateSubjectAliases(pairedClass, newItem.subjectName, newItem.bookTitle);
            pairedAliases.forEach((aliasKey) => {
              aliasMap[aliasKey] = newItem.coverImage!;
            });
          }

          const nextCovers = {
            ...currentCovers,
            subjects: {
              ...(currentCovers?.subjects || {}),
              ...aliasMap,
            },
          };
          await saveQuizCoversToDb(nextCovers);
        } catch {}
      }
    } catch {}

    const current = readLocalSubjects().map((s) => {
      if (pairedSubjectId && s.id === pairedSubjectId && newItem.coverImage) {
        return { ...s, coverImage: newItem.coverImage };
      }
      if (
        pairedClass &&
        Number(s.classGrade) === pairedClass &&
        newItem.coverImage &&
        isMatchingSubject(
          { subjectName: newItem.subjectName, bookTitle: newItem.bookTitle, subjectCode: newItem.subjectCode },
          { subjectName: s.subjectName, bookTitle: s.bookTitle, subjectCode: s.subjectCode }
        )
      ) {
        return { ...s, coverImage: newItem.coverImage };
      }
      return s;
    });

    if (pairedSubjectId && !current.some((s) => s.id === pairedSubjectId)) {
      const pairedLocal: NctbSubjectItem = {
        ...newItem,
        id: pairedSubjectId,
        classGrade: pairedClass!,
        bookTitle: newItem.bookTitle.replace(`${newItem.classGrade}`, `${pairedClass}`),
      };
      writeLocalSubjects([...current, newItem, pairedLocal]);
    } else {
      writeLocalSubjects([...current, newItem]);
    }

    try {
      revalidatePath('/quiz');
      revalidatePath('/quiz/subject');
      revalidatePath('/admin');
    } catch {}

    return NextResponse.json({
      message: 'নতুন বিষয় ও NCTB বই সফলভাবে যুক্ত হয়েছে!',
      subject: newItem,
      pairedSync: pairedSyncMessage,
      pairedSubjectId,
      pairedClass,
    });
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

    // Resolve exact numeric class grade safely without NaN errors (e.g. '9-10' -> 9 or 10, '11-12' -> 11 or 12)
    const existingList = readLocalSubjects();
    const existingItem = existingList.find((s) => s.id === id);
    let currentClass = existingItem ? Number(existingItem.classGrade) : Number(classGrade);
    if (isNaN(currentClass) || !currentClass) {
      if (String(classGrade) === '9-10' || String(classGrade).includes('9') || String(classGrade).includes('10')) {
        currentClass = (id.includes('c10') || id.includes('-10-')) ? 10 : 9;
      } else if (String(classGrade) === '11-12' || String(classGrade).includes('11') || String(classGrade).includes('12')) {
        currentClass = (id.includes('c12') || id.includes('-12-')) ? 12 : 11;
      } else {
        currentClass = Number(classGrade) || 7;
      }
    }

    const pairedClass = getPairedClassGrade(currentClass);
    let pairedSyncMessage: string | null = null;
    let pairedSubjectId: string | null = null;

    try {
      await ensureSubjectTableAndSeed();
      await prisma.$executeRawUnsafe(
        `UPDATE "ClassSubject"
         SET "classGrade" = $1, "subjectName" = $2, "bookTitle" = $3, "subjectCode" = $4,
             "group" = $5, "fullMarks" = $6, "isCompulsory" = $7, "nctbBookUrl" = $8,
             "coverImage" = $9
         WHERE "id" = $10`,
        currentClass,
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

      // Auto-sync paired class (9 ↔ 10 and 11 ↔ 12) if coverImage is provided
      if (pairedClass && cleanCover) {
        try {
          const allDbSubjects: any[] = await prisma.$queryRawUnsafe(
            `SELECT * FROM "ClassSubject" WHERE "classGrade" = $1`,
            pairedClass
          );

          const matchedPaired = (allDbSubjects || []).find((s) =>
            isMatchingSubject(
              { subjectName, bookTitle, subjectCode },
              { subjectName: s.subjectName, bookTitle: s.bookTitle, subjectCode: s.subjectCode }
            )
          );

          if (matchedPaired) {
            pairedSubjectId = matchedPaired.id;
            await prisma.$executeRawUnsafe(
              `UPDATE "ClassSubject" SET "coverImage" = $1 WHERE "id" = $2`,
              cleanCover,
              matchedPaired.id
            );
            pairedSyncMessage = `${currentClass === 9 || currentClass === 10 ? '৯ম ও ১০ম' : 'একাদশ ও দ্বাদশ'} শ্রেণির উভয় বিষয়ে কভার ফটো সফলভাবে সিঙ্ক হয়েছে!`;
          }
        } catch (syncErr) {
          console.error('Error syncing paired subject cover in PATCH:', syncErr);
        }
      }

      // Auto-sync to quiz_covers in PostgreSQL SystemSetting so /quiz and /quiz/subject get it immediately for both classes
      if (cleanCover) {
        try {
          const currentCovers = await getQuizCoversFromDb();
          const aliasMap: Record<string, string> = {};

          // Current class aliases and code mapping
          const allAliases = generateSubjectAliases(currentClass, subjectName, bookTitle);
          allAliases.forEach((aliasKey) => {
            const scopedKey = aliasKey.startsWith(`${currentClass}_`) ? aliasKey : `${currentClass}_${aliasKey}`;
            aliasMap[scopedKey] = cleanCover;
          });
          aliasMap[`${currentClass}_${subjectName.trim()}`] = cleanCover;

          const rawCode = String(subjectCode || '').trim();
          if (rawCode) {
            const bnCode = rawCode.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
            const enCode = rawCode.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
            aliasMap[`${currentClass}_code_${rawCode}`] = cleanCover;
            aliasMap[`${currentClass}_code_${bnCode}`] = cleanCover;
            aliasMap[`${currentClass}_code_${enCode}`] = cleanCover;
            aliasMap[`${currentClass}_${rawCode}`] = cleanCover;
            aliasMap[`${currentClass}_${bnCode}`] = cleanCover;
            aliasMap[`${currentClass}_${enCode}`] = cleanCover;
          }

          // Paired class aliases and code mapping
          if (pairedClass) {
            const pairedAliases = generateSubjectAliases(pairedClass, subjectName, bookTitle);
            pairedAliases.forEach((aliasKey) => {
              const scopedKey = aliasKey.startsWith(`${pairedClass}_`) ? aliasKey : `${pairedClass}_${aliasKey}`;
              aliasMap[scopedKey] = cleanCover;
            });
            aliasMap[`${pairedClass}_${subjectName.trim()}`] = cleanCover;

            if (rawCode) {
              const bnCode = rawCode.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
              const enCode = rawCode.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
              aliasMap[`${pairedClass}_code_${rawCode}`] = cleanCover;
              aliasMap[`${pairedClass}_code_${bnCode}`] = cleanCover;
              aliasMap[`${pairedClass}_code_${enCode}`] = cleanCover;
              aliasMap[`${pairedClass}_${rawCode}`] = cleanCover;
              aliasMap[`${pairedClass}_${bnCode}`] = cleanCover;
              aliasMap[`${pairedClass}_${enCode}`] = cleanCover;
            }
          }

          const nextCovers = {
            ...currentCovers,
            subjects: {
              ...(currentCovers?.subjects || {}),
              ...aliasMap,
            },
          };
          await saveQuizCoversToDb(nextCovers);
        } catch {}
      }
    } catch {}

    const current = readLocalSubjects().map((s) => {
      if (s.id === id) {
        return {
          ...s,
          classGrade: currentClass,
          subjectName: subjectName.trim(),
          bookTitle: bookTitle.trim(),
          subjectCode: subjectCode.trim(),
          group,
          fullMarks: Number(fullMarks) || 100,
          isCompulsory: Boolean(isCompulsory),
          nctbBookUrl: nctbBookUrl?.trim() || 'https://nctb.gov.bd',
          coverImage: cleanCover !== undefined ? cleanCover : s.coverImage,
        };
      }
      if (pairedSubjectId && s.id === pairedSubjectId && cleanCover) {
        return {
          ...s,
          coverImage: cleanCover,
        };
      }
      // Also match by logic if ID wasn't set from DB
      if (
        pairedClass &&
        Number(s.classGrade) === pairedClass &&
        cleanCover &&
        isMatchingSubject(
          { subjectName, bookTitle, subjectCode },
          { subjectName: s.subjectName, bookTitle: s.bookTitle, subjectCode: s.subjectCode }
        )
      ) {
        return {
          ...s,
          coverImage: cleanCover,
        };
      }
      return s;
    });
    writeLocalSubjects(current);

    try {
      revalidatePath('/quiz');
      revalidatePath('/quiz/subject');
      revalidatePath('/admin');
    } catch {}

    return NextResponse.json({
      message: 'বিষয় ও NCTB বই আপডেট হয়েছে!',
      pairedSync: pairedSyncMessage,
      pairedSubjectId,
      pairedClass,
    });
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

    const current = readLocalSubjects();
    const target = current.find((s) => s.id === id);
    const pairedGrade = target ? getPairedClassGrade(Number(target.classGrade)) : null;
    let pairedId: string | null = null;
    if (pairedGrade && target) {
      const match = current.find(
        (s) => Number(s.classGrade) === pairedGrade && isMatchingSubject(target, s)
      );
      if (match) pairedId = match.id;
    }

    try {
      await ensureSubjectTableAndSeed();
      await prisma.$executeRawUnsafe(`DELETE FROM "ClassSubject" WHERE "id" = $1`, id);
      if (pairedId) {
        await prisma.$executeRawUnsafe(`DELETE FROM "ClassSubject" WHERE "id" = $1`, pairedId);
      }
    } catch {}

    const updated = current.filter((s) => s.id !== id && (!pairedId || s.id !== pairedId));
    writeLocalSubjects(updated);

    return NextResponse.json({
      message: pairedId ? 'উভয় শ্রেণির বিষয় সফলভাবে মুছে ফেলা হয়েছে!' : 'বিষয়টি মুছে ফেলা হয়েছে!'
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'ডিলিট ব্যর্থ হয়েছে' }, { status: 500 });
  }
}

