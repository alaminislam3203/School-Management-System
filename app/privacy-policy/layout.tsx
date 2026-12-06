import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "গোপনীয়তা নীতিমালা (Privacy Policy — Shikkha Nova)";
const DESCRIPTION =
  "শিক্ষানোভা প্ল্যাটফর্ম ব্যবহারকারীদের ব্যক্তিগত তথ্যের সুরক্ষা, নিরাপত্তা ও প্রাতিষ্ঠানিক গোপনীয়তা নিশ্চিতকরণ নীতিমালা ও নির্দেশিকা।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/privacy-policy",
  keywords: [
    "shikkhanova privacy policy",
    "privacy policy",
    "গোপনীয়তা নীতিমালা",
    "ডাটা নিরাপত্তা",
  ],
  ogAlt: "গোপনীয়তা নীতিমালা — শিক্ষানোভা",
});

export default function PrivacyPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/privacy-policy"
        breadcrumbName="গোপনীয়তা নীতিমালা (Privacy Policy)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
