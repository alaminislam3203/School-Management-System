import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata, STUDENT_COACHING_KEYWORDS } from "@/lib/seoConfig";

const TITLE = "কোর্স ও অনলাইন ব্যাচ (Nilphamari Cadet Academy Courses) — SSC, HSC ও স্কিলস";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি কোর্সসমূহ — ৪র্থ থেকে দ্বাদশ শ্রেণির একাডেমিক ব্যাচ, এসএসসি ও এইচএসসি স্পেশাল কোর্স, অ্যাডমিশন প্রস্তুতি এবং স্কিলস ও আইটি প্রোগ্রামে সহজেই ভর্তি হোন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/courses",
  keywords: [
    "nilphamari cadet academy courses",
    "ncasn courses",
    "অনলাইন কোর্স বাংলাদেশ",
    "এসএসসি ও এইচএসসি ব্যাচ",
    "স্কিলস ও আইটি কোর্স",
    "online batch nilphamari",
    ...STUDENT_COACHING_KEYWORDS.slice(0, 8),
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি কোর্স ও অনলাইন ব্যাচ",
});

export default function CoursesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/courses"
        breadcrumbName="কোর্স ও অনলাইন ব্যাচ (Courses)"
        pageType="CollectionPage"
      />
      {children}
    </>
  );
}
