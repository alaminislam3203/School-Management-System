import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "পরীক্ষার হলের ডিজিটাল টাইমার (Exam Hall Countdown Clock) — ফুলস্ক্রিন টাইমার";
const DESC =
  "ক্লাসরুম স্মার্টবোর্ড বা প্রজেক্টরে পরীক্ষার সময় গণনার জন্য বড় ডিজিটাল কাউন্টডাউন টাইমার ও শেষ ১৫ মিনিটের সতর্কতা অ্যালার্ট।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/exam-timer",
  keywords: [
    ...BRAND_KEYWORDS,
    "exam hall countdown timer",
    "classroom exam clock online",
    "পরীক্ষার হলের ঘড়ি",
    "এক্সাম টাইমার",
  ],
  ogAlt: TITLE,
});

export default function ExamTimerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema name={TITLE} description={DESC} path="/tools/exam-timer" />
      {children}
    </>
  );
}
