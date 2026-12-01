import { NextResponse } from "next/server";
import { renderHtmlToPdf } from "@/lib/htmlToPdf";
import {
  sanitizeShareId,
  getStoredPrintHtml,
  getCachedPdf,
  saveCachedPdf,
} from "@/lib/publicQuestionPdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/q/<id>            -> downloads the ORIGINAL vector PDF (real text, copyable, HD, QR included)
 * GET /api/q/<id>?check=1    -> prepares & caches the PDF, returns JSON status
 * GET /api/q/<id>?inline=1   -> opens the PDF in browser viewer instead of downloading
 */
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { searchParams } = new URL(req.url);
  const shareId = sanitizeShareId(params?.id || "");
  const isCheck = searchParams.get("check") === "1";

  if (!shareId) {
    return NextResponse.json(
      { success: false, error: "সঠিক প্রশ্নপত্র আইডি পাওয়া যায়নি।" },
      { status: 400 }
    );
  }

  try {
    const stored = await getStoredPrintHtml(shareId);
    if (!stored?.html) {
      return NextResponse.json(
        { success: false, error: "এই QR কোডের প্রশ্নপত্রটি খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    let pdfBuffer: Buffer | null = null;
    const cached = await getCachedPdf(shareId);
    if (cached?.base64 && cached.version === stored.version) {
      pdfBuffer = Buffer.from(cached.base64, "base64");
    } else {
      pdfBuffer = await renderHtmlToPdf(stored.html, {
        paperSize: stored.paperSize,
        siteOrigin: stored.origin,
      });
      await saveCachedPdf(shareId, {
        version: stored.version,
        base64: pdfBuffer.toString("base64"),
      });
    }

    if (isCheck) {
      return NextResponse.json({
        success: true,
        fileName: `${stored.fileName}.pdf`,
        size: pdfBuffer.length,
      });
    }

    const fileName = `${stored.fileName || "question-paper"}.pdf`;
    const asciiName =
      fileName.replace(/[^\x20-\x7E]/g, "").replace(/\s+/g, "-") ||
      "question-paper.pdf";
    const disposition = searchParams.get("inline") === "1" ? "inline" : "attachment";

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(pdfBuffer.length),
        "Content-Disposition": `${disposition}; filename="${
          asciiName.endsWith(".pdf") ? asciiName : `${asciiName}.pdf`
        }"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: any) {
    console.error("Error generating vector PDF:", error);
    return NextResponse.json(
      {
        success: false,
        renderUnavailable: true,
        error: "সার্ভারে PDF তৈরি করা যায়নি।",
      },
      { status: 503 }
    );
  }
}
