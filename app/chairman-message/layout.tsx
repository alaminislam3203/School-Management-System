import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "চেয়ারম্যানের বার্তা — মোঃ রবিউল ইসলাম (প্রতিষ্ঠাতা ও পরিচালক)",
  description:
    "শিক্ষানোভা একাডেমির প্রতিষ্ঠাতা ও পরিচালক মোঃ রবিউল ইসলামের শিক্ষার্থী ও অভিভাবকদের উদ্দেশ্যে বিশেষ দিকনির্দেশনামূলক বার্তা, প্রতিশ্রুতি ও শিক্ষাদান দর্শন।",
  keywords: [
    "chairman message",
    "চেয়ারম্যানের বার্তা",
    "মোঃ রবিউল ইসলাম",
    "Md. Robiul Islam",
    "শিক্ষানোভা চেয়ারম্যান",
    "shikkha nova director message",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/chairman-message",
  },
  openGraph: {
    title: "চেয়ারম্যানের বার্তা — শিক্ষানোভা একাডেমি",
    description:
      "প্রতিষ্ঠাতা ও পরিচালক মোঃ রবিউল ইসলামের শিক্ষার্থী ও অভিভাবকদের উদ্দেশ্যে দিকনির্দেশনামূলক বার্তা।",
    url: "https://shikkhanova.com/chairman-message",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "চেয়ারম্যানের বার্তা" }],
  },
};

export default function ChairmanMessageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
