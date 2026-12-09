import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE =
  "QR Code জেনারেটর — নোট, প্রশ্নপত্র ও ক্লাস লিংকের জন্য ফ্রি QR কোড";
const DESC =
  "যেকোনো ওয়েবসাইট লিংক, লেকচার শিট, ভিডিও ক্লাস বা টেক্সটের জন্য ১ ক্লিকেই হাই-রেজোলিউশন QR Code তৈরি ও ডাউনলোড করুন।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/qr-generator",
  keywords: [
    ...BRAND_KEYWORDS,
    "qr code generator free",
    "qr code maker bangladesh",
    "কিউআর কোড জেনারেটর",
  ],
  ogAlt: TITLE,
});

export default function QrGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/qr-generator"
      />
      {children}
    </>
  );
}
