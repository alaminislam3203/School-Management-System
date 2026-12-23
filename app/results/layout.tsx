import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "পরীক্ষার ফলাফল ও মার্কশিট (Nilphamari Cadet Academy Results ২০২৬)";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি কোচিংয়ের মাসিক মূল্যায়ন ও সাময়িক পরীক্ষার ফলাফল অনুসন্ধান করুন। শ্রেণি ও রোল নম্বর দিয়ে তাৎক্ষণিক প্রাপ্ত নম্বর, গ্রেড, জিপিএ ও ডিজিটাল মার্কশিট দেখুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/results",
  keywords: [
    "nilphamari cadet academy result",
    "ncasn result",
    "nilphamari cadet academy marksheet",
    "স্কুল পরীক্ষার রেজাল্ট",
    "নীলফামারী ক্যাডেট একাডেমি রেজাল্ট",
    "রোল নম্বর রেজাল্ট",
    "নীলফামারী ক্যাডেট একাডেমি মার্কশিট",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি পরীক্ষার ফলাফল ও মার্কশিট",
});

export default function ResultsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/results"
        breadcrumbName="পরীক্ষার ফলাফল (Results)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
