/**
 * Zero-dependency Web Audio synthesizer for Nilphamari Cadet Academy Live Chat sounds.
 * - playVisitorMessageSound(): Gentle chime for incoming admin / AI reply
 * - playAdminAlertSound(): Double chime for admin incoming visitor message
 * - playUrgentAdminRing(): Triple alert ring when visitor clicks "Live Team"
 */

let audioCtx: AudioContext | null = null;
let lastPlayTime = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  volume = 0.14,
  type: OscillatorType = "sine"
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function unlockChatAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}

export function playVisitorMessageSound(): void {
  try {
    const nowMs = Date.now();
    if (nowMs - lastPlayTime < 350) return;
    lastPlayTime = nowMs;

    const ctx = getAudioContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    playTone(ctx, 587.33, t, 0.14, 0.12, "sine"); // D5
    playTone(ctx, 880.0, t + 0.08, 0.22, 0.14, "sine"); // A5
  } catch {
    // Ignore autoplay blocks gracefully
  }
}

export function playAdminAlertSound(): void {
  try {
    const nowMs = Date.now();
    if (nowMs - lastPlayTime < 600) return;
    lastPlayTime = nowMs;

    const ctx = getAudioContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    playTone(ctx, 783.99, t, 0.14, 0.16, "triangle"); // G5
    playTone(ctx, 1046.5, t + 0.12, 0.24, 0.18, "triangle"); // C6
  } catch {
    // Ignore autoplay blocks
  }
}

export function playUrgentAdminRing(): void {
  try {
    const nowMs = Date.now();
    if (nowMs - lastPlayTime < 900) return;
    lastPlayTime = nowMs;

    const ctx = getAudioContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    playTone(ctx, 659.25, t, 0.14, 0.2, "sine"); // E5
    playTone(ctx, 880.0, t + 0.14, 0.14, 0.2, "sine"); // A5
    playTone(ctx, 1318.5, t + 0.28, 0.28, 0.22, "sine"); // E6
  } catch {
    // Ignore autoplay blocks
  }
}
