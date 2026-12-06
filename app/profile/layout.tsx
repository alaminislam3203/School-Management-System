import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "শিক্ষার্থী প্রোফাইল ও অ্যাকাউন্ট তথ্য",
  description: "আপনার ব্যক্তিগত তথ্য, শ্রেণি ও রোল নম্বর প্রোফাইল।",
  path: "/profile",
  noIndex: true,
});

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
