import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "নতুন শিক্ষার্থী নিবন্ধন — Shikkha Nova",
  description:
    "শিক্ষানোভা শিক্ষা পোর্টালে নতুন একাউন্ট খুলে কুইজ পরীক্ষা, লেকচার শিট ও পরীক্ষার ফলাফল সেবায় যুক্ত হোন।",
  alternates: {
    canonical: "https://shikkhanova.com/register",
  },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
