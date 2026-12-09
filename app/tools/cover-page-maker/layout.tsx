import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "অ্যাসাইনমেন্ট ও ল্যাব রিপোর্ট কভার পেজ মেকার (Assignment Cover Page Maker)";
const DESC =
  "স্কুল, কলেজ ও বিশ্ববিদ্যালয়ের অ্যাসাইনমেন্ট বা ল্যাব রিপোর্টের জন্য ১ ক্লিকে প্রিন্ট-রেডি প্রফেশনাল কভার পেজ তৈরি করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/cover-page-maker",
  keywords: [
    ...BRAND_KEYWORDS,
    "assignment cover page maker",
    "lab report cover page generator bangla",
    "অ্যাসাইনমেন্ট কভার পেজ তৈরি",
  ],
  ogAlt: TITLE,
});

export default function CoverPageMakerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/cover-page-maker" />
      {children}
    </>
  );
}
