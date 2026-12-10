import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE = "ক্যারিয়ার গাইড (Career Guide) — বিভাগ ও আগ্রহ অনুযায়ী উচ্চশিক্ষা রোডম্যাপ";
const DESC =
  "বিজ্ঞান, মানবিক বা ব্যবসায় শিক্ষা বিভাগ এবং আপনার লক্ষ্য অনুযায়ী বাংলাদেশে বিশ্ববিদ্যালয় ভর্তি, সাবজেক্ট ও ক্যারিয়ার গাইডলাইন পান।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/career-guide",
  keywords: [...BRAND_KEYWORDS, "career guide bangladesh", "hsc career roadmap", "ক্যারিয়ার গাইড"],
  ogAlt: TITLE,
});

export default function CareerGuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/career-guide" />
      {children}
    </>
  );
}
