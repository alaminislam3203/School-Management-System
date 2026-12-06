import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "PDF Protect — প্রতিষ্ঠানের নাম, লোগো ওয়াটারমার্ক ও পাসওয়ার্ড সুরক্ষা",
  description:
    "আপনার লেকচার শিট ও প্রশ্নপত্রের PDF ফাইলে নিজের কোচিং/স্কুলের ওয়াটারমার্ক ও পাসওয়ার্ড প্রোটেকশন যোগ করে পাইরেসি থেকে সুরক্ষিত রাখুন।",
  path: "/teacher/pdf-tools/protect",
  keywords: [
    "PDF ওয়াটারমার্ক",
    "PDF পাসওয়ার্ড লক",
    "pdf protect tool bangla",
    "pdf watermark with coaching name",
  ],
});

export default function PdfProtectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
