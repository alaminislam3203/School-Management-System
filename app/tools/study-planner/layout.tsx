import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "স্টাডি প্ল্যানার (Study Planner) — দৈনিক পড়াশোনার রুটিন ও টাস্ক ট্র্যাকার";
const DESC =
  "পরীক্ষার প্রস্তুতির জন্য বিষয়ভিত্তিক দৈনিক পড়ার রুটিন, সময়সূচি ও সম্পন্ন হওয়া অধ্যায় ট্র্যাক করুন ফ্রি স্টাডি প্ল্যানার দিয়ে।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/study-planner",
  keywords: [
    ...BRAND_KEYWORDS,
    "study planner bangla",
    "exam routine maker",
    "স্টাডি প্ল্যানার",
    "পড়ার রুটিন তৈরি",
  ],
  ogAlt: TITLE,
});

export default function StudyPlannerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/study-planner"
        faqs={[
          {
            question: "আমার তৈরি করা রুটিন কি সেভ থাকবে?",
            answer:
              "হ্যাঁ, আপনার তৈরি রুটিন ও টাস্ক ব্রাউজারের লোকাল স্টোরেজে স্বয়ংক্রিয়ভাবে সেভ থাকে।",
          },
        ]}
      />
      {children}
    </>
  );
}
