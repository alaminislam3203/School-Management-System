import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "ফটো গ্যালারি ও ক্যাম্পাস ইভেন্টস (Nilphamari Cadet Academy Photo Gallery)";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি ক্যাম্পাস গ্যালারি। আধুনিক ক্লাসরুম, বার্ষিক ক্রীড়া ও সাংস্কৃতিক অনুষ্ঠান, মেধা পুরস্কার বিতরণী এবং কৃতি শিক্ষার্থীদের স্মরণীয় মুহূর্তসমূহের ফটো সংগ্রহ।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/gallery",
  keywords: [
    "nilphamari cadet academy gallery",
    "ফটো গ্যালারি",
    "photo gallery ncasn",
    "ক্যাম্পাস ছবি",
    "নীলফামারী ক্যাডেট একাডেমি গ্যালারি",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি ক্যাম্পাস ফটো গ্যালারি",
});

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/gallery"
        breadcrumbName="ফটো গ্যালারি (Gallery)"
        pageType="CollectionPage"
      />
      {children}
    </>
  );
}
