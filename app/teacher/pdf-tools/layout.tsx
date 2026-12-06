import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "প্রাতিষ্ঠানিক PDF টুলস — লোগো ওয়াটারমার্ক, পাসওয়ার্ড লক ও A4 Booklet মেকার";
const DESCRIPTION =
  "নিজের স্কুল বা কোচিংয়ের নাম ও লোগোর ওয়াটারমার্ক, পাসওয়ার্ড সুরক্ষা এবং A4 ডুপ্লেক্স প্রিন্ট-রেডি বুকলেট তৈরি করুন এক ক্লিকেই।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/teacher/pdf-tools",
  keywords: [
    "প্রাতিষ্ঠানিক PDF টুলস",
    "পিডিএফ ওয়াটারমার্ক",
    "pdf booklet maker bangladesh",
    "pdf watermark software free",
    "coaching sheet watermark pdf",
  ],
});

export default function PdfToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/teacher/pdf-tools"
        breadcrumbName="প্রাতিষ্ঠানিক PDF টুলস (PDF Tools)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
