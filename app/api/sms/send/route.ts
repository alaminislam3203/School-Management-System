import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import fs from 'fs';
import path from 'path';
import { sendBulkSms, formatBdPhone, isBulkSmsEnabled } from '@/lib/smsService';
import { getStudentProfile } from '@/lib/studentProfiles';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'শুধুমাত্র অ্যাডমিন এসএমএস পাঠাতে পারবেন' },
        { status: 403 }
      );
    }

    // Check if Bulk SMS is globally enabled
    const isEnabled = await isBulkSmsEnabled();
    if (!isEnabled) {
      return NextResponse.json(
        {
          error: 'বাল্ক এসএমএস সার্ভিস বর্তমানে অ্যাডমিন প্যানেল থেকে বন্ধ (OFF) রাখা হয়েছে। এসএমএস পাঠাতে আগে সুইচটি অন (ON) করুন।',
          success: false,
          isSmsEnabled: false,
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      type = 'custom', // 'custom' | 'class-bulk' | 'all-students' | 'fee-reminder'
      numbers,
      message,
      classGrade,
      senderId,
    } = body;

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: 'এসএমএস বার্তা খালি হতে পারবে না' },
        { status: 400 }
      );
    }

    let recipientNumbers: string[] = [];

    // Case 1: Class-wise bulk or all students
    if (type === 'class-bulk' || type === 'all-students' || type === 'fee-reminder') {
      const where: any = { role: 'STUDENT' };
      if ((type === 'class-bulk' || type === 'fee-reminder') && classGrade && classGrade !== 'all') {
        where.classGrade = parseInt(String(classGrade), 10);
      }

      // 1. Fetch registered student phone numbers from DB
      try {
        const users = await prisma.user.findMany({
          where,
          select: { phone: true, name: true, rollNumber: true, classGrade: true, email: true },
        });

        for (const u of users) {
          // STRICT RULE: ONLY COACHING STUDENTS RECEIVE BULK SMS!
          const prof = getStudentProfile(u.classGrade || 7, u.rollNumber || 1, u.email);
          const sType = prof.studentType || 'coaching';
          if (sType === 'school') {
            // Skip school student completely
            continue;
          }

          if (u.phone) {
            const formatted = formatBdPhone(u.phone);
            if (formatted && !recipientNumbers.includes(formatted)) {
              recipientNumbers.push(formatted);
            }
          }
        }
      } catch (dbErr) {
        console.warn('DB query failed in sms/send, using fallback:', dbErr);
      }

      // 2. Also check local data/students.json (if DB had 0 or as fallback/supplement)
      try {
        const DATA_FILE = path.join(process.cwd(), 'data', 'students.json');
        if (fs.existsSync(DATA_FILE)) {
          const raw = fs.readFileSync(DATA_FILE, 'utf8');
          const localStudents = JSON.parse(raw);
          if (Array.isArray(localStudents)) {
            const targetGrade =
              (type === 'class-bulk' || type === 'fee-reminder') && classGrade && classGrade !== 'all'
                ? parseInt(String(classGrade), 10)
                : null;

            for (const s of localStudents) {
              if (targetGrade && Number(s.classGrade) !== targetGrade) {
                continue;
              }
              const prof = getStudentProfile(s.classGrade, s.rollNumber, s.email);
              const sType = s.studentType || prof.studentType || 'coaching';

              // STRICT RULE: Skip school students
              if (sType === 'school') {
                continue;
              }

              if (s.phone) {
                const formatted = formatBdPhone(s.phone);
                if (formatted && !recipientNumbers.includes(formatted)) {
                  recipientNumbers.push(formatted);
                }
              }
            }
          }
        }
      } catch (fileErr) {
        console.warn('Error reading local students for SMS:', fileErr);
      }

      // 3. Also check if custom phone numbers are passed in body
      if (numbers) {
        const extraList = Array.isArray(numbers) ? numbers : String(numbers).split(/[,\n]/);
        for (const raw of extraList) {
          const formatted = formatBdPhone(raw);
          if (formatted && !recipientNumbers.includes(formatted)) {
            recipientNumbers.push(formatted);
          }
        }
      }

      // If no registered phone numbers found, check if direct numbers were supplied
      if (recipientNumbers.length === 0 && numbers) {
        const list = Array.isArray(numbers) ? numbers : String(numbers).split(/[,\n]/);
        recipientNumbers = list.map(formatBdPhone).filter(Boolean) as string[];
      }
    } else {
      // Case 2: Custom / Direct numbers
      const list = Array.isArray(numbers) ? numbers : String(numbers).split(/[,\n]/);
      recipientNumbers = list.map(formatBdPhone).filter(Boolean) as string[];
    }

    if (recipientNumbers.length === 0) {
      return NextResponse.json(
        {
          error:
            'কোনো বৈধ কোচিং শিক্ষার্থীর মোবাইল নম্বর পাওয়া যায়নি (স্কুল শিক্ষার্থীদের বাল্ক এসএমএস তালিকা থেকে বাদ রাখা হয়েছে)। শিক্ষার্থী প্রোফাইলে ফোন নম্বর যুক্ত করুন অথবা সরাসরি নম্বর টাইপ করুন।',
        },
        { status: 400 }
      );
    }

    const result = await sendBulkSms({
      numbers: recipientNumbers,
      message,
      senderId,
      type,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'এসএমএস পাঠাতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

