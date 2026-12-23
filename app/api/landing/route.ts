import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  DEFAULT_LANDING_CONTENT,
  LandingContent,
  normalizeLandingContent,
} from '@/lib/defaultLandingContent';
import { getDbSetting, setDbSetting } from '@/lib/dbSettings';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'landing-content.json');

function readLocalLandingContent(): LandingContent {
  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const raw = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
      return normalizeLandingContent(JSON.parse(raw));
    }
  } catch (err) {
    console.error('Failed to read landing content file:', err);
  }
  return DEFAULT_LANDING_CONTENT;
}

async function getLandingContent(): Promise<LandingContent> {
  // 1. Read from PostgreSQL Database first
  try {
    const dbData = await getDbSetting<LandingContent | null>('landing_content', null);
    if (dbData && typeof dbData === 'object' && (dbData.stats || dbData.director || dbData.whyUs)) {
      return normalizeLandingContent(dbData);
    }
  } catch (err) {
    console.error('Failed to read landing content from DB:', err);
  }

  // 2. Fallback to local file seed and save into PostgreSQL Database
  const localSeed = readLocalLandingContent();
  try {
    await setDbSetting('landing_content', localSeed);
  } catch {}
  return localSeed;
}

export async function GET() {
  try {
    const content = await getLandingContent();
    return NextResponse.json({ content });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'ল্যান্ডিং পেজ কন্টেন্ট লোড করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const adminEmail = 'ncasn2019@gmail.com';
    const userRole = String(session?.user?.role || '').toUpperCase().trim();
    const userEmail = String(session?.user?.email || '').toLowerCase().trim();
    if (userRole !== 'ADMIN' && userEmail !== adminEmail) {
      return NextResponse.json(
        { error: 'শুধুমাত্র অ্যাডমিন ল্যান্ডিং পেজের তথ্য পরিবর্তন করতে পারেন।' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const isReset = Boolean(body?.reset);
    const current = await getLandingContent();

    const updated: LandingContent = isReset
      ? { ...DEFAULT_LANDING_CONTENT, updatedAt: new Date().toISOString() }
      : normalizeLandingContent({
          stats: Array.isArray(body.stats) ? body.stats : current.stats,
          chairman: body.chairman ? { ...current.chairman, ...body.chairman } : current.chairman,
          director: body.director ? { ...current.director, ...body.director } : current.director,
          aboutPreview: body.aboutPreview
            ? { ...current.aboutPreview, ...body.aboutPreview }
            : current.aboutPreview,
          teacherShowcase: body.teacherShowcase
            ? { ...current.teacherShowcase, ...body.teacherShowcase }
            : current.teacherShowcase,
          whyUs: Array.isArray(body.whyUs) ? body.whyUs : current.whyUs,
          faqs: Array.isArray(body.faqs) ? body.faqs : current.faqs,
          contact: body.contact ? { ...current.contact, ...body.contact } : current.contact,
          marqueeAnnouncement:
            typeof body.marqueeAnnouncement === 'string'
              ? body.marqueeAnnouncement
              : current.marqueeAnnouncement,
          marqueeEnabled:
            typeof body.marqueeEnabled === 'boolean'
              ? body.marqueeEnabled
              : current.marqueeEnabled,
          updatedAt: new Date().toISOString(),
        });

    // 1. Primary Save: Direct to PostgreSQL Database
    await setDbSetting('landing_content', updated);

    // 2. Secondary local file fallback
    try {
      const dir = path.dirname(DATA_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(updated, null, 2), 'utf-8');
    } catch {}

    try {
      revalidatePath('/');
      revalidatePath('/contact-us');
      revalidatePath('/chairman-message');
    } catch {}

    return NextResponse.json({
      message: isReset
        ? 'ল্যান্ডিং পেজের তথ্য ডিফল্ট অবস্থায় ফিরিয়ে আনা হয়েছে!'
        : 'ল্যান্ডিং পেজের সকল তথ্য সফলভাবে সংরক্ষণ ও আপডেট করা হয়েছে!',
      content: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'ল্যান্ডিং পেজ কন্টেন্ট সংরক্ষণ করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}
