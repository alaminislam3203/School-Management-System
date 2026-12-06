import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "ভেরিফিকেশন কোড যাচাই — Verify Code",
  description: "ইমেইল ভেরিফিকেশন OTP কোড যাচাই করুন।",
  path: "/verify-code",
  noIndex: true,
});

export default function VerifyCodeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
