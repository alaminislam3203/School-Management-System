import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

export async function POST(
  req: Request,
  context: { params: { id: string } }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { id } = context.params;
    const body = (await req.json()) as { newPassword?: string };
    const newPassword = String(body.newPassword || "");

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে" },
        { status: 400 }
      );
    }

    const mainAdminEmail = (
      process.env.ADMIN_EMAIL || "robiulnil101@gmail.com"
    )
      .toLowerCase()
      .trim();

    if (id === "admin-master-id") {
      return NextResponse.json(
        { error: "মাস্টার ওনার পাসওয়ার্ড এখান থেকে পরিবর্তন করা যাবে না" },
        { status: 403 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true },
    });
    if (!user) {
      return NextResponse.json(
        { error: "ব্যবহারকারী পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    if (user.email.toLowerCase().trim() === mainAdminEmail) {
      return NextResponse.json(
        { error: "মাস্টার ওনার পাসওয়ার্ড প্রোটেক্টেড" },
        { status: 403 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    return NextResponse.json({
      success: true,
      message: "ব্যবহারকারীর পাসওয়ার্ড রিসেট সম্পন্ন হয়েছে",
    });
  } catch (err) {
    console.error("[/api/admin/users/[id]/reset-password POST] error:", err);
    return NextResponse.json(
      { error: "পাসওয়ার্ড রিসেট করা যায়নি" },
      { status: 500 }
    );
  }
}
