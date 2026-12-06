import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "আমার পিডিএফ শিটসমূহ",
  description: "সংগৃহীত পিডিএফ হ্যান্ডনোট ও শিট তালিকা।",
  path: "/my-pdfs",
  noIndex: true,
});

export default function MyPdfsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
