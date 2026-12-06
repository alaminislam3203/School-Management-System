import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "আমাদের সম্পর্কে (About Shikkha Nova) — একাডেমি পরিচিতি ও ঠিকানা";
const DESCRIPTION =
  "শিক্ষানোভা একাডেমি (জুম্মাপাড়া, নীলফামারী সদর) এর একাডেমিক রূপকল্প, লক্ষ্য, পাঠদান পদ্ধতি, স্মার্ট টিচার পোর্টাল ও আধুনিক কোচিং ব্যবস্থার বিস্তারিত পরিচিতি।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/about",
  keywords: [
    "shikkhanova about",
    "about shikkha nova",
    "শিক্ষানোভা সম্পর্কে",
    "একাডেমি পরিচিতি",
    "নীলফামারী কোচিং সেন্টার",
    "জুম্মাপাড়া নীলফামারী",
    "মোঃ রবিউল ইসলাম",
    "shikkha nova academy history",
  ],
  ogAlt: "শিক্ষানোভা একাডেমি পরিচিতি",
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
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
