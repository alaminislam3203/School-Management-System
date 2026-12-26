import { NextResponse } from "next/server";
import { randomInt } from "crypto";
import { CAPTCHA_COOKIE_NAME, createCaptchaToken } from "@/lib/captchaToken";

export const dynamic = "force-dynamic";

function buildWarpedSvgCaptcha(code: string): string {
  const w = 176;
  const h = 54;

  const palettes = [
    ["#d8c47a", "#35404b", "#1e2730", "#b8a068"],
    ["#e09f7d", "#3d2c4d", "#1c1528", "#94b49f"],
    ["#84a98c", "#2f3e46", "#1b262c", "#cad2c5"],
    ["#f2cc8f", "#3d405b", "#1d2033", "#81b29a"],
    ["#a8dadc", "#1d3557", "#111f33", "#e63946"],
    ["#cdb4db", "#2b2d42", "#171826", "#ffafcc"],
  ];
  const pal = palettes[randomInt(0, palettes.length)];
  const flip = randomInt(0, 2) === 1;

  const peakY = Math.round(h * (0.06 + Math.random() * 0.42));
  const leftY = Math.round(h * (0.45 + Math.random() * 0.45));
  const rightY = Math.round(h * (0.45 + Math.random() * 0.45));
  const midX = Math.round(w * (0.3 + Math.random() * 0.4));

  const fonts = [
    "Arial Black, Impact, sans-serif",
    "Georgia, serif",
    "Trebuchet MS, sans-serif",
    "Courier New, monospace",
    "Verdana, sans-serif",
  ];

  const waveDir = randomInt(0, 2) === 1 ? 1 : -1;
  const baseStep = 31 + randomInt(0, 5);
  const startX = 24 + randomInt(0, 8);

  const digitEls = code
    .split("")
    .map((ch, idx) => {
      const x = Math.round(startX + idx * baseStep + (Math.random() * 4 - 2));
      const arcOffset =
        waveDir * Math.pow(idx - 1.5, 2) * (2.5 + Math.random() * 2.5);
      const y = Math.round(h * 0.56 + arcOffset + (Math.random() * 6 - 3));
      const angle = (Math.random() * 34 - 17).toFixed(1);
      const fontSize = 28 + randomInt(0, 6);
      const fontFamily = fonts[randomInt(0, fonts.length)];
      const fill = randomInt(0, 4) === 0 ? "#fef08a" : "#ffffff";
      const isHazy = randomInt(0, 2) === 1;
      const opacity = isHazy
        ? (0.68 + Math.random() * 0.16).toFixed(2)
        : (0.88 + Math.random() * 0.12).toFixed(2);
      const blurAttr = isHazy ? ` filter="url(#softBlur)"` : "";

      return `<text x="${x}" y="${y}" transform="rotate(${angle} ${x} ${y})" font-family="${fontFamily}" font-size="${fontSize}" font-weight="900" text-anchor="middle" dominant-baseline="central" fill="${fill}" fill-opacity="${opacity}" stroke="#0f172a" stroke-opacity="${opacity}" stroke-width="2.4" paint-order="stroke"${blurAttr}>${ch}</text>`;
    })
    .join("");

  const curves = Array.from({ length: 6 })
    .map((_, i) => {
      const stroke =
        i % 2 === 0
          ? `rgba(255,255,255,${(0.2 + Math.random() * 0.2).toFixed(2)})`
          : `rgba(15,23,42,${(0.35 + Math.random() * 0.3).toFixed(2)})`;
      const y1 = randomInt(4, h - 4);
      const c1x = randomInt(30, 75);
      const c1y = randomInt(2, h - 2);
      const c2x = randomInt(95, 145);
      const c2y = randomInt(2, h - 2);
      const y2 = randomInt(4, h - 4);
      return `<path d="M 0 ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${w} ${y2}" fill="none" stroke="${stroke}" stroke-width="${(1 + Math.random() * 1.1).toFixed(1)}"/>`;
    })
    .join("");

  const dots = Array.from({ length: 38 })
    .map((_, i) => {
      const cx = randomInt(2, w - 2);
      const cy = randomInt(2, h - 2);
      const r = (0.8 + Math.random() * 1.1).toFixed(1);
      const fill =
        i % 2 === 0 ? "rgba(255,255,255,0.38)" : "rgba(15,23,42,0.45)";
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
    })
    .join("");

  const seed = randomInt(1, 9999);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="${flip ? "0%" : "100%"}" y1="0%" x2="${flip ? "100%" : "0%"}" y2="100%">
      <stop offset="0%" stop-color="${pal[0]}"/>
      <stop offset="32%" stop-color="${pal[1]}"/>
      <stop offset="70%" stop-color="${pal[2]}"/>
      <stop offset="100%" stop-color="${pal[3]}"/>
    </linearGradient>
    <filter id="warp" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="turbulence" baseFrequency="0.038 0.065" numOctaves="2" seed="${seed}" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="5.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="${(0.85 + Math.random() * 0.55).toFixed(2)}"/>
    </filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <path d="M 0 ${leftY} Q ${midX} ${peakY} ${w} ${rightY} L ${w} ${h} L 0 ${h} Z" fill="rgba(15,23,42,0.52)"/>
  <g filter="url(#warp)">
    ${curves}
    ${digitEls}
    ${dots}
    <ellipse cx="${randomInt(35, 140)}" cy="${randomInt(14, 40)}" rx="${randomInt(28, 52)}" ry="${randomInt(8, 16)}" fill="rgba(255,255,255,0.16)" filter="url(#softBlur)"/>
  </g>
</svg>`;
}

export async function GET() {
  const code = String(randomInt(1000, 10000));
  const token = createCaptchaToken(code, 300);
  const svg = buildWarpedSvgCaptcha(code);

  const res = new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });

  res.cookies.set(CAPTCHA_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 300,
    secure: process.env.NODE_ENV === "production",
  });

  return res;
}
