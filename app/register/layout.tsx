import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "রেজিস্ট্রেশন করুন (Nilphamari Cadet Academy Register) — নতুন শিক্ষার্থী ও শিক্ষক অ্যাকাউন্ট";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি শিক্ষা পোর্টালে (Nilphamari Cadet Academy Register) নতুন অ্যাকাউন্ট খুলে অনলাইন কুইজ, লেকচার শিট, পরীক্ষার ফলাফল ও টিচার পোর্টাল সেবায় যুক্ত হোন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/register",
  keywords: [
    "shikkhanova register",
    "shikkha nova register",
    "shikkhanova sign up",
    "নীলফামারী ক্যাডেট একাডেমি রেজিস্ট্রেশন",
    "নতুন শিক্ষার্থী নিবন্ধন",
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি রেজিস্ট্রেশন",
});

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/register"
        breadcrumbName="রেজিস্ট্রেশন (Register)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
