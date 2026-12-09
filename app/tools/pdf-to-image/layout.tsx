import type { Metadata } from "next";
import { buildRouteMetadata, BRAND_KEYWORDS } from "@/lib/seoConfig";
import ToolSeoSchema from "@/components/tools/ToolSeoSchema";

const TITLE = "PDF to JPG / PNG কনভার্টার — PDF থেকে ছবি বের করার ফ্রি টুল";
const DESC =
  "যেকোনো PDF-এর প্রতিটি পৃষ্ঠাকে হাই-কোয়ালিটি JPG বা PNG ছবিতে রূপান্তর করে ডাউনলোড করুন সরাসরি ব্রাউজারেই।";

export const metadata: Metadata = buildRouteMetadata({
  title: TITLE,
  description: DESC,
  path: "/tools/pdf-to-image",
  keywords: [
    ...BRAND_KEYWORDS,
    "pdf to jpg converter online",
    "pdf to image free bangladesh",
    "পিডিএফ থেকে ছবি",
    "পিডিএফ টু জেপিজি",
  ],
  ogAlt: TITLE,
});

export default function PdfToImageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolSeoSchema
        name={TITLE}
        description={DESC}
        path="/tools/pdf-to-image"
        faqs={[
          {
            question: "PDF থেকে কি সব পৃষ্ঠা ছবি হিসেবে ডাউনলোড করা যাবে?",
            answer:
              "হ্যাঁ, PDF আপলোড করলেই প্রতিটি পৃষ্ঠার পরিষ্কার প্রিভিউ ও আলাদা JPG ডাউনলোড বাটন পাবেন।",
          },
        ]}
      />
      {children}
    </>
  );
}
