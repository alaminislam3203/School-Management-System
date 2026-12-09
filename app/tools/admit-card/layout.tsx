import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "প্রবেশপত্র (Admit Card) জেনারেটর — স্কুল ও কোচিংয়ের প্রিন্ট-রেডি অ্যাডমিট কার্ড";
const DESC =
  "প্রতিষ্ঠানের নাম, পরীক্ষার নাম ও রোল নম্বর রেঞ্জ (যেমন: ১০১–১৩০) দিয়ে ১ ক্লিকেই প্রিন্ট-রেডি পরীক্ষার প্রবেশপত্র (Admit Card) তৈরি করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/admit-card",
  keywords: [
    ...BRAND_KEYWORDS,
    "admit card generator bangla",
    "school exam admit card maker",
    "প্রবেশপত্র তৈরি সফটওয়্যার",
    "অ্যাডমিট কার্ড মেকার",
  ],
  ogAlt: TITLE,
});

export default function AdmitCardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/admit-card" />
      {children}
    </>
  );
}
