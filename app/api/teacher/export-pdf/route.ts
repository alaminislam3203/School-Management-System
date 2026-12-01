import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { renderHtmlToPdf } from "@/lib/htmlToPdf";
import { sanitizePrintHtml } from "@/lib/publicQuestionPdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * POST /api/teacher/export-pdf
 * Renders the teacher's exact WYSIWYG question paper HTML into a TRUE vector PDF
 * (real copyable text, crisp lines, and vector SVG QR code).
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "PDF ডাউনলোড করতে অনুগ্রহ করে লগইন করুন।" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const rawHtml = typeof body?.html === "string" ? body.html : "";
    if (!rawHtml || rawHtml.length < 20) {
      return NextResponse.json(
        { success: false, error: "প্রশ্নপত্রের তথ্য পাওয়া যায়নি।" },
        { status: 400 }
      );
    }
    if (rawHtml.length > 4_000_000) {
      return NextResponse.json(
        { success: false, error: "ডকুমেন্ট আকার অনেক বড়।" },
        { status: 413 }
      );
    }

    const paperSize = ["A4", "Letter", "Legal", "A5"].includes(body?.paperSize)
      ? body.paperSize
      : "A4";
    const fileName =
      String(body?.fileName || "shikkhanova-question-paper")
        .replace(/[\\/:*?"<>|]/g, "")
        .trim()
        .slice(0, 90) || "shikkhanova-question-paper";

    const cleanHtml = sanitizePrintHtml(rawHtml);
    const pdfBuffer = await renderHtmlToPdf(cleanHtml, {
      paperSize,
      siteOrigin: new URL(req.url).origin,
    });

    const asciiName =
      fileName.replace(/[^\x20-\x7E]/g, "").replace(/\s+/g, "-") ||
      "question-paper";

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(pdfBuffer.length),
        "Content-Disposition": `attachment; filename="${asciiName}.pdf"; filename*=UTF-8''${encodeURIComponent(
          `${fileName}.pdf`
        )}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: any) {
    console.error("Error in POST /api/teacher/export-pdf:", error);
    return NextResponse.json(
      {
        success: false,
        renderUnavailable: true,
        error: "সার্ভার PDF জেনারেটর পাওয়া যায়নি।",
      },
      { status: 503 }
    );
  }
}
