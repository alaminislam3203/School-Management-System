import { NextResponse } from "next/server";
import { getAiConfig } from "@/lib/chatStore";
import { buildSystemPrompt, getLiveKnowledge } from "@/lib/aiEngine";
import { synthesizeBestSpeech, type VoiceGender } from "@/lib/voiceTts";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

let cachedLiveModels: { models: string[]; keyTail: string; ts: number } | null =
  null;
let liveAuthBlockedUntil = 0;

async function resolveLiveAudioModels(apiKey: string): Promise<string[]> {
  const defaults = [
    "gemini-4-live",
    "gemini-3.8-live",
    "gemini-2.5-flash-native-audio-preview-09-2025",
    "gemini-2.0-flash-live-001",
    "gemini-2.0-flash-exp",
  ];
  const keyTail = apiKey.slice(-6);
  if (
    cachedLiveModels &&
    cachedLiveModels.keyTail === keyTail &&
    Date.now() - cachedLiveModels.ts < 10 * 60_000
  ) {
    return cachedLiveModels.models;
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey
      )}`,
      { signal: AbortSignal.timeout(2500) }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        models?: { name?: string; supportedGenerationMethods?: string[] }[];
      };
      const discovered = (data.models || [])
        .filter(
          (m) =>
            m.name &&
            m.supportedGenerationMethods?.includes("bidiGenerateContent")
        )
        .map((m) => m.name!.replace(/^models\//, ""));

      if (discovered.length > 0) {
        const prioritized = [
          ...discovered.filter((id) => /live|native-audio/i.test(id)),
          ...discovered.filter((id) => !/live|native-audio/i.test(id)),
        ].slice(0, 3);
        cachedLiveModels = { models: prioritized, keyTail, ts: Date.now() };
        return prioritized;
      }
    }
  } catch {
    // Use default candidate list
  }
  return defaults.slice(0, 3);
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`voice:${ip}`, { limit: 35, windowMs: 60_000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: "অনেক দ্রুত অনুরোধ পাঠানো হচ্ছে। একটু পরে আবার চেষ্টা করুন।" },
        { status: 429 }
      );
    }

    const contentType = req.headers.get("content-type") || "";

    // 1. Speech-to-Text fallback for browsers without Web Speech API
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const audio = form.get("audio");
      const langParam = String(form.get("language") || "bn");
      if (!(audio instanceof Blob) || audio.size < 400) {
        return NextResponse.json(
          { success: false, transcript: "", error: "অডিও পাওয়া যায়নি" },
          { status: 400 }
        );
      }

      const config = await getAiConfig();

      // Try Groq Whisper first (ultra-fast free tier)
      if (config.groqApiKey) {
        try {
          const groqForm = new FormData();
          groqForm.append("file", audio, "voice.webm");
          groqForm.append("model", "whisper-large-v3-turbo");
          groqForm.append("language", langParam === "en" ? "en" : "bn");

          const gRes = await fetch(
            "https://api.groq.com/openai/v1/audio/transcriptions",
            {
              method: "POST",
              headers: { Authorization: `Bearer ${config.groqApiKey}` },
              body: groqForm,
              signal: AbortSignal.timeout(7000),
            }
          );
          if (gRes.ok) {
            const gData = (await gRes.json()) as { text?: string };
            const transcript = String(gData.text || "").trim();
            if (transcript) {
              return NextResponse.json({
                success: true,
                transcript,
                provider: "groq-whisper",
              });
            }
          }
        } catch {
          // Fall through to Gemini audio transcription
        }
      }

      // Fallback: Gemini inline audio transcription
      if (config.geminiApiKey) {
        try {
          const buf = Buffer.from(await audio.arrayBuffer());
          const base64Audio = buf.toString("base64");
          const mimeType = audio.type || "audio/webm";
          const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"];

          for (const model of models) {
            const res = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
                config.geminiApiKey
              )}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: AbortSignal.timeout(7000),
                body: JSON.stringify({
                  contents: [
                    {
                      role: "user",
                      parts: [
                        {
                          text:
                            langParam === "en"
                              ? "Transcribe the exact spoken words in this audio. Output only the transcript text."
                              : "এই অডিওতে বলা কথাগুলো হুবহু বাংলা বা ইংরেজিতে লিখে দাও। শুধু বলা কথাটুকু দাও।",
                        },
                        { inlineData: { mimeType, data: base64Audio } },
                      ],
                    },
                  ],
                  generationConfig: { temperature: 0.1, maxOutputTokens: 250 },
                }),
              }
            );
            if (res.ok) {
              const data = (await res.json()) as {
                candidates?: { content?: { parts?: { text?: string }[] } }[];
              };
              const transcript =
                data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
              if (transcript) {
                return NextResponse.json({
                  success: true,
                  transcript,
                  provider: model,
                });
              }
            }
          }
        } catch {
          // Fall through
        }
      }

      return NextResponse.json({
        success: false,
        transcript: "",
        error: "কথা বোঝা যায়নি, অনুগ্রহ করে আবার বলুন।",
      });
    }

    // 2. Mint short-lived Ephemeral Token OR Generate Fast TTS Audio
    const body = (await req.json().catch(() => ({}))) as {
      action?: string;
      pageUrl?: string;
      language?: "bn" | "en";
      text?: string;
      voiceGender?: VoiceGender;
    };

    const lang = body.language === "en" ? "en" : "bn";
    const voiceGender: VoiceGender = body.voiceGender === "male" ? "male" : "female";
    const config = await getAiConfig();

    // 2A. Fast Neural TTS (Bangladeshi Edge Neural primary -> Gemini TTS fallback)
    if (body.action === "tts") {
      const cleanText = (body.text || "")
        .replace(/\*\*|__/g, "")
        .replace(/[*`#]/g, "")
        .replace(/https?:\/\/\S+/g, "")
        .trim();
      if (!cleanText) {
        return NextResponse.json({ success: false }, { status: 400 });
      }
      const tts = await synthesizeBestSpeech(
        cleanText,
        lang,
        config.geminiApiKey,
        voiceGender
      );
      if (tts) {
        return NextResponse.json({
          success: true,
          audioBase64: tts.audioBase64,
          mimeType: tts.mimeType,
          model: tts.model,
        });
      }
      return NextResponse.json({ success: false });
    }

    // 2B. Fast skip if auth_tokens is temporarily known unavailable
    if (!config.geminiApiKey || Date.now() < liveAuthBlockedUntil) {
      return NextResponse.json({
        supported: false,
        reason: config.geminiApiKey ? "cached_fallback" : "no_gemini_key",
      });
    }

    const pageUrl = body.pageUrl || "/";
    const knowledge = await getLiveKnowledge();

    const systemPrompt = buildSystemPrompt(
      lang,
      config.customInstructions || "",
      knowledge.promptSummary,
      pageUrl,
      true
    );

    const liveModels = await resolveLiveAudioModels(config.geminiApiKey);
    const now = Date.now();
    const expireTime = new Date(now + 5 * 60_000).toISOString();
    const newSessionExpireTime = new Date(now + 60_000).toISOString();

    for (const model of liveModels) {
      try {
        const tokenRes = await fetch(
          `https://generativelanguage.googleapis.com/v1alpha/auth_tokens?key=${encodeURIComponent(
            config.geminiApiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(4000),
            body: JSON.stringify({
              uses: 1,
              expireTime,
              newSessionExpireTime,
              bidiGenerateContentSetup: {
                model: `models/${model}`,
                generationConfig: {
                  responseModalities: ["AUDIO"],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: "Aoede" },
                    },
                  },
                },
                systemInstruction: {
                  parts: [{ text: systemPrompt }],
                },
              },
            }),
          }
        );

        if (tokenRes.ok) {
          const tokenData = (await tokenRes.json()) as {
            name?: string;
            token?: string;
          };
          const ephemeralToken = tokenData.name || tokenData.token;
          if (ephemeralToken) {
            return NextResponse.json({
              supported: true,
              token: ephemeralToken,
              model,
              wsUrl: `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(
                ephemeralToken
              )}`,
            });
          }
        }
      } catch {
        // Try next candidate or gracefully switch to continuous speech loop
      }
    }

    liveAuthBlockedUntil = Date.now() + 10 * 60_000;
    return NextResponse.json({
      supported: false,
      reason: "live_token_unavailable",
    });
  } catch (err) {
    console.error("[/api/chat/voice POST] error:", err);
    return NextResponse.json({
      supported: false,
      reason: "server_error",
    });
  }
}
