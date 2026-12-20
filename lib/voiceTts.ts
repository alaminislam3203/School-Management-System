import crypto from "crypto";
import tls from "tls";

const ttsModelCache = new Map<string, { models: string[]; ts: number }>();
const ttsAudioCache = new Map<
  string,
  { audioBase64: string; mimeType: string; model: string; ts: number }
>();

let lastWorkingTtsModel: { model: string; keyTail: string; ts: number } | null =
  null;

export type VoiceGender = "female" | "male";

const EDGE_TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const EDGE_CHROMIUM_FULL_VERSION = "131.0.2903.112";
const EDGE_SEC_MS_GEC_VERSION = `1-${EDGE_CHROMIUM_FULL_VERSION}`;
const EDGE_WS_HOST = "speech.platform.bing.com";
const EDGE_WS_PATH = "/consumer/speech/synthesize/readaloud/edge/v1";
const WIN_EPOCH_OFFSET_SEC = 11644473600;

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
 * Generates Microsoft Edge Read-Aloud rolling Sec-MS-GEC SHA-256 token
 * using exact 64-bit BigInt 100-ns Windows filetime ticks.
 */
function generateSecMsGec(): string {
  let secs = Math.floor(Date.now() / 1000) + WIN_EPOCH_OFFSET_SEC;
  secs -= secs % 300;
  const ticks = (BigInt(secs) * BigInt(10_000_000)).toString();
  return crypto
    .createHash("sha256")
    .update(`${ticks}${EDGE_TRUSTED_CLIENT_TOKEN}`, "ascii")
    .digest("hex")
    .toUpperCase();
}

