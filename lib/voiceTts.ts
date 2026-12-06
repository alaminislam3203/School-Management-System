const ttsModelCache = new Map<string, { models: string[]; ts: number }>();
let lastWorkingTtsModel: { model: string; keyTail: string; ts: number } | null =
  null;

export async function resolveGeminiTtsModels(apiKey: string): Promise<string[]> {
  const defaults = [
    "gemini-3.1-flash-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-tts",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-tts",
  ];
  const keyTail = apiKey.slice(-6);
  const cached = ttsModelCache.get(keyTail);
  if (cached && Date.now() - cached.ts < 15 * 60_000) {
    return cached.models;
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
      const liveTts = (data.models || [])
        .filter(
          (m) =>
            m.name &&
            /tts/i.test(m.name) &&
            m.supportedGenerationMethods?.includes("generateContent")
        )
        .map((m) => m.name!.replace(/^models\//, ""));

      if (liveTts.length > 0) {
        const ordered = [
          ...defaults.filter((d) => liveTts.includes(d)),
          ...liveTts.filter((id) => !defaults.includes(id)),
        ].slice(0, 3);
        ttsModelCache.set(keyTail, { models: ordered, ts: Date.now() });
        return ordered;
      }
    }
  } catch {
    // Use default candidates
  }
  return defaults.slice(0, 3);
}

export async function synthesizeGeminiTts(
  text: string,
  lang: "bn" | "en",
  apiKey: string
): Promise<{ audioBase64: string; mimeType: string; model: string } | null> {
  const cleanText = String(text || "").trim().slice(0, 650);
  if (!cleanText || !apiKey) return null;

  const keyTail = apiKey.slice(-6);
  const discovered = await resolveGeminiTtsModels(apiKey);
  const candidates =
    lastWorkingTtsModel &&
    lastWorkingTtsModel.keyTail === keyTail &&
    Date.now() - lastWorkingTtsModel.ts < 15 * 60_000
      ? [
          lastWorkingTtsModel.model,
          ...discovered.filter((m) => m !== lastWorkingTtsModel!.model),
        ]
      : discovered;

  for (const model of candidates) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(6500),
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text:
                      lang === "en"
                        ? `Speak clearly and naturally: ${cleanText}`
                        : `স্বাভাবিক ও স্পষ্ট কণ্ঠে পড়ুন: ${cleanText}`,
                  },
                ],
              },
            ],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: "Aoede" },
                },
              },
            },
          }),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: {
            content?: {
              parts?: {
                inlineData?: { mimeType?: string; data?: string };
              }[];
            };
          }[];
        };
        const audioPart = data?.candidates?.[0]?.content?.parts?.find(
          (p) => p.inlineData?.data
        )?.inlineData;
        if (audioPart?.data) {
          lastWorkingTtsModel = { model, keyTail, ts: Date.now() };
          return {
            audioBase64: audioPart.data,
            mimeType: audioPart.mimeType || "audio/L16;rate=24000",
            model,
          };
        }
      } else {
        const err = await res.text().catch(() => "");
        console.warn(`[NovaVoice] TTS ${model} HTTP ${res.status}:`, err.slice(0, 140));
      }
    } catch {
      // Try next TTS candidate
    }
  }
  return null;
}
