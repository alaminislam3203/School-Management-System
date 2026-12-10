import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "শিক্ষানোভা",
    short_name: "শিক্ষানোভা",
    description:
      "শ্রেণি ৪–১২ অনলাইন মডেল টেস্ট, PDF নোট, স্মার্ট টিচার পোর্টাল ও ২২টি ফ্রি শিক্ষা টুলস।",
    start_url: "/",
    display: "fullscreen",
    display_override: ["fullscreen", "standalone"],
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
  };
}
