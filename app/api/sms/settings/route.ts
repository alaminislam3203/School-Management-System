import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isBulkSmsEnabled, setBulkSmsEnabled } from '@/lib/smsService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const isEnabled = await isBulkSmsEnabled();
    return NextResponse.json({ success: true, isSmsEnabled: isEnabled });
  } catch (err: any) {
    console.error('Error fetching SMS settings:', err);
    return NextResponse.json({ success: false, isSmsEnabled: true, error: err.message });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'শুধুমাত্র অ্যাডমিন সেটিংস পরিবর্তন করতে পারবেন' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { isSmsEnabled } = body;

    const boolVal = Boolean(isSmsEnabled);
    await setBulkSmsEnabled(boolVal);

    return NextResponse.json({
      success: true,
      isSmsEnabled: boolVal,
      message: boolVal
        ? 'বাল্ক এসএমএস সার্ভিস সফলভাবে চালু (ON) করা হয়েছে।'
        : 'বাল্ক এসএমএস সার্ভিস সফলভাবে বন্ধ (OFF) করা হয়েছে।',
    });
  } catch (err: any) {
    console.error('Error saving SMS settings:', err);
    return NextResponse.json({ error: err.message || 'সার্ভার এরর' }, { status: 500 });
  }
}
