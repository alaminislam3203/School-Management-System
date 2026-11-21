import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ইউটিউব ভিডিও ক্লাস ও অনলাইন লেকচার — Shikkha Nova",
  description:
    "শিক্ষানোভা অনলাইন ভিডিও ক্লাস পোর্টাল। ৪র্থ থেকে দ্বাদশ শ্রেণির গণিত, বিজ্ঞান, ইংরেজি, পদার্থ, রসায়ন ও জীববিজ্ঞানের জটিল টপিকের সহজ অনলাইন ভিডিও লেকচার দেখে ঘরে বসেই প্রস্তুতি নিন।",
  keywords: [
    "ভিডিও ক্লাস",
    "video lessons",
    "shikkha nova youtube",
    "অনলাইন ক্লাস",
    "class 9 10 math video",
    "hsc physics lecture bangla",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/videos",
  },
  openGraph: {
    title: "ভিডিও ক্লাস ও অনলাইন লেকচার — শিক্ষানোভা",
    description: "৪র্থ থেকে দ্বাদশ শ্রেণির বিষয়ভিত্তিক অনলাইন ভিডিও ক্লাস ও ইউটিউব লেকচার।",
    url: "https://shikkhanova.com/videos",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "ভিডিও ক্লাস" }],
  },
};

export default function VideosLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
