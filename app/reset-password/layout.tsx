import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "নতুন পাসওয়ার্ড সেট করুন — Reset Password",
  description: "আপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টের জন্য নতুন পাসওয়ার্ড সেট করুন।",
  path: "/reset-password",
  noIndex: true,
});

export default function ResetPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
