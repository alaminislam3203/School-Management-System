import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "টেক্সট টু স্পিচ (Text to Speech) — বাংলা ও ইংরেজি লেখা ভয়েসে শুনুন";
const DESC =
  "যেকোনো বাংলা বা ইংরেজি অনুচ্ছেদ, পড়া বা নোট লিখে ভয়েসে শুনুন। গতি (Speed) ও পিচ নিয়ন্ত্রণসহ শিক্ষার্থীদের জন্য ফ্রি Text to Speech টুল।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/text-to-speech",
  keywords: [
    ...BRAND_KEYWORDS,
    "text to speech bangla",
    "bangla tts online",
    "টেক্সট টু স্পিচ",
    "বাংলা লেখা ভয়েস",
  ],
  ogAlt: TITLE,
});

export default function TextToSpeechLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/text-to-speech"
        faqs={[
          {
            question: "বাংলা এবং ইংরেজি দুটি ভাষাতেই কি শোনা যাবে?",
            answer:
              "হ্যাঁ, বাংলা (bn-BD / bn-IN) এবং ইংরেজি (en-US / en-GB) দুটি ভাষাতেই ভয়েস প্লে করা যায়।",
          },
        ]}
      />
      {children}
    </>
  );
}
