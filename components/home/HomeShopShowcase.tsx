"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FaArrowRight,
  FaBookOpen,
  FaCartShopping,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa6";
import { HiSparkles } from "react-icons/hi2";

const DEFAULT_SHOP_URL =
  process.env.NEXT_PUBLIC_SHOP_URL || "https://shop.shikkhanova.com";

interface ProductImage {
  url?: string;
  alt?: string;
}

interface ShopProduct {
  id: number;
  sku?: string | null;
  name: string;
  name_bn?: string | null;
  price: number | string;
  discountPrice?: number | string | null;
  thumbnail?: string | null;
  images?: Array<ProductImage | string> | null;
  description?: string | { summary?: string } | null;
  description_bn?: { summary?: string } | null;
  description_en?: { summary?: string } | null;
}

export default function HomeShopShowcase() {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [shopUrl, setShopUrl] = useState(DEFAULT_SHOP_URL);
  const [loading, setLoading] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/shop/trending")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (cancelled) return;
        if (res?.shopUrl) setShopUrl(res.shopUrl);
        if (Array.isArray(res?.products)) {
          setProducts(res.products);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const resolveImg = (p: ShopProduct): string | null => {
    const firstImg = Array.isArray(p.images) ? p.images[0] : undefined;
    const firstUrl =
      typeof firstImg === "string" ? firstImg : firstImg?.url || undefined;
    const raw = (p.thumbnail && p.thumbnail.trim()) || firstUrl;
    if (!raw || typeof raw !== "string") return null;
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
    return `${shopUrl}${raw.startsWith("/") ? raw : `/${raw}`}`;
  };

  const getSummary = (p: ShopProduct): string => {
    if (p.description_bn?.summary) return p.description_bn.summary;
    if (p.description_en?.summary) return p.description_en.summary;
    if (typeof p.description === "string") return p.description;
    if (p.description && typeof p.description === "object") {
      return p.description.summary || "";
    }
    return "";
  };

  const slideBy = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.75, 280);
    if (direction === "right" && el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    if (loading || isPaused || products.length <= 1) return;
    const timer = setInterval(() => {
      const el = scrollRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        const firstCard = el.firstElementChild as HTMLElement | null;
        const step = firstCard ? firstCard.offsetWidth + 16 : 260;
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 3200);
    return () => clearInterval(timer);
  }, [loading, isPaused, products.length]);

  if (!loading && products.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      {/* Header matching Shikkha-Nova-Shop Trending Products */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0F2C59]/10 text-[#0F2C59] text-[11px] font-extrabold tracking-wide mb-1.5">
            <HiSparkles className="text-[#C8102E] w-3.5 h-3.5" />
            <span>Shikkha Nova Shop</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#0A1E3C]">
            ট্রেন্ডিং পণ্য
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {!loading && products.length > 0 && (
            <div className="hidden sm:flex items-center gap-1.5 mr-1">
              <button
                type="button"
                onClick={() => slideBy("left")}
                aria-label="পূর্ববর্তী পণ্য"
                className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-[#0F2C59] flex items-center justify-center shadow-2xs transition cursor-pointer"
              >
                <FaChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => slideBy("right")}
                aria-label="পরবর্তী পণ্য"
                className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-[#0F2C59] flex items-center justify-center shadow-2xs transition cursor-pointer"
              >
                <FaChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <a
            href={shopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F2C59] hover:bg-[#C8102E] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
          >
            <FaCartShopping className="w-3.5 h-3.5" />
            <span>সব পণ্য দেখুন</span>
            <FaArrowRight className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Carousel */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-slate-200/70 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div
          ref={scrollRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-2 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {products.map((product) => {
            const img = resolveImg(product);
            const price = Number(product.price || 0);
            const discount = Number(product.discountPrice || 0);
            const hasDiscount = discount > 0 && discount < price;
            const discountPct = hasDiscount
              ? Math.round(((price - discount) / price) * 100)
              : 0;
            const title = product.name_bn || product.name;
            const summary = getSummary(product);
            const slug = product.sku || product.id;
            const cardKey = product.id || slug;
            const isBuyHovered = hoveredId === cardKey;

            return (
              <a
                key={cardKey}
                href={`${shopUrl}/products/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group/product shrink-0 w-[62%] min-[420px]:w-[46%] sm:w-[32%] md:w-[24%] lg:w-[19%] snap-start flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative overflow-hidden rounded-t-2xl bg-[#F4F6F9]">
                  {img ? (
                    <img
                      src={img}
                      alt={title}
                      loading="lazy"
                      className="aspect-[7/5] w-full object-cover transition-transform duration-300 ease-out group-hover/product:scale-[1.05]"
                    />
                  ) : (
                    <div className="aspect-[7/5] bg-slate-100 flex items-center justify-center text-slate-400">
                      <FaBookOpen className="w-8 h-8" />
                    </div>
                  )}

                  {discountPct > 0 && (
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-[#C8102E] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm">
                      সাশ্রয় {discountPct}%
                    </span>
                  )}

                  <span className="absolute top-2.5 right-2.5 inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 text-[#0F2C59] shadow-sm transition-colors duration-150 group-hover/product:bg-[#0F2C59] group-hover/product:text-white group-hover/product:border-[#0F2C59]">
                    <FaCartShopping className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-1.5 px-3.5 pb-3.5 pt-3">
                  <h3 className="text-sm font-bold text-[#1A202C] group-hover/product:text-[#0F2C59] transition-colors line-clamp-2 min-h-[2.5rem]">
                    {title}
                  </h3>
                  <p className="text-[11px] text-slate-500 line-clamp-2 min-h-[2rem]">
                    {summary}
                  </p>

                  <div className="mt-auto pt-2 flex items-end justify-between gap-2">
                    <div
                      className={`flex items-baseline gap-1.5 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isBuyHovered
                          ? "max-w-0 opacity-0 -translate-x-2 pointer-events-none"
                          : "max-w-[180px] opacity-100 translate-x-0"
                      }`}
                    >
                      <span className="text-base sm:text-lg font-extrabold text-[#0F2C59] whitespace-nowrap">
                        ৳{hasDiscount ? discount : price}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-slate-400 line-through whitespace-nowrap">
                          ৳{price}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onMouseEnter={() => setHoveredId(cardKey)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        window.open(
                          `${shopUrl}/checkout?productId=${encodeURIComponent(
                            String(product.id),
                          )}&quantity=1`,
                          "_blank",
                          "noopener,noreferrer",
                        );
                      }}
                      className={`relative overflow-hidden inline-flex items-center justify-center rounded-lg border py-1.5 text-[11px] sm:text-xs font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] whitespace-nowrap cursor-pointer ${
                        isBuyHovered
                          ? "flex-1 bg-[#C8102E] border-[#C8102E] text-white px-3 shadow-md"
                          : "px-3 border-[#0F2C59] text-[#0F2C59] hover:bg-[#0F2C59] hover:text-white"
                      }`}
                    >
                      <span>
                        {isBuyHovered ? "এখনই অর্ডার করুন" : "অর্ডার করুন"}
                      </span>
                    </button>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
