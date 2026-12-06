import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "আমার তৈরি প্রশ্ন ও সংরক্ষিত প্রশ্নপত্র (Question Bank Archive)",
  description:
    "আপনার তৈরি সকল প্রশ্নপত্র, উত্তরপত্র ও QR শেয়ার লিংক এক জায়গায় সংরক্ষণ, এডিট ও পুনরায় PDF ডাউনলোড করুন।",
  path: "/teacher/my-questions",
  keywords: [
    "আমার তৈরি প্রশ্ন",
    "পার্সোনাল প্রশ্নব্যাংক",
    "saved question papers archive",
    "teacher question bank bangladesh",
  ],
});

export default function MyQuestionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
