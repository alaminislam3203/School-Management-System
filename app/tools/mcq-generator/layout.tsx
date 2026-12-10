import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE = "এমসিকিউ প্র্যাকটিস জেনারেটর (MCQ Practice Generator) — এআই কুইজ তৈরি";
const DESC =
  "যেকোনো শ্রেণি, বিষয় ও অধ্যায় লিখে মুহূর্তেই ৪-অপশনবিশিষ্ট MCQ ও ব্যাখ্যাসহ উত্তর তৈরি করে অনুশীলন করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/mcq-generator",
  keywords: [...BRAND_KEYWORDS, "mcq generator bangla", "ai mcq practice", "এমসিকিউ জেনারেটর"],
  ogAlt: TITLE,
});

export default function McqGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/mcq-generator" />
      {children}
    </>
  );
}
