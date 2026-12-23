import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "কোচিং মাসিক ফি পরিশোধ ও ডিজিটাল মানি রসিদ (Nilphamari Cadet Academy Pay Fee)";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি অনলাইন ফি পেমেন্ট পোর্টাল। বিকাশ, নগদ, রকেট ও উপায়ের মাধ্যমে নিরাপদে মাসিক কোচিং ফি প্রদান করুন এবং QR কোডসহ ডিজিটাল মানি রসিদ সংগ্রহ করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/pay-fee",
  keywords: [
    "nilphamari cadet academy pay fee",
    "ncasn fee payment",
    "স্কুল ফি পরিশোধ",
    "বিকাশ ফি প্রদান",
    "নগদ ফি প্রদান",
    "মানি রসিদ ডাউনলোড",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি কোচিং ফি পেমেন্ট",
});

export default function PayFeeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/pay-fee"
        breadcrumbName="মাসিক ফি পরিশোধ (Pay Fee)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
