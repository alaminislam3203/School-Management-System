import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "অনলাইন কুইজ ও MCQ মডেল টেস্ট (শ্রেণি ৪-১২ ও HSC)",
  description:
    "শিক্ষানোভা অনলাইন কুইজ পোর্টাল। ৪র্থ থেকে দ্বাদশ শ্রেণির (বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা ও এসএসসি/এইচএসসি) NCTB পাঠ্যবই ভিত্তিক অধ্যায়ভিত্তিক নৈর্ব্যক্তিক ও মডেল টেস্ট পরীক্ষা দিন। ইনস্ট্যান্ট ফলাফল, ব্যাখ্যা ও মেধা তালিকা।",
  keywords: [
    "অনলাইন কুইজ",
    "shikkha nova quiz",
    "শিক্ষানোভা কুইজ",
    "mcq model test bd",
    "class 4 mcq",
    "class 5 quiz",
    "class 6 model test",
    "class 7 online exam",
    "class 8 jsc mcq",
    "class 9 10 ssc mcq",
    "hsc mcq test 2026",
    "hsc physics chemistry biology mcq",
    "নৈর্ব্যক্তিক পরীক্ষা",
    "মডেল টেস্ট",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/quiz",
  },
  openGraph: {
    title: "অনলাইন কুইজ ও MCQ মডেল টেস্ট — শিক্ষানোভা (Shikkha Nova)",
    description:
      "৪র্থ থেকে দ্বাদশ শ্রেণি এবং এসএসসি/এইচএসসি শিক্ষার্থীদের জন্য বিষয়ভিত্তিক ফ্রি ও প্রিমিয়াম অনলাইন কুইজ পরীক্ষা। সাথে সাথে রেজাল্ট ও সঠিক সমাধান দেখুন।",
    url: "https://shikkhanova.com/quiz",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "শিক্ষানোভা অনলাইন কুইজ" }],
  },
};

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
