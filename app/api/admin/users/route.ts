import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { ensureUserSecurityTables } from "@/lib/twoFactorStore";

export const dynamic = "force-dynamic";

interface RawUserRow {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string | null;
  role: "ADMIN" | "TEACHER" | "STUDENT";
  classGrade: number | null;
  rollNumber: number | null;
  twoFactorEnabled: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    await ensureUserSecurityTables();
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const roleFilter = (searchParams.get("role") || "ALL").toUpperCase();
    const statusFilter = (searchParams.get("status") || "ALL").toUpperCase();

    const mainAdminEmail = (process.env.ADMIN_EMAIL || "ncasn2019@gmail.com")
      .toLowerCase()
      .trim();

    const [rawUsers, purchaseCounts, resultCounts] = await Promise.all([
      prisma.$queryRaw<RawUserRow[]>`
        SELECT
          "id", "name", "email", "image", "phone", "role"::text as "role",
          "classGrade", "rollNumber", "twoFactorEnabled", "isActive",
          "createdAt", "updatedAt"
        FROM "User"
        ORDER BY "createdAt" DESC
      `,
      prisma.pdfPurchase
        .groupBy({
          by: ["studentId"],
          _count: { _all: true },
        })
        .catch(() => []),
      prisma.examResult
        .groupBy({
          by: ["studentId"],
          _count: { _all: true },
        })
        .catch(() => []),
    ]);

    const pMap = new Map<string, number>();
    for (const p of purchaseCounts) {
      if (p.studentId) pMap.set(p.studentId, p._count._all);
    }
    const rMap = new Map<string, number>();
    for (const r of resultCounts) {
      if (r.studentId) rMap.set(r.studentId, r._count._all);
    }

    const formatted = rawUsers.map((u) => {
      const cleanEmail = u.email.toLowerCase().trim();
      const isMainAdmin = cleanEmail === mainAdminEmail;
      return {
        ...u,
        isMainAdmin,
        purchasesCount: pMap.get(u.id) || 0,
        resultsCount: rMap.get(u.id) || 0,
      };
    });

    // Ensure Main Admin appears even if not yet persisted in User table
    if (!formatted.some((u) => u.isMainAdmin)) {
      formatted.unshift({
        id: "admin-master-id",
        name: "নীলফামারী ক্যাডেট একাডেমি মাস্টার অ্যাডমিন",
        email: mainAdminEmail,
        image: null,
        phone: "01723464173",
        role: "ADMIN",
        classGrade: null,
        rollNumber: null,
        twoFactorEnabled: false,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        isMainAdmin: true,
        purchasesCount: 0,
        resultsCount: 0,
      });
    }

    // Pin Main Admin at the very top
    formatted.sort((a, b) => {
      if (a.isMainAdmin && !b.isMainAdmin) return -1;
      if (!a.isMainAdmin && b.isMainAdmin) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const stats = {
      total: formatted.length,
      admins: formatted.filter((u) => u.role === "ADMIN").length,
      teachers: formatted.filter((u) => u.role === "TEACHER").length,
      students: formatted.filter((u) => u.role === "STUDENT").length,
      twoFactorCount: formatted.filter((u) => u.twoFactorEnabled).length,
      activeCount: formatted.filter((u) => u.isActive).length,
      suspendedCount: formatted.filter((u) => !u.isActive).length,
    };

    const filtered = formatted.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (statusFilter === "ACTIVE" && !u.isActive) return false;
      if (statusFilter === "SUSPENDED" && u.isActive) return false;
      if (!search) return true;
      return [u.name, u.email, u.phone, u.rollNumber]
        .filter((v) => v !== null && v !== undefined)
        .some((v) => String(v).toLowerCase().includes(search));
    });

    return NextResponse.json({ users: filtered, stats });
  } catch (err) {
    console.error("[/api/admin/users GET] error:", err);
    return NextResponse.json(
      { error: "ব্যবহারকারীর তালিকা লোড করা যায়নি" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    await ensureUserSecurityTables();
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      phone?: string;
      classGrade?: number | string | null;
      rollNumber?: number | string | null;
      twoFactorEnabled?: boolean;
    };

    const name = String(body.name || "").trim();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");
    const rawRole = String(body.role || "STUDENT").toUpperCase();
    const role: "ADMIN" | "TEACHER" | "STUDENT" =
      rawRole === "ADMIN" || rawRole === "TEACHER" ? rawRole : "STUDENT";

    if (!name || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "সঠিক নাম ও ইমেইল ঠিকানা প্রদান করুন" },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে" },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট রয়েছে" },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const phone = body.phone ? String(body.phone).trim() : null;
    const classGrade = body.classGrade ? Number(body.classGrade) : null;
    const rollNumber = body.rollNumber ? Number(body.rollNumber) : null;
    const twoFactor = Boolean(body.twoFactorEnabled);
    const id = `usr_${randomUUID()}`;

    await prisma.$executeRaw`
      INSERT INTO "User" (
        "id", "name", "email", "password", "phone", "role",
        "classGrade", "rollNumber", "twoFactorEnabled", "isActive",
        "createdAt", "updatedAt"
      ) VALUES (
        ${id}, ${name}, ${email}, ${hashedPassword}, ${phone},
        ${role}::"Role", ${classGrade}, ${rollNumber}, ${twoFactor}, true,
        NOW(), NOW()
      )
    `;

    return NextResponse.json(
      {
        success: true,
        message: "নতুন ব্যবহারকারী সফলভাবে তৈরি হয়েছে",
        user: { id, name, email, role, phone, classGrade, rollNumber },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[/api/admin/users POST] error:", err);
    return NextResponse.json(
      { error: "ব্যবহারকারী তৈরি করতে সমস্যা হয়েছে" },
      { status: 500 },
    );
  }
}
