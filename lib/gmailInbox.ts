import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import prisma from "@/lib/prisma";
import { getAllInquiries } from "@/lib/inquiryStore";
import { getAllSentEmailLogs } from "@/lib/emailLogStore";

export interface ShikkhaInboxEmail {
  uid: number;
  messageId: string;
  fromName: string;
  fromEmail: string;
  toEmail: string;
  subject: string;
  date: string;
  snippet: string;
  textBody: string;
  seen: boolean;
  matchReason: string;
}

const SHIKKHA_KEYWORDS = [
  "shikkha nova",
  "shikkhanova",
  "নীলফামারী ক্যাডেট একাডেমি",
  "নীলফামারী ক্যাডেট একাডেমি",
  "ইনকোয়ারি",
  "ইনকোয়ারি",
  "নতুন ইনকোয়ারি",
  "রিসিট",
  "রসিদ",
  "কুইজ",
  "মডেল টেস্ট",
  "টিচার পোর্টাল",
  "বেতন",
  "ভর্তি",
  "2fa",
  "otp",
  "শিক্ষক অনুমোদন",
  "অভিভাবক",
  "বিকাশ",
  "নগদ",
  "bkash",
  "nagad",
];

function getGmailCredentials(): { user: string; pass: string } | null {
  const user = (process.env.GMAIL_USER || "").trim();
  const pass = (process.env.GMAIL_PASS || "").trim();
  if (!user || !pass) return null;
  return { user, pass };
}

async function getKnownShikkhaContext(): Promise<{
  knownEmails: Set<string>;
  sentSubjects: string[];
}> {
  const knownEmails = new Set<string>();
  const sentSubjects: string[] = [];

  try {
    const inquiries = await getAllInquiries();
    for (const inq of inquiries) {
      if (inq.email) knownEmails.add(inq.email.toLowerCase());
    }
  } catch {}

  try {
    const sent = await getAllSentEmailLogs();
    for (const s of sent) {
      if (s.to) knownEmails.add(s.to.toLowerCase());
      if (s.subject) sentSubjects.push(s.subject.toLowerCase());
    }
  } catch {}

  try {
    const users = await prisma.user.findMany({
      select: { email: true },
      take: 1000,
    });
    for (const u of users) {
      if (u.email) knownEmails.add(u.email.toLowerCase());
    }
  } catch {}

  return { knownEmails, sentSubjects };
}

function classifyNilphamari Cadet AcademyEmail(
  subject: string,
  textBody: string,
  fromEmail: string,
  knownEmails: Set<string>,
  sentSubjects: string[]
): string | null {
  const subjLower = subject.toLowerCase();
  const bodyLower = textBody.slice(0, 2000).toLowerCase();
  const combined = `${subjLower} ${bodyLower}`;
  const senderLower = fromEmail.toLowerCase();

  for (const kw of SHIKKHA_KEYWORDS) {
    if (combined.includes(kw)) {
      return `কীওয়ার্ড: ${kw}`;
    }
  }

  const cleanRe = subjLower.replace(/^(re|fwd|fw):\s*/gi, "").trim();
  if (
    cleanRe.length >= 6 &&
    sentSubjects.some((s) => s.includes(cleanRe) || cleanRe.includes(s))
  ) {
    return "সিস্টেম ইমেইলের উত্তর";
  }

  if (
    senderLower &&
    senderLower !== (process.env.GMAIL_USER || "").trim().toLowerCase() &&
    knownEmails.has(senderLower)
  ) {
    return "নিবন্ধিত ইউজার / ইনকোয়ারি";
  }

  return null;
}

function createImapClient(user: string, pass: string) {
  return new ImapFlow({
    host: "imap.gmail.com",
    port: 993,
    secure: true,
    auth: { user, pass },
    logger: false,
  });
}

