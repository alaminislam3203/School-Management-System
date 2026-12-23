/**
 * Rock-solid print helper using a hidden <iframe>.
 * - Never blocked by browser popup blockers (even inside async/setTimeout).
 * - Completely isolated from AppLayout / overflow-x-clip / Navbar / Footer.
 * - Waits for stylesheets and images (with a safe timeout) before calling print().
 */
export function printPrintableArea(
  elementId = "printableArea",
  title = "নীলফামারী ক্যাডেট একাডেমি - ডকুমেন্ট প্রিন্ট",
  orientation: "portrait" | "landscape" = "portrait"
) {
  if (typeof window === "undefined") return;

  const el = document.getElementById(elementId);
  if (!el) {
    window.print();
    return;
  }

  // Remove any leftover print iframe
  const oldFrame = document.getElementById("__nca_print_frame");
  if (oldFrame) oldFrame.remove();

  const iframe = document.createElement("iframe");
  iframe.id = "__nca_print_frame";
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    iframe.remove();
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

  const htmlClass = document.documentElement.className || "";
  const htmlStyle = document.documentElement.getAttribute("style") || "";

  doc.open();
  doc.write(`<!DOCTYPE html>
<html lang="bn" class="${htmlClass.replace(/"/g, "&quot;")}" style="${htmlStyle.replace(/"/g, "&quot;")}">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  ${styles}
  <style>
    @page { size: A4 ${orientation}; margin: ${orientation === "landscape" ? "7mm" : "10mm 12mm"}; }
    html, body {
      background: #ffffff !important;
      color: #0f172a !important;
      margin: 0 !important;
      padding: 8px !important;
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
</body>
</html>`);
  doc.close();

  let printed = false;
  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    try {
      win.focus();
      win.print();
    } catch {
      window.print();
    }
    // Clean up iframe after printing finishes
    setTimeout(() => {
      const f = document.getElementById("__nca_print_frame");
      if (f) f.remove();
    }, 60000);
  };

  // Wait for stylesheets & images in iframe, with a max 900ms safety timeout
  const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));
  const imgs = Array.from(doc.querySelectorAll("img"));
  const waitItems: Promise<void>[] = [
    ...links.map(
      (link) =>
        new Promise<void>((resolve) => {
          link.addEventListener("load", () => resolve(), { once: true });
          link.addEventListener("error", () => resolve(), { once: true });
        })
    ),
    ...imgs.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          })
    ),
  ];

  Promise.race([
    Promise.all(waitItems).then(
      () => new Promise<void>((r) => setTimeout(r, 150))
    ),
    new Promise<void>((r) => setTimeout(r, 900)),
  ]).then(triggerPrint);
}
