import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "পিডিএফ হ্যান্ডনোট, লেকচার শিট ও ফাইনাল সাজেশন (শ্রেণি ৪-১২)",
  description:
    "শিক্ষানোভা শিট ও হ্যান্ডনোট সেন্টার। ৪র্থ থেকে দ্বাদশ (HSC) শ্রেণির সকল বিষয়ের সেরা শিক্ষকদের তৈরি স্পেশাল ফাইনাল সাজেশন, অধ্যায়ভিত্তিক লেকচার শিট ও সংক্ষিপ্ত হ্যান্ডনোট পিডিএফ ডাউনলোড করুন।",
  keywords: [
    "পিডিএফ হ্যান্ডনোট",
    "লেকচার শিট ডাউনলোড",
    "shikkha nova pdf",
    "শিক্ষানোভা শিট",
    "hsc suggestion 2026 pdf",
    "ssc final suggestion pdf",
    "class 4 handnotes",
    "class 5 sheets",
    "class 6 pdf",
    "class 7 note",
    "class 8 note",
    "class 9 10 physics chemistry note",
    "hsc higher math biology sheet",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/pdfs",
  },
  openGraph: {
    title: "পিডিএফ হ্যান্ডনোট ও লেকচার শিট ডাউনলোড — শিক্ষানোভা",
    description:
      "৪র্থ থেকে দ্বাদশ শ্রেণির বোর্ড পরীক্ষার পূর্ণাঙ্গ প্রস্তুতি, সংক্ষিপ্ত নোট ও এক্সক্লুসিভ সাজেশন শিট সরাসরি ডাউনলোড করুন।",
    url: "https://shikkhanova.com/pdfs",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "শিক্ষানোভা শিট ও হ্যান্ডনোট" }],
  },
};

export default function PdfsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
