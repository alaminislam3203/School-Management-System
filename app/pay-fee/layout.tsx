import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "অনলাইন কোচিং মাসিক ফি পরিশোধ ও ডিজিটাল মানি রসিদ (৳১,২০০)",
  description:
    "শিক্ষানোভা একাডেমি অনলাইন ফি পেমেন্ট গেটওয়ে। বিকাশ, নগদ ও রকেটের মাধ্যমে নিরাপদে মাসিক কোচিং ফি প্রদান করুন ও তাৎক্ষণিক ডিজিটাল মানি রসিদ সংগ্রহ করুন।",
  keywords: [
    "pay fee",
    "coaching fee payment",
    "কোচিং ফি পরিশোধ",
    "বিকাশ ফি প্রদান",
    "নগদ ফি প্রদান",
    "shikkha nova fee",
    "মানি রসিদ ডাউনলোড",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/pay-fee",
  },
  openGraph: {
    title: "কোচিং মাসিক ফি পরিশোধ ও ডিজিটাল রসিদ — শিক্ষানোভা",
    description: "বিকাশ, নগদ ও রকেটের মাধ্যমে অনলাইনে মাসিক কোচিং ফি জমা দিন।",
    url: "https://shikkhanova.com/pay-fee",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "কোচিং ফি পেমেন্ট" }],
  },
};

export default function PayFeeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
