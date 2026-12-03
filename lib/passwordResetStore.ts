import prisma from "@/lib/prisma";

let tableEnsured = false;

/**
 * Ensures the "PasswordResetToken" table exists in PostgreSQL without risking
 * any existing unmanaged tables in the database.
 */
export async function ensurePasswordResetTable(): Promise<void> {
  if (tableEnsured) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "PasswordResetToken" (
        "id" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "code" TEXT NOT NULL,
        "expiresAt" TIMESTAMP(3) NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
      );
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "PasswordResetToken_email_idx"
      ON "PasswordResetToken"("email");
    `);
    tableEnsured = true;
  } catch (err) {
    console.warn("ensurePasswordResetTable warning:", err);
  }
}

export async function deleteResetTokensForEmail(email: string): Promise<void> {
  await ensurePasswordResetTable();
  const cleanEmail = email.toLowerCase().trim();
  const delegate = (prisma as unknown as {
    passwordResetToken?: { deleteMany?: (args: unknown) => Promise<unknown> };
  }).passwordResetToken;

  try {
    if (delegate?.deleteMany) {
      await delegate.deleteMany({ where: { email: cleanEmail } });
      return;
    }
  } catch {}

  await prisma.$executeRaw`
    DELETE FROM "PasswordResetToken" WHERE LOWER("email") = LOWER(${cleanEmail})
  `.catch(() => {});
}

export async function createResetToken(
  email: string,
  code: string,
  expiresAt: Date
): Promise<void> {
  await ensurePasswordResetTable();
  const cleanEmail = email.toLowerCase().trim();
  const delegate = (prisma as unknown as {
    passwordResetToken?: { create?: (args: unknown) => Promise<unknown> };
  }).passwordResetToken;

  try {
    if (delegate?.create) {
      await delegate.create({
        data: {
          email: cleanEmail,
          code,
          expiresAt,
        },
      });
      return;
    }
  } catch {}

  const id =
    "rst_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  await prisma.$executeRaw`
    INSERT INTO "PasswordResetToken" ("id", "email", "code", "expiresAt", "createdAt")
    VALUES (${id}, ${cleanEmail}, ${code}, ${expiresAt}, NOW())
  `;
}

export async function findValidResetToken(
  email: string,
  code: string
): Promise<{ id: string; email: string; code: string; expiresAt: Date } | null> {
  await ensurePasswordResetTable();
  const cleanEmail = email.toLowerCase().trim();
  const cleanCode = code.trim();
  const delegate = (prisma as unknown as {
    passwordResetToken?: {
      findFirst?: (args: unknown) => Promise<{
        id: string;
        email: string;
        code: string;
        expiresAt: Date;
      } | null>;
    };
  }).passwordResetToken;

  try {
    if (delegate?.findFirst) {
      const found = await delegate.findFirst({
        where: {
          email: cleanEmail,
          code: cleanCode,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
      });
      if (found) return found;
    }
  } catch {}

  const rows = await prisma.$queryRaw<
    Array<{ id: string; email: string; code: string; expiresAt: Date }>
  >`
    SELECT "id", "email", "code", "expiresAt"
    FROM "PasswordResetToken"
    WHERE LOWER("email") = LOWER(${cleanEmail})
      AND "code" = ${cleanCode}
      AND "expiresAt" > NOW()
    ORDER BY "createdAt" DESC
    LIMIT 1
  `.catch(() => []);

  return rows?.[0] || null;
}
