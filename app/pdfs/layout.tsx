import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata, STUDENT_COACHING_KEYWORDS } from "@/lib/seoConfig";

const TITLE = "পিডিএফ হ্যান্ডনোট, লেকচার শিট ও সাজেশন (Nilphamari Cadet Academy PDFs — শ্রেণি ৪–১২)";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি শিট ও হ্যান্ডনোট সেন্টার। ৪র্থ থেকে দ্বাদশ (HSC) শ্রেণির সকল বিষয়ের সেরা শিক্ষকদের তৈরি স্পেশাল ফাইনাল সাজেশন, অধ্যায়ভিত্তিক লেকচার শিট ও রঙিন হ্যান্ডনোট PDF ডাউনলোড করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/pdfs",
  keywords: [
    "nilphamari cadet academy pdf",
    "ncasn pdf",
    "nilphamari cadet academy handnotes",
    "পিডিএফ হ্যান্ডনোট",
    "লেকচার শিট ডাউনলোড",
    "নীলফামারী ক্যাডেট একাডেমি শিট",
    ...STUDENT_COACHING_KEYWORDS.slice(0, 10),
  ],
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি পিডিএফ হ্যান্ডনোট ও শিট",
});

export default function PdfsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/pdfs"
        breadcrumbName="পিডিএফ হ্যান্ডনোট ও শিট (PDF Notes)"
        pageType="CollectionPage"
      />
      {children}
    </>
  );
}
