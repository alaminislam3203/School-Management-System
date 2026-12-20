import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "অ্যাডমিন প্যানেল ও ERP কন্ট্রোল সেন্টার",
  description: "নীলফামারী ক্যাডেট একাডেমি অ্যাডমিন ড্যাশবোর্ড ও ব্যবস্থাপনা প্যানেল।",
  path: "/admin",
  noIndex: true,
});

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
