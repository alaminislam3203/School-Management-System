import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "কুইজ লিডারবোর্ড ও মেধা তালিকা (Nilphamari Cadet Academy Leaderboard)";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি অনলাইন কুইজ লিডারবোর্ড ও মেধা তালিকা। বিষয়ভিত্তিক ও শ্রেণিভিত্তিক কুইজ পরীক্ষায় শীর্ষ স্থান অর্জনকারী শিক্ষার্থীদের স্কোর, মেডেল ও র‍্যাঙ্কিং দেখুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/leaderboard",
  keywords: [
    "nilphamari cadet academy leaderboard",
    "quiz leaderboard bangladesh",
    "কুইজ লিডারবোর্ড",
    "মেধা তালিকা",
    "শীর্ষ শিক্ষার্থী",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি কুইজ লিডারবোর্ড",
});

export default function LeaderboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/leaderboard"
        breadcrumbName="লিডারবোর্ড ও মেধাতালিকা (Leaderboard)"
        pageType="CollectionPage"
      />
      {children}
    </>
  );
}
