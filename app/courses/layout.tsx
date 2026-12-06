import { buildRouteMetadata, STUDENT_COACHING_KEYWORDS } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "অনলাইন ও অফলাইন কোর্স, স্কিলস ও একাডেমিক ব্যাচ (শ্রেণি ৪-১২)",
  description:
    "শিক্ষানোভা কোর্সসমূহ — ৪র্থ থেকে দ্বাদশ শ্রেণির একাডেমিক ব্যাচ, এসএসসি ও এইচএসসি স্পেশাল কোর্স, অ্যাডমিশন প্রস্তুতি এবং স্কিলস ও আইটি প্রোগ্রামে সহজেই ভর্তি হোন।",
  path: "/courses",
  keywords: [
    "অনলাইন কোর্স বাংলাদেশ",
    "এসএসসি ও এইচএসসি ব্যাচ",
    "স্কিলস ও আইটি কোর্স",
    "shikkha nova courses",
    "online batch nilphamari",
    ...STUDENT_COACHING_KEYWORDS.slice(0, 8),
  ],
});

export default function CoursesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
