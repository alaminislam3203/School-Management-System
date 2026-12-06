import RouteJsonLd from "@/components/common/RouteJsonLd";
import { buildRouteMetadata } from "@/lib/seoConfig";

const TITLE = "যোগাযোগ করুন (Contact Shikkha Nova) — শাখা, হেল্পলাইন ও টিচার সাপোর্ট";
const DESCRIPTION =
  "শিক্ষানোভা একাডেমি (Shikkha Nova Contact) — জুম্মাপাড়া, নীলফামারী সদর। হেল্পলাইন ও হোয়াটসঅ্যাপ: ০১৭১২৫৯২৫১৯, ইমেইল: robiulnil101@gmail.com। ভর্তি, কোর্স, শিট ও টিচার পোর্টাল সম্পর্কে সরাসরি যোগাযোগ করুন।";

export const metadata = buildRouteMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/contact-us",
  keywords: [
    "shikkhanova contact",
    "shikkha nova contact",
    "shikkhanova contact number",
    "shikkhanova helpline",
    "shikkhanova address nilphamari",
    "শিক্ষানোভা যোগাযোগ",
    "জুম্মাপাড়া নীলফামারী ঠিকানা",
    "contact shikkha nova",
    "shikkhanova helpline 01712592519",
  ],
  ogTitle: "Shikkha Nova Contact — যোগাযোগ, ঠিকানা ও হেল্পলাইন (০১৭১২৫৯২৫১৯)",
  ogAlt: "শিক্ষানোভা যোগাযোগ ও হেল্পলাইন",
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
