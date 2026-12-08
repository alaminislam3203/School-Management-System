import crypto from "crypto";
import { Pool } from "pg";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";

export type QuestionVisibility = "PRIVATE" | "INSTITUTE" | "PUBLIC";
export type QuestionPubStatus =
  | "DRAFT"
  | "PENDING"
  | "APPROVED"
  | "CHANGES_REQUESTED"
  | "REJECTED";
export type QuestionType = "MCQ" | "SHORT" | "CQ";

export interface PersonalQuestion {
  id: string;
  teacherId: string;
  teacherName: string;
  institutionId?: string | null;
  institutionName?: string | null;
  classGrade: number;
  subject: string;
  chapter: string;
  topic?: string;
  qType: QuestionType;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
  visibility: QuestionVisibility;
  pubStatus: QuestionPubStatus;
  storageSource?: "central" | "custom_neon";
  createdAt: string;
  updatedAt: string;
}

interface StoredNeonConnection {
  teacherId: string;
  encryptedUrl: string;
  maskedUrl: string;
  connectedAt: string;
  lastMigratedAt: string;
}

const NEON_CONNS_KEY = "teacher_custom_neon_dbs_v1";
const CENTRAL_QUESTIONS_KEY = "personal_questions_central_v1";
const MAX_CENTRAL_QUESTIONS = 5000;

