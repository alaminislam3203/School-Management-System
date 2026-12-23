import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "লগইন করুন (Nilphamari Cadet Academy Login) — শিক্ষার্থী, শিক্ষক ও অভিভাবক পোর্টাল";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy Login) অ্যাকাউন্টে লগইন করে আপনার রোল নম্বর, হাজিরা রিপোর্ট, ক্রয়কৃত লেকচার শিট, ফলাফল অথবা টিচার পোর্টাল ও OMR ড্যাশবোর্ড ব্যবহার করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/login",
  keywords: [
    "nilphamari cadet academy login",
    "ncasn login",
    "nilphamari cadet academy sign in",
    "নীলফামারী ক্যাডেট একাডেমি লগইন",
    "teacher login nilphamari cadet academy",
    "student login nilphamari cadet academy",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি লগইন পোর্টাল",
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
