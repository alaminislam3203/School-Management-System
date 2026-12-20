"use client";

import React, { useMemo, useRef } from "react";

interface DynamicQRCodeProps {
  value: string;
  size?: number; // Size in pixels
  fgColor?: string; // Color of dark modules
  bgColor?: string; // Color of background
  level?: "L" | "M" | "Q" | "H";
  includeMargin?: boolean;
  className?: string;
  title?: string;
  svgId?: string;
  downloadFileName?: string;
  clickableDownload?: boolean;
  scanMeFrame?: boolean;
  scanMeLabel?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// ISO/IEC 18004 COMPLIANT PURE TYPESCRIPT QR CODE GENERATOR (Versions 1–6, L)
// Zero external dependencies. Supports UTF-8 URLs & text up to 134 bytes.
// ─────────────────────────────────────────────────────────────────────────────

const EXP_TABLE = new Uint8Array(512);
const LOG_TABLE = new Uint8Array(256);
(function initGaloisField() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP_TABLE[i] = x;
    LOG_TABLE[x] = i;
    x <<= 1;
    if (x & 256) x ^= 285; // primitive polynomial x^8 + x^4 + x^3 + x^2 + 1
  }
  for (let i = 255; i < 512; i++) {
    EXP_TABLE[i] = EXP_TABLE[i - 255];
  }
})();

function gMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP_TABLE[LOG_TABLE[a] + LOG_TABLE[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const root = EXP_TABLE[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= gMul(poly[j], root);
      next[j + 1] ^= poly[j];
    }
    poly = next;
  }
  return poly;
}

function rsCalculateRemainder(data: Uint8Array, ecLength: number): Uint8Array {
  const gen = rsGeneratorPoly(ecLength);
  const remainder = new Uint8Array(ecLength);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ remainder[0];
    for (let j = 0; j < ecLength - 1; j++) {
      remainder[j] = remainder[j + 1] ^ gMul(gen[ecLength - 1 - j], factor);
    }
    remainder[ecLength - 1] = gMul(gen[0], factor);
  }
  return remainder;
}

class BitBuffer {
  private buffer: number[] = [];
  private length = 0;

  put(num: number, length: number) {
    for (let i = 0; i < length; i++) {
      this.putBit(((num >>> (length - i - 1)) & 1) === 1);
    }
  }

  putBit(bit: boolean) {
    const bufIndex = Math.floor(this.length / 8);
    if (this.buffer.length <= bufIndex) {
      this.buffer.push(0);
    }
    if (bit) {
      this.buffer[bufIndex] |= 0x80 >>> (this.length % 8);
    }
    this.length++;
  }

  getBuffer(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  getLength(): number {
    return this.length;
  }
}

interface QRVersionSpec {
  version: number;
  dataCodewords: number;
  ecPerBlock: number;
  blocks: number;
  maxByteLen: number;
}

// Exact ISO/IEC 18004 Level-L capacity table for Versions 1–6
const VERSION_SPECS_L: QRVersionSpec[] = [
  { version: 1, dataCodewords: 19, ecPerBlock: 7, blocks: 1, maxByteLen: 17 },
  { version: 2, dataCodewords: 34, ecPerBlock: 10, blocks: 1, maxByteLen: 32 },
  { version: 3, dataCodewords: 55, ecPerBlock: 15, blocks: 1, maxByteLen: 53 },
  { version: 4, dataCodewords: 80, ecPerBlock: 20, blocks: 1, maxByteLen: 78 },
  {
    version: 5,
    dataCodewords: 108,
    ecPerBlock: 26,
    blocks: 1,
    maxByteLen: 106,
  },
  {
    version: 6,
    dataCodewords: 136,
    ecPerBlock: 18,
    blocks: 2,
    maxByteLen: 134,
  },
];

export function generateQRMatrix(text: string): boolean[][] {
  const encoded = new TextEncoder().encode(text);

  // Pick smallest version that fits the payload (clamped to V6 max 134 bytes)
  const spec =
    VERSION_SPECS_L.find((s) => encoded.length <= s.maxByteLen) ||
    VERSION_SPECS_L[VERSION_SPECS_L.length - 1];

  const bytes =
    encoded.length > spec.maxByteLen
      ? encoded.slice(0, spec.maxByteLen)
      : encoded;
  const dataLen = bytes.length;
  const { version, dataCodewords, ecPerBlock, blocks } = spec;
  const moduleCount = 17 + version * 4;
  const totalCodewords = dataCodewords + ecPerBlock * blocks;

  // 1. Encode Byte Mode (0100) + 8-bit length + UTF-8 bytes
  const bb = new BitBuffer();
  bb.put(0b0100, 4);
  bb.put(dataLen, 8);
  for (let i = 0; i < dataLen; i++) {
    bb.put(bytes[i], 8);
  }

  const bitCapacity = dataCodewords * 8;

  // 2. Terminator (up to 4 zero bits)
  const terminatorBits = Math.min(4, bitCapacity - bb.getLength());
  if (terminatorBits > 0) {
    bb.put(0, terminatorBits);
  }

  // 3. Pad to byte boundary
  while (bb.getLength() % 8 !== 0) {
    bb.putBit(false);
  }

  // 4. Pad codewords alternating 0xEC, 0x11
  let padToggle = false;
  while (bb.getLength() < bitCapacity) {
    bb.put(padToggle ? 0x11 : 0xec, 8);
    padToggle = !padToggle;
  }

  const fullData = bb.getBuffer().slice(0, dataCodewords);

  // 5. Split into RS blocks & compute EC codewords + interleave
  const blockDataLen = dataCodewords / blocks;
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];

