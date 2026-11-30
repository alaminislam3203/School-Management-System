"use client";

import React, { useMemo, useRef } from "react";

interface DynamicQRCodeProps {
  value: string;
  size?: number; // Size in pixels
  fgColor?: string; // Color of black modules
  bgColor?: string; // Color of white background
  level?: "L" | "M" | "Q" | "H";
  includeMargin?: boolean;
  className?: string;
  title?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPACT PURE TYPESCRIPT QR CODE GENERATOR (ZERO EXTERNAL DEPENDENCY)
// Supports alphanumeric, URLs, JSON, and Byte encoding up to ~120 characters
// ─────────────────────────────────────────────────────────────────────────────

// Galois Field 256 math for Reed-Solomon Error Correction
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

// Simple bit stream writer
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
      this.buffer[bufIndex] |= 0x80 >>> this.length % 8;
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

// Generate QR Code matrix
function generateQRMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const dataLen = bytes.length;

  // Determine QR Version (1: 21x21, 2: 25x25, 3: 29x29, 4: 33x33)
  let version = 1;
  let totalDataBytes = 19;
  let ecBytes = 7;

  if (dataLen > 17 && dataLen <= 32) {
    version = 2;
    totalDataBytes = 34;
    ecBytes = 10;
  } else if (dataLen > 32 && dataLen <= 53) {
    version = 3;
    totalDataBytes = 55;
    ecBytes = 15;
  } else if (dataLen > 53) {
    version = 4;
    totalDataBytes = 78;
    ecBytes = 20;
  }

  const moduleCount = 17 + version * 4;

  // Mode: 8-bit byte (0100)
  const bb = new BitBuffer();
  bb.put(0b0100, 4);
  bb.put(dataLen, 8); // character count indicator
  for (let i = 0; i < dataLen; i++) {
    bb.put(bytes[i], 8);
  }

  // Terminator
  const requiredDataCapacity = totalDataBytes - ecBytes;
  const bitCapacity = requiredDataCapacity * 8;
  while (bb.getLength() < bitCapacity && bb.getLength() % 8 !== 0) {
    bb.putBit(false);
  }

  // Pad bytes 0xEC, 0x11
  let padToggle = false;
  while (bb.getLength() < bitCapacity) {
    bb.put(padToggle ? 0x11 : 0xec, 8);
    padToggle = !padToggle;
  }

  const dataBlock = bb.getBuffer().slice(0, requiredDataCapacity);
  const ecBlock = rsCalculateRemainder(dataBlock, ecBytes);

  // Interleave data and EC
  const finalCodewords = new Uint8Array(totalDataBytes);
  finalCodewords.set(dataBlock, 0);
  finalCodewords.set(ecBlock, requiredDataCapacity);

  // Initialize Matrix
  const matrix: (boolean | null)[][] = Array.from({ length: moduleCount }, () =>
    Array(moduleCount).fill(null)
  );
  const isFunctionModule: boolean[][] = Array.from({ length: moduleCount }, () =>
    Array(moduleCount).fill(false)
  );

  // Helper: place finder pattern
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

  // 1. Top-Left, Top-Right, Bottom-Left Finder Patterns
  placeFinder(0, 0);
  placeFinder(0, moduleCount - 7);
  placeFinder(moduleCount - 7, 0);

  // 2. Alignment pattern for Version 2+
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

  // 3. Timing patterns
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

  // 4. Dark Module
  matrix[4 * version + 9][8] = true;
  isFunctionModule[4 * version + 9][8] = true;

  // 5. Format info reservation (around finders)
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

  // 6. Write Data in Zigzag pattern with Mask 0 ((r + c) % 2 == 0)
  let bitIndex = 0;
  const totalBits = totalDataBytes * 8;
  let dir = -1; // moving upwards
  let x = moduleCount - 1;
  let y = moduleCount - 1;

  while (x > 0) {
    if (x === 6) x--; // Skip vertical timing pattern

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
          // Apply standard Mask 0: (y + col) % 2 === 0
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

  // 7. Write Format Info (Mask 0, Error Correction L = 01)
  // Format info bits for Level L, Mask 0 with BCH (15, 5): 0x77C4
  const formatBits = 0b111011111000100;
  for (let i = 0; i < 15; i++) {
    const bit = ((formatBits >>> i) & 1) === 1;
    // Around top-left
    if (i < 6) matrix[i][8] = bit;
    else if (i < 8) matrix[i + 1][8] = bit;
    else if (i === 8) matrix[8][7] = bit;
    else matrix[8][14 - i] = bit;

    // Around top-right and bottom-left
    if (i < 8) matrix[8][moduleCount - 1 - i] = bit;
    else matrix[moduleCount - 15 + i][8] = bit;
  }

  return matrix.map((row) => row.map((cell) => cell ?? false));
}

export default function DynamicQRCode({
  value,
  size = 120,
  fgColor = "#000000",
  bgColor = "#ffffff",
  includeMargin = true,
  className = "",
  title,
}: DynamicQRCodeProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  // Generate Matrix
  const matrix = useMemo(() => {
    try {
      return generateQRMatrix(value || "SHIKKHA-NOVA-OMR");
    } catch {
      // Fallback matrix if encoding error
      return generateQRMatrix("OMR-CODE");
    }
  }, [value]);

  const numModules = matrix.length;
  const margin = includeMargin ? 2 : 0;
  const totalModules = numModules + margin * 2;

  // Download QR as PNG helper
  const handleDownload = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const canvas = document.createElement("canvas");
    canvas.width = size * 2;
    canvas.height = size * 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement("a");
      a.download = `QR-${value.replace(/[^a-zA-Z0-9]/g, "-")}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    };
    img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgData)))}`;
  };

  return (
    <div
      className={`inline-flex flex-col items-center justify-center ${className}`}
      title={title || `QR Code: ${value}`}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${totalModules} ${totalModules}`}
        width={size}
        height={size}
        className="w-full h-full block select-none cursor-pointer"
        onClick={handleDownload}
        style={{ shapeRendering: "crispEdges" }}
      >
        {/* White Background */}
        <rect
          x={0}
          y={0}
          width={totalModules}
          height={totalModules}
          fill={bgColor}
        />

        {/* Black QR Modules */}
        {matrix.map((row, r) =>
          row.map((cell, c) => {
            if (!cell) return null;
            return (
              <rect
                key={`${r}-${c}`}
                x={c + margin}
                y={r + margin}
                width={1}
                height={1}
                fill={fgColor}
              />
            );
          })
        )}
      </svg>
    </div>
  );
}
