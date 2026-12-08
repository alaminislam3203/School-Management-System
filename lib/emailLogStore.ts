import { getDbSetting, setDbSetting } from "@/lib/dbSettings";

export interface SentEmailLog {
  id: string;
  to: string;
  subject: string;
  textPreview: string;
  replyTo?: string | null;
  provider: "nodemailer" | "resend" | "none";
  status: "sent" | "failed";
  error?: string;
  createdAt: string;
}

const SENT_EMAILS_KEY = "sent_emails_log_v1";
const MAX_SENT_EMAILS = 300;

export async function getAllSentEmailLogs(): Promise<SentEmailLog[]> {
  const list = await getDbSetting<SentEmailLog[]>(SENT_EMAILS_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );
}

export async function saveAllSentEmailLogs(
  list: SentEmailLog[]
): Promise<boolean> {
  return setDbSetting(SENT_EMAILS_KEY, list.slice(0, MAX_SENT_EMAILS));
}

export async function addSentEmailLog(
  entry: Omit<SentEmailLog, "id" | "createdAt">
): Promise<SentEmailLog> {
  const existing = await getAllSentEmailLogs();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const created: SentEmailLog = {
    ...entry,
    id: `MAIL-${Date.now().toString().slice(-6)}-${suffix}`,
    createdAt: new Date().toISOString(),
  };
  await saveAllSentEmailLogs([created, ...existing]);
  return created;
}

export async function deleteSentEmailLog(id: string): Promise<number> {
  const existing = await getAllSentEmailLogs();
  const next = existing.filter((item) => item.id !== id);
  await saveAllSentEmailLogs(next);
  return existing.length - next.length;
}

export async function clearAllSentEmailLogs(): Promise<number> {
  const existing = await getAllSentEmailLogs();
  await saveAllSentEmailLogs([]);
  return existing.length;
}
