import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE = "পিডিএফ ট্রান্সলেটর (PDF Translator) — PDF ও ডকুমেন্ট বাংলা-ইংরেজি অনুবাদ";
const DESC =
  "PDF ফাইল আপলোড করে বা লেখা পেস্ট করে ইংরেজি থেকে বাংলা অথবা বাংলা থেকে ইংরেজিতে সহজ একাডেমিক অনুবাদ করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/pdf-translator",
  keywords: [...BRAND_KEYWORDS, "pdf translator bangla", "english to bangla pdf", "পিডিএফ ট্রান্সলেটর"],
  ogAlt: TITLE,
});

export default function PdfTranslatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/pdf-translator" />
      {children}
    </>
  );
}
