import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ফটো গ্যালারি ও ক্যাম্পাস ইভেন্টস — Shikkha Nova",
  description:
    "শিক্ষানোভা একাডেমি ক্যাম্পাস গ্যালারি। আধুনিক ক্লাসরুম, বার্ষিক ক্রীড়া ও সাংস্কৃতিক অনুষ্ঠান, মেধা পুরস্কার বিতরণী এবং কৃতি শিক্ষার্থীদের স্মরণীয় মুহূর্তসমূহের ফটো সংগ্রহ।",
  keywords: [
    "ফটো গ্যালারি",
    "photo gallery",
    "shikkha nova campus",
    "ক্যাম্পাস ছবি",
    "শিক্ষানোভা গ্যালারি",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/gallery",
  },
  openGraph: {
    title: "ফটো গ্যালারি — শিক্ষানোভা একাডেমি",
    description: "ক্লাসরুম ও একাডেমিক ইভেন্টসের স্মরণীয় মুহূর্তসমূহের ফটো অ্যালবাম।",
    url: "https://shikkhanova.com/gallery",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "ফটো গ্যালারি" }],
  },
};

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
