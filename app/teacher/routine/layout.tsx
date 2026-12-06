import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE =
  "রুটিন মেকার (Routine Maker) — পরীক্ষার রুটিন ও ক্লাস রুটিন তৈরি এবং PDF ডাউনলোড";
const DESCRIPTION =
  "স্কুল, কলেজ ও কোচিং সেন্টারের জন্য ১ ক্লিকে বাংলা পরীক্ষার রুটিন ও সাপ্তাহিক ক্লাস রুটিন তৈরি করুন। NCTB শ্রেণি-ভিত্তিক বিষয় ও কোড অটো-লোড, প্রতিষ্ঠানের লোগো ও স্বাক্ষরসহ A4 প্রিন্ট-রেডি PDF ডাউনলোড করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/teacher/routine",
  keywords: [
    "রুটিন মেকার",
    "পরীক্ষার রুটিন তৈরি",
    "ক্লাস রুটিন মেকার",
    "স্কুল রুটিন তৈরি সফটওয়্যার",
    "কোচিং রুটিন pdf",
    "exam routine maker bangla",
    "class routine generator bd",
    "school routine maker pdf",
    "porikkhar routine toiri",
    "shikkha nova routine maker",
  ],
});

export default function TeacherRoutineLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/teacher/routine"
        breadcrumbName="রুটিন মেকার (Routine Maker)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
