/**
 * Reliable print helper for receipts, admit cards, and certificates.
 * Opens a clean standalone A4 print document with all active stylesheets
 * (resolved to absolute URLs), falling back to native window.print().
 */
export function printPrintableArea(
  elementId = "printableArea",
  title = "নীলফামারী ক্যাডেট একাডেমি - ডকুমেন্ট প্রিন্ট"
) {
  if (typeof window === "undefined") return;

  const el = document.getElementById(elementId);
  if (!el) {
    window.print();
    return;
  }

  const printWindow = window.open("", "_blank", "width=900,height=750");
  if (!printWindow) {
    window.print();
    return;
  }

  const origin = window.location.origin;
  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map((node) => {
      if (node.tagName.toLowerCase() === "link") {
        const clonedLink = node.cloneNode(true) as HTMLLinkElement;
        const href = clonedLink.getAttribute("href");
        if (href && href.startsWith("/")) {
          clonedLink.setAttribute("href", `${origin}${href}`);
        }
        return clonedLink.outerHTML;
      }
      return node.outerHTML;
    })
    .join("\n");

  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(".print\\:hidden, .no-print").forEach((n) => n.remove());
  clone.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src");
    if (src && src.startsWith("/")) {
      img.setAttribute("src", `${origin}${src}`);
    }
  });

  printWindow.document.open();
  printWindow.document.write(`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  ${styles}
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    html, body {
      background: #ffffff !important;
      color: #0f172a !important;
      margin: 0 !important;
      padding: 16px !important;
      overflow: visible !important;
      height: auto !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    #${elementId},
    #${elementId} * {
      visibility: visible !important;
    }
    #${elementId} {
      position: static !important;
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 auto !important;
      box-shadow: none !important;
    }
    .no-print, .print\\:hidden {
      display: none !important;
    }
  </style>
</head>
<body>
  ${clone.outerHTML}
  <script>
    window.onload = function() {
      setTimeout(function() {
        window.focus();
        window.print();
      }, 450);
    };
  </script>
</body>
</html>`);
  printWindow.document.close();
}
