import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "আমাদের সম্পর্কে ও প্রাতিষ্ঠানিক পরিচিতি — Shikkha Nova Academy",
  description:
    "শিক্ষানোভা একাডেমি (জুম্মাপাড়া, নীলফামারী সদর) এর একাডেমিক রূপকল্প, লক্ষ্য, পাঠদান পদ্ধতি ও আধুনিক কোচিং ব্যবস্থার বিস্তারিত পরিচিতি। প্রতিষ্ঠাতার অঙ্গীকার ও অনন্য শিক্ষাব্যবস্থা।",
  keywords: [
    "about shikkha nova",
    "শিক্ষানোভা সম্পর্কে",
    "একাডেমি পরিচিতি",
    "নীলফামারী কোচিং সেন্টার",
    "জুম্মাপাড়া নীলফামারী",
    "মোঃ রবিউল ইসলাম",
    "shikkha nova academy history",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/about",
  },
  openGraph: {
    title: "আমাদের সম্পর্কে — শিক্ষানোভা একাডেমি (Shikkha Nova)",
    description:
      "জুম্মাপাড়া, নীলফামারী সদর। ৪র্থ থেকে দ্বাদশ শ্রেণির আধুনিক শিক্ষা প্রতিষ্ঠান ও অনলাইন শিক্ষা ব্যবস্থাপনা।",
    url: "https://shikkhanova.com/about",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "শিক্ষানোভা একাডেমি" }],
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
