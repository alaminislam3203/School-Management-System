import { NextResponse } from "next/server";

const SHOP_URL = (
  process.env.NEXT_PUBLIC_SHOP_URL || "https://shop.shikkhanova.com"
).replace(/\/$/, "");
const COMPANY_ID =
  process.env.NEXT_PUBLIC_SHOP_COMPANY_ID || "COMP-000001";

export const revalidate = 60;

async function fetchJson(url: string) {
  const res = await fetch(url, {
    next: { revalidate: 60 },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function GET() {
  try {
    const trendingUrl = `${SHOP_URL}/api/backend/products/trending?days=30&limit=10&companyId=${encodeURIComponent(
      COMPANY_ID,
    )}`;
    const trendingPayload = await fetchJson(trendingUrl);
    let list = Array.isArray(trendingPayload?.data)
      ? trendingPayload.data
      : Array.isArray(trendingPayload)
        ? trendingPayload
        : [];

    if (list.length === 0) {
      const publicUrl = `${SHOP_URL}/api/backend/products/public?limit=10&companyId=${encodeURIComponent(
        COMPANY_ID,
      )}`;
      const publicPayload = await fetchJson(publicUrl);
      list = Array.isArray(publicPayload?.data)
        ? publicPayload.data
        : Array.isArray(publicPayload)
          ? publicPayload
          : [];
    }

    return NextResponse.json(
      { products: list.slice(0, 10), shopUrl: SHOP_URL },
      { status: 200 },
    );
  } catch (err) {
    console.error("[/api/shop/trending] error:", err);
    return NextResponse.json(
      { products: [], shopUrl: SHOP_URL },
      { status: 200 },
    );
  }
}
