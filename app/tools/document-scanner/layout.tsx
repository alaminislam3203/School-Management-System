import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "মোবাইল ডকুমেন্ট স্ক্যানার (Photo to Clean Scan) — ছায়া ও ঝাপসা ভাব দূর করুন";
const DESC =
  "ফোনে তোলা বই, প্রশ্নপত্র বা খাতার ছায়াযুক্ত ছবিকে উজ্জ্বল ও পরিষ্কার প্রিন্ট-রেডি সাদা-কালো বা ক্রিস্প স্ক্যান ডকুমেন্টে রূপান্তর করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/document-scanner",
  keywords: [
    ...BRAND_KEYWORDS,
    "online document scanner",
    "photo to clean scan pdf",
    "camscanner online free",
    "ডকুমেন্ট স্ক্যানার",
    "ছবি থেকে স্ক্যান কপি",
  ],
  ogAlt: TITLE,
});

export default function DocumentScannerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/document-scanner"
      />
      {children}
    </>
  );
}
