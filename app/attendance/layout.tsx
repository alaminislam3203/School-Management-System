import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "দৈনিক রোল উপস্থিতি ও হাজিরা ব্যবস্থাপনা",
  description: "শিক্ষানোভা রোল ভিত্তিক হাজিরা ব্যবস্থাপনা।",
  path: "/attendance",
  noIndex: true,
});

export default function AttendanceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
