import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "টিচার পোর্টাল সাবস্ক্রিপশন প্ল্যান — ৩ মাস ফ্রি ট্রায়াল, মাসিক ৳৪৯ ও বার্ষিক ৳২৯৯";
const DESCRIPTION =
  "শিক্ষক ও প্রতিষ্ঠানের জন্য সাশ্রয়ী সাবস্ক্রিপশন প্যাকেজ। প্রথম ৯০ দিন ফ্রি ট্রায়াল (৳০), এরপর মাসিক ৳৪৯ অথবা বাৎসরিক ৳২৯৯-এ আনলিমিটেড প্রশ্ন তৈরি, OMR ও স্মার্টবোর্ড।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/teacher/subscription",
  keywords: [
    "টিচার পোর্টাল প্রাইসিং",
    "omr software bangladesh price",
    "question maker software price bd",
    "৩ মাস ফ্রি ট্রায়াল প্রশ্ন তৈরি",
    "coaching software monthly package bangladesh",
  ],
});

export default function TeacherSubscriptionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/teacher/subscription"
        breadcrumbName="সাবস্ক্রিপশন ও প্রাইসিং (Pricing)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
