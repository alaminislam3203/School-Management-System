import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getTeacherInstitution, saveTeacherInstitution, TeacherInstitution } from '@/lib/teacherStorage';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(req.url);
    const queryUserId = searchParams.get('userId');

    const targetUserId = queryUserId || session?.user?.id;
    if (!targetUserId) {
      return NextResponse.json({ error: 'ব্যবহারকারী লগইন অবস্থায় নেই' }, { status: 401 });
    }

    const institution = await getTeacherInstitution(targetUserId);
    return NextResponse.json({
      success: true,
      institution,
    });
  } catch (error: any) {
    console.error('Error fetching teacher institution:', error);
    return NextResponse.json({ error: error.message || 'প্রতিষ্ঠান তথ্য লোড করা যায়নি' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'প্রতিষ্ঠান সংরক্ষণ করতে অনুগ্রহ করে আগে লগইন করুন' }, { status: 401 });
    }
    const role = String(session.user.role || '').toUpperCase();
    if (role !== 'TEACHER' && role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'প্রতিষ্ঠান রেজিস্ট্রেশন করতে আগে শিক্ষক হিসেবে নিবন্ধন ও অনুমোদন নিন' },
        { status: 403 }
      );
    }
    const body = await req.json();

    const userId = session.user.id;

    if (!body.institutionName || !body.institutionName.trim()) {
      return NextResponse.json({ error: 'প্রতিষ্ঠানের নাম আবশ্যক' }, { status: 400 });
    }

    const institutionData: TeacherInstitution = {
      userId,
      teacherName: body.teacherName || session?.user?.name || 'শিক্ষক',
      email: body.email || session?.user?.email || '',
      phone: body.phone || (session?.user as any)?.phone || '',
      institutionName: body.institutionName.trim(),
      institutionEnglishName: body.institutionEnglishName ? body.institutionEnglishName.trim() : '',
      institutionLogo: body.institutionLogo || '',
      division: body.division || 'ঢাকা',
      district: body.district || 'ঢাকা',
      upazila: body.upazila || '',
      address: body.address || '',
      officialPhone: body.officialPhone || '',
      helpline: body.helpline || '',
      isApproved: true, // Auto approved for 3 months free trial
      trialStartDate: body.trialStartDate || new Date().toISOString(),
      trialEndDate: body.trialEndDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      subscriptionPlan: body.subscriptionPlan || 'FREE_TRIAL',
      createdAt: body.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await saveTeacherInstitution(institutionData);
    if (!saved) {
      return NextResponse.json({ error: 'সংরক্ষণ করা সম্ভব হয়নি' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'প্রতিষ্ঠান রেজিস্ট্রেশন সফল হয়েছে!',
      institution: institutionData,
    });
  } catch (error: any) {
    console.error('Error saving teacher institution:', error);
    return NextResponse.json({ error: error.message || 'প্রতিষ্ঠান সংরক্ষণ করা যায়নি' }, { status: 500 });
  }
}
