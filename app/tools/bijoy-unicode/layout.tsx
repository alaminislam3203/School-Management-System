import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "বিজয় ↔ ইউনিকোড কনভার্টার (Bijoy to Unicode & Unicode to Bijoy Converter)";
const DESC =
  "পুরনো SutonnyMJ (বিজয়) বাংলা লেখাকে ইউনিকোডে (Avro/Web) এবং ইউনিকোড বাংলা লেখাকে বিজয়ে রূপান্তর করুন ১ ক্লিকেই।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/bijoy-unicode",
  keywords: [
    ...BRAND_KEYWORDS,
    "bijoy to unicode converter",
    "unicode to bijoy converter",
    "sutonnymj to unicode bangla",
    "বিজয় থেকে ইউনিকোড",
    "ইউনিকোড থেকে বিজয়",
  ],
  ogAlt: TITLE,
});

export default function BijoyUnicodeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/bijoy-unicode"
        faqs={[
          {
            question: "কীভাবে SutonnyMJ (বিজয়) লেখা ইউনিকোড করব?",
            answer:
              "বাম পাশের বক্সে বিজয় লেখা পেস্ট করে 'বিজয় → ইউনিকোড' বাটনে ক্লিক করলেই ডান পাশে শুদ্ধ ইউনিকোড বাংলা চলে আসবে।",
          },
        ]}
      />
      {children}
    </>
  );
}
