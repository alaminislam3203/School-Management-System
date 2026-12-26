"use client";

import React, { useMemo } from "react";

/**
 * Pure TypeScript Code-128B SVG Barcode Generator.
 * Produces 100% standard-compliant, scanner-readable Code-128 barcodes
 * with Start B (104), weighted modulo-103 checksum, and Stop (106).
 */
const CODE128_PATTERNS: string[] = [
  "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
  "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
  "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
  "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
  "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
  "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
  "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
  "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
  "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
  "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
  "114131","311141","411131","211412","211214","211232","2331112",
];

function encodeCode128B(raw: string): { bars: { x: number; w: number }[]; totalWidth: number; text: string } {
  const clean = (raw || "S00001")
    .split("")
    .filter((ch) => {
      const c = ch.charCodeAt(0);
      return c >= 32 && c <= 126;
    })
    .join("") || "S00001";

  const codes: number[] = [104]; // Start Code B
  let checksum = 104;

  for (let i = 0; i < clean.length; i++) {
    const val = clean.charCodeAt(i) - 32;
    codes.push(val);
    checksum += val * (i + 1);
  }

  codes.push(checksum % 103);
  codes.push(106); // Stop

  const bars: { x: number; w: number }[] = [];
  let cursor = 10; // Quiet zone (10 modules)

  for (const code of codes) {
    const pattern = CODE128_PATTERNS[code] || CODE128_PATTERNS[0];
    for (let i = 0; i < pattern.length; i++) {
      const width = Number(pattern[i]);
      if (i % 2 === 0) {
        bars.push({ x: cursor, w: width });
      }
      cursor += width;
    }
  }

  cursor += 10; // Trailing quiet zone
  return { bars, totalWidth: cursor, text: clean };
}

export default function BarcodeBox({
  value,
  height = 32,
  showText = true,
  className = "",
}: {
  value: string;
  height?: number;
  showText?: boolean;
  className?: string;
}) {
  const encoded = useMemo(() => encodeCode128B(value), [value]);

  return (
    <div className={`inline-flex flex-col items-center bg-white ${className}`}>
      <svg
        viewBox={`0 0 ${encoded.totalWidth} ${height}`}
        className="w-full h-auto block"
        style={{ maxHeight: `${height}px` }}
        shapeRendering="crispEdges"
        aria-label={`Barcode ${encoded.text}`}
      >
        <rect x={0} y={0} width={encoded.totalWidth} height={height} fill="#ffffff" />
        {encoded.bars.map((b, idx) => (
          <rect key={idx} x={b.x} y={0} width={b.w} height={height} fill="#0f172a" />
        ))}
      </svg>
      {showText && (
        <span className="text-[9px] font-mono font-bold tracking-[0.22em] text-slate-900 leading-none mt-0.5">
          {encoded.text}
        </span>
      )}
    </div>
  );
}
