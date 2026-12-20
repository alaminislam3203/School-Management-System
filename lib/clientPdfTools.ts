"use client";

let pdfLibLoadPromise: Promise<any> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

export async function loadPdfLib(): Promise<any> {
  if (typeof window === "undefined") {
    throw new Error("PDF processing only runs in browser");
  }
  if ((window as any).PDFLib) {
    return (window as any).PDFLib;
  }
  if (!pdfLibLoadPromise) {
    pdfLibLoadPromise = (async () => {
      try {
        await loadScript(
          "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"
        );
      } catch {
        await loadScript(
          "https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js"
        );
      }
      const lib = (window as any).PDFLib;
      if (!lib) {
        pdfLibLoadPromise = null;
        throw new Error("PDF লাইব্রেরি লোড করা যায়নি");
      }
      return lib;
    })();
  }
  return pdfLibLoadPromise;
}

async function renderWatermarkPngBytes(text: string): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((-30 * Math.PI) / 180);

  // Auto-scale font size based on text length
  const fontSize = text.length > 26 ? 38 : text.length > 16 ? 48 : 58;
  ctx.font = `700 ${fontSize}px "Hind Siliguri", "SolaimanLipi", "Noto Sans Bengali", sans-serif`;
  ctx.fillStyle = "rgba(15, 44, 89, 0.22)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0);
  ctx.restore();

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("PNG export failed"))),
      "image/png"
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

export async function protectAndWatermarkPdf(
  file: File,
  options: { watermarkText: string; password?: string }
): Promise<{ blob: Blob; pageCount: number }> {
  const PDFLib = await loadPdfLib();
  const inputBytes = await file.arrayBuffer();
  const pdfDoc = await PDFLib.PDFDocument.load(inputBytes, {
    ignoreEncryption: true,
  });

  const pages = pdfDoc.getPages();
  const wmText = (options.watermarkText || "").trim();

  if (wmText) {
    const wmPngBytes = await renderWatermarkPngBytes(wmText);
    const wmImage = await pdfDoc.embedPng(wmPngBytes);

    for (const page of pages) {
      const { width, height } = page.getSize();
      const targetW = width * 0.78;
      const targetH = (wmImage.height / wmImage.width) * targetW;
      page.drawImage(wmImage, {
        x: (width - targetW) / 2,
        y: (height - targetH) / 2,
        width: targetW,
        height: targetH,
      });
    }
  }

  pdfDoc.setTitle(file.name.replace(/\.pdf$/i, ""));
  pdfDoc.setCreator(wmText || "Nilphamari Cadet Academy PDF Protect");
  pdfDoc.setProducer("Nilphamari Cadet Academy");

  const cleanPassword = (options.password || "").trim();
  const savedBytes = await pdfDoc.save({ useObjectStreams: false });
  let finalBlob = new Blob([savedBytes], { type: "application/pdf" });

  if (cleanPassword) {
    const formData = new FormData();
    formData.append(
      "file",
      new File([finalBlob], file.name || "document.pdf", {
        type: "application/pdf",
      })
    );
    formData.append("password", cleanPassword);

    const res = await fetch("/api/teacher/pdf-protect", {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "PDF পাসওয়ার্ড লক করা যায়নি");
    }
    finalBlob = await res.blob();
  }

  return {
    blob: finalBlob,
    pageCount: pages.length,
  };
}

export interface BookletSheetPlan {
  sheetNo: number;
  front: [number | null, number | null];
  back: [number | null, number | null];
}

export interface PdfMetaInfo {
  pageCount: number;
  widthPt: number;
  heightPt: number;
  detectedSize: "A5" | "A4" | "Custom";
  paddedTotal: number;
  blankPagesAdded: number;
}

function detectPaperSize(w: number, h: number): "A5" | "A4" | "Custom" {
  const minD = Math.min(w, h);
  const maxD = Math.max(w, h);
  if (Math.abs(minD - 419.53) < 22 && Math.abs(maxD - 595.28) < 22) return "A5";
  if (Math.abs(minD - 595.28) < 22 && Math.abs(maxD - 841.89) < 22) return "A4";
  return "Custom";
}

export async function inspectPdfMeta(file: File): Promise<PdfMetaInfo> {
  const PDFLib = await loadPdfLib();
  const inputBytes = await file.arrayBuffer();
  const srcDoc = await PDFLib.PDFDocument.load(inputBytes, {
    ignoreEncryption: true,
  });
  const n = srcDoc.getPageCount();
  if (n === 0) {
    throw new Error("পিডিএফ ফাইলে কোনো পৃষ্ঠা পাওয়া যায়নি");
  }
  const firstPage = srcDoc.getPage(0);
  const { width, height } = firstPage.getSize();
  const paddedTotal = Math.max(4, Math.ceil(n / 4) * 4);
  return {
    pageCount: n,
    widthPt: Math.round(width),
    heightPt: Math.round(height),
    detectedSize: detectPaperSize(width, height),
    paddedTotal,
    blankPagesAdded: paddedTotal - n,
  };
}

