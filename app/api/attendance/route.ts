import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { AttendanceStatus } from '@prisma/client';
import { sendBulkSms, SMS_TEMPLATES } from '@/lib/smsService';
import { getStudentProfile } from '@/lib/studentProfiles';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    // Only ADMIN can view attendance
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'শুধুমাত্র অ্যাডমিন হাজিরা দেখতে পারবেন' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const classGrade = searchParams.get('classGrade');
    const dateStr = searchParams.get('date');

    if (!classGrade) {
      return NextResponse.json({ error: 'classGrade প্যারামিটার প্রয়োজন' }, { status: 400 });
    }

    const targetClass = parseInt(classGrade);
    const filterDate = dateStr ? new Date(dateStr) : new Date();
    const startOfDay = new Date(filterDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(filterDate.setHours(23, 59, 59, 999));

    const records = await prisma.attendance.findMany({
      where: {
        classGrade: targetClass,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      orderBy: { rollNumber: 'asc' },
    });

    return NextResponse.json({ records });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    // Only ADMIN can save attendance
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'শুধুমাত্র অ্যাডমিন হাজিরা নিতে পারবেন' }, { status: 403 });
    }

    const body = await req.json();
    const { classGrade, date, records } = body;

    if (!classGrade || !Array.isArray(records)) {
      return NextResponse.json({ error: 'সঠিক ডেটা প্রদান করুন' }, { status: 400 });
    }

    const attendanceDate = date ? new Date(date) : new Date();

    // Upsert or create attendance for each student roll
    const created = await Promise.all(
      records.map(async (r: { rollNumber: number; studentName?: string; status: AttendanceStatus }) => {
        return prisma.attendance.create({
          data: {
            classGrade: parseInt(classGrade.toString()),
            rollNumber: r.rollNumber,
            studentName: r.studentName || `শিক্ষার্থী রোল ${r.rollNumber}`,
            date: attendanceDate,
            status: r.status,
          },
        });
      })
    );

    // Optional Absent SMS Trigger
    let smsSentCount = 0;
    if (body.sendAbsentSms) {
      const absentStudents = records.filter((r: any) => r.status === 'ABSENT');
      const dateStr = attendanceDate.toLocaleDateString('bn-BD', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      for (const absent of absentStudents) {
        try {
          const user = await prisma.user.findFirst({
            where: {
              classGrade: parseInt(classGrade.toString()),
              rollNumber: absent.rollNumber,
            },
            select: { phone: true, name: true, email: true },
          });

          // Check student profile: Only coaching students receive SMS, skip school students
          const prof = getStudentProfile(
            parseInt(classGrade.toString()),
            absent.rollNumber,
            user?.email
          );
          if (prof.studentType === 'school') {
            continue;
          }

          if (user?.phone) {
            const smsText = SMS_TEMPLATES.attendance({
              studentName: absent.studentName || user.name || `রোল ${absent.rollNumber}`,
              classGrade: parseInt(classGrade.toString()),
              rollNumber: absent.rollNumber,
              date: dateStr,
            });

            await sendBulkSms({
              numbers: [user.phone],
              message: smsText,
              type: 'attendance',
            });
            smsSentCount++;
          }
        } catch {}
      }
    }

    return NextResponse.json({
      message: 'উপস্থিতি সফলভাবে সংরক্ষিত হয়েছে!',
      count: created.length,
      absentSmsCount: smsSentCount,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

