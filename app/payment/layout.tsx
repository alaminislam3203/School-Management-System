import { buildRouteMetadata } from "@/lib/seoConfig";

export const metadata = buildRouteMetadata({
  title: "অফিশিয়াল পেমেন্ট ও আনলক সেন্টার",
  description: "নীলফামারী ক্যাডেট একাডেমি নিরাপদ পেমেন্ট চেকআউট ও ভেরিফিকেশন গেটওয়ে।",
  path: "/payment",
  noIndex: true,
});

export default function PaymentLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
