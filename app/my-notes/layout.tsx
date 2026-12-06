import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "আমার সংগৃহীত লেকচার শিট ও নোটসমূহ",
  description: "আপনার ক্রয়কৃত ও ডাউনলোডযোগ্য পিডিএফ শিট সংগ্রহ।",
  path: "/my-notes",
  noIndex: true,
});

export default function MyNotesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
