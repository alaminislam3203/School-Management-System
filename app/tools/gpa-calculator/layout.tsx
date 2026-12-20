import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

export const metadata: Metadata = buildRouteMetadata({
  title:
    "SSC / HSC / দাখিল GPA ক্যালকুলেটর (4th Subject হিসাবসহ বোর্ড নিয়ম)",
  description:
    "৪র্থ বিষয় (4th Subject) বোনাস পয়েন্ট সমন্বয়সহ বাংলাদেশের শিক্ষা বোর্ডের নিয়মে SSC, HSC, দাখিল ও আলিম পরীক্ষার সঠিক GPA ও গ্রেড হিসাব করুন।",
  path: "/tools/gpa-calculator",
  keywords: [
    ...BRAND_KEYWORDS,
    "ssc gpa calculator bangladesh",
    "hsc gpa calculator with 4th subject",
    "dakhil gpa calculator",
    "gpa calculator bd board rule",
    "এসএসসি জিপিএ ক্যালকুলেটর",
    "এইচএসসি জিপিএ হিসাব",
    "৪র্থ বিষয় জিপিএ হিসাব",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি SSC / HSC / দাখিল GPA ক্যালকুলেটর",
});

export default function GpaCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name="SSC / HSC / দাখিল GPA ক্যালকুলেটর (4th Subject সহ)"
        description="৪র্থ বিষয় বোনাস পয়েন্ট সমন্বয়সহ বাংলাদেশের শিক্ষা বোর্ডের নিয়মে SSC, HSC ও দাখিল পরীক্ষার GPA হিসাব করুন।"
        path="/tools/gpa-calculator"
      />
      {children}
    </>
  );
}
