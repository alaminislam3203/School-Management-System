import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "আমার অ্যাকাউন্ট ও প্রোফাইল ড্যাশবোর্ড",
  description: "শিক্ষার্থী প্রোফাইল, হাজিরা, রসিদ ও অ্যাকাউন্ট সেটিংস।",
  path: "/account",
  noIndex: true,
});

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
