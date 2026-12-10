import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "ইকুয়েশন সলভার (Equation Solver) — রৈখিক ও দ্বিঘাত সমীকরণ ধাপে ধাপে সমাধান";
const DESC =
  "এক চলকবিশিষ্ট রৈখিক (ax + b = c), দ্বিঘাত (ax² + bx + c = 0) এবং দুই চলকবিশিষ্ট সমীকরণ জোট মুহূর্তেই ধাপে ধাপে সমাধান করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/equation-solver",
  keywords: [
    ...BRAND_KEYWORDS,
    "equation solver bangla",
    "quadratic equation solver",
    "ইকুয়েশন সলভার",
    "দ্বিঘাত সমীকরণ সমাধান",
  ],
  ogAlt: TITLE,
});

export default function EquationSolverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/equation-solver"
        faqs={[
          {
            question: "এখানে কোন কোন সমীকরণ সমাধান করা যায়?",
            answer:
              "এক চলকের রৈখিক সমীকরণ, দ্বিঘাত সমীকরণ (ax²+bx+c=0) এবং দুই চলকের সহসমীকরণ (x, y) ধাপে ধাপে সমাধান করা যায়।",
          },
        ]}
      />
      {children}
    </>
  );
}
