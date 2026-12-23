import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export interface AdminIdentity {
  email: string;
  name: string;
  image?: string | null;
  role: string;
}

export async function getAdminIdentity(): Promise<AdminIdentity | null> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return null;

    const adminEmail = (process.env.ADMIN_EMAIL || "ncasn2019@gmail.com")
      .toLowerCase()
      .trim();
    const userEmail = session.user.email.toLowerCase().trim();
    const isAdmin =
      session.user.role === "ADMIN" ||
      session.user.role === "TEACHER" ||
      userEmail === adminEmail;

    if (!isAdmin) return null;

    return {
      email: session.user.email,
      name: session.user.name || "Nilphamari Cadet Academy",
      image: session.user.image || null,
      role: session.user.role || "ADMIN",
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<
  | { ok: true; admin: AdminIdentity }
  | { ok: false; response: NextResponse }
> {
  const admin = await getAdminIdentity();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unauthorized — Admin access required." },
        { status: 401 }
      ),
    };
  }
  return { ok: true, admin };
}
