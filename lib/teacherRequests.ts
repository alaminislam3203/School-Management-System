import prisma from "./prisma";
import { saveTeacherInstitution } from "./teacherStorage";
import { sendBrandEmail } from "./templates/brandEmailLayout";
import { roleUpdatedEmailTemplate } from "./templates/shikkhaEmailTemplates";

export type TeacherRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface TeacherApprovalRequestRecord {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  institutionName: string;
  designation: string | null;
  division: string | null;
  district: string | null;
  status: TeacherRequestStatus;
  note: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

let tableEnsured = false;

export async function ensureTeacherRequestsTable(): Promise<void> {
  if (tableEnsured) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "TeacherApprovalRequest" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "phone" TEXT,
        "institutionName" TEXT NOT NULL,
        "designation" TEXT,
        "division" TEXT,
        "district" TEXT,
        "status" TEXT NOT NULL DEFAULT 'PENDING',
        "note" TEXT,
        "reviewedBy" TEXT,
        "reviewedAt" TIMESTAMPTZ,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "idx_teacher_req_user" ON "TeacherApprovalRequest" ("userId")
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "idx_teacher_req_status" ON "TeacherApprovalRequest" ("status")
    `);
    tableEnsured = true;
  } catch (err) {
    console.error("[ensureTeacherRequestsTable] error:", err);
  }
}

export async function upsertTeacherApprovalRequest(input: {
  userId: string;
  name: string;
  email: string;
  phone?: string | null;
  institutionName: string;
  designation?: string | null;
  division?: string | null;
  district?: string | null;
}): Promise<TeacherApprovalRequestRecord | null> {
  await ensureTeacherRequestsTable();
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim();
  const cleanInst = input.institutionName.trim();
  const cleanPhone = input.phone?.trim() || null;
  const cleanDesignation = input.designation?.trim() || null;
  const cleanDivision = input.division?.trim() || "ঢাকা";
  const cleanDistrict = input.district?.trim() || "ঢাকা";

  const existing = await prisma.$queryRaw<TeacherApprovalRequestRecord[]>`
    SELECT * FROM "TeacherApprovalRequest"
    WHERE "userId" = ${input.userId} OR LOWER("email") = ${cleanEmail}
    ORDER BY "updatedAt" DESC
    LIMIT 1
  `;

  if (existing[0]) {
    const id = existing[0].id;
    await prisma.$executeRaw`
      UPDATE "TeacherApprovalRequest"
      SET
        "userId" = ${input.userId},
        "name" = ${cleanName},
        "email" = ${cleanEmail},
        "phone" = ${cleanPhone},
        "institutionName" = ${cleanInst},
        "designation" = ${cleanDesignation},
        "division" = ${cleanDivision},
        "district" = ${cleanDistrict},
        "status" = 'PENDING',
        "note" = NULL,
        "reviewedBy" = NULL,
        "reviewedAt" = NULL,
        "updatedAt" = NOW()
      WHERE "id" = ${id}
    `;
    const updated = await prisma.$queryRaw<TeacherApprovalRequestRecord[]>`
      SELECT * FROM "TeacherApprovalRequest" WHERE "id" = ${id} LIMIT 1
    `;
    return updated[0] || null;
  }

  const id = `treq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await prisma.$executeRaw`
    INSERT INTO "TeacherApprovalRequest" (
      "id", "userId", "name", "email", "phone",
      "institutionName", "designation", "division", "district",
      "status", "createdAt", "updatedAt"
    )
    VALUES (
      ${id}, ${input.userId}, ${cleanName}, ${cleanEmail}, ${cleanPhone},
      ${cleanInst}, ${cleanDesignation}, ${cleanDivision}, ${cleanDistrict},
      'PENDING', NOW(), NOW()
    )
  `;
  const created = await prisma.$queryRaw<TeacherApprovalRequestRecord[]>`
    SELECT * FROM "TeacherApprovalRequest" WHERE "id" = ${id} LIMIT 1
  `;
  return created[0] || null;
}

export async function getTeacherRequestByUser(
  userId?: string | null,
  email?: string | null
): Promise<TeacherApprovalRequestRecord | null> {
  if (!userId && !email) return null;
  await ensureTeacherRequestsTable();
  const cleanEmail = (email || "").trim().toLowerCase();
  const rows = await prisma.$queryRaw<TeacherApprovalRequestRecord[]>`
    SELECT * FROM "TeacherApprovalRequest"
    WHERE (${userId || ""} <> '' AND "userId" = ${userId || ""})
       OR (${cleanEmail} <> '' AND LOWER("email") = ${cleanEmail})
    ORDER BY "updatedAt" DESC
    LIMIT 1
  `;
  return rows[0] || null;
}

export async function listTeacherApprovalRequests(
  statusFilter?: string
): Promise<TeacherApprovalRequestRecord[]> {
  await ensureTeacherRequestsTable();
  const upper = (statusFilter || "ALL").toUpperCase();
  if (upper === "PENDING" || upper === "APPROVED" || upper === "REJECTED") {
    return await prisma.$queryRaw<TeacherApprovalRequestRecord[]>`
      SELECT * FROM "TeacherApprovalRequest"
      WHERE "status" = ${upper}
      ORDER BY "updatedAt" DESC
    `;
  }
  return await prisma.$queryRaw<TeacherApprovalRequestRecord[]>`
    SELECT * FROM "TeacherApprovalRequest"
    ORDER BY
      CASE WHEN "status" = 'PENDING' THEN 0 WHEN "status" = 'APPROVED' THEN 1 ELSE 2 END,
      "updatedAt" DESC
  `;
}

export async function reviewTeacherApprovalRequest(input: {
  id: string;
  action: "APPROVE" | "REJECT";
  adminEmail: string;
  note?: string;
}): Promise<{ ok: boolean; error?: string; request?: TeacherApprovalRequestRecord }> {
  await ensureTeacherRequestsTable();
  const rows = await prisma.$queryRaw<TeacherApprovalRequestRecord[]>`
    SELECT * FROM "TeacherApprovalRequest" WHERE "id" = ${input.id} LIMIT 1
  `;
  const reqRow = rows[0];
  if (!reqRow) {
    return { ok: false, error: "আবেদনটি পাওয়া যায়নি" };
  }

  const nextStatus: TeacherRequestStatus =
    input.action === "APPROVE" ? "APPROVED" : "REJECTED";
  const cleanNote = input.note?.trim() || null;

  await prisma.$executeRaw`
    UPDATE "TeacherApprovalRequest"
    SET
      "status" = ${nextStatus},
      "note" = ${cleanNote},
      "reviewedBy" = ${input.adminEmail},
      "reviewedAt" = NOW(),
      "updatedAt" = NOW()
    WHERE "id" = ${reqRow.id}
  `;

  if (input.action === "APPROVE") {
    // Auto-update User role to TEACHER in database
    await prisma.$executeRaw`
      UPDATE "User"
      SET "role" = 'TEACHER'::"Role", "updatedAt" = NOW()
      WHERE "id" = ${reqRow.userId} OR LOWER("email") = ${reqRow.email.toLowerCase()}
    `;

    // Auto-register / approve their institution for 3 months free trial
    await saveTeacherInstitution({
      userId: reqRow.userId,
      teacherName: reqRow.name,
      email: reqRow.email,
      phone: reqRow.phone || "",
      institutionName: reqRow.institutionName,
      division: reqRow.division || "ঢাকা",
      district: reqRow.district || "ঢাকা",
      upazila: "",
      address: "",
      officialPhone: reqRow.phone || "",
      isApproved: true,
      trialStartDate: new Date().toISOString(),
      trialEndDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      subscriptionPlan: "FREE_TRIAL",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // Notify user via email (non-blocking)
    sendBrandEmail({
      to: reqRow.email,
      subject: "অভিনন্দন! আপনার শিক্ষক অ্যাকাউন্ট অনুমোদিত হয়েছে",
      buildHtml: (useCid) =>
        roleUpdatedEmailTemplate({
          name: reqRow.name,
          newRole: "TEACHER",
          useCid,
        }),
    }).catch(() => {});
  }

  const updated = await prisma.$queryRaw<TeacherApprovalRequestRecord[]>`
    SELECT * FROM "TeacherApprovalRequest" WHERE "id" = ${reqRow.id} LIMIT 1
  `;
  return { ok: true, request: updated[0] };
}
