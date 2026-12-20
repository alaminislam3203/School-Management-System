import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

export const metadata: Metadata = buildRouteMetadata({
  title:
    "Image to PDF, PDF Merge ও Compress (MB থেকে KB কনভার্টার) — ফ্রি অনলাইন PDF টুলস",
  description:
    "অ্যাসাইনমেন্ট, নোট বা অফিসিয়াল ডকুমেন্ট জমা দেওয়ার জন্য ছবি থেকে PDF তৈরি, একাধিক PDF একত্রিত (Merge) এবং PDF ফাইলের সাইজ কমানোর (Compress) সম্পূর্ণ ফ্রি ও নিরাপদ অনলাইন টুল।",
  path: "/tools/pdf-utility",
  keywords: [
    ...BRAND_KEYWORDS,
    "image to pdf bangladesh",
    "jpg to pdf online free",
    "pdf merge online",
    "pdf compress mb to kb",
    "ছবি থেকে পিডিএফ",
    "পিডিএফ মার্জ",
    "পিডিএফ সাইজ কমানো",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি Image to PDF, Merge ও Compress টুল",
});

export default function PdfUtilityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name="Image to PDF, PDF Merge ও Compress টুল"
        description="ছবি থেকে PDF তৈরি, একাধিক PDF একত্রিত করা ও ফাইল সাইজ কমানোর ফ্রি অনলাইন টুল।"
        path="/tools/pdf-utility"
      />
      {children}
    </>
  );
}