  for (let b = 0; b < blocks; b++) {
    const slice = fullData.slice(b * blockDataLen, (b + 1) * blockDataLen);
    dataBlocks.push(slice);
    ecBlocks.push(rsCalculateRemainder(slice, ecPerBlock));
  }

  const finalCodewords = new Uint8Array(totalCodewords);
  let outIdx = 0;
  for (let i = 0; i < blockDataLen; i++) {
    for (let b = 0; b < blocks; b++) {
      finalCodewords[outIdx++] = dataBlocks[b][i];
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < blocks; b++) {
      finalCodewords[outIdx++] = ecBlocks[b][i];
    }
  }

  // 6. Initialize Matrix
  const matrix: (boolean | null)[][] = Array.from({ length: moduleCount }, () =>
    Array(moduleCount).fill(null),
  );
  const isFunctionModule: boolean[][] = Array.from(
    { length: moduleCount },
    () => Array(moduleCount).fill(false),
  );

  function placeFinder(row: number, col: number) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const mr = row + r;
        const mc = col + c;
        if (mr >= 0 && mr < moduleCount && mc >= 0 && mc < moduleCount) {
          const isBlack =
            (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
            (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          matrix[mr][mc] = isBlack;
          isFunctionModule[mr][mc] = true;
        }
      }
    }
  }

  // Finder patterns (Top-Left, Top-Right, Bottom-Left)
  placeFinder(0, 0);
  placeFinder(0, moduleCount - 7);
  placeFinder(moduleCount - 7, 0);

  // Alignment pattern for Versions 2–6 (center at [moduleCount - 7, moduleCount - 7])
  if (version >= 2) {
    const alignPos = moduleCount - 7;
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const mr = alignPos + r;
        const mc = alignPos + c;
        if (matrix[mr][mc] === null) {
          const isBlack =
            Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
          matrix[mr][mc] = isBlack;
          isFunctionModule[mr][mc] = true;
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < moduleCount - 8; i++) {
    if (matrix[6][i] === null) {
      matrix[6][i] = i % 2 === 0;
      isFunctionModule[6][i] = true;
    }
    if (matrix[i][6] === null) {
      matrix[i][6] = i % 2 === 0;
      isFunctionModule[i][6] = true;
    }
  }

  // Dark Module
  matrix[4 * version + 9][8] = true;
  isFunctionModule[4 * version + 9][8] = true;

  // Format info reservation
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      isFunctionModule[8][i] = true;
      isFunctionModule[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    isFunctionModule[8][moduleCount - 8 + i] = true;
    isFunctionModule[moduleCount - 8 + i][8] = true;
  }

  // Write Data in standard Zigzag pattern with Mask 0: (row + col) % 2 === 0
  let bitIndex = 0;
  const totalBits = totalCodewords * 8;
  let dir = -1;
  let x = moduleCount - 1;
  let y = moduleCount - 1;

  while (x > 0) {
    if (x === 6) x--; // Skip vertical timing pattern column

    while (y >= 0 && y < moduleCount) {
      for (let c = 0; c < 2; c++) {
        const col = x - c;
        if (!isFunctionModule[y][col]) {
          let bit = false;
          if (bitIndex < totalBits) {
            const byteIdx = Math.floor(bitIndex / 8);
            const bitOffset = 7 - (bitIndex % 8);
            bit = ((finalCodewords[byteIdx] >>> bitOffset) & 1) === 1;
            bitIndex++;
          }
          const mask = (y + col) % 2 === 0;
          matrix[y][col] = bit !== mask;
        }
      }
      y += dir;
    }
    dir = -dir;
    y += dir;
    x -= 2;
  }

  // Write Format Information (Level L = 01, Mask 0 = 000 => BCH + XOR mask = 0x77C4)
  const formatBits = 0b111011111000100;
  for (let i = 0; i < 15; i++) {
    const bit = ((formatBits >>> i) & 1) === 1;

    // Copy 1 (around top-left finder)
    if (i < 6) matrix[i][8] = bit;
    else if (i < 8) matrix[i + 1][8] = bit;
    else if (i === 8) matrix[8][7] = bit;
    else matrix[8][14 - i] = bit;

    // Copy 2 (top-right and bottom-left)
    if (i < 8) matrix[8][moduleCount - 1 - i] = bit;
    else matrix[moduleCount - 15 + i][8] = bit;
  }

  return matrix.map((row) => row.map((cell) => cell ?? false));
}

