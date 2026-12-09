import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "কুইক মেধাক্রম / Rank Sorter — নম্বর থেকে ১ম, ২য়, ৩য় মেধাতালিকা ও গ্রেড";
const DESC =
  "শিক্ষার্থীদের নাম ও নম্বর পেস্ট বা ইনপুট দিলেই স্বয়ংক্রিয়ভাবে ১ম, ২য়, ৩য় মেধাক্রম, শতকরা হার ও গ্রেডসহ প্রিন্টেবল রেজাল্ট শিট তৈরি করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/rank-sorter",
  keywords: [
    ...BRAND_KEYWORDS,
    "student rank sorter online",
    "merit list generator bangla",
    "মেধাতালিকা তৈরি টুল",
    "র‍্যাংক সর্টার",
  ],
  ogAlt: TITLE,
});

export default function RankSorterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/rank-sorter"
      />
      {children}
    </>
  );
}
