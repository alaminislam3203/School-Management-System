import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "ক্লাসরুম ডিজিটাল স্মার্টবোর্ড ও লাইভ MCQ টিচিং বোর্ড";
const DESCRIPTION =
  "বড় স্ক্রিন, প্রজেক্টর বা ডিজিটাল বোর্ডে লাইভ MCQ স্লাইড, কাউন্টডাউন টাইমার ও ড্রয়িং/হোয়াইটবোর্ড টুলস নিয়ে আধুনিক ক্লাস পরিচালনা করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/teacher/smartboard",
  keywords: [
    "ক্লাসরুম স্মার্টবোর্ড সফটওয়্যার",
    "ডিজিটাল হোয়াইটবোর্ড বাংলা",
    "লাইভ এমসিকিউ প্রেজেন্টেশন",
    "classroom smartboard software bangladesh",
    "interactive teaching board online",
    "live mcq slide presentation tool",
  ],
});

export default function SmartboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/teacher/smartboard"
        breadcrumbName="স্মার্টবোর্ড (Smartboard)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
