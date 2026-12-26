import crypto from "crypto";

export const CAPTCHA_COOKIE_NAME = "nca_result_captcha";

function getSecret(): string {
  return (
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET ||
    "nca-school-captcha-fallback-key"
  );
}

export function createCaptchaToken(code: string, ttlSeconds = 300): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${code}.${exp}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyCaptchaToken(
  token: string | undefined | null,
  userInput: string | undefined | null
): boolean {
  if (!token || !userInput) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [code, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!code || !exp || Date.now() / 1000 > exp) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(`${code}.${expStr}`)
    .digest("hex");

  try {
    const sigBuf = Buffer.from(sig, "hex");
    const expBuf = Buffer.from(expectedSig, "hex");
    if (sigBuf.length !== expBuf.length) return false;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;
  } catch {
    return false;
  }

  return code.trim() === String(userInput).trim();
}
