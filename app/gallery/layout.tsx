import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "ফটো গ্যালারি ও ক্যাম্পাস ইভেন্টস (Shikkha Nova Photo Gallery)";
const DESCRIPTION =
  "শিক্ষানোভা একাডেমি ক্যাম্পাস গ্যালারি। আধুনিক ক্লাসরুম, বার্ষিক ক্রীড়া ও সাংস্কৃতিক অনুষ্ঠান, মেধা পুরস্কার বিতরণী এবং কৃতি শিক্ষার্থীদের স্মরণীয় মুহূর্তসমূহের ফটো সংগ্রহ।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/gallery",
  keywords: [
    "shikkhanova gallery",
    "ফটো গ্যালারি",
    "photo gallery shikkha nova",
    "ক্যাম্পাস ছবি",
    "শিক্ষানোভা গ্যালারি",
  ],
  ogAlt: "শিক্ষানোভা ক্যাম্পাস ফটো গ্যালারি",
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
