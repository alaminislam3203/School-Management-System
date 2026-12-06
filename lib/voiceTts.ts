const ttsModelCache = new Map<string, { models: string[]; ts: number }>();
let lastWorkingTtsModel: { model: string; keyTail: string; ts: number } | null =
  null;
let edgeTtsBlockedUntil = 0;

export type VoiceGender = "female" | "male";

const runtimeImport = new Function("pkg", "return import(pkg)") as (
  pkg: string
) => Promise<any>;

function normalizeTtsText(text: string, maxLen = 620): string {
  const cleaned = String(text || "")
    .replace(/\*\*|__/g, "")
    .replace(/[*`#]/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[—–]/g, ", ")
    // Keep Bengali block (incl. ZWJ/ZWNJ), ASCII printable, and dari punctuation; strip emojis/symbols
    .replace(/[^\u0980-\u09FF\u0020-\u007E\u0964\u0965\u200C\u200D]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  const cut = cleaned.slice(0, maxLen);
  const lastStop = Math.max(
    cut.lastIndexOf("।"),
    cut.lastIndexOf("."),
    cut.lastIndexOf("?"),
    cut.lastIndexOf("!"),
    cut.lastIndexOf(" ")
  );
  return (lastStop > maxLen * 0.55 ? cut.slice(0, lastStop + 1) : cut).trim();
}

export async function synthesizeEdgeTts(
  text: string,
  lang: "bn" | "en",
  gender: VoiceGender = "female"
): Promise<{ audioBase64: string; mimeType: string; model: string } | null> {
  const cleanText = normalizeTtsText(text, 620);
  if (!cleanText || Date.now() < edgeTtsBlockedUntil) return null;

  const voiceName =
    lang === "en"
      ? gender === "male"
        ? "en-US-AndrewNeural"
        : "en-US-AriaNeural"
      : gender === "male"
        ? "bn-BD-PradeepNeural"
        : "bn-BD-NabanitaNeural";

  for (let attempt = 0; attempt < 2; attempt++) {
    let tts: any = null;
    try {
      const mod = await runtimeImport("msedge-tts");
      const MsEdgeTTS = mod.MsEdgeTTS || mod.default?.MsEdgeTTS || mod.default;
      const OUTPUT_FORMAT = mod.OUTPUT_FORMAT || mod.default?.OUTPUT_FORMAT;
      if (!MsEdgeTTS || !OUTPUT_FORMAT) return null;

      tts = new MsEdgeTTS();
      const mp3Format =
        OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3 ||
        OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3 ||
        "audio-24khz-96kbitrate-mono-mp3";

      await Promise.race([
        tts.setMetadata(voiceName, mp3Format),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("edge-tts metadata timeout")), 3800)
        ),
      ]);

      const { audioStream } = tts.toStream(cleanText);
      const chunks: Buffer[] = [];

      const audioBuffer = await new Promise<Buffer>((resolve, reject) => {
        const timer = setTimeout(() => {
          try {
            tts?.close?.();
          } catch {}
          reject(new Error("edge-tts stream timeout"));
        }, 6200);

        audioStream.on("data", (chunk: Buffer | Uint8Array) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });
        audioStream.on("end", () => {
          clearTimeout(timer);
          resolve(Buffer.concat(chunks));
        });
        audioStream.on("close", () => {
          clearTimeout(timer);
          resolve(Buffer.concat(chunks));
        });
        audioStream.on("error", (err: Error) => {
          clearTimeout(timer);
          reject(err);
        });
      });

      if (audioBuffer && audioBuffer.length >= 200) {
        return {
          audioBase64: audioBuffer.toString("base64"),
          mimeType: "audio/mpeg",
          model: voiceName,
        };
      }
    } catch (err) {
      try {
        tts?.close?.();
      } catch {}
      const msg = err instanceof Error ? err.message : String(err || "");
      if (/403|429|Cannot find module/i.test(msg)) {
        edgeTtsBlockedUntil = Date.now() + 2 * 60_000;
        console.warn(`[NovaVoice] Edge TTS (${voiceName}) blocked:`, msg.slice(0, 140));
        return null;
      }
      if (attempt === 1) {
        console.warn(`[NovaVoice] Edge TTS (${voiceName}) fallback:`, msg.slice(0, 140));
      }
    }
  }
  return null;
}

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
  apiKey: string,
  gender: VoiceGender = "female"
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

  const voiceName = gender === "male" ? "Puck" : "Aoede";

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
                  prebuiltVoiceConfig: { voiceName },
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

/**
 * 1) Primary: Free Bangladeshi Neural Voice (bn-BD-NabanitaNeural / bn-BD-PradeepNeural)
 * 2) Backup: Gemini Neural TTS (gemini-3.1-flash-tts / gemini-2.5-flash-tts)
 * 3) Client Backup: Browser speechSynthesis
 */
export async function synthesizeBestSpeech(
  text: string,
  lang: "bn" | "en",
  geminiApiKey?: string,
  gender: VoiceGender = "female"
): Promise<{ audioBase64: string; mimeType: string; model: string } | null> {
  const edge = await synthesizeEdgeTts(text, lang, gender);
  if (edge) return edge;

  if (geminiApiKey) {
    const gemini = await synthesizeGeminiTts(text, lang, geminiApiKey, gender);
    if (gemini) return gemini;
  }
  return null;
}
