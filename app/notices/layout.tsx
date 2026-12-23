import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "নোটিশ বোর্ড ও পরীক্ষার রুটিন (Nilphamari Cadet Academy Notices)";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমির অফিসিয়াল নোটিশ বোর্ড। কোচিং ক্লাসের সময়সূচি, সাপ্তাহিক ছুটি, মডেল টেস্ট পরীক্ষার রুটিন ও ভর্তি সংক্রান্ত সকল জরুরি ঘোষণা দেখুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/notices",
  keywords: [
    "nilphamari cadet academy notice",
    "notice board ncasn",
    "নোটিশ বোর্ড",
    "নীলফামারী ক্যাডেট একাডেমি নোটিশ",
    "স্কুল পরীক্ষার রুটিন",
    "ছুটির নোটিশ",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি নোটিশ বোর্ড",
});

export default function NoticesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/notices"
        breadcrumbName="নোটিশ বোর্ড (Notices)"
        pageType="CollectionPage"
      />
      {children}
    </>
  );
}