function encodeWsTextFrame(text: string): Buffer {
  const payload = Buffer.from(text, "utf8");
  const len = payload.length;
  const mask = crypto.randomBytes(4);
  let header: Buffer;

  if (len < 126) {
    header = Buffer.alloc(6);
    header[0] = 0x81; // FIN=1, opcode=1 (text)
    header[1] = 0x80 | len;
    mask.copy(header, 2);
  } else if (len < 65536) {
    header = Buffer.alloc(8);
    header[0] = 0x81;
    header[1] = 0x80 | 126;
    header.writeUInt16BE(len, 2);
    mask.copy(header, 4);
  } else {
    header = Buffer.alloc(14);
    header[0] = 0x81;
    header[1] = 0x80 | 127;
    header.writeBigUInt64BE(BigInt(len), 2);
    mask.copy(header, 10);
  }

  const masked = Buffer.alloc(len);
  for (let i = 0; i < len; i++) {
    masked[i] = payload[i] ^ mask[i & 3];
  }
  return Buffer.concat([header, masked]);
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
    s = s
      .replace(/৳\s*([\d০-৯,]+(?:\.[\d০-৯]+)?)/g, "$1 টাকা")
      .replace(/\b(?:BDT|Tk\.?|TK)\s*([\d০-৯,]+)/gi, "$1 টাকা")
      .replace(/([\d০-৯,]+)\s*\/-/g, "$1 টাকা")
      .replace(/৪র্থ\s*[-–—থেকে]+\s*১২শ/g, "চতুর্থ থেকে দ্বাদশ")
      .replace(/৪র্থ\s*[-–—থেকে]+\s*৮ম/g, "চতুর্থ থেকে অষ্টম")
      .replace(/৯ম\s*[-–—/]\s*১০ম/g, "নবম ও দশম")
      .replace(/১১শ\s*[-–—/]\s*১২শ/g, "একাদশ ও দ্বাদশ")
      .replace(/\b24\/7\b/g, "চব্বিশ ঘণ্টা")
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

function buildHumanConversationalSSML(
  cleanText: string,
  voiceName: string,
  ratePct = -2,
  pitchHz = 0,
  xmlLang: "bn-BD" | "en-US" = "bn-BD"
): string {
  let escaped = escapeXml(cleanText);

  escaped = escaped.replace(/\.{2,}/g, ' <break time="280ms"/> ');

  escaped = escaped
    .replace(/([।?!])\s+/g, '$1 <break time="340ms"/> ')
    .replace(/\.(\s+)/g, '. <break time="330ms"/> ');

  escaped = escaped
    .replace(/,(\s+)/g, ', <break time="180ms"/> ')
    .replace(/([;:])(\s+)/g, '$1 <break time="210ms"/> ');

  const rateStr = `${ratePct >= 0 ? "+" : ""}${Math.round(ratePct)}%`;
  const pitchStr = `${pitchHz >= 0 ? "+" : ""}${Math.round(pitchHz)}Hz`;

  return `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${xmlLang}'><voice name='${voiceName}'><prosody rate='${rateStr}' pitch='${pitchStr}'>${escaped}</prosody></voice></speak>`;
}

/**
 * Zero-dependency Native Node.js TLS + WebSocket client for Microsoft Edge Neural TTS.
 * Works out-of-the-box locally and on Vercel Serverless without any external npm package!
 */
function streamEdgeTtsOverTls(ssml: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const connId = crypto.randomBytes(16).toString("hex");
    const reqId = crypto.randomBytes(16).toString("hex");
    const wsKey = crypto.randomBytes(16).toString("base64");
    const muid = crypto.randomBytes(16).toString("hex").toUpperCase();
    const secMsGec = generateSecMsGec();

    const query =
      `TrustedClientToken=${EDGE_TRUSTED_CLIENT_TOKEN}` +
      `&Sec-MS-GEC=${secMsGec}` +
      `&Sec-MS-GEC-Version=${EDGE_SEC_MS_GEC_VERSION}` +
      `&ConnectionId=${connId}`;

    let settled = false;
    let upgraded = false;
    let rxBuf = Buffer.alloc(0);
    let msgOpcode = 0;
    let msgParts: Buffer[] = [];
    const audioChunks: Buffer[] = [];

    const socket = tls.connect({
      host: EDGE_WS_HOST,
      port: 443,
      servername: EDGE_WS_HOST,
    });

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        socket.destroy();
      } catch {}
      if (err && audioChunks.length === 0) {
        reject(err);
      } else {
        resolve(Buffer.concat(audioChunks));
      }
    };

    const timer = setTimeout(() => {
      finish(new Error("edge-tts socket timeout"));
    }, 5800);

    socket.on("secureConnect", () => {
      const handshake =
        `GET ${EDGE_WS_PATH}?${query} HTTP/1.1\r\n` +
        `Host: ${EDGE_WS_HOST}\r\n` +
        `Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold\r\n` +
        `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${EDGE_CHROMIUM_FULL_VERSION} Safari/537.36 Edg/${EDGE_CHROMIUM_FULL_VERSION}\r\n` +
        `Cookie: muid=${muid};\r\n` +
        `Pragma: no-cache\r\n` +
        `Cache-Control: no-cache\r\n` +
        `Upgrade: websocket\r\n` +
        `Connection: Upgrade\r\n` +
        `Sec-WebSocket-Key: ${wsKey}\r\n` +
        `Sec-WebSocket-Version: 13\r\n\r\n`;

      socket.write(handshake);
    });

    socket.on("data", (chunk: Buffer) => {
      if (settled) return;
      rxBuf = rxBuf.length === 0 ? Buffer.from(chunk) : Buffer.concat([rxBuf, chunk] as any);

      if (!upgraded) {
        const hdrEnd = rxBuf.indexOf("\r\n\r\n");
        if (hdrEnd === -1) return;
        const statusHeader = rxBuf.subarray(0, hdrEnd).toString("utf8");
        const firstLine = statusHeader.split("\r\n")[0] || "";
        if (!firstLine.includes("101")) {
          finish(new Error(`Edge WS upgrade failed: ${firstLine}`));
          return;
        }
        upgraded = true;
        rxBuf = rxBuf.subarray(hdrEnd + 4);

        const ts = new Date().toUTCString();
        const configPayload =
          `X-Timestamp:${ts}\r\n` +
          `Content-Type:application/json; charset=utf-8\r\n` +
          `Path:speech.config\r\n\r\n` +
          `{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-96kbitrate-mono-mp3"}}}}`;

        const ssmlPayload =
          `X-RequestId:${reqId}\r\n` +
          `Content-Type:application/ssml+xml\r\n` +
          `X-Timestamp:${ts}Z\r\n` +
          `Path:ssml\r\n\r\n` +
          ssml;

        socket.write(
          Buffer.concat([
            encodeWsTextFrame(configPayload),
            encodeWsTextFrame(ssmlPayload),
          ])
        );
      }

      // Parse incoming RFC 6455 WebSocket frames
      while (rxBuf.length >= 2 && !settled) {
        const b0 = rxBuf[0];
        const b1 = rxBuf[1];
        const fin = (b0 & 0x80) !== 0;
        const opcode = b0 & 0x0f;
        const isMasked = (b1 & 0x80) !== 0;
        let payloadLen = b1 & 0x7f;
        let offset = 2;

        if (payloadLen === 126) {
          if (rxBuf.length < 4) break;
          payloadLen = rxBuf.readUInt16BE(2);
          offset = 4;
        } else if (payloadLen === 127) {
          if (rxBuf.length < 10) break;
          payloadLen = Number(rxBuf.readBigUInt64BE(2));
          offset = 10;
        }

        const maskOffset = offset;
        if (isMasked) offset += 4;
        if (rxBuf.length < offset + payloadLen) break;

        let frameData = rxBuf.subarray(offset, offset + payloadLen);
        if (isMasked) {
          const unmasked = Buffer.alloc(payloadLen);
          for (let i = 0; i < payloadLen; i++) {
            unmasked[i] = frameData[i] ^ rxBuf[maskOffset + (i & 3)];
          }
          frameData = unmasked;
        }
        rxBuf = rxBuf.subarray(offset + payloadLen);

        if (opcode === 0x8) {
          finish();
          return;
        }
        if (opcode === 0x9) {
          // Respond to Ping with masked empty Pong
          try {
            socket.write(Buffer.from([0x8a, 0x80, 0, 0, 0, 0]));
          } catch {}
          continue;
        }
        if (opcode === 0x0a) continue;

        if (opcode === 0x1 || opcode === 0x2) {
          msgOpcode = opcode;
          msgParts = [frameData];
        } else if (opcode === 0x0) {
          msgParts.push(frameData);
        }

        if (fin && msgParts.length > 0) {
          const fullMsg =
            msgParts.length === 1 ? msgParts[0] : Buffer.concat(msgParts);
          msgParts = [];

          if (msgOpcode === 0x2) {
            if (fullMsg.length > 2) {
              const hdrLen = fullMsg.readUInt16BE(0);
              if (fullMsg.length > 2 + hdrLen) {
                const hdr = fullMsg.subarray(2, 2 + hdrLen).toString("utf8");
                if (hdr.includes("Path:audio")) {
                  audioChunks.push(fullMsg.subarray(2 + hdrLen));
                }
              }
            }
          } else if (msgOpcode === 0x1) {
            const txt = fullMsg.toString("utf8");
            if (txt.includes("Path:turn.end")) {
              finish();
              return;
            }
          }
        }
      }
    });

    socket.on("error", (err) => finish(err));
    socket.on("end", () => finish());
    socket.on("close", () => finish());
  });
}

