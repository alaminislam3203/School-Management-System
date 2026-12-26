import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DEFAULT_NOTICES, CATEGORY_LABELS, NoticeItem, formatNoticeDate } from '@/lib/defaultNotices';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const LOCAL_FILE_PATH = path.join(process.cwd(), 'data', 'notices.json');

function normalizeNotice(item: any): NoticeItem {
  const content = item.content || item.details || item.summary || '';
  const details = item.details || item.content || item.summary || '';
  const summary = item.summary || (content.length > 160 ? content.slice(0, 160) + '...' : content);
  const date = item.date || formatNoticeDate(undefined, item.createdAt);
  const category = (item.category || 'general') as NoticeItem['category'];
  const categoryLabel = item.categoryLabel || CATEGORY_LABELS[category] || 'হ্যান্ডনোট ও সাধারণ';
  const targetClass = item.targetClass || 'সকল শ্রেণি';
  const isPinned = Boolean(item.isPinned);
  const attachmentUrl = item.attachmentUrl || '';
  const pdfUrl = item.pdfUrl || '';
  const imageUrl = item.imageUrl || '';
  const createdAt = item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString();
  const updatedAt = item.updatedAt ? new Date(item.updatedAt).toISOString() : createdAt;

  return {
    id: item.id || `notice-${Date.now()}`,
    title: item.title || 'নোটিশ',
    date,
    category,
    categoryLabel,
    targetClass,
    isPinned,
    summary,
    details,
    content: details,
    attachmentUrl,
    pdfUrl,
    imageUrl,
    createdAt,
    updatedAt,
  };
}

function readLocalNotices(): NoticeItem[] {
  try {
    if (fs.existsSync(LOCAL_FILE_PATH)) {
      const raw = fs.readFileSync(LOCAL_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeNotice);
      }
    }
  } catch {}
  return [];
}

