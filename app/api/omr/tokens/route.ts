import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

const SETTING_KEY = 'omr_tokens_store';

// Helper to safely get tokens from DB
async function getStoredTokens() {
  try {
    const setting = await prisma.systemSetting.findUnique({
      where: { key: SETTING_KEY },
    });
    if (!setting || !setting.value) return [];
    return JSON.parse(setting.value);
  } catch (err) {
    console.warn('Database error fetching OMR tokens:', err);
    return [];
  }
}

// Helper to safely save tokens to DB
async function saveStoredTokens(tokens: any[]) {
  try {
    await prisma.systemSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: JSON.stringify(tokens) },
      create: { key: SETTING_KEY, value: JSON.stringify(tokens) },
    });
    return true;
  } catch (err) {
    console.error('Database error saving OMR tokens:', err);
    return false;
  }
}

export async function GET() {
  const tokens = await getStoredTokens();
  return NextResponse.json({ success: true, tokens });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token, tokens: bulkTokens, action } = body;

    let current = await getStoredTokens();

    if (action === 'delete') {
      const idToDelete = body.id || body.tokenCode;
      current = current.filter((t: any) => t.id !== idToDelete && t.tokenCode !== idToDelete);
      await saveStoredTokens(current);
      return NextResponse.json({ success: true, tokens: current });
    }

    if (bulkTokens && Array.isArray(bulkTokens)) {
      // Sync or bulk upload (merges existing tokens with incoming)
      const tokenMap = new Map();
      current.forEach((t: any) => tokenMap.set(t.tokenCode, t));
      bulkTokens.forEach((t: any) => tokenMap.set(t.tokenCode, t));
      current = Array.from(tokenMap.values());
      // Sort newest first
      current.sort((a: any, b: any) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      await saveStoredTokens(current);
      return NextResponse.json({ success: true, tokens: current });
    }

    if (token && token.tokenCode) {
      // Add or update single token
      const existingIdx = current.findIndex((t: any) => t.tokenCode === token.tokenCode);
      if (existingIdx >= 0) {
        current[existingIdx] = token;
      } else {
        current.unshift(token);
      }
      await saveStoredTokens(current);
      return NextResponse.json({ success: true, token, tokens: current });
    }

    return NextResponse.json({ error: 'অবৈধ টোকেন ডাটা' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'সার্ভার ত্রুটি' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || searchParams.get('tokenCode');
    if (!id) {
      return NextResponse.json({ error: 'আইডি প্রয়োজন' }, { status: 400 });
    }
    let current = await getStoredTokens();
    current = current.filter((t: any) => t.id !== id && t.tokenCode !== id);
    await saveStoredTokens(current);
    return NextResponse.json({ success: true, tokens: current });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
