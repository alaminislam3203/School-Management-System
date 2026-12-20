import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE =
  "আমাদের সম্পর্কে (About Nilphamari Cadet Academy) — একাডেমি পরিচিতি ও ঠিকানা";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি (আনন্দবাবুর পুল, নীলফামারী সদর) এর একাডেমিক রূপকল্প, লক্ষ্য, পাঠদান পদ্ধতি, স্মার্ট টিচার পোর্টাল ও আধুনিক কোচিং ব্যবস্থার বিস্তারিত পরিচিতি।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/about",
  keywords: [
    "nilphamari cadet academy about",
    "about nilphamari cadet academy",
    "নীলফামারী ক্যাডেট একাডেমি সম্পর্কে",
    "একাডেমি পরিচিতি",
    "নীলফামারী কোচিং সেন্টার",
    "আনন্দবাবুর পুল নীলফামারী",
    "মোঃ সুজন হোসেন ",
    "nilphamari cadet academy history",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি পরিচিতি",
});

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/about"
        breadcrumbName="আমাদের সম্পর্কে (About)"
        pageType="AboutPage"
      />
      {children}
    </>
  );
}
