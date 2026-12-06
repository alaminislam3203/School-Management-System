import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "PDF to A4 Booklet মেকার — ২-আপ প্রিন্ট-রেডি বুকলেট সাজানো",
  description:
    "সাধারণ PDF নোট বা সাজেশনকে সরাসরি প্রিন্টিং ও ফটোকপির উপযোগী A4 ডাবল-সাইড বুকলেট (Booklet) ফরম্যাটে রূপান্তর করুন।",
  path: "/teacher/pdf-tools/booklet",
  keywords: [
    "PDF বুকলেট মেকার",
    "A4 বুকলেট PDF তৈরি",
    "pdf to booklet converter online",
    "coaching sheet booklet maker",
  ],
});

export default function PdfBookletLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
