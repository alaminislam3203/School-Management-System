import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE = "গ্রামার চেকার (Grammar Checker) — ইংরেজি ও বাংলা ব্যাকরণ যাচাই";
const DESC =
  "ইংরেজি ও বাংলা বাক্যের গ্রামার, বানান ও বাক্য গঠনের ভুল ধরে সঠিক সংস্করণ ও ব্যাখ্যা পান ফ্রি গ্রামার চেকার টুলে।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/grammar-checker",
  keywords: [...BRAND_KEYWORDS, "grammar checker bangla", "english grammar checker", "গ্রামার চেকার"],
  ogAlt: TITLE,
});

export default function GrammarCheckerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/grammar-checker" />
      {children}
    </>
  );
}
