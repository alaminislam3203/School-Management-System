"use client";

import type {
  PublicQuestionPaperSnapshot,
  PublicQuestionItem,
} from "@/app/api/public/question-pdf/route";

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const OPTION_LETTERS = ["ক", "খ", "গ", "ঘ", "ঙ", "চ"];
const ROMAN_NUMS = ["i", "ii", "iii", "iv", "v"];

function toBn(num: number | string): string {
  return String(num)
    .split("")
    .map((ch) => {
      const n = parseInt(ch, 10);
      return Number.isNaN(n) ? ch : BANGLA_DIGITS[n];
    })
    .join("");
}

function formatOptionLabel(idx: number, style: number): string {
  const l = OPTION_LETTERS[idx] || String(idx + 1);
  switch (style) {
    case 0:
      return `○ ${l}`;
    case 2:
      return `. ${l}`;
    case 3:
      return `${l})`;
    case 1:
    default:
      return `(${l})`;
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = (text || "").split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    if (current) lines.push(current);
  }

  return lines.length > 0 ? lines : [""];
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1] || "";
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Pure zero-dependency ISO 32000-1 (PDF 1.4) multi-page binary writer.
 * Embeds each A4 JPEG page at exact 595.28 x 841.89 pt dimensions.
 */
function buildMultiPagePdfFromJpegs(
  pages: { bytes: Uint8Array; width: number; height: number }[]
): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let byteLength = 0;

  const pushStr = (s: string) => {
    const arr = encoder.encode(s);
    chunks.push(arr);
    byteLength += arr.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    byteLength += b.length;
  };

  // PDF Header + binary marker
  pushStr("%PDF-1.4\n");
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const pageCount = pages.length;
  // Objects:
  // 1 = Catalog
  // 2 = Pages
  // For page i (0..pageCount-1):
  //   pageObj = 3 + i * 3
  //   contentObj = 4 + i * 3
  //   imageObj = 5 + i * 3
  const totalObjects = 2 + pageCount * 3;
  const offsets: number[] = new Array(totalObjects + 1).fill(0);

  // Object 1: Catalog
  offsets[1] = byteLength;
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  // Object 2: Pages
  offsets[2] = byteLength;
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  pushStr(
    `2 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>\nendobj\n`
  );

  // Page + Content + Image objects
  for (let i = 0; i < pageCount; i++) {
    const pageObj = 3 + i * 3;
    const contentObj = 4 + i * 3;
    const imageObj = 5 + i * 3;
    const { bytes, width, height } = pages[i];

    // Page object (A4: 595.28 x 841.89 pt)
    offsets[pageObj] = byteLength;
    pushStr(
      `${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imageObj} 0 R >> >> /Contents ${contentObj} 0 R >>\nendobj\n`
    );

    // Content stream drawing full-page image
    const streamCmd = "q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n";
    const streamBytes = encoder.encode(streamCmd);
    offsets[contentObj] = byteLength;
    pushStr(
      `${contentObj} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`
    );
    pushBytes(streamBytes);
    pushStr("endstream\nendobj\n");

    // JPEG Image XObject
    offsets[imageObj] = byteLength;
    pushStr(
      `${imageObj} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`
    );
    pushBytes(bytes);
    pushStr("\nendstream\nendobj\n");
  }

  // XRef table
  const xrefOffset = byteLength;
  pushStr(`xref\n0 ${totalObjects + 1}\n`);
  pushStr("0000000000 65535 f \n");
  for (let objId = 1; objId <= totalObjects; objId++) {
    const offStr = String(offsets[objId]).padStart(10, "0");
    pushStr(`${offStr} 00000 n \n`);
  }

  // Trailer
  pushStr(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  // Merge all chunks into a single Uint8Array
  const output = new Uint8Array(byteLength);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

const PAGE_W = 1240; // A4 at 150 DPI
const PAGE_H = 1754;
const MARGIN_X = 64;
const MARGIN_TOP = 64;
const MARGIN_BOTTOM = 72;
const FONT_FAMILY =
  '"Hind Siliguri", "Anek Bangla", "Noto Sans Bengali", "SolaimanLipi", "Kalpurush", sans-serif';

interface MeasuredQuestion {
  item: PublicQuestionItem;
  index: number;
  contextLines: string[];
  qLines: string[];
  romanLines: string[][];
  optLines: string[][];
  useTwoOptCols: boolean;
  totalHeight: number;
}

function measureQuestion(
  ctx: CanvasRenderingContext2D,
  item: PublicQuestionItem,
  index: number,
  colWidth: number,
  optionStyle: number
): MeasuredQuestion {
  const qFontSize = 20;
  const optFontSize = 19;
  const lineH = 29;
  const optLineH = 27;

  let totalH = 0;

  // Context (উদ্দীপক)
  let contextLines: string[] = [];
  if (item.context && item.context.trim()) {
    ctx.font = `italic 400 ${qFontSize - 1}px ${FONT_FAMILY}`;
    contextLines = wrapTextLines(ctx, item.context.trim(), colWidth - 16);
    totalH += contextLines.length * (lineH - 2) + 8;
  }

  // Main question text
  ctx.font = `600 ${qFontSize}px ${FONT_FAMILY}`;
  const prefix = `${toBn(index + 1)}। `;
  const boardSuffix = item.boardInfo ? ` [${item.boardInfo}]` : "";
  const qLines = wrapTextLines(
    ctx,
    `${prefix}${item.q || ""}${boardSuffix}`,
    colWidth
  );
  totalH += qLines.length * lineH + 4;

  // Roman points (i, ii, iii)
  const romanLines: string[][] = [];
  if (Array.isArray(item.romanPoints) && item.romanPoints.length > 0) {
    ctx.font = `400 ${optFontSize}px ${FONT_FAMILY}`;
    for (let r = 0; r < item.romanPoints.length; r++) {
      const rText = `${ROMAN_NUMS[r] || r + 1}. ${item.romanPoints[r]}`;
      const lines = wrapTextLines(ctx, rText, colWidth - 28);
      romanLines.push(lines);
      totalH += lines.length * optLineH;
    }
    totalH += 4;
  }

  // Options
  const opts = Array.isArray(item.opts) ? item.opts : [];
  ctx.font = `400 ${optFontSize}px ${FONT_FAMILY}`;
  const halfCol = (colWidth - 28) / 2;

  let canTwoCol = opts.length === 4;
  if (canTwoCol) {
    for (let o = 0; o < opts.length; o++) {
      const label = formatOptionLabel(o, optionStyle);
      const w = ctx.measureText(`${label} ${opts[o]}`).width;
      if (w > halfCol - 6) {
        canTwoCol = false;
        break;
      }
    }
  }

  const optLines: string[][] = [];
  if (canTwoCol) {
    for (let o = 0; o < opts.length; o++) {
      const label = formatOptionLabel(o, optionStyle);
      optLines.push([`${label} ${opts[o]}`]);
    }
    totalH += 2 * optLineH + 6;
  } else {
    for (let o = 0; o < opts.length; o++) {
      const label = formatOptionLabel(o, optionStyle);
      const lines = wrapTextLines(
        ctx,
        `${label} ${opts[o]}`,
        colWidth - 22
      );
      optLines.push(lines);
      totalH += lines.length * optLineH;
    }
    totalH += 6;
  }

  totalH += 14; // Bottom breathing room between questions

  return {
    item,
    index,
    contextLines,
    qLines,
    romanLines,
    optLines,
    useTwoOptCols: canTwoCol,
    totalHeight: totalH,
  };
}

function drawQuestion(
  ctx: CanvasRenderingContext2D,
  mq: MeasuredQuestion,
  x: number,
  y: number,
  colWidth: number,
  showAnswerHighlight: boolean
) {
  const qFontSize = 20;
  const optFontSize = 19;
  const lineH = 29;
  const optLineH = 27;

  let curY = y;

  // Context
  if (mq.contextLines.length > 0) {
    ctx.fillStyle = "#334155";
    ctx.font = `italic 400 ${qFontSize - 1}px ${FONT_FAMILY}`;
    // Subtle left accent line for stem
    const blockH = mq.contextLines.length * (lineH - 2);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(x, curY - 18, 3, blockH);
    ctx.fillStyle = "#334155";
    for (const line of mq.contextLines) {
      ctx.fillText(line, x + 12, curY);
      curY += lineH - 2;
    }
    curY += 8;
  }

  // Question
  ctx.fillStyle = "#0f172a";
  ctx.font = `600 ${qFontSize}px ${FONT_FAMILY}`;
  for (const line of mq.qLines) {
    ctx.fillText(line, x, curY);
    curY += lineH;
  }
  curY += 4;

  // Roman points
  if (mq.romanLines.length > 0) {
    ctx.fillStyle = "#1e293b";
    ctx.font = `400 ${optFontSize}px ${FONT_FAMILY}`;
    for (const rLines of mq.romanLines) {
      for (const line of rLines) {
        ctx.fillText(line, x + 22, curY);
        curY += optLineH;
      }
    }
    curY += 4;
  }

  // Options
  ctx.font = `400 ${optFontSize}px ${FONT_FAMILY}`;
  if (mq.useTwoOptCols && mq.optLines.length === 4) {
    const halfW = (colWidth - 16) / 2;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const oIdx = row * 2 + col;
        const isAns = showAnswerHighlight && mq.item.ans === oIdx;
        ctx.fillStyle = isAns ? "#047857" : "#1e293b";
        ctx.font = isAns
          ? `700 ${optFontSize}px ${FONT_FAMILY}`
          : `400 ${optFontSize}px ${FONT_FAMILY}`;
        const text = `${mq.optLines[oIdx][0]}${isAns ? " ✓" : ""}`;
        ctx.fillText(text, x + 14 + col * halfW, curY);
      }
      curY += optLineH;
    }
  } else {
    for (let oIdx = 0; oIdx < mq.optLines.length; oIdx++) {
      const isAns = showAnswerHighlight && mq.item.ans === oIdx;
      ctx.fillStyle = isAns ? "#047857" : "#1e293b";
      ctx.font = isAns
        ? `700 ${optFontSize}px ${FONT_FAMILY}`
        : `400 ${optFontSize}px ${FONT_FAMILY}`;
      for (let lIdx = 0; lIdx < mq.optLines[oIdx].length; lIdx++) {
        const suffix =
          isAns && lIdx === mq.optLines[oIdx].length - 1 ? " ✓" : "";
        ctx.fillText(
          `${mq.optLines[oIdx][lIdx]}${suffix}`,
          x + 16,
          curY
        );
        curY += optLineH;
      }
    }
  }
}

