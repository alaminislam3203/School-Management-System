import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE = "এআই ম্যাথ সলভার (AI Math Solver) — ধাপে ধাপে গণিত সমাধান";
const DESC =
  "শ্রেণি ৪–১২ ও ভর্তি পরীক্ষার বীজগণিত, জ্যামিতি, ত্রিকোণমিতি ও পাটিগণিত প্রশ্নের ধাপে ধাপে বাংলা ব্যাখ্যাসহ সমাধান পান এআই ম্যাথ সলভারে।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/ai-math-solver",
  keywords: [...BRAND_KEYWORDS, "ai math solver bangla", "math solver", "এআই ম্যাথ সলভার"],
  ogAlt: TITLE,
});

export default function AiMathSolverLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/ai-math-solver" />
      {children}
    </>
  );
}
