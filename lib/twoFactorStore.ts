import { prisma } from "@/lib/prisma";
import { randomInt, randomUUID } from "crypto";

let securityTablesReady = false;

export async function ensureUserSecurityTables(): Promise<void> {
  if (securityTablesReady) return;
  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false;`
    );
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;`
    );
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "TwoFactorToken" (
        "id" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "code" TEXT NOT NULL,
        "expiresAt" TIMESTAMP(3) NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "TwoFactorToken_pkey" PRIMARY KEY ("id")
      );
    `);
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "TwoFactorToken_email_idx" ON "TwoFactorToken"("email");`
    );
    securityTablesReady = true;
  } catch (err) {
    console.warn("[TwoFactorStore] ensureUserSecurityTables warning:", err);
  }
}

export function generateSixDigitOtp(): string {
  return String(randomInt(100000, 1000000));
}

export async function getUserSecurityState(email: string): Promise<{
  twoFactorEnabled: boolean;
  isActive: boolean;
  existsInDb: boolean;
}> {
  await ensureUserSecurityTables();
  const cleanEmail = email.toLowerCase().trim();
  try {
    const rows = await prisma.$queryRaw<
      { twoFactorEnabled: boolean; isActive: boolean }[]
    >`
      SELECT "twoFactorEnabled", "isActive"
      FROM "User"
      WHERE LOWER("email") = ${cleanEmail}
      LIMIT 1
    `;
    if (rows.length > 0) {
      return {
        twoFactorEnabled: Boolean(rows[0].twoFactorEnabled),
        isActive: rows[0].isActive !== false,
        existsInDb: true,
      };
    }
  } catch (err) {
    console.warn("[TwoFactorStore] getUserSecurityState error:", err);
  }
  return { twoFactorEnabled: false, isActive: true, existsInDb: false };
}

export async function setUserTwoFactorEnabled(
  email: string,
  enabled: boolean,
  fallbackName = "নীলফামারী ক্যাডেট একাডেমি ইউজার",
  fallbackRole: "ADMIN" | "TEACHER" | "STUDENT" = "STUDENT"
): Promise<void> {
  await ensureUserSecurityTables();
  const cleanEmail = email.toLowerCase().trim();
  const existing = await prisma.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "User" WHERE LOWER("email") = ${cleanEmail} LIMIT 1
  `;

  if (existing.length > 0) {
    await prisma.$executeRaw`
      UPDATE "User"
      SET "twoFactorEnabled" = ${enabled}, "updatedAt" = NOW()
      WHERE LOWER("email") = ${cleanEmail}
    `;
    return;
  }

  // Upsert row if Master Admin logs in from env vars and enables 2FA
  await prisma.$executeRaw`
    INSERT INTO "User" (
      "id", "name", "email", "password", "role", "twoFactorEnabled", "isActive", "createdAt", "updatedAt"
    ) VALUES (
      ${`usr_${randomUUID()}`}, ${fallbackName}, ${cleanEmail}, 'master_admin_placeholder',
      ${fallbackRole}::"Role", ${enabled}, true, NOW(), NOW()
    )
    ON CONFLICT ("email") DO UPDATE SET
      "twoFactorEnabled" = ${enabled},
      "updatedAt" = NOW()
  `;
}

export async function issueTwoFactorToken(
  email: string,
  ttlMinutes = 2
): Promise<string> {
  await ensureUserSecurityTables();
  const cleanEmail = email.toLowerCase().trim();
  const code = generateSixDigitOtp();
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  await prisma.$executeRaw`
    DELETE FROM "TwoFactorToken" WHERE LOWER("email") = ${cleanEmail}
  `;

  await prisma.$executeRaw`
    INSERT INTO "TwoFactorToken" ("id", "email", "code", "expiresAt", "createdAt")
    VALUES (${`tfa_${randomUUID()}`}, ${cleanEmail}, ${code}, ${expiresAt}, NOW())
  `;

  return code;
}

export async function verifyAndConsumeTwoFactorToken(
  email: string,
  code: string
): Promise<boolean> {
  await ensureUserSecurityTables();
  const cleanEmail = email.toLowerCase().trim();
  const cleanCode = String(code || "").trim();
  if (!/^\d{6}$/.test(cleanCode)) return false;

  const now = new Date();
  const rows = await prisma.$queryRaw<
    { id: string; code: string; expiresAt: Date }[]
  >`
    SELECT "id", "code", "expiresAt"
    FROM "TwoFactorToken"
    WHERE LOWER("email") = ${cleanEmail}
    ORDER BY "createdAt" DESC
    LIMIT 1
  `;

  if (rows.length === 0) return false;
  const latest = rows[0];
  if (latest.code !== cleanCode) return false;
  if (new Date(latest.expiresAt) <= now) return false;

  await prisma.$executeRaw`
    DELETE FROM "TwoFactorToken" WHERE LOWER("email") = ${cleanEmail}
  `;

  return true;
}

export async function clearTwoFactorTokens(email: string): Promise<void> {
  await ensureUserSecurityTables();
  const cleanEmail = email.toLowerCase().trim();
  await prisma.$executeRaw`
    DELETE FROM "TwoFactorToken" WHERE LOWER("email") = ${cleanEmail}
  `.catch(() => {});
}
