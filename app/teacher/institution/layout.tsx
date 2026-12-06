import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "আমার প্রতিষ্ঠান ও ব্র্যান্ডিং সেটআপ (লোগো, নাম ও ওয়াটারমার্ক)",
  description:
    "আপনার স্কুল, কলেজ বা কোচিংয়ের নাম, ঠিকানা ও লোগো সেট করুন—সব প্রশ্নপত্র, OMR শিট ও PDF শিটে অটোমেটিক ব্র্যান্ডিং ও ওয়াটারমার্ক যুক্ত হবে।",
  path: "/teacher/institution",
  keywords: [
    "প্রতিষ্ঠান ব্র্যান্ডিং সেটআপ",
    "প্রশ্নপত্রে কোচিংয়ের লোগো ও নাম",
    "coaching branding setup bangladesh",
  ],
});

export default function TeacherInstitutionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
