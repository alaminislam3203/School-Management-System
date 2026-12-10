import { NextResponse } from "next/server";
import { getAiConfig } from "@/lib/chatStore";
import { synthesizeBestSpeech } from "@/lib/voiceTts";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`tools_tts_${ip}`);
    if (!rl.success) {
      return NextResponse.json(
        { error: "অনেকগুলো অনুরোধ পাঠানো হয়েছে, একটু পর চেষ্টা করুন।" },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const text = String(body?.text || "").trim().slice(0, 2500);
    const lang = body?.lang === "en-US" || body?.lang === "en" ? "en" : "bn";
    const gender = body?.gender === "male" ? "male" : "female";
    const rateNum = Number(body?.rate);
    const pitchNum = Number(body?.pitch);
    const ratePct = Number.isFinite(rateNum)
      ? Math.max(-45, Math.min(80, Math.round((rateNum - 1) * 100)))
      : -2;
    const pitchHz = Number.isFinite(pitchNum)
      ? Math.max(-40, Math.min(40, Math.round((pitchNum - 1) * 50)))
      : 0;

    if (!text) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে পড়ার জন্য কিছু লেখা লিখুন।" },
        { status: 400 }
      );
    }

    const cfg = await getAiConfig().catch(() => ({ geminiApiKey: "" }));
    const tts = await synthesizeBestSpeech(
      text,
      lang,
      cfg?.geminiApiKey || undefined,
      gender,
      { ratePct, pitchHz }
    );

    if (!tts?.audioBase64) {
      return NextResponse.json({ audioBase64: null, mimeType: null });
    }

    return NextResponse.json({
      audioBase64: tts.audioBase64,
      mimeType: tts.mimeType || "audio/mpeg",
      model: tts.model,
    });
  } catch {
    return NextResponse.json({ audioBase64: null, mimeType: null });
  }
}
