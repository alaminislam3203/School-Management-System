import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "প্রতিষ্ঠানে যুক্ত হোন (Join Institute) — শিক্ষার্থী যোগদান পোর্টাল";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি টিচার পোর্টালের অধীনে আপনার স্কুল, কলেজ বা কোচিং সেন্টারে অনলাইনে শিক্ষার্থী হিসেবে যোগদানের আবেদন করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/join-institute",
  keywords: [
    "join institute nilphamari cadet academy",
    "প্রতিষ্ঠানে যুক্ত হোন",
    "student batch join",
    "nilphamari cadet academy join",
  ],
  ogAlt: "প্রতিষ্ঠানে যুক্ত হোন — নীলফামারী ক্যাডেট একাডেমি",
});

export default function JoinInstituteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/join-institute"
        breadcrumbName="প্রতিষ্ঠানে যুক্ত হোন (Join Institute)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
