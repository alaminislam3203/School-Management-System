import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "নোটিশ বোর্ড ও জরুরি প্রাতিষ্ঠানিক ঘোষণা",
  description:
    "শিক্ষানোভা একাডেমির অফিসিয়াল নোটিশ বোর্ড। কোচিং ক্লাসের সময়সূচি, সাপ্তাহিক ছুটি, মডেল টেস্ট পরীক্ষার রুটিন ও ভর্তি সংক্রান্ত সকল জরুরি ঘোষণা দেখুন।",
  keywords: [
    "notice board",
    "নোটিশ বোর্ড",
    "shikkha nova notice",
    "শিক্ষানোভা নোটিশ",
    "কোচিং পরীক্ষার রুটিন",
    "ছুটির নোটিশ",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/notices",
  },
  openGraph: {
    title: "নোটিশ বোর্ড — শিক্ষানোভা একাডেমি",
    description: "ক্লাস, পরীক্ষা ও ছুটির সকল অফিসিয়াল নোটিশ ও প্রাতিষ্ঠানিক ঘোষণা।",
    url: "https://shikkhanova.com/notices",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "নোটিশ বোর্ড" }],
  },
};

export default function NoticesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
