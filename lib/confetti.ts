"use client";

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

const COLORS = [
  "#772B91",
  "#facc15",
  "#10b981",
  "#C8102E",
  "#8b5cf6",
  "#f97316",
];

let activeCleanup: (() => void) | null = null;

export function triggerCelebrationConfetti(options?: {
  intensity?: "normal" | "milestone";
}) {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const intensity = options?.intensity || "normal";
  const count = intensity === "milestone" ? 130 : 80;
  const durationMs = intensity === "milestone" ? 3200 : 2400;

  const canvas = document.createElement("canvas");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "99998";
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  const particles: ConfettiParticle[] = Array.from({ length: count }).map(
    (_, idx) => {
      const fromLeft = idx % 2 === 0;
      return {
        x: fromLeft
          ? canvas.width * (0.15 + Math.random() * 0.25)
          : canvas.width * (0.6 + Math.random() * 0.25),
        y: canvas.height * (0.25 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 12 - 4,
        size: 6 + Math.random() * 6,
        color: COLORS[idx % COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.25,
        opacity: 1,
      };
    }
  );

  const start = performance.now();
  let rafId = 0;

  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    canvas.remove();
    activeCleanup = null;
  };
  activeCleanup = cleanup;

  const tick = (now: number) => {
    const elapsed = now - start;
    if (elapsed > durationMs) {
      cleanup();
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const fadeStart = durationMs * 0.65;

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32; // gravity
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      if (elapsed > fadeStart) {
        p.opacity = Math.max(
          0,
          1 - (elapsed - fadeStart) / (durationMs - fadeStart)
        );
      }

      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.6);
      ctx.restore();
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}
