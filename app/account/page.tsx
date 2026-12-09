import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountRedirectPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login?callbackUrl=/account");
  }

  const role = String(
    (session.user as { role?: string } | undefined)?.role || "STUDENT"
  ).toUpperCase();

  if (role === "ADMIN") {
    redirect("/admin?tab=settings");
  }
  if (role === "TEACHER") {
    redirect("/teacher/account");
  }

  redirect("/student/account");
}
