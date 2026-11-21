import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "কোচিং পরীক্ষার ফলাফল ও মেরিট লিস্ট ২০২৬",
  description:
    "শিক্ষানোভা একাডেমি কোচিংয়ের মাসিক মূল্যায়ন ও সাময়িক পরীক্ষার ফলাফল অনুসন্ধান করুন। শ্রেণি ও রোল নম্বর দিয়ে তাৎক্ষণিক প্রাপ্ত নম্বর, গ্রেড, জিপিএ ও মেধাতালিকা দেখুন।",
  keywords: [
    "কোচিং পরীক্ষার রেজাল্ট",
    "shikkha nova result",
    "শিক্ষানোভা রেজাল্ট",
    "রোল নম্বর রেজাল্ট",
    "নীলফামারী কোচিং রেজাল্ট",
    "পরীক্ষার ফলাফল ২০২৬",
    "coaching merit list",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/results",
  },
  openGraph: {
    title: "কোচিং পরীক্ষার ফলাফল ও মেরিট লিস্ট — শিক্ষানোভা",
    description:
      "শিক্ষার্থীর শ্রেণি ও রোল নম্বর দিয়ে দ্রুত কোচিং পরীক্ষার ফলাফল ও নম্বরপত্র দেখুন।",
    url: "https://shikkhanova.com/results",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "শিক্ষানোভা রেজাল্ট" }],
  },
};

export default function ResultsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
