import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "ব্যবহারের নিয়মাবলী ও শর্তাবলী (Terms & Conditions — Shikkha Nova)";
const DESCRIPTION =
  "শিক্ষানোভা অনলাইন পোর্টাল, টিচার প্ল্যান, শিট ক্রয়, ফি পরিশোধ ও কুইজ সেবা ব্যবহারের প্রাতিষ্ঠানিক নিয়মাবলী ও নীতিমালা।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/terms-and-conditions",
  keywords: [
    "shikkhanova terms",
    "terms and conditions",
    "শর্তাবলী",
    "ব্যবহারের নিয়মাবলী",
  ],
  ogAlt: "ব্যবহারের শর্তাবলী — শিক্ষানোভা",
});

export default function TermsAndConditionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/terms-and-conditions"
        breadcrumbName="শর্তাবলী ও নিয়মাবলী (Terms)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
