import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { getCoachingFeesFromDb } from '@/lib/coachingFeeStorage';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const adminEmail = (process.env.ADMIN_EMAIL || 'ncasn2019@gmail.com').toLowerCase().trim();
    const userRole = String(session?.user?.role || '').toUpperCase().trim();
    const userEmail = String(session?.user?.email || '').toLowerCase().trim();
    const isAdmin = userRole === 'ADMIN' || userEmail === adminEmail;

    if (!session || !isAdmin) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 403 });
    }

    const [users, pdfs, purchases, results, attendances, fees] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          classGrade: true,
          rollNumber: true,
          createdAt: true,
        },
      }),
      prisma.pdfMaterial.findMany(),
      prisma.pdfPurchase.findMany(),
      prisma.examResult.findMany(),
      prisma.attendance.findMany(),
      getCoachingFeesFromDb(),
    ]);

    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      platform: 'Nilphamari Cadet Academy ERP',
      stats: {
        totalUsers: users.length,
        totalPdfs: pdfs.length,
        totalPurchases: purchases.length,
        totalResults: results.length,
        totalAttendanceRecords: attendances.length,
        totalCoachingFees: fees.length,
      },
      data: {
        users,
        pdfs,
        purchases,
        results,
        attendances,
        coachingFees: fees,
      },
    };

    const fileName = `nilphamari_cadet_academy_backup_${new Date().toISOString().slice(0, 10)}.json`;

    return new NextResponse(JSON.stringify(backupData, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error: any) {
    console.error('Backup generation error:', error);
    return NextResponse.json(
      { error: error.message || 'ব্যাকআপ ফাইল তৈরিতে ত্রুটি হয়েছে' },
      { status: 500 }
    );
  }
}

