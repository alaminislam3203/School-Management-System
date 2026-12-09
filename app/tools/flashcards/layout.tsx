import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "ডিজিটাল ফ্ল্যাশকার্ড মেকার (Study Flashcards) — সূত্র ও ভোকাবুলারি অনুশীলন";
const DESC =
  "গণিত, পদার্থ, রসায়ন সূত্র ও ইংরেজি ভোকাবুলারি মুখস্থ করার জন্য কাস্টম ফ্লিপ ফ্ল্যাশকার্ড তৈরি ও অনুশীলন করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/flashcards",
  keywords: [
    ...BRAND_KEYWORDS,
    "study flashcards online",
    "formula flashcard maker",
    "ফ্ল্যাশকার্ড মেকার",
    "সূত্র মুখস্থ করার টুল",
  ],
  ogAlt: TITLE,
});

export default function FlashcardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/flashcards" />
      {children}
    </>
  );
}
