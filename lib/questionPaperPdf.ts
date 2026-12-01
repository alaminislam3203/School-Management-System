"use client";

/**
 * Client helpers for producing ORIGINAL (vector, copyable-text, HD) question paper PDFs.
 * The exact on-screen paper DOM (incl. QR code SVG) is serialized into a self-contained
 * HTML document. That document is then:
 *   1) rendered server-side by headless Chrome  -> real PDF file auto-download  (/api/q/<id>)
 *   2) or printed natively by the browser       -> "Save as PDF" (also real vector text)
 * No screenshots / canvas images are used anywhere.
 */

const GOOGLE_FONTS_LINK =
  "https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;600;700&family=Hind+Siliguri:wght@400;600;700&family=Tiro+Bangla:ital@0;1&family=Noto+Serif+Bengali:wght@400;600;700&family=Inter:wght@400;600;700&display=swap";

function absolutizeCssUrls(cssText: string, baseHref: string): string {
  return cssText.replace(
    /url\(\s*(['"]?)([^'")]+)\1\s*\)/g,
    (match, quote: string, rawUrl: string) => {
      const url = rawUrl.trim();
      if (/^(data:|https?:|blob:|#)/i.test(url)) return match;
      try {
        return `url("${new URL(url, baseHref).href}")`;
      } catch {
        return match;
      }
    }
  );
}

/** Collects every same-origin CSS rule (Tailwind, next/font, styled-jsx) as inline text */
export function collectInlineCss(): { css: string; externalLinks: string[] } {
  const parts: string[] = [];
  const externalLinks: string[] = [];

  Array.from(document.styleSheets).forEach((sheet) => {
    const sheetHref = (sheet as CSSStyleSheet).href || window.location.href;
    try {
      const rules = (sheet as CSSStyleSheet).cssRules;
      if (!rules) return;
      let text = "";
      for (let i = 0; i < rules.length; i++) {
        text += rules[i].cssText + "\n";
      }
      parts.push(absolutizeCssUrls(text, sheetHref));
    } catch {
      // Cross-origin stylesheet (e.g. Google Fonts) -> keep as <link>
      if ((sheet as CSSStyleSheet).href) {
        externalLinks.push((sheet as CSSStyleSheet).href as string);
      }
    }
  });

  return { css: parts.join("\n"), externalLinks };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Builds a self-contained, print-ready HTML document from the live paper element */
export function buildPrintHtmlDocument(
  paperEl: HTMLElement,
  opts: { title: string; paperSize: string }
): string {
  const cloned = paperEl.cloneNode(true) as HTMLElement;
  cloned.style.margin = "0 auto";
  cloned.style.boxShadow = "none";
  cloned.style.border = "none";
  cloned.style.maxWidth = "100%";
  cloned.style.width = "100%";
  cloned.style.minHeight = "auto";

  // Remove edit-only controls & editing attributes
  cloned.querySelectorAll("button, .no-print").forEach((el) => el.remove());
  cloned.querySelectorAll("[contenteditable]").forEach((el) =>
    el.removeAttribute("contenteditable")
  );

  const { css, externalLinks } = collectInlineCss();
  const links = Array.from(new Set([GOOGLE_FONTS_LINK, ...externalLinks]))
    .map((href) => `<link rel="stylesheet" href="${escapeHtml(href)}" />`)
    .join("\n");

  const origin = window.location.origin;
  const paperSize = opts.paperSize || "A4";

  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<base href="${escapeHtml(origin)}/" />
<title>${escapeHtml(opts.title)}</title>
${links}
<style>${css}</style>
<style>
  @page { size: ${paperSize} portrait; margin: 8mm; }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    color: #0f172a !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  body, body > *, body * { visibility: visible !important; }
  .no-print { display: none !important; visibility: hidden !important; }
  [data-qr-header-box="true"],
  [data-qr-header-box="true"] * {
    display: flex !important;
    visibility: visible !important;
    opacity: 1 !important;
  }
  svg {
    max-width: none !important;
    shape-rendering: crispEdges !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  @media print {
    body, body > *, body * { visibility: visible !important; }
    .no-print { display: none !important; visibility: hidden !important; }
  }
  #exam-paper-container {
    position: static !important;
    left: auto !important;
    top: auto !important;
    width: 100% !important;
    max-width: 100% !important;
    box-shadow: none !important;
    border: none !important;
    margin: 0 !important;
    min-height: auto !important;
    background: #ffffff !important;
  }
  svg { shape-rendering: crispEdges; }
</style>
</head>
<body>
${cloned.outerHTML}
</body>
</html>`;
}

/** Native browser print of an HTML document (Save as PDF keeps real vector text) */
export function nativePrintHtml(html: string): Promise<void> {
  return new Promise((resolve) => {
    const existing = document.getElementById("sn-question-print-frame");
    if (existing) existing.remove();

    const iframe = document.createElement("iframe");
    iframe.id = "sn-question-print-frame";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      iframe.remove();
      window.print();
      resolve();
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    const triggerPrint = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.print();
      }
      setTimeout(() => {
        iframe.remove();
        resolve();
      }, 1500);
    };

    const fontsReady = iframe.contentWindow?.document.fonts?.ready;
    if (fontsReady) {
      fontsReady
        .then(() => setTimeout(triggerPrint, 350))
        .catch(() => setTimeout(triggerPrint, 600));
    } else {
      setTimeout(triggerPrint, 700);
    }
  });
}

/** Triggers a real file download from a same-origin URL */
export function triggerUrlDownload(url: string, fileName?: string) {
  const a = document.createElement("a");
  a.href = url;
  if (fileName) a.download = fileName;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 2000);
}

/** Triggers download of an in-memory Blob */
export function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  triggerUrlDownload(url, fileName.endsWith(".pdf") ? fileName : `${fileName}.pdf`);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
