import fs from "fs";
import { NextResponse } from "next/server";
import { resolveSafeFontFilePath } from "@/lib/appearanceServer";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const root = searchParams.get("root") || "root_font";
    const file = searchParams.get("file") || "";

    const resolved = resolveSafeFontFilePath(root, file);
    if (!resolved) {
      return new NextResponse("Font file not found", { status: 404 });
    }

    const buffer = fs.readFileSync(resolved.fullPath);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": resolved.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Error loading font", { status: 500 });
  }
}
