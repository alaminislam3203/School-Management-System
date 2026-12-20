import { NextResponse } from "next/server";
import {
  getOrCreateSession,
  addChatMessage,
  getSessionMessages,
  updateSessionState,
  updateVisitorChatMessage,
  getAiConfig,
} from "@/lib/chatStore";
import {
  generateAiResponse,
  detectLanguage,
  type ChatActionButton,
  type ChatAttachmentInput,
} from "@/lib/aiEngine";
import { synthesizeBestSpeech, type VoiceGender } from "@/lib/voiceTts";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { logSearchQuery } from "@/lib/searchAnalytics";
import { recordAiApiAlert } from "@/lib/envConfig";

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
      attachments?: Array<ChatAttachmentInput & { sizeLabel?: string }>;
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
      attachments = [],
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
            ? "Connecting you with the Nilphamari Cadet Academy Live Support Team! Our advisor will reply right here shortly. Feel free to leave your phone number or question."
            : "আপনাকে নীলফামারী ক্যাডেট একাডেমি লাইভ সাপোর্ট টিমের সাথে সংযুক্ত করা হচ্ছে! আমাদের টিম মেম্বার শীঘ্রই এখানে উত্তর দেবেন। আপনার প্রশ্ন বা মোবাইল নম্বর লিখে রাখুন।",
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

    const safeAttachments = Array.isArray(attachments)
      ? attachments
          .slice(0, 3)
          .filter(
            (a) =>
              a &&
              typeof a.dataUrl === "string" &&
              a.dataUrl.length <= 2_800_000
          )
      : [];

    const rawTextMsg = String(message || "").trim();
    const cleanMessage =
      rawTextMsg ||
      (safeAttachments.length > 0
        ? "সংযুক্ত ছবি/ফাইল বিশ্লেষণ করে উত্তর দিন।"
        : "");
    if (!cleanMessage) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const attachmentExpiresAt = Date.now() + 12 * 60 * 60 * 1000;
    const storedAttachmentMeta =
      safeAttachments.length > 0
        ? {
            attachments: safeAttachments.map((a) => ({
              id: a.id || `att_${Date.now()}`,
              kind: a.kind === "file" ? "file" : "image",
              name: String(a.name || "attachment").slice(0, 120),
              mimeType: String(a.mimeType || "image/jpeg").slice(0, 80),
              dataUrl: a.dataUrl,
              sizeLabel: a.sizeLabel,
              expiresAt: attachmentExpiresAt,
            })),
          }
        : null;

    const detectedLang = detectLanguage(cleanMessage);
    if (rawTextMsg.length >= 2) {
      void logSearchQuery(rawTextMsg, "AI_CHAT");
    }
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
          metadata: storedAttachmentMeta,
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
        metadata: storedAttachmentMeta,
        incrementAdminUnread: true,
      }),
      generateAiResponse({
        messages: history,
        userMessage: cleanMessage,
        pageUrl,
        voiceMode: Boolean(voiceMode),
        attachments: safeAttachments,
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
    void recordAiApiAlert({
      provider: "all",
      reason: err instanceof Error ? err.message : "Unexpected chat server error",
    });
    return NextResponse.json({
      sessionId: "",
      mode: "ai",
      provider: "shikkhanova-built-in-ai",
      userMessage: null,
      replyMessage: {
        id: `ai_fallback_${Date.now()}`,
        sender: "ai",
        senderName: "Nova AI",
        senderRole: "AI Academic Assistant",
        content:
          "এই মুহূর্তে অনেক শিক্ষার্থী একসাথে যুক্ত থাকায় উত্তর দিতে একটু সময় লাগছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা আমাদের লাইভ সাপোর্টে বার্তা দিন।",
        createdAt: new Date().toISOString(),
      },
      suggestions: ["কোর্স সমূহ", "PDF শিট", "লাইভ সাপোর্ট"],
      actions: [],
      ttsAudio: null,
    });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      messageId?: string;
      action?: "edit" | "remove_for_me" | "unsend";
      content?: string;
    };

    const { sessionId, messageId, action, content } = body;
    if (
      !sessionId ||
      !messageId ||
      (action !== "edit" && action !== "remove_for_me" && action !== "unsend")
    ) {
      return NextResponse.json(
        { error: "Invalid chat message update request" },
        { status: 400 }
      );
    }

    if (action === "edit" && !(content || "").trim()) {
      return NextResponse.json(
        { error: "মেসেজ খালি রাখা যাবে না" },
        { status: 400 }
      );
    }

    const updated = await updateVisitorChatMessage({
      sessionId,
      messageId,
      action,
      content,
    });

    return NextResponse.json({
      success: true,
      message: updated,
    });
  } catch (err) {
    console.error("[/api/chat PATCH] error:", err);
    return NextResponse.json(
      { error: "Failed to update message" },
      { status: 500 }
    );
  }
}
