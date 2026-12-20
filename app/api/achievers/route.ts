import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DEFAULT_ACHIEVERS, AchieverItem } from '@/lib/defaultAchievers';
import fs from 'fs';
import path from 'path';

async function checkIsAdmin(): Promise<boolean> {
  const session = await getServerSession(authOptions);
  const adminEmail = (process.env.ADMIN_EMAIL || 'ncasn2019@gmail.com').toLowerCase().trim();
  const userRole = String(session?.user?.role || '').toUpperCase().trim();
  const userEmail = String(session?.user?.email || '').toLowerCase().trim();
  return userRole === 'ADMIN' || userEmail === adminEmail;
}

const DATA_FILE = path.join(process.cwd(), 'data', 'achievers.json');

function readLocalAchievers(): AchieverItem[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {}
  return [...DEFAULT_ACHIEVERS];
}

function writeLocalAchievers(achievers: AchieverItem[]) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(achievers, null, 2), 'utf8');
  } catch {}
}

async function ensureAchieversTable() {
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "SuccessStory" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "classGrade" INTEGER NOT NULL,
        "classLabel" TEXT NOT NULL,
        "achievement" TEXT NOT NULL,
        "institution" TEXT NOT NULL,
        "photoUrl" TEXT NOT NULL,
        "badge" TEXT NOT NULL DEFAULT '',
        "year" TEXT NOT NULL DEFAULT '২০২৬',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Clean up any demo placeholder images so only genuine uploaded achievers show
    await prisma.$executeRawUnsafe(
      `DELETE FROM "SuccessStory" WHERE "photoUrl" LIKE '%cloudinary.com/demo/%'`
    );

    return true;
  } catch (err) {
    console.warn('Database SuccessStory init skipped, using fallback:', err);
    return false;
  }
}

function inferClassGrade(row: any): number {
  if (typeof row.classGrade === 'number' && !Number.isNaN(row.classGrade)) {
    return row.classGrade;
  }
  const text = `${row.examTitle || ''} ${row.achievement || ''} ${row.story || ''}`.toLowerCase();
  if (text.includes('দ্বাদশ') || text.includes('১২') || text.includes('hsc')) return 12;
  if (text.includes('একাদশ') || text.includes('১১')) return 11;
  if (text.includes('প্রাক-নির্বাচনি') || text.includes('নির্বাচনি') || text.includes('ssc') || text.includes('১০ম')) return 10;
  if (text.includes('৯ম')) return 9;
  if (text.includes('৮ম') || text.includes('জেএসসি')) return 8;
  if (text.includes('৭ম')) return 7;
  if (text.includes('৬ষ্ঠ')) return 6;
  if (text.includes('প্রাথমিক বৃত্তি') || text.includes('৫ম')) return 5;
  if (text.includes('৪র্থ')) return 4;
  return 10;
}

const BENGALI_CLASS_LABELS: Record<number, string> = {
  4: '৪র্থ শ্রেণি',
  5: '৫ম শ্রেণি',
  6: '৬ষ্ঠ শ্রেণি',
  7: '৭ম শ্রেণি',
  8: '৮ম শ্রেণি',
  9: '৯ম শ্রেণি',
  10: '১০ম শ্রেণি',
  11: 'একাদশ শ্রেণি',
  12: 'দ্বাদশ শ্রেণি',
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const classGradeParam = searchParams.get('classGrade');
  const targetClass =
    classGradeParam && classGradeParam !== 'all' ? Number(classGradeParam) : null;

  const dbReady = await ensureAchieversTable();
  if (dbReady) {
    try {
      const rows: any[] = await prisma.$queryRawUnsafe(
        `SELECT * FROM "SuccessStory" ORDER BY "isFeatured" DESC, "createdAt" ASC`
      );

      // Deduplicate by studentName (prefer latest / .jpg over .avif if duplicate)
      const uniqueMap = new Map<string, any>();
      for (const r of rows) {
        const key = String(r.studentName || r.name || r.id).trim().toLowerCase();
        const existing = uniqueMap.get(key);
        if (!existing) {
          uniqueMap.set(key, r);
        } else if (
          String(existing.photoUrl || '').endsWith('.avif') &&
          !String(r.photoUrl || '').endsWith('.avif')
        ) {
          uniqueMap.set(key, r);
        }
      }

      let achievers: AchieverItem[] = Array.from(uniqueMap.values()).map((r) => {
        const grade = inferClassGrade(r);
        return {
          id: r.id,
          name: r.studentName || r.name || 'কৃতি শিক্ষার্থী',
          classGrade: grade,
          classLabel: r.classLabel || BENGALI_CLASS_LABELS[grade] || `${grade}ম শ্রেণি`,
          achievement: r.examTitle || r.achievement || 'গোল্ডেন A+',
          institution: r.schoolName || r.institution || 'নীলফামারী ক্যাডেট একাডেমি',
          photoUrl: r.photoUrl,
          badge: r.badge || r.rank || r.result || (r.isFeatured ? 'সেরা সাফল্য' : 'কৃতি শিক্ষার্থী'),
          year: r.year || '২০২৬',
        };
      });

      if (targetClass) {
        achievers = achievers.filter((a) => a.classGrade === targetClass);
      }

      return NextResponse.json({ achievers });
    } catch (err) {
      console.warn('GET /api/achievers DB fallback:', err);
    }
  }

  let local = readLocalAchievers();
  if (targetClass) {
    local = local.filter((a) => a.classGrade === targetClass);
  }
  return NextResponse.json({ achievers: local });
}

