import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "লগইন করুন (Shikkha Nova Login) — শিক্ষার্থী, শিক্ষক ও অভিভাবক পোর্টাল";
const DESCRIPTION =
  "শিক্ষানোভা (Shikkha Nova Login) অ্যাকাউন্টে লগইন করে আপনার রোল নম্বর, হাজিরা রিপোর্ট, ক্রয়কৃত লেকচার শিট, ফলাফল অথবা টিচার পোর্টাল ও OMR ড্যাশবোর্ড ব্যবহার করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/login",
  keywords: [
    "shikkhanova login",
    "shikkha nova login",
    "shikkhanova sign in",
    "শিক্ষানোভা লগইন",
    "teacher login shikkhanova",
    "student login shikkhanova",
  ],
  ogAlt: "শিক্ষানোভা লগইন পোর্টাল",
});

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/login"
        breadcrumbName="লগইন (Login)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
