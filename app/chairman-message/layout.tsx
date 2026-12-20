import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "চেয়ারম্যানের বার্তা (Chairman Message) — মোঃ সুজন হোসেন ";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমির প্রতিষ্ঠাতা ও পরিচালক মোঃ সুজন হোসেন ের শিক্ষার্থী ও অভিভাবকদের উদ্দেশ্যে বিশেষ দিকনির্দেশনামূলক বার্তা, প্রতিশ্রুতি ও শিক্ষাদান দর্শন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/chairman-message",
  keywords: [
    "shikkhanova chairman",
    "chairman message shikkha nova",
    "চেয়ারম্যানের বার্তা",
    "মোঃ সুজন হোসেন ",
    "Md. Robiul Islam",
    "নীলফামারী ক্যাডেট একাডেমি চেয়ারম্যান",
    "shikkha nova director message",
  ],
  ogAlt: "চেয়ারম্যান ও পরিচালকের বার্তা — মোঃ সুজন হোসেন ",
});

export default function ChairmanMessageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/chairman-message"
        breadcrumbName="চেয়ারম্যানের বার্তা (Chairman Message)"
        pageType="ProfilePage"
      />
      {children}
    </>
  );
}
