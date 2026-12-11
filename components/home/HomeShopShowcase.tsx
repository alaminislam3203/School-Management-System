"use client";

import React, { useEffect, useState } from "react";
import { FaCartShopping, FaArrowRight, FaBookOpen, FaTag } from "react-icons/fa6";
import { HiSparkles } from "react-icons/hi2";

const SHOP_URL =
  process.env.NEXT_PUBLIC_SHOP_URL || "https://shop.shikkhanova.com";
const COMPANY_ID = process.env.NEXT_PUBLIC_SHOP_COMPANY_ID || "COMP-000001";

interface ShopProduct {
  id: number;
  name: string;
  name_bn?: string;
  price: number | string;
  discountPrice?: number | string | null;
  thumbnail?: string | null;
  images?: string[] | null;
}

export default function HomeShopShowcase() {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(
      `${SHOP_URL}/api/backend/products/public?companyId=${encodeURIComponent(
        COMPANY_ID,
      )}`,
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : [];
        setProducts(list.slice(0, 4));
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
    const raw =
      p.thumbnail ||
      (Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : null);
    if (!raw || typeof raw !== "string") return null;
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
    return `${SHOP_URL}${raw.startsWith("/") ? raw : `/${raw}`}`;
  };

  return (
    <section className="rounded-3xl bg-gradient-to-br from-[#051e36] via-[#092d50] to-[#0F2C59] text-white p-6 sm:p-8 lg:p-10 shadow-[0_18px_42px_rgba(5,30,54,0.18)] border border-white/10 relative overflow-hidden">
      <div className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-sky-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-[#C8102E]/15 blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/10 text-amber-300 border border-white/15 tracking-wider uppercase mb-2.5">
            <HiSparkles className="w-3.5 h-3.5" />
            Shikkha Nova Shop
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            বই, নোট ও প্রয়োজনীয় <span className="text-amber-300">শিক্ষা সামগ্রী</span>
          </h2>
          <p className="text-xs sm:text-sm text-sky-100/80 mt-1 max-w-2xl">
            একাডেমিক বই, স্টেশনারি, সায়েন্টিফিক ক্যালকুলেটর ও স্টাডি গ্যাজেট এখন সরাসরি আমাদের অফিশিয়াল শপ থেকে অর্ডার করুন।
          </p>
        </div>

        <a
          href={SHOP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#C8102E] hover:bg-[#a50d26] text-white text-sm font-extrabold shadow-lg transition shrink-0"
        >
          <FaCartShopping className="w-4 h-4" />
          <span>শপ ভিজিট করুন</span>
          <FaArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {loading ? (
        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-52 rounded-2xl bg-white/10 animate-pulse border border-white/10"
            />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {products.map((product) => {
            const img = resolveImg(product);
            const price = Number(product.price || 0);
            const discount = Number(product.discountPrice || 0);
            const hasDiscount = discount > 0 && discount < price;
            const title = product.name_bn || product.name;

            return (
              <a
                key={product.id}
                href={`${SHOP_URL}/products/${product.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl bg-white text-slate-900 overflow-hidden border border-white/20 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                  {img ? (
                    <img
                      src={img}
                      alt={title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <FaBookOpen className="w-8 h-8" />
                    </div>
                  )}
                  {hasDiscount && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C8102E] text-white text-[10px] font-extrabold shadow">
                      <FaTag className="w-2.5 h-2.5" />
                      অফার
                    </span>
                  )}
                </div>
                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                  <h3 className="text-xs sm:text-sm font-bold text-[#0A1E3C] line-clamp-2 group-hover:text-[#0d6efd] transition-colors">
                    {title}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-sm sm:text-base font-black text-[#C8102E]">
                      ৳{hasDiscount ? discount : price}
                    </span>
                    {hasDiscount && (
                      <span className="text-xs text-slate-400 line-through">
                        ৳{price}
                      </span>
                    )}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
