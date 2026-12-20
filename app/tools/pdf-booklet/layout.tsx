import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

export const metadata: Metadata = buildRouteMetadata({
  title:
    "PDF Booklet ও Landscape কনভার্টার (A4 কাগজে A5 বুকলেট প্রিন্ট টুল)",
  description:
    "যেকোনো PDF-কে স্বয়ংক্রিয় Page Reordering সহ প্রিন্টিং উপযোগী A4 ল্যান্ডস্কেপ ও A5 বুকলেট ফরম্যাটে রূপান্তর করুন ১ ক্লিকেই।",
  path: "/tools/pdf-booklet",
  keywords: [
    ...BRAND_KEYWORDS,
    "pdf to booklet online",
    "a5 booklet on a4 paper pdf",
    "question paper booklet generator",
    "বুকলেট পিডিএফ তৈরি",
    "ল্যান্ডস্কেপ বুকলেট কনভার্টার",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি PDF বুকলেট ও ল্যান্ডস্কেপ টুল",
});

export default function ToolsPdfBookletLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name="PDF Booklet ও Landscape কনভার্টার"
        description="সাধারণ PDF-কে স্বয়ংক্রিয় Page Reordering সহ A4 কাগজে A5 বুকলেট আকারে রূপান্তর করুন।"
        path="/tools/pdf-booklet"
      />
      {children}
    </>
  );
}
