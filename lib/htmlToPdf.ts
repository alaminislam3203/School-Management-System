/**
 * Renders a self-contained HTML document into a TRUE vector PDF using headless Chrome.
 * - Text stays real text (selectable / copyable), Bengali conjuncts shaped perfectly by Chrome
 * - Lines, borders & QR code (SVG) stay crisp vector at any zoom (HD)
 *
 * Production (Vercel / Linux serverless): uses @sparticuz/chromium
 * Local development: uses installed Google Chrome / Microsoft Edge (or CHROME_EXECUTABLE_PATH)
 */

const LOCAL_CHROME_CANDIDATES = [
  process.env.CHROME_EXECUTABLE_PATH || "",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium-browser",
  "/usr/bin/chromium",
].filter(Boolean);

const ALLOWED_REMOTE_HOSTS = [
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "res.cloudinary.com",
];

const runtimeImport = new Function("pkg", "return import(pkg)") as (
  pkg: string
) => Promise<any>;

async function resolveLaunchOptions(): Promise<any> {
  const isCloudflareWorkers =
    typeof navigator !== "undefined" &&
    navigator.userAgent === "Cloudflare-Workers";
  if (isCloudflareWorkers) {
    throw new Error(
      "Cloudflare Workers-এ সার্ভার-সাইড Chrome PDF রেন্ডারিং সাপোর্টেড নয়; অনুগ্রহ করে ব্রাউজার প্রিন্ট (Save as PDF) ব্যবহার করুন।"
    );
  }

  const isServerless =
    !!process.env.VERCEL ||
    !!process.env.AWS_LAMBDA_FUNCTION_NAME ||
    (process.env.NODE_ENV === "production" && process.platform === "linux");

  if (isServerless) {
    const chromiumMod: any = await runtimeImport("@sparticuz/chromium");
    const chromium = chromiumMod.default || chromiumMod;
    return {
      args: chromium.args,
      defaultViewport: { width: 1240, height: 1754 },
      executablePath: await chromium.executablePath(),
      headless: true,
    };
  }

  const fs = await import("fs");
  const executablePath = LOCAL_CHROME_CANDIDATES.find((p) => {
    try {
      return fs.existsSync(p);
    } catch {
      return false;
    }
  });

  if (!executablePath) {
    throw new Error(
      "Chrome/Edge not found locally. Set CHROME_EXECUTABLE_PATH in .env"
    );
  }

  return {
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--font-render-hinting=none"],
    defaultViewport: { width: 1240, height: 1754 },
  };
}

export async function renderHtmlToPdf(
  html: string,
  options: { paperSize?: string; siteOrigin?: string } = {}
): Promise<Buffer> {
  const puppeteerMod: any = await runtimeImport("puppeteer-core");
  const puppeteer = puppeteerMod.default || puppeteerMod;

  const launchOptions = await resolveLaunchOptions();
  const browser = await puppeteer.launch(launchOptions);

  let siteHost = "";
  try {
    siteHost = options.siteOrigin ? new URL(options.siteOrigin).host : "";
  } catch {}

  try {
    const page = await browser.newPage();

    // Safety: never execute stored scripts, only load fonts/styles/images from trusted hosts
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on("request", (req: any) => {
      const url: string = req.url();
      if (url.startsWith("data:") || url === "about:blank") {
        req.continue();
        return;
      }
      try {
        const u = new URL(url);
        const okProtocol = u.protocol === "https:" || u.protocol === "http:";
        const okHost =
          (siteHost && u.host === siteHost) ||
          ALLOWED_REMOTE_HOSTS.includes(u.hostname);
        const okType = ["stylesheet", "font", "image", "document"].includes(
          req.resourceType()
        );
        if (okProtocol && okHost && okType) {
          req.continue();
          return;
        }
      } catch {}
      req.abort();
    });

    await page.setContent(html, { waitUntil: "networkidle0", timeout: 25000 });
    await page.emulateMediaType("print");
    try {
      await page.evaluateHandle("document.fonts.ready");
    } catch {}

    const format = (options.paperSize || "A4") as any;
    const pdf = await page.pdf({
      format,
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "8mm", bottom: "8mm", left: "8mm", right: "8mm" },
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close().catch(() => {});
  }
}
