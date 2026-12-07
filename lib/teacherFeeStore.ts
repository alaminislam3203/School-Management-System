import prisma from "./prisma";

export interface TeacherBatchStudent {
  id: string;
  teacherId: string;
  name: string;
  phone: string;
  guardianPhone: string | null;
  batchName: string;
  className: string | null;
  rollNumber: string | null;
  monthlyFee: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherBatchFee {
  id: string;
  teacherId: string;
  studentId: string;
  studentName: string;
  phone: string | null;
  guardianPhone: string | null;
  batchName: string;
  className: string | null;
  rollNumber: string | null;
  monthKey: string;
  monthLabel: string;
  amount: number;
  method: string;
  receiptNo: string;
  note: string | null;
  paidAt: string;
  createdAt: string;
}

let feeTablesEnsured = false;

export async function ensureTeacherFeeTables(): Promise<void> {
  if (feeTablesEnsured) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "TeacherBatchStudent" (
        "id" TEXT PRIMARY KEY,
        "teacherId" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "phone" TEXT NOT NULL DEFAULT '',
        "guardianPhone" TEXT,
        "batchName" TEXT NOT NULL DEFAULT 'সাধারণ ব্যাচ',
        "className" TEXT,
        "rollNumber" TEXT,
        "monthlyFee" DOUBLE PRECISION NOT NULL DEFAULT 1000,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "idx_tbs_teacher" ON "TeacherBatchStudent" ("teacherId")
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "TeacherBatchFee" (
        "id" TEXT PRIMARY KEY,
        "teacherId" TEXT NOT NULL,
        "studentId" TEXT NOT NULL,
        "studentName" TEXT NOT NULL,
        "phone" TEXT,
        "guardianPhone" TEXT,
        "batchName" TEXT NOT NULL DEFAULT 'সাধারণ ব্যাচ',
        "className" TEXT,
        "rollNumber" TEXT,
        "monthKey" TEXT NOT NULL,
        "monthLabel" TEXT NOT NULL,
        "amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "method" TEXT NOT NULL DEFAULT 'CASH',
        "receiptNo" TEXT NOT NULL,
        "note" TEXT,
        "paidAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "idx_tbf_teacher_month" ON "TeacherBatchFee" ("teacherId", "monthKey")
    `);
    feeTablesEnsured = true;
  } catch (err) {
    console.error("[ensureTeacherFeeTables] error:", err);
  }
}

export async function listTeacherBatchStudents(
  teacherId: string
): Promise<TeacherBatchStudent[]> {
  if (!teacherId) return [];
  await ensureTeacherFeeTables();
  return await prisma.$queryRaw<TeacherBatchStudent[]>`
    SELECT * FROM "TeacherBatchStudent"
    WHERE "teacherId" = ${teacherId} AND "isActive" = true
    ORDER BY "batchName" ASC, "name" ASC
  `;
}

export async function addTeacherBatchStudent(input: {
  teacherId: string;
  name: string;
  phone: string;
  guardianPhone?: string;
  batchName?: string;
  className?: string;
  rollNumber?: string;
  monthlyFee?: number;
}): Promise<TeacherBatchStudent | null> {
  await ensureTeacherFeeTables();
  const id = `tbs_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const batch = (input.batchName || "").trim() || "সাধারণ ব্যাচ";
  const fee = Math.max(0, Number(input.monthlyFee) || 1000);

  await prisma.$executeRaw`
    INSERT INTO "TeacherBatchStudent" (
      "id", "teacherId", "name", "phone", "guardianPhone",
      "batchName", "className", "rollNumber", "monthlyFee",
      "isActive", "createdAt", "updatedAt"
    )
    VALUES (
      ${id}, ${input.teacherId}, ${input.name.trim()}, ${input.phone.trim()},
      ${input.guardianPhone?.trim() || null}, ${batch},
      ${input.className?.trim() || null}, ${input.rollNumber?.trim() || null},
      ${fee}, true, NOW(), NOW()
    )
  `;

  const rows = await prisma.$queryRaw<TeacherBatchStudent[]>`
    SELECT * FROM "TeacherBatchStudent" WHERE "id" = ${id} LIMIT 1
  `;
  return rows[0] || null;
}

export async function deleteTeacherBatchStudent(
  teacherId: string,
  studentId: string
): Promise<boolean> {
  await ensureTeacherFeeTables();
  await prisma.$executeRaw`
    DELETE FROM "TeacherBatchStudent"
    WHERE "id" = ${studentId} AND "teacherId" = ${teacherId}
  `;
  return true;
}

export async function listTeacherBatchFees(
  teacherId: string,
  monthKey: string
): Promise<TeacherBatchFee[]> {
  if (!teacherId) return [];
  await ensureTeacherFeeTables();
  return await prisma.$queryRaw<TeacherBatchFee[]>`
    SELECT * FROM "TeacherBatchFee"
    WHERE "teacherId" = ${teacherId} AND "monthKey" = ${monthKey}
    ORDER BY "paidAt" DESC
  `;
}

export async function recordTeacherBatchFee(input: {
  teacherId: string;
  studentId: string;
  monthKey: string;
  monthLabel: string;
  amount: number;
  method?: string;
  note?: string;
}): Promise<TeacherBatchFee | null> {
  await ensureTeacherFeeTables();
  const stuRows = await prisma.$queryRaw<TeacherBatchStudent[]>`
    SELECT * FROM "TeacherBatchStudent"
    WHERE "id" = ${input.studentId} AND "teacherId" = ${input.teacherId}
    LIMIT 1
  `;
  const stu = stuRows[0];
  if (!stu) return null;

  const id = `tbf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const receiptNo = `SN-${input.monthKey.replace("-", "")}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
  const method = (input.method || "CASH").toUpperCase();
  const amount = Math.max(0, Number(input.amount) || stu.monthlyFee || 0);

  await prisma.$executeRaw`
    INSERT INTO "TeacherBatchFee" (
      "id", "teacherId", "studentId", "studentName", "phone", "guardianPhone",
      "batchName", "className", "rollNumber", "monthKey", "monthLabel",
      "amount", "method", "receiptNo", "note", "paidAt", "createdAt"
    )
    VALUES (
      ${id}, ${input.teacherId}, ${stu.id}, ${stu.name}, ${stu.phone || null},
      ${stu.guardianPhone || null}, ${stu.batchName}, ${stu.className || null},
      ${stu.rollNumber || null}, ${input.monthKey}, ${input.monthLabel},
      ${amount}, ${method}, ${receiptNo}, ${input.note?.trim() || null},
      NOW(), NOW()
    )
  `;

  const created = await prisma.$queryRaw<TeacherBatchFee[]>`
    SELECT * FROM "TeacherBatchFee" WHERE "id" = ${id} LIMIT 1
  `;
  return created[0] || null;
}

export async function deleteTeacherBatchFee(
  teacherId: string,
  feeId: string
): Promise<boolean> {
  await ensureTeacherFeeTables();
  await prisma.$executeRaw`
    DELETE FROM "TeacherBatchFee"
    WHERE "id" = ${feeId} AND "teacherId" = ${teacherId}
  `;
  return true;
}