export async function fetchNilphamari Cadet AcademyInboxEmails(
  maxScan = 50
): Promise<{
  configured: boolean;
  gmailUser?: string;
  emails: ShikkhaInboxEmail[];
  scannedCount: number;
  error?: string;
}> {
  const creds = getGmailCredentials();
  if (!creds) {
    return {
      configured: false,
      emails: [],
      scannedCount: 0,
      error: "GMAIL_USER এবং GMAIL_PASS (.env) কনফিগার করা নেই।",
    };
  }

  const { knownEmails, sentSubjects } = await getKnownShikkhaContext();
  const client = createImapClient(creds.user, creds.pass);

  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");
    const emails: ShikkhaInboxEmail[] = [];
    let scannedCount = 0;

    try {
      const total = client.mailbox ? client.mailbox.exists : 0;
      if (total > 0) {
        const startSeq = Math.max(1, total - maxScan + 1);
        const range = `${startSeq}:${total}`;

        for await (const msg of client.fetch(range, {
          uid: true,
          flags: true,
          source: true,
        })) {
          scannedCount++;
          if (!msg.source) continue;
          const parsed = await simpleParser(msg.source);

          const fromAddr = parsed.from?.value?.[0];
          const fromEmail = (fromAddr?.address || "").trim();
          const fromName = (fromAddr?.name || fromEmail || "অজানা প্রেরক").trim();
          const toObj = Array.isArray(parsed.to) ? parsed.to[0] : parsed.to;
          const toEmail = toObj?.value?.[0]?.address || creds.user;
          const subject = (parsed.subject || "(বিষয়হীন ইমেইল)").trim();
          const textBody = (
            parsed.text ||
            (parsed.html ? parsed.html.replace(/<[^>]+>/g, " ") : "") ||
            ""
          )
            .replace(/\r\n/g, "\n")
            .trim();

          const matchReason = classifyNilphamari Cadet AcademyEmail(
            subject,
            textBody,
            fromEmail,
            knownEmails,
            sentSubjects
          );

          if (!matchReason) continue;

          const snippet = textBody.replace(/\s+/g, " ").slice(0, 180);
          emails.push({
            uid: msg.uid,
            messageId: parsed.messageId || String(msg.uid),
            fromName,
            fromEmail,
            toEmail,
            subject,
            date: (parsed.date || new Date()).toISOString(),
            snippet,
            textBody: textBody.slice(0, 6000),
            seen: msg.flags ? msg.flags.has("\\Seen") : true,
            matchReason,
          });
        }
      }
    } finally {
      lock.release();
    }

    await client.logout();

    emails.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return {
      configured: true,
      gmailUser: creds.user,
      emails,
      scannedCount,
    };
  } catch (err: unknown) {
    try {
      await client.logout();
    } catch {}
    const msg = err instanceof Error ? err.message : String(err);
    return {
      configured: true,
      gmailUser: creds.user,
      emails: [],
      scannedCount: 0,
      error: `Gmail ইনবক্স সংযোগে সমস্যা: ${msg}`,
    };
  }
}

export async function deleteNilphamari Cadet AcademyInboxEmails(
  targetUids?: number[]
): Promise<{ deletedCount: number; error?: string }> {
  const creds = getGmailCredentials();
  if (!creds) {
    return { deletedCount: 0, error: "GMAIL_USER এবং GMAIL_PASS কনফিগার করা নেই।" };
  }

  let uidsToDelete: number[] = Array.isArray(targetUids)
    ? targetUids.filter((u) => Number.isFinite(u) && u > 0)
    : [];

  if (!targetUids) {
    // Only delete emails that match Nilphamari Cadet Academy filter — never touch personal emails
    const fetched = await fetchNilphamari Cadet AcademyInboxEmails(80);
    if (fetched.error) {
      return { deletedCount: 0, error: fetched.error };
    }
    uidsToDelete = fetched.emails.map((e) => e.uid);
  }

  if (uidsToDelete.length === 0) {
    return { deletedCount: 0 };
  }

  const client = createImapClient(creds.user, creds.pass);
  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");
    try {
      const uidRange = uidsToDelete.join(",");
      try {
        await client.messageMove(uidRange, "[Gmail]/Trash", { uid: true });
      } catch {
        await client.messageDelete(uidRange, { uid: true });
      }
    } finally {
      lock.release();
    }
    await client.logout();
    return { deletedCount: uidsToDelete.length };
  } catch (err: unknown) {
    try {
      await client.logout();
    } catch {}
    const msg = err instanceof Error ? err.message : String(err);
    return { deletedCount: 0, error: msg };
  }
}
