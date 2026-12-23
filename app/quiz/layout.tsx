import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata, STUDENT_COACHING_KEYWORDS } from "@/lib/seoConfig";

const TITLE = "অনলাইন কুইজ ও MCQ মডেল টেস্ট (Nilphamari Cadet Academy Quiz — শ্রেণি ৪–১২ ও HSC)";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি অনলাইন কুইজ পোর্টাল। ৪র্থ থেকে দ্বাদশ শ্রেণির (বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা ও এসএসসি/এইচএসসি) NCTB পাঠ্যবই ভিত্তিক অধ্যায়ভিত্তিক নৈর্ব্যক্তিক ও মডেল টেস্ট পরীক্ষা দিন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/quiz",
  keywords: [
    "nilphamari cadet academy quiz",
    "ncasn quiz",
    "nilphamari cadet academy model test",
    "অনলাইন কুইজ",
    "নীলফামারী ক্যাডেট একাডেমি কুইজ",
    "mcq model test bd",
    ...STUDENT_COACHING_KEYWORDS.slice(0, 12),
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি অনলাইন কুইজ ও মডেল টেস্ট",
});

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/quiz"
        breadcrumbName="অনলাইন কুইজ ও মডেল টেস্ট (Quiz)"
        pageType="CollectionPage"
      />
      {children}
    </>
  );
}
