import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "শেয়ার্ড প্রশ্নপত্র ও প্রিন্ট PDF ভিউ (Nilphamari Cadet Academy Question Studio)",
  description:
    "নীলফামারী ক্যাডেট একাডেমি টিচার পোর্টাল থেকে তৈরি করা প্রিন্ট-রেডি প্রশ্নপত্র, উত্তরপত্র এবং ডিজিটাল PDF ডাউনলোড পেজ।",
  path: "/q",
  keywords: [
    "shared question paper pdf",
    "nilphamari cadet academy question paper",
    "প্রশ্নপত্র ডাউনলোড PDF",
  ],
});

export default function SharedQuestionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