export async function convertPdfToBooklet(
  file: File
): Promise<{
  blob: Blob;
  originalPages: number;
  bookletSheets: number;
  blankPagesAdded: number;
  sheetPlan: BookletSheetPlan[];
}> {
  const PDFLib = await loadPdfLib();
  const inputBytes = await file.arrayBuffer();
  const srcDoc = await PDFLib.PDFDocument.load(inputBytes, {
    ignoreEncryption: true,
  });

  const n = srcDoc.getPageCount();
  if (n === 0) {
    throw new Error("পিডিএফ ফাইলে কোনো পৃষ্ঠা পাওয়া যায়নি");
  }

  const totalSlots = Math.max(4, Math.ceil(n / 4) * 4);
  const outDoc = await PDFLib.PDFDocument.create();
  const embeddedPages = await outDoc.embedPages(srcDoc.getPages());

  // A4 Landscape dimensions in points
  const SHEET_W = 841.89;
  const SHEET_H = 595.28;
  const HALF_W = SHEET_W / 2;
  const MARGIN = 14;

  const drawIntoHalf = (
    outPage: any,
    srcIdx: number,
    offsetX: number
  ) => {
    if (srcIdx < 0 || srcIdx >= n) return;
    const emb = embeddedPages[srcIdx];
    const availW = HALF_W - MARGIN * 2;
    const availH = SHEET_H - MARGIN * 2;
    const scale = Math.min(availW / emb.width, availH / emb.height);
    const drawW = emb.width * scale;
    const drawH = emb.height * scale;
    const x = offsetX + (HALF_W - drawW) / 2;
    const y = (SHEET_H - drawH) / 2;
    outPage.drawPage(emb, { x, y, width: drawW, height: drawH });
  };

  const toPageNum = (idx: number): number | null =>
    idx >= 0 && idx < n ? idx + 1 : null;

  const sheetPlan: BookletSheetPlan[] = [];

  for (let i = 0; i < totalSlots / 2; i++) {
    const outPage = outDoc.addPage([SHEET_W, SHEET_H]);
    const isFront = i % 2 === 0;
    const leftIdx = isFront ? totalSlots - 1 - i : i;
    const rightIdx = isFront ? i : totalSlots - 1 - i;

    if (isFront) {
      sheetPlan.push({
        sheetNo: Math.floor(i / 2) + 1,
        front: [toPageNum(leftIdx), toPageNum(rightIdx)],
        back: [null, null],
      });
    } else {
      sheetPlan[sheetPlan.length - 1].back = [
        toPageNum(leftIdx),
        toPageNum(rightIdx),
      ];
    }

    drawIntoHalf(outPage, leftIdx, 0);
    drawIntoHalf(outPage, rightIdx, HALF_W);

    // Subtle center fold guide line
    outPage.drawLine({
      start: { x: HALF_W, y: 12 },
      end: { x: HALF_W, y: SHEET_H - 12 },
      thickness: 0.5,
      color: PDFLib.rgb(0.82, 0.85, 0.89),
      dashArray: [4, 4],
    });
  }

  outDoc.setTitle(`${file.name.replace(/\.pdf$/i, "")} (Booklet)`);
  outDoc.setProducer("Nilphamari Cadet Academy PDF Booklet Maker");

  const savedBytes = await outDoc.save();
  return {
    blob: new Blob([savedBytes], { type: "application/pdf" }),
    originalPages: n,
    bookletSheets: totalSlots / 4,
    blankPagesAdded: totalSlots - n,
    sheetPlan,
  };
}

export function downloadPdfBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Convert multiple browser image files (JPG/PNG/WebP) into a single PDF.
 */
