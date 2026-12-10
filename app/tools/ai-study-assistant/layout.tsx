import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE = "এআই স্টাডি অ্যাসিস্ট্যান্ট (AI Study Assistant) — সহজ বাংলায় পড়া বোঝা ও নোট";
const DESC =
  "যেকোনো কঠিন অধ্যায়, বৈজ্ঞানিক তত্ত্ব বা পাঠ্যবইয়ের টপিক সহজ বাংলায় উদাহরণসহ বুঝে নিন এআই স্টাডি অ্যাসিস্ট্যান্টের সাহায্যে।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/ai-study-assistant",
  keywords: [...BRAND_KEYWORDS, "ai study assistant bangla", "study helper", "এআই স্টাডি অ্যাসিস্ট্যান্ট"],
  ogAlt: TITLE,
});

export default function AiStudyAssistantLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/ai-study-assistant" />
      {children}
    </>
  );
}
