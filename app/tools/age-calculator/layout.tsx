import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "বয়স ক্যালকুলেটর (Age Calculator) — ভর্তি ও চাকরির পরীক্ষার সঠিক বয়স হিসাব";
const DESC =
  "স্কুল-কলেজ ভর্তি, ক্যাডেট কলেজ, BCS ও সরকারি চাকরির আবেদনের নির্দিষ্ট তারিখে আপনার নিখুঁত বয়স (বছর, মাস, দিন) হিসাব করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/age-calculator",
  keywords: [
    ...BRAND_KEYWORDS,
    "age calculator bangladesh",
    "job age calculator bd",
    "admission age calculator",
    "বয়স ক্যালকুলেটর",
    "চাকরির বয়স হিসাব",
  ],
  ogAlt: TITLE,
});

export default function AgeCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/age-calculator"
        faqs={[
          {
            question: "ভর্তি বা চাকরির আবেদনের নির্দিষ্ট তারিখে বয়স কীভাবে বের করব?",
            answer:
              "জন্মতারিখ এবং বিজ্ঞপ্তিতে উল্লেখিত তারিখ বসালেই সাথে সাথে সঠিক বছর, মাস ও দিন দেখাবে।",
          },
        ]}
      />
      {children}
    </>
  );
}
