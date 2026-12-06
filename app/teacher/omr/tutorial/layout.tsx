import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "OMR ব্যবহারের বাংলা টিউটোরিয়াল ও গাইড (শুরু থেকে মূল্যায়ন)",
  description:
    "কীভাবে A4 OMR শিট তৈরি, প্রিন্ট, উত্তর-সেট টোকেন সেটআপ এবং মোবাইল ক্যামেরায় নির্ভুলভাবে OMR খাতা চেক করবেন তার ধাপে ধাপে বাংলা টিউটোরিয়াল ও গাইড।",
  path: "/teacher/omr/tutorial",
  keywords: [
    "OMR টিউটোরিয়াল বাংলা",
    "কিভাবে OMR খাতা চেক করতে হয়",
    "omr scanner tutorial bangla",
    "how to check omr sheet using mobile",
  ],
});

export default function OmrTutorialLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
