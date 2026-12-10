import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "ভোকাবুলারি বিল্ডার (Vocabulary Builder) — ইংরেজি শব্দার্থ, Synonym ও প্র্যাকটিস";
const DESC =
  "স্কুল, কলেজ ও ভর্তি পরীক্ষার গুরুত্বপূর্ণ ইংরেজি শব্দের বাংলা অর্থ, Synonym, Antonym, উদাহরণ এবং ফ্ল্যাশকার্ড কুইজ দিয়ে শব্দভান্ডার সমৃদ্ধ করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/vocabulary-builder",
  keywords: [
    ...BRAND_KEYWORDS,
    "vocabulary builder bangla",
    "english vocabulary practice",
    "ভোকাবুলারি বিল্ডার",
    "ইংরেজি শব্দার্থ",
  ],
  ogAlt: TITLE,
});

export default function VocabularyBuilderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/vocabulary-builder"
        faqs={[
          {
            question: "এখানে কি নিজের নতুন শব্দ যুক্ত করা যাবে?",
            answer:
              "হ্যাঁ, প্রদত্ত শব্দভান্ডারের পাশাপাশি আপনি নিজের প্রয়োজনীয় নতুন ইংরেজি শব্দ ও বাংলা অর্থ যুক্ত করে প্র্যাকটিস করতে পারবেন।",
          },
        ]}
      />
      {children}
    </>
  );
}
