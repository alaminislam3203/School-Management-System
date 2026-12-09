import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";

export const metadata: Metadata = buildRouteMetadata({
  title:
    "ছবি ও স্বাক্ষর রিসাইজার (300x300px Photo & 300x80px Signature Resizer) — ফ্রি অনলাইন টুল",
  description:
    "স্কুল, কলেজ, বিশ্ববিদ্যালয় ভর্তি, BCS ও চাকরির আবেদনের নির্ধারিত মাপে (300x300px ছবি ও 300x80px স্বাক্ষর) এবং KB সাইজে ছবি রিসাইজ ও কমপ্রেস করুন ১ ক্লিকেই।",
  path: "/tools/photo-resizer",
  keywords: [
    ...BRAND_KEYWORDS,
    "300x300 photo resizer",
    "300x80 signature resizer",
    "admission photo resizer bangladesh",
    "job application photo size converter",
    "ছবি রিসাইজ ৩০০x৩০০",
    "স্বাক্ষর রিসাইজ ৩০০x৮০",
    "ভর্তি ফর্ম ছবি রিসাইজার",
  ],
  ogAlt: "শিক্ষানোভা ছবি ও স্বাক্ষর রিসাইজার টুল",
});

export default function PhotoResizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
