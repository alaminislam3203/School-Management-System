import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "পাসপোর্ট ছবির ব্যাকগ্রাউন্ড চেঞ্জার (White / Sky Blue Passport Photo BG)";
const DESC =
  "ভর্তি ও চাকরির ফর্মের জন্য পাসপোর্ট ছবির ব্যাকগ্রাউন্ড সহজে সাদা বা হালকা নীল রঙে পরিবর্তন ও ৩০০×৩০০ সাইজে ডাউনলোড করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/photo-bg",
  keywords: [
    ...BRAND_KEYWORDS,
    "passport photo background changer",
    "white background photo maker online",
    "পাসপোর্ট ছবির ব্যাকগ্রাউন্ড পরিবর্তন",
  ],
  ogAlt: TITLE,
});

export default function PhotoBgLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/photo-bg" />
      {children}
    </>
  );
}
