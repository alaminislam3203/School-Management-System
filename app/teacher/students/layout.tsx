import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "প্রতিষ্ঠানের শিক্ষার্থী তালিকা ও ইনভাইট ব্যবস্থাপনা",
  description:
    "আপনার কোচিং বা স্কুলের শিক্ষার্থীদের যুক্ত করুন, ব্যাচ ও শ্রেণি অনুযায়ী তালিকা পরিচালনা করুন এবং ইনভাইট লিংক শেয়ার করুন।",
  path: "/teacher/students",
  keywords: [
    "শিক্ষার্থী তালিকা ব্যবস্থাপনা",
    "কোচিং স্টুডেন্ট ম্যানেজমেন্ট",
    "coaching student management bd",
  ],
});

export default function TeacherStudentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
