import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "শব্দ ও অক্ষর গণনা টুল (Bangla & English Word Counter) — ফ্রি অনলাইন টুল";
const DESC =
  "বাংলা ও ইংরেজি রচনা, অনুচ্ছেদ, অ্যাসাইনমেন্ট বা প্যারাগ্রাফের শব্দ, অক্ষর, বাক্য ও পড়ার সময় তাৎক্ষণিক গণনা করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/word-counter",
  keywords: [
    ...BRAND_KEYWORDS,
    "bangla word counter",
    "word and character counter online",
    "শব্দ গণনা টুল",
    "রচনা শব্দ সংখ্যা গণনা",
  ],
  ogAlt: TITLE,
});

export default function WordCounterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/word-counter"
        faqs={[
          {
            question: "বাংলা লেখার শব্দ কি সঠিকভাবে গণনা হবে?",
            answer:
              "হ্যাঁ, বাংলা ও ইংরেজি উভয় ভাষার শব্দ, অক্ষর, লাইন ও বাক্য একদম নির্ভুলভাবে গণনা করে।",
          },
        ]}
      />
      {children}
    </>
  );
}
