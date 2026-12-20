import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

export const metadata: Metadata = buildRouteMetadata({
  title:
    "PDF সুরক্ষিত করুন (Password ও Watermark যুক্ত করুন) — ফ্রি অনলাইন PDF টুল",
  description:
    "প্রশ্নপত্র, হ্যান্ডনোট বা অফিসিয়াল PDF ফাইলে ওপেন পাসওয়ার্ড ও প্রতিষ্ঠানের ওয়াটারমার্ক (Watermark) যুক্ত করুন ব্রাউজারেই — ১০০% নিরাপদ ও ফ্রি।",
  path: "/tools/pdf-protect",
  keywords: [
    ...BRAND_KEYWORDS,
    "pdf password protect online",
    "add watermark to pdf bangla",
    "lock pdf with password free",
    "পিডিএফ পাসওয়ার্ড প্রোটেক্ট",
    "পিডিএফ ওয়াটারমার্ক",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি PDF পাসওয়ার্ড ও ওয়াটারমার্ক টুল",
});

export default function ToolsPdfProtectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name="PDF সুরক্ষিত করুন (Password ও Watermark যুক্ত করুন)"
        description="প্রশ্নপত্র, হ্যান্ডনোট বা অফিসিয়াল PDF ফাইলে পাসওয়ার্ড ও ওয়াটারমার্ক যুক্ত করার ফ্রি অনলাইন টুল।"
        path="/tools/pdf-protect"
      />
      {children}
    </>
  );
}
