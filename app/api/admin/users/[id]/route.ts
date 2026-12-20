import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import {
  ensureUserSecurityTables,
  clearTwoFactorTokens,
} from "@/lib/twoFactorStore";
import { sendBrandEmail } from "@/lib/templates/brandEmailLayout";
import { roleUpdatedEmailTemplate } from "@/lib/templates/shikkhaEmailTemplates";

async function updateUserHandler(
  req: Request,
  context: { params: { id: string } }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    await ensureUserSecurityTables();
    const { id } = context.params;
    const body = (await req.json()) as {
      name?: string;
      phone?: string | null;
      role?: string;
      classGrade?: number | string | null;
      rollNumber?: number | string | null;
      isActive?: boolean;
      twoFactorEnabled?: boolean;
    };

    const mainAdminEmail = (
      process.env.ADMIN_EMAIL || "ncasn2019@gmail.com"
    )
      .toLowerCase()
      .trim();

    if (id === "admin-master-id") {
      return NextResponse.json(
        { error: "মাস্টার ওনার অ্যাকাউন্ট প্রোটেক্টেড — এখান থেকে পরিবর্তন করা যাবে না" },
        { status: 403 }
      );
    }

    const existingRows = await prisma.$queryRaw<
      {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        role: "ADMIN" | "TEACHER" | "STUDENT";
        classGrade: number | null;
        rollNumber: number | null;
        isActive: boolean;
        twoFactorEnabled: boolean;
      }[]
    >`
      SELECT "id", "name", "email", "phone", "role"::text as "role",
             "classGrade", "rollNumber", "isActive", "twoFactorEnabled"
      FROM "User" WHERE "id" = ${id} LIMIT 1
    `;

    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json(
        { error: "ব্যবহারকারী পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    const targetEmail = existing.email.toLowerCase().trim();
    if (targetEmail === mainAdminEmail) {
      return NextResponse.json(
        { error: "মাস্টার ওনার অ্যাকাউন্ট প্রোটেক্টেড — পরিবর্তন অনুমোদিত নয়" },
        { status: 403 }
      );
    }

    const adminEmail = auth.admin.email.toLowerCase().trim();
    if (
      targetEmail === adminEmail &&
      ((body.role && body.role.toUpperCase() !== "ADMIN") ||
        body.isActive === false)
    ) {
      return NextResponse.json(
        { error: "আপনি নিজের অ্যাডমিন রোল বা স্ট্যাটাস ডাউনগ্রেড/সাসপেন্ড করতে পারবেন না" },
        { status: 400 }
      );
    }

    const nextName =
      body.name !== undefined ? String(body.name).trim() || existing.name : existing.name;
    const nextPhone =
      body.phone !== undefined
        ? body.phone
          ? String(body.phone).trim()
          : null
        : existing.phone;
    const rawRole = body.role ? String(body.role).toUpperCase() : existing.role;
    const nextRole: "ADMIN" | "TEACHER" | "STUDENT" =
      rawRole === "ADMIN" || rawRole === "TEACHER" || rawRole === "STUDENT"
        ? rawRole
        : existing.role;
    const nextClass =
      body.classGrade !== undefined
        ? body.classGrade
          ? Number(body.classGrade)
          : null
        : existing.classGrade;
    const nextRoll =
      body.rollNumber !== undefined
        ? body.rollNumber
          ? Number(body.rollNumber)
          : null
        : existing.rollNumber;
    const nextIsActive =
      body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive;
    const nextTwoFactor =
      body.twoFactorEnabled !== undefined
        ? Boolean(body.twoFactorEnabled)
        : existing.twoFactorEnabled;

    await prisma.$executeRaw`
      UPDATE "User"
      SET
        "name" = ${nextName},
        "phone" = ${nextPhone},
        "role" = ${nextRole}::"Role",
        "classGrade" = ${nextClass},
        "rollNumber" = ${nextRoll},
        "isActive" = ${nextIsActive},
        "twoFactorEnabled" = ${nextTwoFactor},
        "updatedAt" = NOW()
      WHERE "id" = ${id}
    `;

    if (body.twoFactorEnabled === false) {
      await clearTwoFactorTokens(targetEmail);
    }

    // Send email if role changed
    if (body.role && nextRole !== existing.role) {
      sendBrandEmail({
        to: existing.email,
        subject: `নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্ট রোল আপডেট: ${nextRole}`,
        buildHtml: (useCid) =>
          roleUpdatedEmailTemplate({
            name: nextName,
            newRole: nextRole,
            useCid,
          }),
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: "ব্যবহারকারীর তথ্য সফলভাবে আপডেট হয়েছে",
    });
  } catch (err) {
    console.error("[/api/admin/users/[id] PUT/PATCH] error:", err);
    return NextResponse.json(
      { error: "ব্যবহারকারী আপডেট করতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  context: { params: { id: string } }
) {
  return updateUserHandler(req, context);
}

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  return updateUserHandler(req, context);
}

export async function DELETE(
  _req: Request,
  context: { params: { id: string } }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    await ensureUserSecurityTables();
    const { id } = context.params;
    const mainAdminEmail = (
      process.env.ADMIN_EMAIL || "ncasn2019@gmail.com"
    )
      .toLowerCase()
      .trim();

    if (id === "admin-master-id") {
      return NextResponse.json(
        { error: "মাস্টার ওনার অ্যাকাউন্ট মুছে ফেলা যাবে না" },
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

    const targetEmail = user.email.toLowerCase().trim();
    if (targetEmail === mainAdminEmail) {
      return NextResponse.json(
        { error: "মাস্টার ওনার অ্যাকাউন্ট মুছে ফেলা যাবে না" },
        { status: 403 }
      );
    }

    if (targetEmail === auth.admin.email.toLowerCase().trim()) {
      return NextResponse.json(
        { error: "আপনি নিজের লগইন করা অ্যাকাউন্ট মুছতে পারবেন না" },
        { status: 400 }
      );
    }

    await clearTwoFactorTokens(targetEmail);
    await prisma.$executeRaw`
      DELETE FROM "PasswordResetToken" WHERE LOWER("email") = ${targetEmail}
    `.catch(() => {});

    await prisma.user.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "ব্যবহারকারী সফলভাবে ডিলিট করা হয়েছে",
    });
  } catch (err) {
    console.error("[/api/admin/users/[id] DELETE] error:", err);
    return NextResponse.json(
      { error: "ব্যবহারকারী ডিলিট করতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}
