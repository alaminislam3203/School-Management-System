const ttsModelCache = new Map<string, { models: string[]; ts: number }>();
const ttsAudioCache = new Map<
  string,
  { audioBase64: string; mimeType: string; model: string; ts: number }
>();

let lastWorkingTtsModel: { model: string; keyTail: string; ts: number } | null =
  null;
let edgeModuleMissingUntil = 0;

export type VoiceGender = "female" | "male";

const EN_TO_BN_DIGITS: Record<string, string> = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
};

function toBnDigits(s: string): string {
  return s.replace(/[0-9]/g, (d) => EN_TO_BN_DIGITS[d] || d);
}

function spacePhoneDigits(rawDigits: string, useBn: boolean): string {
  const d = rawDigits.replace(/\D/g, "").slice(-11);
  if (d.length !== 11) return rawDigits;
  const formatted = `${d.slice(0, 3)}, ${d.slice(3, 6)}, ${d.slice(6, 9)}, ${d.slice(9)}`;
  return useBn ? toBnDigits(formatted) : formatted.replace(/,/g, " ");
}

/**
 * Normalizes AI output into clean, natural spoken text so TTS never misreads
 * symbols, phone numbers, currency, class ranges, acronyms, or bullet lists.
 */
export function formatForHumanSpeech(
  rawText: string,
  lang: "bn" | "en" = "bn",
  maxLen = 650
): string {
  let s = String(rawText || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[_#*~>|]/g, " ");

  const hasBn = lang === "bn" || /[\u0980-\u09FF]/.test(s);
  const sentenceStop = hasBn ? "। " : ". ";

  // Convert line breaks and list bullets into real spoken sentence pauses
  s = s
    .replace(/\r\n/g, "\n")
    .replace(/^\s*(?:[•\-–—]|\d+[.)]|[০-৯]+[.)])\s*/gm, "")
    .replace(/\n+/g, sentenceStop)
    .replace(/\s*[—–]\s*/g, ", ");

  // Format Bangladeshi 11-digit phone numbers so TTS reads digits naturally instead of "171 crore"
  s = s.replace(/(?:\+?88)?01[3-9]\d[\d\s-]{6,9}/g, (match) => {
    const onlyDigits = match.replace(/\D/g, "");
    if (onlyDigits.length >= 11) {
      return spacePhoneDigits(onlyDigits, hasBn);
    }
    return match;
  });
  s = s.replace(/০১[৩-৯][০-৯][০-৯\s-]{6,9}/g, (match) => {
    const ascii = match.replace(/[০-৯]/g, (c) =>
      String("০১২৩৪৫৬৭৮৯".indexOf(c))
    );
    const onlyDigits = ascii.replace(/\D/g, "");
    if (onlyDigits.length >= 11) {
      return spacePhoneDigits(onlyDigits, true);
    }
    return match;
  });

  if (hasBn) {
    // Currency & common ranges in natural spoken Bengali
    s = s
      .replace(/৳\s*([\d০-৯,]+(?:\.[\d০-৯]+)?)/g, "$1 টাকা")
      .replace(/\b(?:BDT|Tk\.?|TK)\s*([\d০-৯,]+)/gi, "$1 টাকা")
      .replace(/([\d০-৯,]+)\s*\/-/g, "$1 টাকা")
      .replace(/৪র্থ\s*[-–—থেকে]+\s*১২শ/g, "চতুর্থ থেকে দ্বাদশ")
      .replace(/৪র্থ\s*[-–—থেকে]+\s*৮ম/g, "চতুর্থ থেকে অষ্টম")
      .replace(/৯ম\s*[-–—/]\s*১০ম/g, "নবম ও দশম")
      .replace(/১১শ\s*[-–—/]\s*১২শ/g, "একাদশ ও দ্বাদশ")
      .replace(/\b24\/7\b/g, "চব্বিশ ঘণ্টা")
      // Phonetic Bengali acronyms so TTS never stumbles or spells oddly
      .replace(/\bGPA[\s-]*5\b/gi, "জি পি এ ফাইভ")
      .replace(/\bSSC\b/g, "এস এস সি")
      .replace(/\bHSC\b/g, "এইচ এস সি")
      .replace(/\bJSC\b/g, "জে এস সি")
      .replace(/\bMCQ\b/gi, "এম সি কিউ")
      .replace(/\bCQ\b/g, "সি কিউ")
      .replace(/\bOMR\b/gi, "ও এম আর")
      .replace(/\bPDF\b/gi, "পি ডি এফ")
      .replace(/\bNCTB\b/gi, "এন সি টি বি")
      .replace(/\bICT\b/g, "আই সি টি")
      .replace(/\bGPA\b/gi, "জি পি এ")
      .replace(/\bOTP\b/g, "ও টি পি")
      .replace(/\bSMS\b/g, "এস এম এস")
      .replace(/\bAI\b/g, "এ আই")
      .replace(/\bbKash\b/gi, "বিকাশ")
      .replace(/\bNagad\b/gi, "নগদ")
      .replace(/\bRocket\b/gi, "রকেট");
  } else {
    s = s
      .replace(/৳\s*([\d,]+(?:\.\d+)?)/g, "$1 Taka")
      .replace(/\b24\/7\b/g, "twenty four seven");
  }

  // Remove stray emojis/non-speech symbols while keeping Bengali + ASCII + punctuation
  s = s
    .replace(/[^\u0980-\u09FF\u0020-\u007E\u0964\u0965\u200C\u200D]/g, " ")
    .replace(/([।.?!])\s*\1+/g, "$1 ")
    .replace(/,\s*,+/g, ", ")
    .replace(/\s+/g, " ")
    .trim();

  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen);
  const lastStop = Math.max(
    cut.lastIndexOf("।"),
    cut.lastIndexOf("."),
    cut.lastIndexOf("?"),
    cut.lastIndexOf("!"),
    cut.lastIndexOf(","),
    cut.lastIndexOf(" ")
  );
  return (lastStop > maxLen * 0.55 ? cut.slice(0, lastStop + 1) : cut).trim();
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Builds SSML with realistic human breathing & thinking pauses between clauses and sentences.
 */