function createBlankPage(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  ctx.textBaseline = "alphabetic";
  return { canvas, ctx };
}

function drawHeaderOnPage1(
  ctx: CanvasRenderingContext2D,
  paper: PublicQuestionPaperSnapshot
): number {
  const contentW = PAGE_W - MARGIN_X * 2;
  const centerX = PAGE_W / 2;
  let y = MARGIN_TOP + 22;

  ctx.textAlign = "center";

  // Top-right Set Code & Marks Box
  let rightBoxBottom = MARGIN_TOP;
  if (paper.showSetCode) {
    ctx.save();
    ctx.textAlign = "right";
    ctx.font = `700 18px ${FONT_FAMILY}`;
    ctx.fillStyle = "#0f172a";
    const boxW = 38;
    const boxH = 30;
    const boxX = PAGE_W - MARGIN_X - boxW;
    const boxY = MARGIN_TOP - 4;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.textAlign = "center";
    ctx.fillText(paper.setCode || "ক", boxX + boxW / 2, boxY + 21);
    ctx.textAlign = "right";
    ctx.fillText("সেট কোড:", boxX - 8, boxY + 21);
    rightBoxBottom = boxY + boxH + 8;
    ctx.restore();
  }

  if (paper.showMarksBox) {
    ctx.save();
    const mW = 128;
    const mH = 58;
    const mX = PAGE_W - MARGIN_X - mW;
    const mY = rightBoxBottom + 4;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(mX, mY, mW, 24);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.strokeRect(mX, mY, mW, mH);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 15px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("প্রাপ্ত নম্বর", mX + mW / 2, mY + 17);
    ctx.restore();
  }

  // Institution Name
  if (paper.institutionName && paper.institutionName !== "প্রধান প্রতিষ্ঠান") {
    const titleSize = Math.min(36, Math.max(24, (paper.headerFontSize || 19) * 1.55));
    ctx.fillStyle = paper.institutionColor || "#0f172a";
    ctx.font = `800 ${titleSize}px ${FONT_FAMILY}`;
    ctx.fillText(paper.institutionName, centerX, y);
    y += titleSize + 8;
  }

  // Address
  if (paper.addressText && paper.addressText.trim()) {
    ctx.fillStyle = "#475569";
    ctx.font = `400 17px ${FONT_FAMILY}`;
    ctx.fillText(paper.addressText.trim(), centerX, y);
    y += 24;
  }

  // Exam Name
  if (paper.showExamName && paper.examName) {
    ctx.fillStyle = "#1e293b";
    ctx.font = `700 22px ${FONT_FAMILY}`;
    ctx.fillText(paper.examName, centerX, y);
    y += 28;
  }

  // Class
  if (paper.showClassName && paper.className) {
    ctx.fillStyle = "#0f172a";
    ctx.font = `700 20px ${FONT_FAMILY}`;
    ctx.fillText(paper.className, centerX, y);
    y += 26;
  }

  // Subject
  if (paper.showSubjectName && paper.subject) {
    ctx.fillStyle = "#0f172a";
    ctx.font = `700 20px ${FONT_FAMILY}`;
    ctx.fillText(paper.subject, centerX, y);
    y += 26;
  }

  // Chapter
  if (paper.showChapterName && paper.chapter) {
    ctx.fillStyle = "#475569";
    ctx.font = `italic 500 17px ${FONT_FAMILY}`;
    ctx.fillText(`অধ্যায়: ${paper.chapter}`, centerX, y);
    y += 24;
  }

  y = Math.max(y + 10, rightBoxBottom + 24);

  // Time & Full Marks row
  ctx.font = `700 19px ${FONT_FAMILY}`;
  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "left";
  ctx.fillText(
    `সময়— ${toBn(paper.timeMinutes || paper.questions.length)} মিনিট`,
    MARGIN_X,
    y
  );
  ctx.textAlign = "right";
  ctx.fillText(`পূর্ণমান— ${toBn(paper.questions.length)}`, PAGE_W - MARGIN_X, y);
  y += 14;

  // Divider line
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, y);
  ctx.lineTo(PAGE_W - MARGIN_X, y);
  ctx.stroke();
  y += 24;

  // Student info line if enabled
  if (paper.showStudentInfo) {
    ctx.save();
    ctx.strokeStyle = "#94a3b8";
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(MARGIN_X, y - 16, contentW, 40);
    ctx.setLineDash([]);
    ctx.textAlign = "left";
    ctx.font = `500 17px ${FONT_FAMILY}`;
    ctx.fillStyle = "#334155";
    ctx.fillText(
      "নাম: .............................................   রোল: .................   শ্রেণি: .................   শাখা: ..........",
      MARGIN_X + 14,
      y + 10
    );
    ctx.restore();
    y += 42;
  }

  // Instructions
  if (paper.showInstructions) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#1e293b";
    ctx.font = `400 16px ${FONT_FAMILY}`;
    const note =
      "দ্রষ্টব্য: সরবরাহকৃত বহুনির্বাচনি অভীক্ষার উত্তরপত্রে প্রশ্নের ক্রমিক নম্বরের বিপরীতে প্রদত্ত বর্ণসম্বলিত বৃত্তসমূহ হতে সঠিক উত্তরের বৃত্তটি (●) বল পয়েন্ট কলম দ্বারা সম্পূর্ণ ভরাট করো। প্রতিটি প্রশ্নের মান ১।";
    const lines = wrapTextLines(ctx, note, contentW);
    for (const line of lines) {
      ctx.fillText(line, MARGIN_X, y);
      y += 22;
    }
    ctx.textAlign = "center";
    ctx.font = `700 16px ${FONT_FAMILY}`;
    ctx.fillStyle = "#0f172a";
    ctx.fillText("প্রশ্নপত্রে কোনো প্রকার দাগ/চিহ্ন দেয়া যাবে না।", centerX, y + 4);
    y += 16;

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, y);
    ctx.lineTo(PAGE_W - MARGIN_X, y);
    ctx.stroke();
    y += 26;
  }

  ctx.textAlign = "left";
  return y;
}