export async function POST(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json(
        { error: 'অননুমোদিত: শুধুমাত্র অ্যাডমিন কৃতি শিক্ষার্থী যুক্ত করতে পারেন।' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const name = (body.name || '').trim();
    const classGrade = Number(body.classGrade) || 10;
    const classLabel =
      (body.classLabel || `${classGrade}ম শ্রেণি`).trim();
    const achievement = (body.achievement || 'গোল্ডেন A+').trim();
    const institution =
      (body.institution || 'নীলফামারী সরকারি উচ্চ বিদ্যালয়').trim();
    const photoUrl = (body.photoUrl || '').trim();
    const badge = (body.badge || '').trim();
    const year = (body.year || '২০২৬').trim();

    if (!name || !photoUrl) {
      return NextResponse.json(
        { error: 'শিক্ষার্থীর নাম এবং ক্লাউডিনারি ছবি আবশ্যক' },
        { status: 400 }
      );
    }

    const newAchiever: AchieverItem = {
      id: `ach-${Date.now()}`,
      name,
      classGrade,
      classLabel,
      achievement,
      institution,
      photoUrl,
      badge,
      year,
    };

    const dbReady = await ensureAchieversTable();
    if (dbReady) {
      try {
        await prisma.$executeRawUnsafe(
          `INSERT INTO "SuccessStory" ("id", "studentName", "examTitle", "schoolName", "year", "rank", "photoUrl", "isFeatured", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)`,
          newAchiever.id,
          newAchiever.name,
          newAchiever.achievement,
          newAchiever.institution,
          newAchiever.year || '২০২৬',
          newAchiever.badge || null,
          newAchiever.photoUrl,
          false
        );
        return NextResponse.json({
          achiever: newAchiever,
          message: 'সাফল্য গাঁথা সফলভাবে যোগ করা হয়েছে!',
        });
      } catch (err) {
        console.warn('POST /api/achievers fallback:', err);
      }
    }

    const local = readLocalAchievers();
    local.push(newAchiever);
    writeLocalAchievers(local);

    return NextResponse.json({
      achiever: newAchiever,
      message: 'সাফল্য গাঁথা সফলভাবে যোগ করা হয়েছে!',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'যুক্ত করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json(
        { error: 'অননুমোদিত: শুধুমাত্র অ্যাডমিন কৃতি শিক্ষার্থী মুছে ফেলতে পারেন।' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'আইডি আবশ্যক' }, { status: 400 });
    }

    const dbReady = await ensureAchieversTable();
    if (dbReady) {
      try {
        await prisma.$executeRawUnsafe(
          `DELETE FROM "SuccessStory" WHERE "id" = $1`,
          id
        );
        return NextResponse.json({ message: 'সাফল্য রেকর্ড মুছে ফেলা হয়েছে' });
      } catch (err) {
        console.warn('DELETE /api/achievers fallback:', err);
      }
    }

    const local = readLocalAchievers();
    writeLocalAchievers(local.filter((a) => a.id !== id));
    return NextResponse.json({ message: 'সাফল্য রেকর্ড মুছে ফেলা হয়েছে' });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'ডিলিট করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

