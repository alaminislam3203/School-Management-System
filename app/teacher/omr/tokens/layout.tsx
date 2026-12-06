import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "OMR টোকেন ও উত্তরপত্র ব্যবস্থাপনা",
  description:
    "পরীক্ষার সেট কোড (ক/খ/গ/ঘ), সঠিক উত্তর-টোকেন সংরক্ষণ এবং OMR মূল্যায়নের জন্য ডিজিটাল উত্তর-কি পরিচালনা করুন।",
  path: "/teacher/omr/tokens",
  keywords: [
    "OMR টোকেন",
    "OMR উত্তরপত্র",
    "omr answer key tokens",
    "omr exam key management",
  ],
});

export default function OmrTokensLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
