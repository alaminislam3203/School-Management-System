import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE = "Split PDF — PDF থেকে নির্দিষ্ট পৃষ্ঠা আলাদা করার ফ্রি টুল";
const DESC =
  "বড় PDF বই, গাইড বা মডেল টেস্ট থেকে শুধু আপনার প্রয়োজনীয় পৃষ্ঠাগুলো (যেমন: 1-5, 8) আলাদা PDF হিসেবে সেভ করুন ১ ক্লিকেই।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/pdf-split",
  keywords: [
    ...BRAND_KEYWORDS,
    "split pdf online free",
    "extract pdf pages bangla",
    "পিডিএফ স্প্লিট",
    "পিডিএফ থেকে পেজ আলাদা করা",
  ],
  ogAlt: TITLE,
});

export default function PdfSplitLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/pdf-split"
        faqs={[
          {
            question: "কীভাবে PDF থেকে নির্দিষ্ট পৃষ্ঠা আলাদা করব?",
            answer:
              "PDF আপলোড করে পৃষ্ঠা নম্বর বা রেঞ্জ (যেমন: 1-4, 7) লিখে Split বাটনে ক্লিক করলেই নতুন PDF ডাউনলোড হবে।",
          },
          {
            question: "আমার PDF ফাইল কি সার্ভারে আপলোড হয়?",
            answer:
              "না, সম্পূর্ণ প্রসেস আপনার ব্রাউজারেই হয়—তাই ১০০% নিরাপদ ও প্রাইভেট।",
          },
        ]}
      />
      {children}
    </>
  );
}
