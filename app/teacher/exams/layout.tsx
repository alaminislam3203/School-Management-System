import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "শিক্ষকের অনলাইন পরীক্ষা ও অটো রেজাল্ট পোর্টাল",
  description:
    "নিজস্ব প্রশ্ন দিয়ে অনলাইন MCQ পরীক্ষা তৈরি করুন, শিক্ষার্থীদের ইনভাইট লিংক পাঠান এবং স্বয়ংক্রিয় মার্কস, র‍্যাঙ্কিং ও ফলাফল দেখুন।",
  path: "/teacher/exams",
  keywords: [
    "অনলাইন পরীক্ষা তৈরি",
    "শিক্ষকের অনলাইন পরীক্ষা সিস্টেম",
    "online exam software for teachers bd",
    "coaching online mcq test system",
  ],
});

export default function TeacherExamsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
