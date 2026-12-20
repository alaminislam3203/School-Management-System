import { NextResponse } from "next/server";
import {
  listAllChatSessions,
  getSessionMessages,
  addChatMessage,
  updateSessionState,
  deleteChatSession,
  getAiConfig,
  saveAiConfig,
  type AiChatConfig,
} from "@/lib/chatStore";
import { sendBrandEmail } from "@/lib/templates/brandEmailLayout";
import { liveChatReplyTemplate } from "@/lib/templates/shikkhaEmailTemplates";
import { requireAdmin } from "@/lib/adminAuth";
import { clearAiProviderCooldowns } from "@/lib/aiEngine";
import { saveAdminEnvOverrides } from "@/lib/envConfig";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    const includeConfig = searchParams.get("config") === "1";

    if (includeConfig) {
      const cfg = await getAiConfig();
      return NextResponse.json({
        config: {
          geminiConfigured: Boolean(cfg.geminiApiKey),
          groqConfigured: Boolean(cfg.groqApiKey),
          openaiConfigured: Boolean(cfg.openaiApiKey),
          geminiApiKeyMasked: cfg.geminiApiKey
            ? `${cfg.geminiApiKey.slice(0, 6)}...${cfg.geminiApiKey.slice(-4)}`
            : "",
          groqApiKeyMasked: cfg.groqApiKey
            ? `${cfg.groqApiKey.slice(0, 6)}...${cfg.groqApiKey.slice(-4)}`
            : "",
          openaiApiKeyMasked: cfg.openaiApiKey
            ? `${cfg.openaiApiKey.slice(0, 6)}...${cfg.openaiApiKey.slice(-4)}`
            : "",
          preferredModel: cfg.preferredModel || "auto",
          customInstructions: cfg.customInstructions || "",
          autoReplyEnabled: cfg.autoReplyEnabled !== false,
        },
      });
    }

    if (sessionId) {
      await updateSessionState(sessionId, { unreadAdmin: 0 });
      const messages = await getSessionMessages(sessionId);
      const sessions = await listAllChatSessions();
      const session = sessions.find((s) => s.id === sessionId) || null;
      return NextResponse.json({ session, messages });
    }

    const sessions = await listAllChatSessions();
    const totalUnread = sessions.reduce(
      (sum, s) => sum + (s.unreadAdmin || 0),
      0
    );
    const needsHumanCount = sessions.filter((s) => s.needsHuman).length;

    return NextResponse.json({
      sessions,
      totalUnread,
      needsHumanCount,
    });
  } catch (err) {
    console.error("[/api/admin/chat GET] error:", err);
    return NextResponse.json(
      { error: "Failed to load admin chats" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      action?: string;
      sessionId?: string;
      message?: string;
      mode?: string;
      config?: Partial<AiChatConfig>;
      visitorName?: string | null;
      visitorEmail?: string | null;
      visitorPhone?: string | null;
    };

    const { action, sessionId, message, mode, config } = body;

    if (action === "save_config") {
      const saved = await saveAiConfig(config || {});
      const envSync: Record<string, string> = {};
      if (config?.geminiApiKey?.trim()) envSync.GEMINI_API_KEY = config.geminiApiKey.trim();
      if (config?.groqApiKey?.trim()) envSync.GROQ_API_KEY = config.groqApiKey.trim();
      if (config?.openaiApiKey?.trim()) envSync.OPENAI_API_KEY = config.openaiApiKey.trim();
      if (Object.keys(envSync).length > 0) {
        await saveAdminEnvOverrides(envSync);
      }
      clearAiProviderCooldowns();
      return NextResponse.json({
        success: true,
        config: {
          geminiConfigured: Boolean(saved.geminiApiKey),
          groqConfigured: Boolean(saved.groqApiKey),
          openaiConfigured: Boolean(saved.openaiApiKey),
          preferredModel: saved.preferredModel,
          customInstructions: saved.customInstructions,
          autoReplyEnabled: saved.autoReplyEnabled,
        },
      });
    }

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    if (action === "reply") {
      const cleanReply = String(message || "").trim();
      if (!cleanReply) {
        return NextResponse.json(
          { error: "Reply message cannot be empty" },
          { status: 400 }
        );
      }

      const sessions = await listAllChatSessions();
      const targetSession = sessions.find((s) => s.id === sessionId);

      await updateSessionState(sessionId, {
        mode: "live",
        needsHuman: false,
        unreadAdmin: 0,
      });

      const savedMsg = await addChatMessage({
        sessionId,
        sender: "admin",
        senderName: auth.admin.name,
        senderImage: auth.admin.image || "/logo.png",
        senderRole: "Support Team",
        content: cleanReply,
        incrementVisitorUnread: true,
      });

      if (targetSession?.visitorEmail) {
        try {
          const siteUrl = (
            process.env.NEXT_PUBLIC_SITE_URL || "https://shikkhanova.com"
          ).replace(/\/$/, "");
          await sendBrandEmail({
            to: targetSession.visitorEmail,
            subject: `নীলফামারী ক্যাডেট একাডেমি লাইভ সাপোর্ট থেকে উত্তর — ${auth.admin.name}`,
            buildHtml: (useCid) =>
              liveChatReplyTemplate({
                visitorName: targetSession.visitorName || "শিক্ষার্থী",
                agentName: auth.admin.name,
                replyMessage: cleanReply,
                chatUrl: `${siteUrl}${targetSession.pageUrl || "/"}`,
                useCid,
              }),
          });
        } catch (emailErr) {
          console.warn(
            "[Admin Chat] Email notification non-fatal warning:",
            emailErr
          );
        }
      }

      return NextResponse.json({ success: true, message: savedMsg });
    }

    if (action === "toggle_mode") {
      const nextMode = mode === "ai" ? "ai" : "live";
      const updated = await updateSessionState(sessionId, {
        mode: nextMode,
        needsHuman: false,
        unreadAdmin: 0,
      });

      await addChatMessage({
        sessionId,
        sender: "system",
        senderName: "System",
        content:
          nextMode === "live"
            ? `${auth.admin.name} (নীলফামারী ক্যাডেট একাডেমি সাপোর্ট টিম) লাইভ চ্যাটে যুক্ত হয়েছেন।`
            : "Nova AI সহায়তা পুনরায় সক্রিয় করা হয়েছে।",
      });

      return NextResponse.json({ success: true, session: updated });
    }

    if (action === "update_visitor") {
      const updated = await updateSessionState(sessionId, {
        visitorName: body.visitorName,
        visitorEmail: body.visitorEmail,
        visitorPhone: body.visitorPhone,
      });
      return NextResponse.json({ success: true, session: updated });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("[/api/admin/chat POST] error:", err);
    return NextResponse.json(
      { error: "Failed to process admin chat action" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    const deleted = await deleteChatSession(sessionId);
    return NextResponse.json({ success: deleted });
  } catch (err) {
    console.error("[/api/admin/chat DELETE] error:", err);
    return NextResponse.json(
      { error: "Failed to delete chat session" },
      { status: 500 }
    );
  }
}
