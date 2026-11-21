import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতিমালা (Privacy Policy) — Shikkha Nova",
  description:
    "শিক্ষানোভা প্ল্যাটফর্ম ব্যবহারকারীদের ব্যক্তিগত তথ্যের সুরক্ষা, নিরাপত্তা ও প্রাতিষ্ঠানিক গোপনীয়তা নিশ্চিতকরণ নীতিমালা ও নির্দেশিকা।",
  keywords: ["privacy policy", "গোপনীয়তা নীতিমালা", "ডাটা নিরাপত্তা", "shikkha nova policy"],
  alternates: {
    canonical: "https://shikkhanova.com/privacy-policy",
  },
  openGraph: {
    title: "গোপনীয়তা নীতিমালা — শিক্ষানোভা (Shikkha Nova)",
    description: "শিক্ষানোভা প্ল্যাটফর্ম ব্যবহারকারীদের ডাটা সুরক্ষা ও গোপনীয়তা নির্দেশিকা।",
    url: "https://shikkhanova.com/privacy-policy",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "গোপনীয়তা নীতিমালা" }],
  },
};

export default function PrivacyPolicyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
