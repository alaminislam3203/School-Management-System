import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "মোবাইল ক্যামেরা ও ছবিতে অটো OMR খাতা মূল্যায়ন (OMR Scanner & Evaluator)";
const DESCRIPTION =
  "মোবাইল ক্যামেরা বা OMR শিটের ছবি আপলোড করে নেগেটিভ মার্কিংসহ স্বয়ংক্রিয়ভাবে OMR খাতা চেক করুন। মুহূর্তেই সঠিক উত্তর, ভুল উত্তর, প্রাপ্ত নম্বর ও মেধাতালিকা পান।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/teacher/omr/evaluate",
  keywords: [
    "OMR খাতা চেক করার সফটওয়্যার",
    "মোবাইলে ওএমআর স্ক্যানার",
    "ক্যামেরা দিয়ে ওএমআর মূল্যায়ন",
    "omr scanner software bangladesh",
    "omr khata check korar apps",
    "mobile diye omr check",
    "automatic omr evaluator app",
    "negative marking omr scanner bd",
  ],
});

export default function OmrEvaluateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/teacher/omr/evaluate"
        breadcrumbName="OMR ক্যামেরা মূল্যায়ন (OMR Scanner)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
