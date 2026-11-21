import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "লগইন করুন — শিক্ষার্থী ও অভিভাবক পোর্টাল | Shikkha Nova",
  description:
    "শিক্ষানোভা একাউন্টে লগইন করে আপনার রোল নম্বর, হাজিরা রিপোর্ট, ক্রয়কৃত লেকচার শিট ও পরীক্ষার ফলাফল দেখুন।",
  alternates: {
    canonical: "https://shikkhanova.com/login",
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
