import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "পাসওয়ার্ড পুনরুদ্ধার — Forgot Password",
  description: "আপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টের পাসওয়ার্ড পুনরুদ্ধার করুন।",
  path: "/forget-password",
  noIndex: true,
});

export default function ForgetPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