export async function synthesizeEdgeTts(
  text: string,
  lang: "bn" | "en",
  gender: VoiceGender = "female",
  prosody?: { ratePct?: number; pitchHz?: number }
): Promise<{ audioBase64: string; mimeType: string; model: string } | null> {
  const cleanText = formatForHumanSpeech(text, lang, 650);
  if (!cleanText) return null;

  const voiceName =
    lang === "en"
      ? gender === "male"
        ? "en-US-AndrewNeural"
        : "en-US-JennyNeural"
      : gender === "male"
      ? "bn-BD-PradeepNeural"
      : "bn-BD-NabanitaNeural";

  const ratePct = prosody?.ratePct ?? -2;
  const pitchHz = prosody?.pitchHz ?? 0;

  const cacheKey = `${voiceName}:${ratePct}:${pitchHz}:${cleanText}`;
  const cached = ttsAudioCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 30 * 60_000) {
    return {
      audioBase64: cached.audioBase64,
      mimeType: cached.mimeType,
      model: cached.model,
    };
  }

  const ssml = buildHumanConversationalSSML(
    cleanText,
    voiceName,
    ratePct,
    pitchHz,
    lang === "en" ? "en-US" : "bn-BD"
  );

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const audioBuffer = await streamEdgeTtsOverTls(ssml);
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
      if (attempt === 1) {
        const msg = err instanceof Error ? err.message : String(err || "");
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
 * 1) Primary: Free Bangladeshi Neural Voice (bn-BD-NabanitaNeural / bn-BD-PradeepNeural) via native TLS WebSocket
 * 2) Backup: Gemini Neural TTS
 * 3) Client Backup: Browser speechSynthesis
 */
export async function synthesizeBestSpeech(
  text: string,
  lang: "bn" | "en",
  geminiApiKey?: string,
  gender: VoiceGender = "female",
  prosody?: { ratePct?: number; pitchHz?: number }
): Promise<{ audioBase64: string; mimeType: string; model: string } | null> {
  const edge = await synthesizeEdgeTts(text, lang, gender, prosody);
  if (edge) return edge;

  if (geminiApiKey) {
    const gemini = await synthesizeGeminiTts(text, lang, geminiApiKey, gender);
    if (gemini) return gemini;
  }
  return null;
}