function drawAnswerKeySection(
  pages: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }[],
  paper: PublicQuestionPaperSnapshot,
  startY: number
) {
  const totalQ = paper.questions.length;
  const perRow = 10;
  const rowCount = Math.ceil(totalQ / perRow);
  const cellH = 34;
  const neededH = 54 + rowCount * (cellH * 2 + 10);

  let current = pages[pages.length - 1];
  let y = startY;

  if (y + neededH > PAGE_H - MARGIN_BOTTOM) {
    current = createBlankPage();
    pages.push(current);
    y = MARGIN_TOP + 24;
  }

  const { ctx } = current;
  const contentW = PAGE_W - MARGIN_X * 2;

  ctx.save();
  ctx.strokeStyle = "#94a3b8";
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, y);
  ctx.lineTo(PAGE_W - MARGIN_X, y);
  ctx.stroke();
  ctx.setLineDash([]);
  y += 30;

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = `700 20px ${FONT_FAMILY}`;
  ctx.fillText(
    `${paper.showChirbut ? "চিরকুট উত্তরপত্র" : "উত্তরপত্র"} (সেট কোড: ${paper.setCode || "ক"})`,
    PAGE_W / 2,
    y
  );
  y += 18;

  const labelW = 92;
  const cellW = (contentW - labelW) / perRow;

  for (let r = 0; r < rowCount; r++) {
    const startIdx = r * perRow;
    const slice = paper.questions.slice(startIdx, startIdx + perRow);

    // Header row (প্রশ্ন নং)
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(MARGIN_X, y, contentW, cellH);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(MARGIN_X, y, contentW, cellH * 2);

    // Horizontal divider
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, y + cellH);
    ctx.lineTo(MARGIN_X + contentW, y + cellH);
    ctx.stroke();

    // Label column
    ctx.fillStyle = "#0f172a";
    ctx.font = `700 16px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillText("প্রশ্ন নং", MARGIN_X + labelW / 2, y + 23);
    ctx.fillText("উত্তর", MARGIN_X + labelW / 2, y + cellH + 23);

    for (let c = 0; c < perRow; c++) {
      const cx = MARGIN_X + labelW + c * cellW;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx, y + cellH * 2);
      ctx.stroke();

      if (c < slice.length) {
        const qNum = startIdx + c + 1;
        const ansLetter = OPTION_LETTERS[slice[c].ans] || "ক";
        ctx.font = `600 16px ${FONT_FAMILY}`;
        ctx.fillStyle = "#334155";
        ctx.fillText(toBn(qNum), cx + cellW / 2, y + 23);

        ctx.font = `700 17px ${FONT_FAMILY}`;
        ctx.fillStyle = "#0f172a";
        ctx.fillText(ansLetter, cx + cellW / 2, y + cellH + 23);
      }
    }

    y += cellH * 2 + 10;
    if (y + cellH * 2 > PAGE_H - MARGIN_BOTTOM && r < rowCount - 1) {
      current = createBlankPage();
      pages.push(current);
      y = MARGIN_TOP + 24;
    }
  }
  ctx.restore();
}

export async function generateQuestionPaperPdfBlob(
  paper: PublicQuestionPaperSnapshot
): Promise<{ blob: Blob; fileName: string; pageCount: number }> {
  // Ensure web fonts (Hind Siliguri / Noto Sans Bengali) are ready before canvas drawing
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {}
  }

  const useTwoCols = paper.columns !== 1;
  const contentW = PAGE_W - MARGIN_X * 2;
  const colGap = 36;
  const colWidth = useTwoCols ? (contentW - colGap) / 2 : contentW;

  const pages: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }[] = [];
  const firstPage = createBlankPage();
  pages.push(firstPage);

  const page1BodyStartY = drawHeaderOnPage1(firstPage.ctx, paper);

  // Measure all questions
  const measured = paper.questions.map((item, idx) =>
    measureQuestion(
      firstPage.ctx,
      item,
      idx,
      colWidth,
      paper.optionStyle ?? 1
    )
  );

  // Flow across columns and pages
  let pageIdx = 0;
  let colIdx = 0; // 0 = left, 1 = right
  let curY = page1BodyStartY;
  let pageColTopY = page1BodyStartY;
  let maxPageY = page1BodyStartY;

  const drawVerticalDivider = (
    ctx: CanvasRenderingContext2D,
    topY: number,
    bottomY: number
  ) => {
    if (!useTwoCols || bottomY <= topY + 20) return;
    const midX = MARGIN_X + colWidth + colGap / 2;
    ctx.save();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(midX, topY - 14);
    ctx.lineTo(midX, bottomY);
    ctx.stroke();
    ctx.restore();
  };

  for (const mq of measured) {
    const limitY = PAGE_H - MARGIN_BOTTOM;

    if (curY + mq.totalHeight > limitY) {
      if (useTwoCols && colIdx === 0) {
        // Move to right column of same page
        maxPageY = Math.max(maxPageY, curY);
        colIdx = 1;
        curY = pageColTopY;
      } else {
        // Close current page divider & start new A4 page
        maxPageY = Math.max(maxPageY, curY);
        drawVerticalDivider(pages[pageIdx].ctx, pageColTopY, maxPageY);

        const nextPage = createBlankPage();
        pages.push(nextPage);
        pageIdx = pages.length - 1;
        colIdx = 0;
        pageColTopY = MARGIN_TOP + 22;
        curY = pageColTopY;
        maxPageY = pageColTopY;
      }
    }

    const colX =
      colIdx === 0 ? MARGIN_X : MARGIN_X + colWidth + colGap;

    drawQuestion(
      pages[pageIdx].ctx,
      mq,
      colX,
      curY,
      colWidth,
      Boolean(paper.showAnswerSheet)
    );

    curY += mq.totalHeight;
    maxPageY = Math.max(maxPageY, curY);
  }

  // Draw divider on final questions page
  drawVerticalDivider(pages[pageIdx].ctx, pageColTopY, maxPageY);

  // Optional Answer Sheet / Chirbut at end
  if (paper.showAnswerSheet || paper.showChirbut) {
    drawAnswerKeySection(pages, paper, maxPageY + 20);
  }

  // Add clean footer to every page
  const totalPages = pages.length;
  pages.forEach(({ ctx }, idx) => {
    ctx.save();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, PAGE_H - 46);
    ctx.lineTo(PAGE_W - MARGIN_X, PAGE_H - 46);
    ctx.stroke();

    ctx.fillStyle = "#64748b";
    ctx.font = `500 15px ${FONT_FAMILY}`;
    ctx.textAlign = "left";
    ctx.fillText(
      paper.institutionName || "শিক্ষা নোভা",
      MARGIN_X,
      PAGE_H - 24
    );
    ctx.textAlign = "right";
    ctx.fillText(
      `পৃষ্ঠা ${toBn(idx + 1)} / ${toBn(totalPages)}`,
      PAGE_W - MARGIN_X,
      PAGE_H - 24
    );
    ctx.restore();
  });

  // Encode canvases as high-quality JPEGs and assemble binary PDF
  const jpegPages = pages.map(({ canvas }) => ({
    bytes: dataUrlToUint8Array(canvas.toDataURL("image/jpeg", 0.92)),
    width: canvas.width,
    height: canvas.height,
  }));

  const pdfBytes = buildMultiPagePdfFromJpegs(jpegPages);
  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], {
    type: "application/pdf",
  });

  const safeTitle = [
    paper.institutionName,
    paper.subject,
    paper.examName,
  ]
    .filter(Boolean)
    .join("-")
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 64);

  const fileName = `${safeTitle || "shikkhanova-question-paper"}.pdf`;

  return { blob, fileName, pageCount: totalPages };
}

export function triggerPdfDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName.endsWith(".pdf") ? fileName : `${fileName}.pdf`;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 4000);
}
