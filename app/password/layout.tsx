import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "পাসওয়ার্ড ও নিরাপত্তা সেটিংস",
  description: "আপনার অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন ও নিরাপত্তা পরিচালনা করুন।",
  path: "/password",
  noIndex: true,
});

export default function PasswordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
