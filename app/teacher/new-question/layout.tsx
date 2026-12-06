import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "১ ক্লিকে প্রশ্ন তৈরি (Question Studio) — NCTB ৪র্থ–১২শ শ্রেণির প্রশ্নপত্র মেকার";
const DESCRIPTION =
  "বাংলাদেশের স্কুল, কলেজ ও কোচিংয়ের জন্য ১ ক্লিকে NCTB ৪র্থ–১২শ শ্রেণির MCQ ও সৃজনশীল প্রশ্নপত্র তৈরি করুন। নিজের প্রতিষ্ঠানের লোগো, ওয়াটারমার্ক, প্রিন্ট-রেডি PDF ও QR কোড সহ প্রশ্ন ও উত্তরপত্র ডাউনলোড করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/teacher/new-question",
  keywords: [
    "১ ক্লিকে প্রশ্ন তৈরি",
    "প্রশ্ন তৈরির সফটওয়্যার",
    "অনলাইন প্রশ্ন তৈরি",
    "nctb প্রশ্ন ব্যাংক",
    "ek click e proshno toiri",
    "proshno toiri software",
    "proshno bananor apps",
    "online question maker bangladesh",
    "mcq question paper generator bd",
    "bangla question studio",
    "ssc hsc question paper maker pdf",
  ],
});

export default function NewQuestionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/teacher/new-question"
        breadcrumbName="১ ক্লিকে প্রশ্ন তৈরি (Question Studio)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
