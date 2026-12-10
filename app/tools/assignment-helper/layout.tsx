import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE = "অ্যাসাইনমেন্ট হেল্পার (Assignment Helper) — কাঠামো, ভূমিকা ও উপসংহার তৈরি";
const DESC =
  "স্কুল ও কলেজের বাংলা বা ইংরেজি অ্যাসাইনমেন্টের শিরোনাম, ভূমিকা, মূল পয়েন্ট ও উপসংহারসহ গোছানো ড্রাফট তৈরি করুন মুহূর্তেই।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/assignment-helper",
  keywords: [...BRAND_KEYWORDS, "assignment helper bangla", "assignment outline maker", "অ্যাসাইনমেন্ট হেল্পার"],
  ogAlt: TITLE,
});

export default function AssignmentHelperLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/assignment-helper" />
      {children}
    </>
  );
}
