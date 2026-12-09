import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  getAdminEnvStatusList,
  saveAdminEnvOverrides,
  getAiApiAlerts,
  resolveAiApiAlert,
  clearResolvedAiApiAlerts,
} from "@/lib/envConfig";
import { invalidateAiConfigCache, saveAiConfig } from "@/lib/chatStore";
import { clearAiProviderCooldowns } from "@/lib/aiEngine";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const [items, alerts] = await Promise.all([
      getAdminEnvStatusList(),
      getAiApiAlerts(),
    ]);
    const activeAlertCount = alerts.filter((a) => !a.resolved).length;
    const isLocalWritable = !process.env.VERCEL && !process.env.AWS_LAMBDA_FUNCTION_NAME;

    return NextResponse.json({
      items,
      alerts,
      activeAlertCount,
      isLocalWritable,
    });
  } catch (err) {
    console.error("[/api/admin/env-settings GET] error:", err);
    return NextResponse.json(
      { error: "Failed to load environment settings" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      action?: "save_env" | "resolve_alert" | "clear_resolved_alerts";
      updates?: Record<string, string>;
      syncLocalEnv?: boolean;
      alertId?: string;
    };

    if (body.action === "resolve_alert") {
      await resolveAiApiAlert(body.alertId);
      const alerts = await getAiApiAlerts();
      return NextResponse.json({
        success: true,
        alerts,
        activeAlertCount: alerts.filter((a) => !a.resolved).length,
      });
    }

    if (body.action === "clear_resolved_alerts") {
      await clearResolvedAiApiAlerts();
      const alerts = await getAiApiAlerts();
      return NextResponse.json({
        success: true,
        alerts,
        activeAlertCount: alerts.filter((a) => !a.resolved).length,
      });
    }

    const updates = body.updates || {};
    const result = await saveAdminEnvOverrides(updates, {
      syncLocalEnv: Boolean(body.syncLocalEnv),
    });

    // Keep Nova AI Brain config & cooldowns in sync
    const aiUpdate: {
      geminiApiKey?: string;
      groqApiKey?: string;
      openaiApiKey?: string;
    } = {};
    if (typeof updates.GEMINI_API_KEY === "string" && updates.GEMINI_API_KEY.trim()) {
      aiUpdate.geminiApiKey =
        updates.GEMINI_API_KEY.trim() === "__CLEAR__" ? "" : updates.GEMINI_API_KEY.trim();
    }
    if (typeof updates.GROQ_API_KEY === "string" && updates.GROQ_API_KEY.trim()) {
      aiUpdate.groqApiKey =
        updates.GROQ_API_KEY.trim() === "__CLEAR__" ? "" : updates.GROQ_API_KEY.trim();
    }
    if (typeof updates.OPENAI_API_KEY === "string" && updates.OPENAI_API_KEY.trim()) {
      aiUpdate.openaiApiKey =
        updates.OPENAI_API_KEY.trim() === "__CLEAR__" ? "" : updates.OPENAI_API_KEY.trim();
    }
    if (Object.keys(aiUpdate).length > 0) {
      await saveAiConfig(aiUpdate);
    }

    invalidateAiConfigCache();
    clearAiProviderCooldowns();

    const [items, alerts] = await Promise.all([
      getAdminEnvStatusList(),
      getAiApiAlerts(),
    ]);

    return NextResponse.json({
      success: result.success,
      syncedLocalEnv: result.syncedLocalEnv,
      updatedKeys: result.updatedKeys,
      items,
      alerts,
      activeAlertCount: alerts.filter((a) => !a.resolved).length,
    });
  } catch (err) {
    console.error("[/api/admin/env-settings POST] error:", err);
    return NextResponse.json(
      { error: "Failed to save environment settings" },
      { status: 500 }
    );
  }
}
