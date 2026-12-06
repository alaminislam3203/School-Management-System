import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata, STUDENT_COACHING_KEYWORDS } from "@/lib/seoConfig";

const TITLE = "বিষয় ও অধ্যায়ভিত্তিক MCQ মডেল টেস্ট (Subject Wise Quiz — শ্রেণি ৪–১২)";
const DESCRIPTION =
  "NCTB সিলেবাস অনুযায়ী ৪র্থ থেকে দ্বাদশ (SSC ও HSC ICT, পদার্থ, রসায়ন, জীববিজ্ঞান, গণিত, বাংলা, ইংরেজি) বিষয়ের অধ্যায়ভিত্তিক অনলাইন MCQ পরীক্ষা, ব্যাখ্যা ও তাৎক্ষণিক ফলাফল।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/quiz/subject",
  keywords: [
    "subject wise mcq test",
    "hsc ict mcq test",
    "ssc math mcq quiz",
    "অধ্যায়ভিত্তিক নৈর্ব্যক্তিক পরীক্ষা",
    ...STUDENT_COACHING_KEYWORDS.slice(0, 10),
  ],
  ogAlt: "বিষয়ভিত্তিক অনলাইন কুইজ ও মডেল টেস্ট",
});

export default function QuizSubjectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/quiz/subject"
        breadcrumbName="বিষয়ভিত্তিক কুইজ (Subject Quiz)"
        pageType="CollectionPage"
      />
      {children}
    </>
  );
}