export function downloadQRCodeSvgAsPng(
  svgEl: SVGSVGElement | null,
  fileName = "shikkhanova-qr.png",
  exportSize = 600,
) {
  if (!svgEl) return;
  const svgData = new XMLSerializer().serializeToString(svgEl);
  const canvas = document.createElement("canvas");
  canvas.width = exportSize;
  canvas.height = exportSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = new Image();
  img.onload = () => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const a = document.createElement("a");
    a.download = fileName.endsWith(".png") ? fileName : `${fileName}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };
  img.src = `data:image/svg+xml;base64,${btoa(
    unescape(encodeURIComponent(svgData)),
  )}`;
}

export default function DynamicQRCode({
  value,
  size = 120,
  fgColor = "#000000",
  bgColor = "#ffffff",
  includeMargin = true,
  className = "",
  title,
  svgId,
  downloadFileName,
  clickableDownload = true,
  scanMeFrame = false,
  scanMeLabel = "SCAN ME",
}: DynamicQRCodeProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const matrix = useMemo(() => {
    try {
      return generateQRMatrix(value || "https://www.ncasn.com");
    } catch {
      return generateQRMatrix("https://www.ncasn.com");
    }
  }, [value]);

  const numModules = matrix.length;
  // Use 4-module quiet zone normally, or compact 2-module quiet zone inside SCAN ME frame (outer padding completes quiet zone)
  const margin = includeMargin ? (scanMeFrame ? 2 : 4) : 0;
  const totalModules = numModules + margin * 2;

  // Single vector path (no seams between modules -> razor sharp in print & PDF)
  const modulesPath = useMemo(() => {
    let d = "";
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c]) d += `M${c + margin} ${r + margin}h1v1h-1z`;
      }
    }
    return d;
  }, [matrix, margin]);

  const handleDownload = () => {
    if (!clickableDownload) return;
    const safeName =
      downloadFileName ||
      `QR-${(value || "code").replace(/[^a-zA-Z0-9]/g, "-").slice(0, 40)}.png`;
    downloadQRCodeSvgAsPng(svgRef.current, safeName, Math.max(600, size * 4));
  };

  const qrSvgElement = (
    <svg
      id={svgId}
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${totalModules} ${totalModules}`}
      width={size}
      height={size}
      className={`block select-none shrink-0 ${
        clickableDownload ? "cursor-pointer" : ""
      }`}
      onClick={handleDownload}
      style={{
        shapeRendering: "crispEdges",
        width: `${size}px`,
        height: `${size}px`,
        minWidth: `${size}px`,
        minHeight: `${size}px`,
        maxWidth: "none",
      }}
    >
      <rect
        x={0}
        y={0}
        width={totalModules}
        height={totalModules}
        fill={bgColor}
      />

      <path d={modulesPath} fill={fgColor} />
    </svg>
  );

  if (scanMeFrame) {
    const pad = Math.max(4, Math.round(size * 0.08));
    const frameSize = size + pad * 2;
    const bannerH = Math.max(16, Math.round(frameSize * 0.28));

    return (
      <div
        className={`inline-flex flex-col items-center justify-center bg-white select-none shrink-0 ${
          clickableDownload ? "cursor-pointer" : ""
        } ${className}`}
        onClick={handleDownload}
        title={title || `QR Code: ${value}`}
        style={{ width: `${frameSize}px` }}
      >
        {/* Corner-Bracketed QR Box */}
        <div
          className="relative flex items-center justify-center bg-white"
          style={{
            width: `${frameSize}px`,
            height: `${frameSize}px`,
            padding: `${pad}px`,
          }}
        >
          {qrSvgElement}

          {/* Pure Vector 4 Rounded Corner Viewfinder Brackets */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 100 100"
            className="absolute inset-0 pointer-events-none"
            style={{
              width: `${frameSize}px`,
              height: `${frameSize}px`,
              maxWidth: "none",
            }}
          >
            {/* Top-Left */}
            <path
              d="M2.5 20 V6 Q2.5 2.5 6 2.5 H20"
              fill="none"
              stroke="#000000"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            {/* Top-Right */}
            <path
              d="M80 2.5 H94 Q97.5 2.5 97.5 6 V20"
              fill="none"
              stroke="#000000"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            {/* Bottom-Left */}
            <path
              d="M2.5 80 V94 Q2.5 97.5 6 97.5 H20"
              fill="none"
              stroke="#000000"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            {/* Bottom-Right */}
            <path
              d="M80 97.5 H94 Q97.5 97.5 97.5 94 V80"
              fill="none"
              stroke="#000000"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Pure Vector Black Speech-Bubble Banner: SCAN ME (always prints solid black even without background-graphics) */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 28"
          className="block"
          style={{
            width: `${frameSize}px`,
            height: `${bannerH}px`,
            maxWidth: "none",
            marginTop: "2px",
          }}
        >
          <polygon points="50,0 56,6 44,6" fill="#000000" />
          <rect x="4" y="5.5" width="92" height="22" fill="#000000" />
          <text
            x="50"
            y="21"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="13.5"
            letterSpacing="1.2"
          >
            {scanMeLabel}
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex flex-col items-center justify-center ${className}`}
      title={title || `QR Code: ${value}`}
    >
      {qrSvgElement}
    </div>
  );
}
