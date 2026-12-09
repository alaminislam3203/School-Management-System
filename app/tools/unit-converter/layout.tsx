import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "সায়েন্টিফিক ইউনিট কনভার্টার ও সমীকরণ সলভার (Unit Converter & Math Solver)";
const DESC =
  "পদার্থবিজ্ঞান, রসায়ন ও গণিতের জন্য তাপমাত্রা (°C/K/°F), বেগ (km/h ↔ m/s), দৈর্ঘ্য, ভর ও দ্বিঘাত সমীকরণ সমাধান করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/unit-converter",
  keywords: [
    ...BRAND_KEYWORDS,
    "science unit converter",
    "quadratic equation solver bangla",
    "ইউনিট কনভার্টার",
    "দ্বিঘাত সমীকরণ সমাধান",
  ],
  ogAlt: TITLE,
});

export default function UnitConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/unit-converter" />
      {children}
    </>
  );
}
