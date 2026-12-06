import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "ভিডিও ক্লাস ও অনলাইন লেকচার (Shikkha Nova Video Classes)";
const DESCRIPTION =
  "শিক্ষানোভা অনলাইন ভিডিও ক্লাস পোর্টাল। ৪র্থ থেকে দ্বাদশ শ্রেণির গণিত, বিজ্ঞান, ইংরেজি, পদার্থ, রসায়ন ও জীববিজ্ঞানের জটিল টপিকের সহজ অনলাইন ভিডিও লেকচার দেখুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/videos",
  keywords: [
    "shikkhanova videos",
    "shikkha nova youtube",
    "ভিডিও ক্লাস",
    "video lessons bangla",
    "class 9 10 math video",
    "hsc physics lecture bangla",
  ],
  ogAlt: "শিক্ষানোভা ভিডিও ক্লাস ও লেকচার",
});

export default function VideosLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/videos"
        breadcrumbName="ভিডিও ক্লাস (Video Classes)"
        pageType="CollectionPage"
      />
      {children}
    </>
  );
}
