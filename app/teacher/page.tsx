import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function TeacherRedirectPage() {
  const session = await getServerSession(authOptions);
  const role = String(
    (session?.user as { role?: string } | undefined)?.role || ""
  )
    .toUpperCase()
    .trim();
  const adminEmail = (process.env.ADMIN_EMAIL || "ncasn2019@gmail.com")
    .toLowerCase()
    .trim();
  const userEmail = String(session?.user?.email || "")
    .toLowerCase()
    .trim();

  if (
    session?.user &&
    (role === "ADMIN" || role === "TEACHER" || userEmail === adminEmail)
  ) {
    redirect("/admin");
  }

  redirect("/login?callbackUrl=/admin");
}