export async function imagesToPdf(
  files: File[],
  pageMode: "A4" | "FIT" = "A4"
): Promise<Blob> {
  const PDFLib = await loadPdfLib();
  const pdfDoc = await PDFLib.PDFDocument.create();

  for (const file of files) {
    // Normalize any image (including WebP) via canvas to JPEG for universal pdf-lib support
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error(`ছবি পড়া যায়নি: ${file.name}`));
        img.src = url;
      });

      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      const jpegBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Image encode failed"))),
          "image/jpeg",
          0.9
        );
      });
      const bytes = await jpegBlob.arrayBuffer();
      const embedded = await pdfDoc.embedJpg(bytes);

      if (pageMode === "FIT") {
        const page = pdfDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, {
          x: 0,
          y: 0,
          width: embedded.width,
          height: embedded.height,
        });
      } else {
        const A4_W = 595.28;
        const A4_H = 841.89;
        const margin = 24;
        const page = pdfDoc.addPage([A4_W, A4_H]);
        const maxW = A4_W - margin * 2;
        const maxH = A4_H - margin * 2;
        const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
        const w = embedded.width * scale;
        const h = embedded.height * scale;
        page.drawImage(embedded, {
          x: (A4_W - w) / 2,
          y: (A4_H - h) / 2,
          width: w,
          height: h,
        });
      }
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const saved = await pdfDoc.save({ useObjectStreams: true });
  return new Blob([saved], { type: "application/pdf" });
}

/**
 * Merge multiple PDF files into one combined PDF.
 */
export async function mergePdfFiles(files: File[]): Promise<Blob> {
  const PDFLib = await loadPdfLib();
  const merged = await PDFLib.PDFDocument.create();

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const src = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    for (const p of copied) {
      merged.addPage(p);
    }
  }

  const saved = await merged.save({ useObjectStreams: true });
  return new Blob([saved], { type: "application/pdf" });
}

/**
 * Compress a PDF by rebuilding cleanly with object streams & stripping metadata bloat.
 */
export async function compressPdfFile(file: File): Promise<{
  blob: Blob;
  originalBytes: number;
  compressedBytes: number;
}> {
  const PDFLib = await loadPdfLib();
  const bytes = await file.arrayBuffer();
  const src = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
  const out = await PDFLib.PDFDocument.create();
  const copied = await out.copyPages(src, src.getPageIndices());
  for (const p of copied) {
    out.addPage(p);
  }
  const saved = await out.save({
    useObjectStreams: true,
    addDefaultPage: false,
    objectsPerTick: 50,
  });
  const blob = new Blob([saved], { type: "application/pdf" });
  return {
    blob,
    originalBytes: bytes.byteLength,
    compressedBytes: blob.size,
  };
}

/**
 * Parse page range strings like "1-3, 5, 8-10" into 0-based page indices.
 */
export function parsePageRange(rangeText: string, totalPages: number): number[] {
  const result: number[] = [];
  const seen = new Set<number>();
  const parts = String(rangeText || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [aRaw, bRaw] = part.split("-").map((x) => Number.parseInt(x.trim(), 10));
      if (Number.isFinite(aRaw) && Number.isFinite(bRaw)) {
        const start = Math.max(1, Math.min(aRaw, bRaw));
        const end = Math.min(totalPages, Math.max(aRaw, bRaw));
        for (let p = start; p <= end; p++) {
          if (!seen.has(p - 1)) {
            seen.add(p - 1);
            result.push(p - 1);
          }
        }
      }
    } else {
      const num = Number.parseInt(part, 10);
      if (Number.isFinite(num) && num >= 1 && num <= totalPages && !seen.has(num - 1)) {
        seen.add(num - 1);
        result.push(num - 1);
      }
    }
  }
  return result;
}

/**
 * Split / extract specific pages from a PDF file.
 */
export async function splitPdfPages(
  file: File,
  rangeText: string
): Promise<{ blob: Blob; extractedCount: number; totalPages: number }> {
  const PDFLib = await loadPdfLib();
  const bytes = await file.arrayBuffer();
  const src = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
  const totalPages = src.getPageCount();
  const indices = parsePageRange(rangeText, totalPages);
  if (indices.length === 0) {
    throw new Error(`সঠিক পৃষ্ঠা নম্বর দিন (১ থেকে ${totalPages} এর মধ্যে)`);
  }

  const out = await PDFLib.PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  for (const p of copied) {
    out.addPage(p);
  }
  const saved = await out.save({ useObjectStreams: true });
  return {
    blob: new Blob([saved], { type: "application/pdf" }),
    extractedCount: indices.length,
    totalPages,
  };
}

let pdfJsLoadPromise: Promise<any> | null = null;

export async function loadPdfJs(): Promise<any> {
  if (typeof window === "undefined") {
    throw new Error("PDF rendering only runs in browser");
  }
  if ((window as any).pdfjsLib) {
    return (window as any).pdfjsLib;
  }
  if (!pdfJsLoadPromise) {
    pdfJsLoadPromise = (async () => {
      await loadScript(
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
      );
      const lib = (window as any).pdfjsLib;
      if (!lib) throw new Error("PDF.js could not be loaded");
      lib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      return lib;
    })();
  }
  return pdfJsLoadPromise;
}
