import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DEFAULT_COURSES, CourseItem } from '@/lib/defaultCourses';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'courses.json');

async function checkIsAdmin(): Promise<boolean> {
  try {
    const session = await getServerSession(authOptions);
    const adminEmail = (process.env.ADMIN_EMAIL || 'ncasn2019@gmail.com').toLowerCase().trim();
    const userRole = String(session?.user?.role || '').toUpperCase().trim();
    const userEmail = String(session?.user?.email || '').toLowerCase().trim();
    return userRole === 'ADMIN' || userEmail === adminEmail;
  } catch {
    return false;
  }
}

function readLocalCourses(): CourseItem[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading courses.json:', err);
  }
  return [...DEFAULT_COURSES];
}

function writeLocalCourses(courses: CourseItem[]) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(courses, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing courses.json:', err);
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const featuredOnly = searchParams.get('featured') === 'true';
    const category = searchParams.get('category');

    let courses = readLocalCourses();

    // Sort by displayOrder asc
    courses.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    if (featuredOnly) {
      courses = courses.filter((c) => c.featuredOnHome);
    }

    if (category && category !== 'সকল কোর্স') {
      courses = courses.filter((c) => c.category === category);
    }

    return NextResponse.json({
      courses,
      count: courses.length,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'কোর্স তালিকা লোড করতে ব্যর্থ হয়েছে' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json(
        { error: 'অননুমোদিত: শুধুমাত্র অ্যাডমিন কোর্স যোগ করতে পারেন।' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const title = (body.title || '').trim();
    if (!title) {
      return NextResponse.json({ error: 'কোর্সের নাম আবশ্যক' }, { status: 400 });
    }

    const price = Number(body.price) || 0;
    const originalPrice = Number(body.originalPrice) || price;
    const discountAmount =
      originalPrice > price ? originalPrice - price : Number(body.discountAmount) || 0;
    const discountPercent =
      originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : Number(body.discountPercent) || 0;

    const newCourse: CourseItem = {
      id: body.id || `course-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      title,
      subtitle: (body.subtitle || '').trim(),
      description: (body.description || '').trim(),
      category: (body.category || 'স্কিলস ও আইটি').trim(),
      badge: (body.badge || '').trim(),
      imageUrl: (body.imageUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80').trim(),
      price,
      originalPrice,
      discountPercent,
      discountAmount,
      status: body.status === 'closed' ? 'closed' : 'active',
      enrollLink: (body.enrollLink || '').trim(),
      instructors: (body.instructors || 'নীলফামারী ক্যাডেট একাডেমি শিক্ষক মণ্ডলী').trim(),
      totalEnrolled: (body.totalEnrolled || '').trim(),
      duration: (body.duration || '').trim(),
      features: Array.isArray(body.features)
        ? body.features.filter((f: any) => typeof f === 'string' && f.trim().length > 0)
        : [],
      displayOrder: Number(body.displayOrder) || 1,
      featuredOnHome: body.featuredOnHome !== undefined ? Boolean(body.featuredOnHome) : true,
      createdAt: new Date().toISOString(),
    };

    const local = readLocalCourses();
    local.push(newCourse);
    writeLocalCourses(local);

    return NextResponse.json({
      course: newCourse,
      message: 'নতুন কোর্স সফলভাবে যোগ করা হয়েছে!',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'কোর্স যোগ করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json(
        { error: 'অননুমোদিত: শুধুমাত্র অ্যাডমিন কোর্স সম্পাদনা করতে পারেন।' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const id = (body.id || '').trim();
    if (!id) {
      return NextResponse.json({ error: 'কোর্স আইডি আবশ্যক' }, { status: 400 });
    }

    const local = readLocalCourses();
    const idx = local.findIndex((c) => c.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'কোর্সটি খুঁজে পাওয়া যায়নি' }, { status: 404 });
    }

    const current = local[idx];
    const price = body.price !== undefined ? Number(body.price) : current.price;
    const originalPrice =
      body.originalPrice !== undefined ? Number(body.originalPrice) : current.originalPrice;
    const discountAmount =
      originalPrice > price ? originalPrice - price : Number(body.discountAmount) || 0;
    const discountPercent =
      originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : Number(body.discountPercent) || 0;

    const updatedCourse: CourseItem = {
      ...current,
      title: body.title !== undefined ? String(body.title).trim() : current.title,
      subtitle: body.subtitle !== undefined ? String(body.subtitle).trim() : current.subtitle,
      description:
        body.description !== undefined ? String(body.description).trim() : current.description,
      category: body.category !== undefined ? String(body.category).trim() : current.category,
      badge: body.badge !== undefined ? String(body.badge).trim() : current.badge,
      imageUrl: body.imageUrl !== undefined ? String(body.imageUrl).trim() : current.imageUrl,
      price,
      originalPrice,
      discountPercent,
      discountAmount,
      status: body.status !== undefined ? (body.status === 'closed' ? 'closed' : 'active') : current.status,
      enrollLink:
        body.enrollLink !== undefined ? String(body.enrollLink).trim() : current.enrollLink,
      instructors:
        body.instructors !== undefined ? String(body.instructors).trim() : current.instructors,
      totalEnrolled:
        body.totalEnrolled !== undefined ? String(body.totalEnrolled).trim() : current.totalEnrolled,
      duration: body.duration !== undefined ? String(body.duration).trim() : current.duration,
      features:
        body.features !== undefined
          ? Array.isArray(body.features)
            ? body.features.filter((f: any) => typeof f === 'string' && f.trim().length > 0)
            : []
          : current.features,
      displayOrder:
        body.displayOrder !== undefined ? Number(body.displayOrder) : current.displayOrder,
      featuredOnHome:
        body.featuredOnHome !== undefined ? Boolean(body.featuredOnHome) : current.featuredOnHome,
    };

    local[idx] = updatedCourse;
    writeLocalCourses(local);

    return NextResponse.json({
      course: updatedCourse,
      message: 'কোর্স সফলভাবে আপডেট করা হয়েছে!',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'কোর্স আপডেট করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await checkIsAdmin())) {
      return NextResponse.json(
        { error: 'অননুমোদিত: শুধুমাত্র অ্যাডমিন কোর্স মুছে ফেলতে পারেন।' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'কোর্স আইডি আবশ্যক' }, { status: 400 });
    }

    const local = readLocalCourses();
    const filtered = local.filter((c) => c.id !== id);

    if (filtered.length === local.length) {
      return NextResponse.json({ error: 'কোর্সটি খুঁজে পাওয়া যায়নি' }, { status: 404 });
    }

    writeLocalCourses(filtered);

    return NextResponse.json({
      success: true,
      message: 'কোর্স সফলভাবে মুছে ফেলা হয়েছে!',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'কোর্স ডিলিট করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}
