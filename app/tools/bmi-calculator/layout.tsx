import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "BMI ক্যালকুলেটর (Body Mass Index) — উচ্চতা ও ওজন অনুযায়ী আদর্শ ওজন হিসাব";
const DESC =
  "ফুট-ইঞ্চি বা সেন্টিমিটার উচ্চতা এবং কেজি ওজন দিয়ে নিখুঁত BMI স্কোর, স্বাস্থ্য ক্যাটাগরি ও আদর্শ ওজনের পরিসীমা জানুন ১ ক্লিকেই।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/bmi-calculator",
  keywords: [
    ...BRAND_KEYWORDS,
    "bmi calculator bangla",
    "bmi calculator bangladesh feet inches",
    "ideal weight calculator",
    "বিএমআই ক্যালকুলেটর",
    "আদর্শ ওজন ও উচ্চতা হিসাব",
  ],
  ogAlt: TITLE,
});

export default function BmiCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/bmi-calculator"
        faqs={[
          {
            question: "স্বাভাবিক বা আদর্শ BMI কত হওয়া উচিত?",
            answer:
              "সাধারণত ১৮.৫ থেকে ২৪.৯ পর্যন্ত BMI স্কোরকে স্বাভাবিক ও আদর্শ ওজন হিসেবে ধরা হয়।",
          },
          {
            question: "ফুট ও ইঞ্চিতে উচ্চতা দিয়ে কি BMI হিসাব করা যাবে?",
            answer:
              "হ্যাঁ, ফুট-ইঞ্চি অথবা সেন্টিমিটার যেকোনো এককে উচ্চতা দিয়ে সঠিক BMI ও আদর্শ ওজন দেখা যাবে।",
          },
        ]}
      />
      {children}
    </>
  );
}
