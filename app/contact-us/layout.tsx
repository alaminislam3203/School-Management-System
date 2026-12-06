import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "যোগাযোগ করুন — শাখা, হেল্পলাইন ও টিচার সাপোর্ট",
  description:
    "শিক্ষানোভা একাডেমির সাথে যোগাযোগ করুন। জুম্মাপাড়া, নীলফামারী সদর — হেল্পলাইন ও হোয়াটসঅ্যাপ ০১৭১২৫৯২৫১৯। ভর্তি, কোর্স, শিট ও টিচার পোর্টাল সম্পর্কে সরাসরি বার্তা পাঠান।",
  path: "/contact-us",
  keywords: [
    "শিক্ষানোভা যোগাযোগ",
    "জুম্মাপাড়া নীলফামারী ঠিকানা",
    "contact shikkha nova",
    "shikkhanova helpline 01712592519",
  ],
});

export default function ContactUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
