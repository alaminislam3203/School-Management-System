import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "কুইজ লিডারবোর্ড ও মেধা তালিকা — Shikkha Nova",
  description:
    "শিক্ষানোভা অনলাইন কুইজ লিডারবোর্ড ও মেধা তালিকা। বিষয়ভিত্তিক ও শ্রেণিভিত্তিক কুইজ পরীক্ষায় শীর্ষ স্থান অর্জনকারী শিক্ষার্থীদের স্কোর, মেডেল ও র‍্যাঙ্কিং দেখুন।",
  keywords: [
    "কুইজ লিডারবোর্ড",
    "quiz leaderboard",
    "মেধা তালিকা",
    "shikkha nova leaderboard",
    "শীর্ষ শিক্ষার্থী",
  ],
  alternates: {
    canonical: "https://shikkhanova.com/leaderboard",
  },
  openGraph: {
    title: "কুইজ লিডারবোর্ড ও মেধা তালিকা — শিক্ষানোভা",
    description: "অনলাইন কুইজ প্রতিযোগিতায় সেরা শিক্ষার্থীদের মেধা স্কোর ও র‍্যাঙ্কিং।",
    url: "https://shikkhanova.com/leaderboard",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [{ url: "/logo.svg", width: 1200, height: 630, alt: "কুইজ লিডারবোর্ড" }],
  },
};

export default function LeaderboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
