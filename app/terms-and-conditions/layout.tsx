import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ব্যবহারের নিয়মাবলী ও শর্তাবলী (Terms & Conditions) — Shikkha Nova",
  description:
    "শিক্ষানোভা অনলাইন পোর্টাল, শিট ক্রয়, ফি পরিশোধ ও কুইজ সেবা ব্যবহারের প্রাতিষ্ঠানিক নিয়মাবলী ও নীতিমালা।",
  keywords: ["terms and conditions", "শর্তাবলী", "ব্যবহারের নিয়মাবলী", "shikkha nova terms"],
  alternates: {
    canonical: "https://shikkhanova.com/terms-and-conditions",
  },
  openGraph: {
    title: "ব্যবহারের শর্তাবলী — শিক্ষানোভা (Shikkha Nova)",
    description: "শিক্ষানোভা শিক্ষা পোর্টাল ব্যবহারের নিয়মাবলী ও শর্তসমূহ।",
    url: "https://shikkhanova.com/terms-and-conditions",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "ব্যবহারের শর্তাবলী" }],
  },
};

export default function TermsAndConditionsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
