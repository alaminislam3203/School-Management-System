import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE =
  "যোগাযোগ করুন (Contact Nilphamari Cadet Academy) — শাখা, হেল্পলাইন ও টিচার সাপোর্ট";
const DESCRIPTION =
  "নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy Contact) — আনন্দবাবুর পুল, নীলফামারী সদর। হেল্পলাইন ও হোয়াটসঅ্যাপ: ০১৭২৩৪৬৪১৭৩, ইমেইল: ncasn2019@gmail.com। ভর্তি, কোর্স, শিট ও টিচার পোর্টাল সম্পর্কে সরাসরি যোগাযোগ করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/contact-us",
  keywords: [
    "nilphamari cadet academy contact",
    "ncasn contact",
    "nilphamari cadet academy contact number",
    "nilphamari cadet academy helpline",
    "nilphamari cadet academy address",
    "নীলফামারী ক্যাডেট একাডেমি যোগাযোগ",
    "আনন্দবাবুর পুল নীলফামারী ঠিকানা",
    "contact nilphamari cadet academy",
    "ncasn helpline 01723464173",
  ],
  ogTitle:
    "Nilphamari Cadet Academy Contact — যোগাযোগ, ঠিকানা ও হেল্পলাইন (০১৭২৩৪৬৪১৭৩)",
  ogAlt: "নীলফামারী ক্যাডেট একাডেমি যোগাযোগ ও হেল্পলাইন",
});

export default function ContactUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RouteJsonLd
        title={TITLE}
        description={DESCRIPTION}
        path="/contact-us"
        breadcrumbName="যোগাযোগ করুন (Contact Us)"
        pageType="ContactPage"
      />
      {children}
    </>
  );
}
