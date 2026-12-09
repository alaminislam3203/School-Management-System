import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "প্রত্যয়নপত্র ও প্রশংসাপত্র মেকার (Testimonial & Study Certificate Maker)";
const DESC =
  "স্কুল, কলেজ ও কোচিং শিক্ষার্থীদের জন্য ১ ক্লিকে বাংলায় প্রিন্ট-রেডি প্রত্যয়নপত্র, চারিত্রিক সনদ ও প্রশংসাপত্র তৈরি করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/certificate-maker",
  keywords: [
    ...BRAND_KEYWORDS,
    "testimonial maker bangla",
    "student certificate generator school",
    "প্রত্যয়নপত্র তৈরি",
    "প্রশংসাপত্র মেকার",
  ],
  ogAlt: TITLE,
});

export default function CertificateMakerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/certificate-maker" />
      {children}
    </>
  );
}
