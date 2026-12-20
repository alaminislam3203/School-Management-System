import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "নীলফামারী ক্যাডেট একাডেমি",
    short_name: "নীলফামারী ক্যাডেট একাডেমি",
    description:
      "শ্রেণি ৪–১২ অনলাইন মডেল টেস্ট, PDF নোট, স্মার্ট টিচার পোর্টাল ও ২২টি ফ্রি শিক্ষা টুলস।",
    start_url: "/",
    display: "standalone",
    background_color: "#0A1E3C",
    theme_color: "#0A1E3C",
    orientation: "portrait",
    lang: "bn",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    screenshots: [
      {
        src: "/og-image.png",
        sizes: "1200x630",
        type: "image/png",
        form_factor: "wide",
        label: "নীলফামারী ক্যাডেট একাডেমি — ড্যাশবোর্ড ও শিক্ষা টুলস",
      },
      {
        src: "/banners/banner1.png",
        sizes: "1536x511",
        type: "image/png",
        form_factor: "wide",
        label: "অনলাইন মডেল টেস্ট ও স্মার্ট প্রশ্নব্যাংক",
      },
      {
        src: "/pwa-screenshot-mobile.png",
        sizes: "540x960",
        type: "image/png",
        form_factor: "narrow",
        label: "নীলফামারী ক্যাডেট একাডেমি মোবাইল অ্যাপ অভিজ্ঞতা",
      },
    ] as unknown as MetadataRoute.Manifest["screenshots"],
  };
}