function writeLocalNotices(notices: NoticeItem[]) {
  try {
    const dir = path.dirname(LOCAL_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(LOCAL_FILE_PATH, JSON.stringify(notices, null, 2), 'utf-8');
  } catch {}
}

async function ensureNoticeTableAndSeed(): Promise<NoticeItem[]> {
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Notice" (
        "id" TEXT PRIMARY KEY,
        "title" TEXT NOT NULL,
        "content" TEXT,
        "date" TEXT,
        "category" TEXT NOT NULL DEFAULT 'general',
        "categoryLabel" TEXT NOT NULL DEFAULT 'হ্যান্ডনোট ও সাধারণ',
        "targetClass" TEXT NOT NULL DEFAULT 'সকল শ্রেণি',
        "isPinned" BOOLEAN NOT NULL DEFAULT false,
        "summary" TEXT,
        "details" TEXT,
        "attachmentUrl" TEXT DEFAULT '',
        "pdfUrl" TEXT DEFAULT '',
        "imageUrl" TEXT DEFAULT '',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure columns exist on legacy tables
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Notice" 
      ADD COLUMN IF NOT EXISTS "content" TEXT,
      ADD COLUMN IF NOT EXISTS "date" TEXT,
      ADD COLUMN IF NOT EXISTS "categoryLabel" TEXT,
      ADD COLUMN IF NOT EXISTS "targetClass" TEXT DEFAULT 'সকল শ্রেণি',
      ADD COLUMN IF NOT EXISTS "summary" TEXT,
      ADD COLUMN IF NOT EXISTS "details" TEXT,
      ADD COLUMN IF NOT EXISTS "attachmentUrl" TEXT DEFAULT '',
      ADD COLUMN IF NOT EXISTS "pdfUrl" TEXT DEFAULT '',
      ADD COLUMN IF NOT EXISTS "imageUrl" TEXT DEFAULT '',
      ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP
    `);

    let existing: any[] = [];
    try {
      existing = await prisma.$queryRawUnsafe(
        `SELECT * FROM "Notice" ORDER BY "updatedAt" DESC, "createdAt" DESC`
      );
    } catch {
      existing = await prisma.$queryRawUnsafe(
        `SELECT * FROM "Notice" ORDER BY "createdAt" DESC`
      );
    }

    if (!existing || existing.length === 0) {
      if (DEFAULT_NOTICES.length > 0) {
        for (const n of DEFAULT_NOTICES) {
          try {
            await prisma.$executeRawUnsafe(
              `INSERT INTO "Notice" ("id", "title", "content", "date", "category", "categoryLabel", "targetClass", "isPinned", "summary", "details", "attachmentUrl")
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
               ON CONFLICT ("id") DO NOTHING`,
              n.id,
              n.title,
              n.details,
              n.date,
              n.category,
              n.categoryLabel,
              n.targetClass,
              n.isPinned,
              n.summary,
              n.details,
              n.attachmentUrl || ''
            );
          } catch {}
        }
        const seeded = DEFAULT_NOTICES.map(normalizeNotice);
        writeLocalNotices(seeded);
        return seeded;
      }
      writeLocalNotices([]);
      return [];
    }

    const normalized = existing.map(normalizeNotice);
    writeLocalNotices(normalized);
    return normalized;
  } catch {
    return readLocalNotices();
  }
}

export async function GET() {
  const notices = await ensureNoticeTableAndSeed();
  return NextResponse.json({ notices });
}

async function checkIsAdmin(): Promise<boolean> {
  const session = await getServerSession(authOptions);
  const adminEmail = (process.env.ADMIN_EMAIL || 'ncasn2019@gmail.com').toLowerCase().trim();
  const userRole = String(session?.user?.role || '').toUpperCase().trim();
  const userEmail = String(session?.user?.email || '').toLowerCase().trim();
  return userRole === 'ADMIN' || userEmail === adminEmail;
}

export async function POST(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json({ error: 'শুধুমাত্র অ্যাডমিন নোটিশ যুক্ত করতে পারবেন' }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      date,
      category = 'general',
      categoryLabel: bodyCategoryLabel,
      targetClass = 'সকল শ্রেণি',
      isPinned = false,
      summary,
      details,
      attachmentUrl = '',
      pdfUrl = '',
      imageUrl = '',
    } = body;

    if (!title || !summary) {
      return NextResponse.json({ error: 'নোটিশের শিরোনাম ও সংক্ষিপ্ত বিবরণ আবশ্যক' }, { status: 400 });
    }

    const id = `notice-${Date.now()}`;
    const categoryLabel =
      (typeof bodyCategoryLabel === 'string' && bodyCategoryLabel.trim()) ||
      CATEGORY_LABELS[category] ||
      category ||
      'হ্যান্ডনোট ও সাধারণ';
    const formattedDate =
      date?.trim() ||
      new Date().toLocaleDateString('bn-BD', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    const fullDetails = details?.trim() || summary.trim();

    const newNotice: NoticeItem = {
      id,
      title: title.trim(),
      date: formattedDate,
      category,
      categoryLabel,
      targetClass: targetClass.trim() || 'সকল শ্রেণি',
      isPinned: Boolean(isPinned),
      summary: summary.trim(),
      details: fullDetails,
      content: fullDetails,
      attachmentUrl: attachmentUrl?.trim() || '',
      pdfUrl: pdfUrl?.trim() || '',
      imageUrl: imageUrl?.trim() || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await ensureNoticeTableAndSeed();
      await prisma.$executeRawUnsafe(
        `INSERT INTO "Notice" ("id", "title", "content", "date", "category", "categoryLabel", "targetClass", "isPinned", "summary", "details", "attachmentUrl", "pdfUrl", "imageUrl", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        newNotice.id,
        newNotice.title,
        newNotice.details,
        newNotice.date,
        newNotice.category,
        newNotice.categoryLabel,
        newNotice.targetClass,
        newNotice.isPinned,
        newNotice.summary,
        newNotice.details,
        newNotice.attachmentUrl || '',
        newNotice.pdfUrl || '',
        newNotice.imageUrl || '',
        new Date(),
        new Date()
      );
    } catch {}

    const current = readLocalNotices().filter((item) => item.id !== newNotice.id);
    writeLocalNotices([newNotice, ...current]);

    return NextResponse.json({ message: 'নোটিশ সফলভাবে প্রকাশিত হয়েছে!', notice: newNotice });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'নোটিশ প্রকাশ ব্যর্থ হয়েছে' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json({ error: 'অনুমতি নেই: শুধুমাত্র অ্যাডমিন নোটিশ সম্পাদনা করতে পারবেন' }, { status: 403 });
    }

    const body = await req.json();
    const {
      id,
      title,
      date,
      category,
      categoryLabel: bodyCategoryLabel,
      targetClass,
      isPinned,
      summary,
      details,
      attachmentUrl,
      pdfUrl,
      imageUrl,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'নোটিশ আইডি প্রয়োজন' }, { status: 400 });
    }

    const categoryLabel =
      (typeof bodyCategoryLabel === 'string' && bodyCategoryLabel.trim()) ||
      (category ? CATEGORY_LABELS[category] || category : undefined);

    const current = readLocalNotices();
    const existingIndex = current.findIndex((item) => item.id === id);
    const existing = existingIndex !== -1 ? current[existingIndex] : null;

    const nextTitle = title !== undefined ? title.trim() : (existing?.title || '');
    const nextDate = date !== undefined ? date.trim() : (existing?.date || formatNoticeDate());
    const nextCategory = category !== undefined ? category : (existing?.category || 'general');
    const nextCategoryLabel = categoryLabel || existing?.categoryLabel || CATEGORY_LABELS[nextCategory as NoticeItem['category']];
    const nextTargetClass = targetClass !== undefined ? targetClass.trim() : (existing?.targetClass || 'সকল শ্রেণি');
    const nextIsPinned = isPinned !== undefined ? Boolean(isPinned) : Boolean(existing?.isPinned);
    const nextSummary = summary !== undefined ? summary.trim() : (existing?.summary || '');
    const nextDetails = details !== undefined ? details.trim() : (existing?.details || nextSummary);
    const nextAttachmentUrl = attachmentUrl !== undefined ? attachmentUrl.trim() : (existing?.attachmentUrl || '');
    const nextPdfUrl = pdfUrl !== undefined ? pdfUrl.trim() : (existing?.pdfUrl || '');
    const nextImageUrl = imageUrl !== undefined ? imageUrl.trim() : (existing?.imageUrl || '');
    const nowIso = new Date().toISOString();

    const updatedNotice: NoticeItem = {
      id,
      title: nextTitle,
      date: nextDate,
      category: nextCategory as NoticeItem['category'],
      categoryLabel: nextCategoryLabel,
      targetClass: nextTargetClass,
      isPinned: nextIsPinned,
      summary: nextSummary,
      details: nextDetails,
      content: nextDetails,
      attachmentUrl: nextAttachmentUrl,
      pdfUrl: nextPdfUrl,
      imageUrl: nextImageUrl,
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso,
    };

    try {
      await ensureNoticeTableAndSeed();
      await prisma.$executeRawUnsafe(
        `UPDATE "Notice"
         SET "title" = $1, "date" = $2, "category" = $3, "categoryLabel" = $4,
             "targetClass" = $5, "isPinned" = $6, "summary" = $7, "details" = $8, 
             "content" = $8, "attachmentUrl" = $9, "pdfUrl" = $10, "imageUrl" = $11, "updatedAt" = $12
         WHERE "id" = $13`,
        nextTitle,
        nextDate,
        nextCategory,
        nextCategoryLabel,
        nextTargetClass,
        nextIsPinned,
        nextSummary,
        nextDetails,
        nextAttachmentUrl,
        nextPdfUrl,
        nextImageUrl,
        new Date(),
        id
      );
    } catch {}

    // Place the updated notice at the 1st position (top)!
    const others = current.filter((item) => item.id !== id);
    writeLocalNotices([updatedNotice, ...others]);

    return NextResponse.json({ message: 'নোটিশ আপডেট হয়েছে!', notice: updatedNotice });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'নোটিশ আপডেট ব্যর্থ হয়েছে' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json({ error: 'অনুমতি নেই: শুধুমাত্র অ্যাডমিন নোটিশ মুছে ফেলতে পারবেন' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'নোটিশ আইডি প্রয়োজন' }, { status: 400 });
    }

    try {
      await prisma.$executeRawUnsafe(`DELETE FROM "Notice" WHERE "id" = $1`, id);
    } catch {}

    const current = readLocalNotices().filter((item) => item.id !== id);
    writeLocalNotices(current);

    return NextResponse.json({ message: 'নোটিশ ডিলিট করা হয়েছে!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'ডিলিট ব্যর্থ হয়েছে' }, { status: 500 });
  }
}

