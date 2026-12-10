import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "সায়েন্স ক্যালকুলেটর (Scientific Calculator) — ত্রিকোণমিতি, লগ ও বৈজ্ঞানিক হিসাব";
const DESC =
  "অনলাইনে ফ্রি সায়েন্টিফিক ক্যালকুলেটর দিয়ে sin, cos, tan, log, ln, পাওয়ার, বর্গমূল, ফ্যাক্টরিয়াল ও ডিগ্রি-রেডিয়ান হিসাব করুন মুহূর্তেই।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/science-calculator",
  keywords: [
    ...BRAND_KEYWORDS,
    "scientific calculator online bangla",
    "science calculator",
    "সায়েন্স ক্যালকুলেটর",
    "সায়েন্টিফিক ক্যালকুলেটর",
  ],
  ogAlt: TITLE,
});

export default function ScienceCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/science-calculator"
        faqs={[
          {
            question: "ডিগ্রি এবং রেডিয়ান মোড কি পরিবর্তন করা যাবে?",
            answer:
              "হ্যাঁ, ক্যালকুলেটরের ওপরের DEG / RAD বাটনে ক্লিক করে সহজেই ডিগ্রি ও রেডিয়ান মোড পরিবর্তন করা যায়।",
          },
          {
            question: "ক্যালকুলেটরটি কি মোবাইল ও অফলাইনে কাজ করে?",
            answer:
              "হ্যাঁ, এটি সম্পূর্ণ ব্রাউজারে চলে এবং মোবাইল ও কম্পিউটার উভয় ডিভাইসেই দ্রুত কাজ করে।",
          },
        ]}
      />
      {children}
    </>
  );
}
