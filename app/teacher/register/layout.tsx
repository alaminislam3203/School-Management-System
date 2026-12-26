import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "টিচার ও প্রতিষ্ঠান রেজিস্ট্রেশন (Nilphamari Cadet Academy Teacher Register — ৩ মাস ফ্রি)";
const DESCRIPTION =
  "শিক্ষক, প্রাইভেট টিউটর, স্কুল বা কোচিং সেন্টারের জন্য ফ্রি অ্যাকাউন্ট খুলুন। ৯০ দিন সম্পূর্ণ বিনামূল্যে ১-ক্লিক প্রশ্ন তৈরি, A4 OMR মেকার, ক্যামেরা OMR স্ক্যানার, স্মার্টবোর্ড ও PDF টুলস ব্যবহার করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/teacher/register",
  keywords: [
    "nilphamari cadet academy teacher register",
    "টিচার রেজিস্ট্রেশন",
    "শিক্ষক পোর্টাল ফ্রি ট্রায়াল",
    "কোচিং রেজিস্ট্রেশন বাংলাদেশ",
    "free 90 day teacher portal bangladesh",
    "proshno toiri software free trial",
  ],
});

export default function TeacherRegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/teacher/register"
        breadcrumbName="টিচার ফ্রি রেজিস্ট্রেশন (Teacher Register)"
        pageType="WebPage"
      />
      {children}
    </>
  );
}