function getEncryptionKey(): Buffer {
  const secret =
    process.env.NEXTAUTH_SECRET ||
    process.env.DATABASE_URL ||
    "shikkha-nova-personal-db-default-key";
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptConnectionString(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plain, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptConnectionString(payload: string): string {
  const [ivHex, tagHex, dataHex] = payload.split(":");
  if (!ivHex || !tagHex || !dataHex) {
    throw new Error("Invalid encrypted connection payload");
  }
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function maskConnectionString(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const dbName = parsed.pathname.replace(/^\//, "") || "neondb";
    return `${parsed.protocol}//***:***@${parsed.hostname}/${dbName}`;
  } catch {
    return "postgresql://***@custom-neon-db";
  }
}

function createNeonPool(connectionString: string): Pool {
  return new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 2,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 5000,
  });
}

export async function migrateCustomNeonDb(
  connectionString: string
): Promise<void> {
  const pool = createNeonPool(connectionString);
  try {
    await pool.query("SELECT 1");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS personal_questions (
        id TEXT PRIMARY KEY,
        teacher_id TEXT NOT NULL,
        teacher_name TEXT NOT NULL DEFAULT '',
        institution_id TEXT,
        institution_name TEXT,
        class_grade INTEGER NOT NULL,
        subject TEXT NOT NULL,
        chapter TEXT NOT NULL,
        topic TEXT DEFAULT '',
        q_type TEXT NOT NULL DEFAULT 'MCQ',
        question TEXT NOT NULL,
        options JSONB NOT NULL DEFAULT '[]'::jsonb,
        correct_answer INTEGER NOT NULL DEFAULT 0,
        explanation TEXT DEFAULT '',
        difficulty TEXT NOT NULL DEFAULT 'Medium',
        tags JSONB NOT NULL DEFAULT '[]'::jsonb,
        visibility TEXT NOT NULL DEFAULT 'PRIVATE',
        pub_status TEXT NOT NULL DEFAULT 'DRAFT',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_pq_teacher_id ON personal_questions (teacher_id);
      CREATE INDEX IF NOT EXISTS idx_pq_class_sub ON personal_questions (class_grade, subject);
    `);
  } finally {
    await pool.end().catch(() => {});
  }
}

export async function getTeacherNeonConnection(teacherId: string): Promise<{
  connected: boolean;
  maskedUrl?: string;
  connectedAt?: string;
  connectionString?: string;
}> {
  const list = await getDbSetting<StoredNeonConnection[]>(NEON_CONNS_KEY, []);
  const found = Array.isArray(list)
    ? list.find((c) => c.teacherId === teacherId)
    : undefined;
  if (!found) return { connected: false };

  try {
    const connectionString = decryptConnectionString(found.encryptedUrl);
    return {
      connected: true,
      maskedUrl: found.maskedUrl,
      connectedAt: found.connectedAt,
      connectionString,
    };
  } catch {
    return { connected: false };
  }
}

export async function connectTeacherNeonDb(
  teacherId: string,
  connectionString: string
): Promise<{
  maskedUrl: string;
  connectedAt: string;
  migratedCount: number;
}> {
  const cleanUrl = connectionString.trim();
  if (!/^postgres(ql)?:\/\//i.test(cleanUrl)) {
    throw new Error(
      "সঠিক PostgreSQL / Neon Connection String দিন (postgresql://... দিয়ে শুরু হতে হবে)।"
    );
  }

  // 1. Test connection & auto-migrate schema
  await migrateCustomNeonDb(cleanUrl);

  // 2. Sync any existing central questions of this teacher into their Neon DB
  const centralAll = await getCentralQuestions();
  const mineCentral = centralAll.filter((q) => q.teacherId === teacherId);
  let migratedCount = 0;

  if (mineCentral.length > 0) {
    const pool = createNeonPool(cleanUrl);
    try {
      for (const q of mineCentral) {
        await upsertQuestionIntoNeon(pool, q);
        migratedCount++;
      }
    } finally {
      await pool.end().catch(() => {});
    }
  }

  // 3. Save encrypted connection string
  const now = new Date().toISOString();
  const maskedUrl = maskConnectionString(cleanUrl);
  const encryptedUrl = encryptConnectionString(cleanUrl);
  const existing = await getDbSetting<StoredNeonConnection[]>(
    NEON_CONNS_KEY,
    []
  );
  const filtered = (Array.isArray(existing) ? existing : []).filter(
    (c) => c.teacherId !== teacherId
  );

  await setDbSetting(NEON_CONNS_KEY, [
    {
      teacherId,
      encryptedUrl,
      maskedUrl,
      connectedAt: now,
      lastMigratedAt: now,
    },
    ...filtered,
  ]);

  return { maskedUrl, connectedAt: now, migratedCount };
}

export async function disconnectTeacherNeonDb(
  teacherId: string
): Promise<void> {
  const existing = await getDbSetting<StoredNeonConnection[]>(
    NEON_CONNS_KEY,
    []
  );
  const filtered = (Array.isArray(existing) ? existing : []).filter(
    (c) => c.teacherId !== teacherId
  );
  await setDbSetting(NEON_CONNS_KEY, filtered);
}

async function getCentralQuestions(): Promise<PersonalQuestion[]> {
  const list = await getDbSetting<PersonalQuestion[]>(
    CENTRAL_QUESTIONS_KEY,
    []
  );
  return Array.isArray(list) ? list : [];
}

async function saveCentralQuestions(list: PersonalQuestion[]): Promise<void> {
  await setDbSetting(
    CENTRAL_QUESTIONS_KEY,
    list.slice(0, MAX_CENTRAL_QUESTIONS)
  );
}

function mapNeonRowToQuestion(row: any): PersonalQuestion {
  return {
    id: String(row.id),
    teacherId: String(row.teacher_id),
    teacherName: String(row.teacher_name || ""),
    institutionId: row.institution_id || null,
    institutionName: row.institution_name || null,
    classGrade: Number(row.class_grade),
    subject: String(row.subject),
    chapter: String(row.chapter),
    topic: row.topic || "",
    qType: (row.q_type || "MCQ") as QuestionType,
    question: String(row.question),
    options: Array.isArray(row.options) ? row.options : [],
    correctAnswer: Number(row.correct_answer || 0),
    explanation: row.explanation || "",
    difficulty: (row.difficulty || "Medium") as "Easy" | "Medium" | "Hard",
    tags: Array.isArray(row.tags) ? row.tags : [],
    visibility: (row.visibility || "PRIVATE") as QuestionVisibility,
    pubStatus: (row.pub_status || "DRAFT") as QuestionPubStatus,
    storageSource: "custom_neon",
    createdAt: new Date(row.created_at || Date.now()).toISOString(),
    updatedAt: new Date(row.updated_at || Date.now()).toISOString(),
  };
}

async function upsertQuestionIntoNeon(
  pool: Pool,
  q: PersonalQuestion
): Promise<void> {
  await pool.query(
    `
    INSERT INTO personal_questions (
      id, teacher_id, teacher_name, institution_id, institution_name,
      class_grade, subject, chapter, topic, q_type, question,
      options, correct_answer, explanation, difficulty, tags,
      visibility, pub_status, created_at, updated_at
    ) VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14,$15,$16::jsonb,$17,$18,$19,$20
    )
    ON CONFLICT (id) DO UPDATE SET
      class_grade = EXCLUDED.class_grade,
      subject = EXCLUDED.subject,
      chapter = EXCLUDED.chapter,
      topic = EXCLUDED.topic,
      q_type = EXCLUDED.q_type,
      question = EXCLUDED.question,
      options = EXCLUDED.options,
      correct_answer = EXCLUDED.correct_answer,
      explanation = EXCLUDED.explanation,
      difficulty = EXCLUDED.difficulty,
      tags = EXCLUDED.tags,
      visibility = EXCLUDED.visibility,
      pub_status = EXCLUDED.pub_status,
      updated_at = EXCLUDED.updated_at;
    `,
    [
      q.id,
      q.teacherId,
      q.teacherName,
      q.institutionId || null,
      q.institutionName || null,
      q.classGrade,
      q.subject,
      q.chapter,
      q.topic || "",
      q.qType,
      q.question,
      JSON.stringify(q.options || []),
      q.correctAnswer,
      q.explanation || "",
      q.difficulty,
      JSON.stringify(q.tags || []),
      q.visibility,
      q.pubStatus,
      q.createdAt,
      q.updatedAt,
    ]
  );
}

export async function listPersonalQuestions(params: {
  teacherId: string;
  institutionId?: string | null;
  source: "my" | "institute" | "community";
}): Promise<{ questions: PersonalQuestion[]; usingCustomNeon: boolean }> {
  const neon = await getTeacherNeonConnection(params.teacherId);

  if (params.source === "my" && neon.connected && neon.connectionString) {
    const pool = createNeonPool(neon.connectionString);
    try {
      const res = await pool.query(
        "SELECT * FROM personal_questions WHERE teacher_id = $1 ORDER BY created_at DESC LIMIT 500",
        [params.teacherId]
      );
      return {
        questions: res.rows.map(mapNeonRowToQuestion),
        usingCustomNeon: true,
      };
    } finally {
      await pool.end().catch(() => {});
    }
  }

  const centralAll = await getCentralQuestions();
  let filtered: PersonalQuestion[] = [];

  if (params.source === "my") {
    filtered = centralAll
      .filter((q) => q.teacherId === params.teacherId)
      .map((q) => ({ ...q, storageSource: "central" }));
  } else if (params.source === "institute") {
    filtered = centralAll
      .filter(
        (q) =>
          q.visibility === "INSTITUTE" &&
          ((params.institutionId && q.institutionId === params.institutionId) ||
            q.teacherId === params.teacherId)
      )
      .map((q) => ({ ...q, storageSource: "central" }));
  } else {
    filtered = centralAll
      .filter(
        (q) =>
          q.visibility === "PUBLIC" &&
          (q.pubStatus === "APPROVED" || q.teacherId === params.teacherId)
      )
      .map((q) => ({ ...q, storageSource: "central" }));
  }

  filtered.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return { questions: filtered, usingCustomNeon: neon.connected };
}

export async function createPersonalQuestion(
  input: Omit<PersonalQuestion, "id" | "createdAt" | "updatedAt" | "storageSource">
): Promise<PersonalQuestion> {
  const now = new Date().toISOString();
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  const item: PersonalQuestion = {
    ...input,
    id: `PQ-${Date.now().toString().slice(-6)}-${suffix}`,
    createdAt: now,
    updatedAt: now,
  };

  const neon = await getTeacherNeonConnection(input.teacherId);

  if (neon.connected && neon.connectionString) {
    const pool = createNeonPool(neon.connectionString);
    try {
      await upsertQuestionIntoNeon(pool, item);
    } finally {
      await pool.end().catch(() => {});
    }
    item.storageSource = "custom_neon";

    // Also mirror INSTITUTE/PUBLIC questions in central so institute/community teachers can see them
    if (item.visibility === "INSTITUTE" || item.visibility === "PUBLIC") {
      const centralAll = await getCentralQuestions();
      await saveCentralQuestions([item, ...centralAll]);
    }
    return item;
  }

  item.storageSource = "central";
  const centralAll = await getCentralQuestions();
  await saveCentralQuestions([item, ...centralAll]);
  return item;
}

export async function updatePersonalQuestion(
  teacherId: string,
  id: string,
  patch: Partial<PersonalQuestion>
): Promise<PersonalQuestion | null> {
  const neon = await getTeacherNeonConnection(teacherId);
  const now = new Date().toISOString();

  if (neon.connected && neon.connectionString) {
    const pool = createNeonPool(neon.connectionString);
    try {
      const existingRes = await pool.query(
        "SELECT * FROM personal_questions WHERE id = $1 AND teacher_id = $2",
        [id, teacherId]
      );
      if (existingRes.rows.length > 0) {
        const cur = mapNeonRowToQuestion(existingRes.rows[0]);
        const updated: PersonalQuestion = {
          ...cur,
          ...patch,
          id: cur.id,
          teacherId: cur.teacherId,
          updatedAt: now,
          storageSource: "custom_neon",
        };
        await upsertQuestionIntoNeon(pool, updated);
        return updated;
      }
    } finally {
      await pool.end().catch(() => {});
    }
  }

  const centralAll = await getCentralQuestions();
  const idx = centralAll.findIndex(
    (q) => q.id === id && q.teacherId === teacherId
  );
  if (idx === -1) return null;

  const updated: PersonalQuestion = {
    ...centralAll[idx],
    ...patch,
    id: centralAll[idx].id,
    teacherId: centralAll[idx].teacherId,
    updatedAt: now,
    storageSource: "central",
  };
  const next = [...centralAll];
  next[idx] = updated;
  await saveCentralQuestions(next);
  return updated;
}

export async function deletePersonalQuestion(
  teacherId: string,
  id: string
): Promise<boolean> {
  const neon = await getTeacherNeonConnection(teacherId);
  let deleted = false;

  if (neon.connected && neon.connectionString) {
    const pool = createNeonPool(neon.connectionString);
    try {
      const res = await pool.query(
        "DELETE FROM personal_questions WHERE id = $1 AND teacher_id = $2",
        [id, teacherId]
      );
      if ((res.rowCount || 0) > 0) deleted = true;
    } finally {
      await pool.end().catch(() => {});
    }
  }

  const centralAll = await getCentralQuestions();
  const next = centralAll.filter(
    (q) => !(q.id === id && q.teacherId === teacherId)
  );
  if (next.length !== centralAll.length) {
    await saveCentralQuestions(next);
    deleted = true;
  }

  return deleted;
}