function buildHumanConversationalSSML(
  cleanText: string,
  voiceName: string
): string {
  let escaped = escapeXml(cleanText);

  // Ellipses ("..." -> natural thinking pause)
  escaped = escaped.replace(/\.{2,}/g, ' <break time="280ms"/> ');

  // Sentence endings: dari, period (followed by space, so decimals like 5.0 stay intact), question, exclamation
  escaped = escaped
    .replace(/([।?!])\s+/g, '$1 <break time="340ms"/> ')
    .replace(/\.(\s+)/g, '. <break time="330ms"/> ');

  // Clause pauses: comma (followed by space, so thousand-grouped numbers like 1,200 stay intact), semicolon, colon
  escaped = escaped
    .replace(/,(\s+)/g, ', <break time="180ms"/> ')
    .replace(/([;:])(\s+)/g, '$1 <break time="210ms"/> ');

  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="bn-BD"><voice name="${voiceName}"><prosody rate="-2%" pitch="+0Hz">${escaped}</prosody></voice></speak>`;
}

export async function synthesizeEdgeTts(
  text: string,
  lang: "bn" | "en",
  gender: VoiceGender = "female"
): Promise<{ audioBase64: string; mimeType: string; model: string } | null> {
  if (Date.now() < edgeModuleMissingUntil) return null;

  const cleanText = formatForHumanSpeech(text, lang, 650);
  if (!cleanText) return null;

  // Always lock to the exact Bangladeshi Neural persona so the voice NEVER changes mid-call!
  // Both bn-BD-NabanitaNeural & bn-BD-PradeepNeural speak Bengali AND English smoothly.
  const voiceName =
    gender === "male" ? "bn-BD-PradeepNeural" : "bn-BD-NabanitaNeural";

  const cacheKey = `${voiceName}:${cleanText}`;
  const cached = ttsAudioCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 30 * 60_000) {
    return {
      audioBase64: cached.audioBase64,
      mimeType: cached.mimeType,
      model: cached.model,
    };
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    let tts: any = null;
    try {
      // Direct import() ensures Next.js / Vercel @vercel/nft bundles msedge-tts in serverless functions
      // @ts-ignore - handled dynamically if local npm install hasn't run yet
      const mod = await import("msedge-tts");
      const MsEdgeTTS = mod.MsEdgeTTS || mod.default?.MsEdgeTTS || mod.default;
      const OUTPUT_FORMAT =
        mod.OUTPUT_FORMAT || mod.default?.OUTPUT_FORMAT || {};
      if (!MsEdgeTTS) return null;

      tts = new MsEdgeTTS();
      const mp3Format =
        OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3 ||
        OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3 ||
        "audio-24khz-96kbitrate-mono-mp3";

      await Promise.race([
        tts.setMetadata(voiceName, mp3Format),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("edge-tts metadata timeout")), 3200)
        ),
      ]);

      const ssml = buildHumanConversationalSSML(cleanText, voiceName);
      const streamObj =
        typeof tts.rawToStream === "function"
          ? await Promise.resolve(tts.rawToStream(ssml))
          : await Promise.resolve(tts.toStream(cleanText, { rate: 0.98 }));

      const audioStream = streamObj?.audioStream;
      if (!audioStream) throw new Error("No audioStream returned");

      const chunks: Buffer[] = [];
      const audioBuffer = await new Promise<Buffer>((resolve, reject) => {
        const timer = setTimeout(() => {
          try {
            tts?.close?.();
          } catch {}
          reject(new Error("edge-tts stream timeout"));
        }, 5500);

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

      try {
        tts?.close?.();
      } catch {}

      if (audioBuffer && audioBuffer.length >= 200) {
        const result = {
          audioBase64: audioBuffer.toString("base64"),
          mimeType: "audio/mpeg",
          model: voiceName,
        };
        if (ttsAudioCache.size >= 80) {
          const oldestKey = ttsAudioCache.keys().next().value;
          if (oldestKey) ttsAudioCache.delete(oldestKey);
        }
        ttsAudioCache.set(cacheKey, { ...result, ts: Date.now() });
        return result;
      }
    } catch (err) {
      try {
        tts?.close?.();
      } catch {}
      const msg = err instanceof Error ? err.message : String(err || "");
      if (/Cannot find module|MODULE_NOT_FOUND/i.test(msg)) {
        edgeModuleMissingUntil = Date.now() + 20_000;
        console.warn("[NovaVoice] msedge-tts not installed locally yet:", msg.slice(0, 120));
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
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-flash-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-3.1-flash-tts",
    "gemini-2.5-pro-preview-tts",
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
      { signal: AbortSignal.timeout(2200) }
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
  const cleanText = formatForHumanSpeech(text, lang, 600);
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
          signal: AbortSignal.timeout(5500),
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text:
                      lang === "en"
                        ? `Speak warmly and naturally with gentle human pauses: ${cleanText}`
                        : `বাস্তব মানুষের মতো আন্তরিক স্বরে, যতিচিহ্নে স্বাভাবিক বিরতি দিয়ে স্পষ্টভাবে বলুন: ${cleanText}`,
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
 * 1) Primary: Free Bangladeshi Neural Voice (bn-BD-NabanitaNeural / bn-BD-PradeepNeural) with human SSML pauses
 * 2) Backup: Gemini Neural TTS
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
