import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "প্রাতিষ্ঠানিক PDF টুলস — লোগো ওয়াটারমার্ক, পাসওয়ার্ড লক ও A4 Booklet মেকার",
  description:
    "নিজের স্কুল বা কোচিংয়ের নাম ও লোগোর ওয়াটারমার্ক, পাসওয়ার্ড সুরক্ষা এবং A4 ডুপ্লেক্স প্রিন্ট-রেডি বুকলেট তৈরি করুন এক ক্লিকেই।",
  path: "/teacher/pdf-tools",
  keywords: [
    "প্রাতিষ্ঠানিক PDF টুলস",
    "পিডিএফ ওয়াটারমার্ক",
    "pdf booklet maker bangladesh",
    "pdf watermark software free",
    "coaching sheet watermark pdf",
  ],
});

export default function PdfToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
