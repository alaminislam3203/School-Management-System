import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "স্মার্ট OMR শিট মেকার ও A4 OMR ফর্ম জেনারেটর (২০–১০০ প্রশ্ন)";
const DESCRIPTION =
  "প্রতিষ্ঠানের নাম, রোল, সেট কোড ও বাংলা/ইংরেজি বাবল (ক খ গ ঘ / A B C D) সহ ২০ থেকে ১০০ প্রশ্নের A4 OMR শিট তৈরি ও প্রিন্ট করুন এক ক্লিকেই।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/teacher/omr",
  keywords: [
    "OMR শিট তৈরির সফটওয়্যার",
    "A4 OMR শিট ডাউনলোড",
    "ওএমআর ফর্ম মেকার",
    "omr sheet maker bangladesh",
    "omr sheet generator pdf",
    "omr sheet bananor software",
    "bangla omr sheet pdf download",
    "custom coaching omr sheet maker",
  ],
});

export default function OmrMakerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/teacher/omr"
        breadcrumbName="OMR শিট মেকার (OMR Generator)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
