import { NextResponse } from "next/server";
import {
  getOrCreateSession,
  addChatMessage,
  getSessionMessages,
  updateSessionState,
  getAiConfig,
} from "@/lib/chatStore";
import {
  generateAiResponse,
  detectLanguage,
  type ChatActionButton,
} from "@/lib/aiEngine";
import { synthesizeBestSpeech, type VoiceGender } from "@/lib/voiceTts";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    const pageUrl = searchParams.get("pageUrl") || "/";
    const markRead = searchParams.get("markRead") === "1";
    const visitorName = searchParams.get("visitorName") || undefined;
    const visitorEmail = searchParams.get("visitorEmail") || undefined;
    const visitorImage = searchParams.get("visitorImage") || undefined;
    const ip = getClientIp(req);

    if (!sessionId) {
      return NextResponse.json({ session: null, messages: [] });
    }

    const session = await getOrCreateSession(sessionId, {
      pageUrl,
      visitorName,
      visitorEmail,
      visitorImage,
      visitorIp: ip,
    });
    if (markRead && session.unreadVisitor > 0) {
      await updateSessionState(session.id, { unreadVisitor: 0 });
    }

    const messages = await getSessionMessages(session.id);

    return NextResponse.json({
      session: {
        id: session.id,
        mode: session.mode,
        needsHuman: session.needsHuman,
        status: session.status,
        language: session.language,
        unreadVisitor: markRead ? 0 : session.unreadVisitor,
        visitorName: session.visitorName,
        visitorEmail: session.visitorEmail,
        visitorPhone: session.visitorPhone,
        visitorImage: session.visitorImage,
        visitorIp: session.visitorIp,
        detectedInterest: session.detectedInterest,
      },
      messages,
    });
  } catch (err) {
    console.error("[/api/chat GET] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`chat:${ip}`, { limit: 40, windowMs: 60_000 });
    if (!rl.success) {
      return NextResponse.json(
        {
          error:
            "অনেক দ্রুত বার্তা পাঠানো হচ্ছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।",
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      sessionId?: string;
      message?: string;
      pageUrl?: string;
      action?: string;
      voiceMode?: boolean;
      includeTts?: boolean;
      voiceGender?: VoiceGender;
      visitorName?: string;
      visitorEmail?: string;
      visitorPhone?: string;
      visitorImage?: string;
    };

    const {
      sessionId,
      message,
      pageUrl = "/",
      action,
      voiceMode = false,
      includeTts = false,
      voiceGender = "female",
      visitorName,
      visitorEmail,
      visitorPhone,
      visitorImage,
    } = body;

    const [session, prefetchedHistory] = await Promise.all([
      getOrCreateSession(sessionId, {
        pageUrl,
        visitorName,
        visitorEmail,
        visitorPhone,
        visitorImage,
        visitorIp: ip,
      }),
      sessionId && !action ? getSessionMessages(sessionId) : Promise.resolve(null),
    ]);

    const visitorChanged = Boolean(
      (visitorName && visitorName !== session.visitorName) ||
        (visitorEmail && visitorEmail !== session.visitorEmail) ||
        (visitorPhone && visitorPhone !== session.visitorPhone)
    );

    if (action === "request_human") {
      await updateSessionState(session.id, {
        ...(visitorName ? { visitorName } : {}),
        ...(visitorEmail ? { visitorEmail } : {}),
        ...(visitorPhone ? { visitorPhone } : {}),
        mode: "live",
        needsHuman: true,
        unreadAdmin: (session.unreadAdmin || 0) + 1,
      });

      const sysMsg = await addChatMessage({
        sessionId: session.id,
        sender: "system",
        senderName: "System",
        content:
          session.language === "en"
            ? "Connecting you with the Shikkha Nova Live Support Team! Our advisor will reply right here shortly. Feel free to leave your phone number or question."
            : "আপনাকে শিক্ষানোভা লাইভ সাপোর্ট টিমের সাথে সংযুক্ত করা হচ্ছে! আমাদের টিম মেম্বার শীঘ্রই এখানে উত্তর দেবেন। আপনার প্রশ্ন বা মোবাইল নম্বর লিখে রাখুন।",
      });

      return NextResponse.json({
        sessionId: session.id,
        mode: "live",
        needsHuman: true,
        messages: [sysMsg],
      });
    }

    if (action === "switch_to_ai") {
      await updateSessionState(session.id, {
        mode: "ai",
        needsHuman: false,
      });
      return NextResponse.json({
        sessionId: session.id,
        mode: "ai",
        needsHuman: false,
      });
    }

    const cleanMessage = String(message || "").trim();
    if (!cleanMessage) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const detectedLang = detectLanguage(cleanMessage);
    const needsLangUpdate =
      session.language !== detectedLang ||
      (session.mode === "live" && !session.needsHuman);

    // Respect Live Human mode fast-path
    if (session.mode === "live") {
      const [userMsg] = await Promise.all([
        addChatMessage({
          sessionId: session.id,
          sender: "visitor",
          senderName: visitorName || session.visitorName || "Visitor",
          content: cleanMessage,
          incrementAdminUnread: true,
        }),
        needsLangUpdate || visitorChanged
          ? updateSessionState(session.id, {
              ...(visitorName ? { visitorName } : {}),
              ...(visitorEmail ? { visitorEmail } : {}),
              ...(visitorPhone ? { visitorPhone } : {}),
              language: detectedLang,
              needsHuman: true,
            })
          : Promise.resolve(null),
      ]);

      return NextResponse.json({
        sessionId: session.id,
        mode: "live",
        needsHuman: true,
        userMessage: userMsg,
        replyMessage: null,
        suggestions: [],
        actions: [],
      });
    }

    const history =
      prefetchedHistory !== null && session.id === sessionId
        ? prefetchedHistory
        : await getSessionMessages(session.id);

    // Run visitor message insert + session state update CONCURRENTLY with AI generation!
    const [userMsg, aiResult] = await Promise.all([
      addChatMessage({
        sessionId: session.id,
        sender: "visitor",
        senderName: visitorName || session.visitorName || "Visitor",
        content: cleanMessage,
        incrementAdminUnread: true,
      }),
      generateAiResponse({
        messages: history,
        userMessage: cleanMessage,
        pageUrl,
        voiceMode: Boolean(voiceMode),
      }),
      needsLangUpdate || visitorChanged
        ? updateSessionState(session.id, {
            ...(visitorName ? { visitorName } : {}),
            ...(visitorEmail ? { visitorEmail } : {}),
            ...(visitorPhone ? { visitorPhone } : {}),
            ...(needsLangUpdate ? { language: detectedLang } : {}),
          })
        : Promise.resolve(null),
    ]);

    const ttsLang: "bn" | "en" = /[\u0980-\u09FF]/.test(aiResult.reply)
      ? "bn"
      : "en";
    const [aiMsg, ttsAudio] = await Promise.all([
      addChatMessage({
        sessionId: session.id,
        sender: "ai",
        senderName: "Nova AI",
        senderRole: "AI Academic Assistant",
        content: aiResult.reply,
        metadata: {
          provider: aiResult.provider,
          suggestions: aiResult.suggestions,
          actions: aiResult.actions as ChatActionButton[],
        },
        incrementAdminUnread: false,
      }),
      voiceMode && includeTts
        ? getAiConfig().then((cfg) =>
            aiResult.reply.trim()
              ? synthesizeBestSpeech(
                  aiResult.reply,
                  ttsLang,
                  cfg.geminiApiKey,
                  voiceGender === "male" ? "male" : "female"
                )
              : null
          )
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      sessionId: session.id,
      mode: "ai",
      provider: aiResult.provider,
      userMessage: userMsg,
      replyMessage: aiMsg,
      suggestions: aiResult.suggestions,
      actions: aiResult.actions,
      ttsAudio: ttsAudio
        ? {
            audioBase64: ttsAudio.audioBase64,
            mimeType: ttsAudio.mimeType,
          }
        : null,
    });
  } catch (err) {
    console.error("[/api/chat POST] error:", err);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    );
  }
}
