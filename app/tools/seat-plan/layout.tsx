import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "পরীক্ষার সিট প্ল্যান জেনারেটর (Exam Seat Plan Maker) — ১ ক্লিকে প্রিন্ট-রেডি";
const DESC =
  "শ্রেণি, কক্ষ নম্বর ও রোল নম্বর রেঞ্জ (যেমন: ১০১–১৬০) দিয়ে ১ ক্লিকেই প্রিন্ট-রেডি পরীক্ষার সিট প্ল্যান তৈরি করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/seat-plan",
  keywords: [
    ...BRAND_KEYWORDS,
    "exam seat plan generator",
    "school seat plan maker bangla",
    "পরীক্ষার সিট প্ল্যান তৈরি",
    "রোল নম্বর সিট প্ল্যান",
  ],
  ogAlt: TITLE,
});

export default function SeatPlanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/seat-plan"
      />
      {children}
    </>
  );
}
