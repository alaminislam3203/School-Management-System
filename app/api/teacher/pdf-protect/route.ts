import { NextResponse } from "next/server";
import { encryptPdfBufferRc4128 } from "@/lib/pdfEncrypt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const password = String(form.get("password") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "পিডিএফ ফাইল পাওয়া যায়নি" },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { error: "পাসওয়ার্ড প্রদান করুন" },
        { status: 400 }
      );
    }

    const inputBuf = Buffer.from(await file.arrayBuffer());
    const encryptedBuf = encryptPdfBufferRc4128(inputBuf, password);

    const safeName =
      file.name.replace(/\.pdf$/i, "").replace(/[^\x20-\x7E]/g, "") ||
      "protected";

    return new NextResponse(new Uint8Array(encryptedBuf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(encryptedBuf.length),
        "Content-Disposition": `attachment; filename="${safeName}-protected.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: any) {
    console.error("[/api/teacher/pdf-protect POST] error:", err);
    return NextResponse.json(
      { error: err?.message || "PDF এনক্রিপ্ট করতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}
