import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import prisma from "@/lib/prisma";
import {
  getAllTeacherInstitutions,
  getRemainingTrialDays,
} from "@/lib/teacherStorage";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";
import {
  sendBrandEmail,
  renderBrandCardEmail,
  getBrandImageUrls,
} from "@/lib/templates/brandEmailLayout";

export const dynamic = "force-dynamic";

interface ReminderLog {
  id: string;
  kind: "TRIAL" | "DUE";
  email: string;
  name: string;
  detail: string;
  sentAt: string;
  status: "sent" | "failed";
}

const REMINDER_LOG_KEY = "auto_reminders_log_v1";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const institutions = await getAllTeacherInstitutions();
    const trialAlerts = institutions
      .filter((inst) => inst.email && (inst.subscriptionPlan === "FREE_TRIAL" || !inst.subscriptionPlan))
      .map((inst) => {
        const remainingDays = getRemainingTrialDays(inst.trialEndDate);
        return {
          id: `trial-${inst.userId}`,
          kind: "TRIAL" as const,
          name: inst.teacherName || inst.institutionName,
          institutionName: inst.institutionName,
          email: inst.email,
          remainingDays,
          detail:
            remainingDays <= 0
              ? "৩ মাসের ফ্রি ট্রায়াল শেষ হয়ে গেছে"
              : `ট্রায়াল শেষ হতে ${remainingDays} দিন বাকি`,
        };
      })
      .filter((t) => t.remainingDays <= 14)
      .sort((a, b) => a.remainingDays - b.remainingDays);

    // Collect student due/pending items from PdfPurchase & TeacherBatchFee (if present)
    const dueAlerts: {
      id: string;
      kind: "DUE";
      name: string;
      email: string;
      amount: number;
      detail: string;
    }[] = [];

    try {
      const pendingPurchases = await prisma.pdfPurchase.findMany({
        where: { status: "PENDING" },
        include: {
          student: { select: { name: true, email: true } },
          pdf: { select: { title: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 40,
      });

      for (const p of pendingPurchases) {
        if (p.student?.email) {
          dueAlerts.push({
            id: `pdf-${p.id}`,
            kind: "DUE",
            name: p.student.name,
            email: p.student.email,
            amount: p.amount,
            detail: `PDF পেমেন্ট যাচাই/বকেয়া: ${p.pdf?.title || "হ্যান্ডনোট"} (৳${p.amount})`,
          });
        }
      }
    } catch {}

    try {
      const batchDues = (await prisma.$queryRawUnsafe(
        `SELECT f."id", f."amount", f."month", s."name", s."email"
         FROM "TeacherBatchFee" f
         JOIN "TeacherBatchStudent" s ON s."id" = f."studentId"
         WHERE UPPER(COALESCE(f."status", '')) = 'DUE' AND s."email" IS NOT NULL AND s."email" <> ''
         LIMIT 50`
      )) as Array<{
        id: string;
        amount: number;
        month: string;
        name: string;
        email: string;
      }>;
      for (const d of batchDues) {
        dueAlerts.push({
          id: `fee-${d.id}`,
          kind: "DUE",
          name: d.name,
          email: d.email,
          amount: Number(d.amount) || 0,
          detail: `ব্যাচ মাসিক বেতন বকেয়া (${d.month}): ৳${d.amount}`,
        });
      }
    } catch {}

    const logs = await getDbSetting<ReminderLog[]>(REMINDER_LOG_KEY, []);

    return NextResponse.json({
      success: true,
      trialAlerts,
      dueAlerts,
      logs: Array.isArray(logs) ? logs.slice(0, 40) : [],
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "রিমাইন্ডার তথ্য লোড করা যায়নি";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const targets: Array<{
      kind: "TRIAL" | "DUE";
      email: string;
      name: string;
      detail: string;
    }> = Array.isArray(body?.targets) ? body.targets : [];

    if (targets.length === 0) {
      return NextResponse.json(
        { success: false, error: "কমপক্ষে একজন প্রাপক নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const existingLogs = await getDbSetting<ReminderLog[]>(REMINDER_LOG_KEY, []);
    const newLogs: ReminderLog[] = [];
    let sentCount = 0;
    let failedCount = 0;

    for (const target of targets.slice(0, 30)) {
      const subject =
        target.kind === "TRIAL"
          ? "নীলফামারী ক্যাডেট একাডেমি টিচার প্যানেল — ফ্রি ট্রায়াল মেয়াদ রিমাইন্ডার"
          : "নীলফামারী ক্যাডেট একাডেমি — বকেয়া ফি / পেমেন্ট রিমাইন্ডার";

      const htmlBody =
        target.kind === "TRIAL"
          ? `
            <p style="margin:0 0 12px 0;">প্রিয় <strong>${target.name}</strong>,</p>
            <p style="margin:0 0 12px 0;">নীলফামারী ক্যাডেট একাডেমি স্মার্ট টিচার প্যানেল ব্যবহার করার জন্য ধন্যবাদ। আপনার ৩ মাসের ফ্রি ট্রায়াল সম্পর্কে আপডেট: <strong>${target.detail}</strong>।</p>
            <p style="margin:0 0 16px 0;">নিরবচ্ছিন্নভাবে প্রশ্ন তৈরি, OMR স্ক্যানার এবং পিডিএফ টুলস ব্যবহার চালিয়ে যেতে অনুগ্রহ করে আপনার টিচার সাবস্ক্রিপশন প্ল্যান আপগ্রেড করুন।</p>
          `
          : `
            <p style="margin:0 0 12px 0;">প্রিয় <strong>${target.name}</strong>,</p>
            <p style="margin:0 0 12px 0;">আপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টে নিচের বকেয়া/পেমেন্টটি রয়েছে:</p>
            <p style="margin:0 0 16px 0; padding:10px 14px; background:#fef3c7; border-radius:8px; font-weight:bold;">${target.detail}</p>
            <p style="margin:0;">অনুগ্রহ করে দ্রুত পেমেন্ট সম্পন্ন করে আপনার সেবা সচল রাখুন।</p>
          `;

      const res = await sendBrandEmail({
        to: target.email,
        subject,
        text: `${target.name} — ${target.detail}`,
        buildHtml: (useCid) => {
          const { siteUrl } = getBrandImageUrls(useCid);
          return renderBrandCardEmail({
            useCid,
            badgeText: target.kind === "TRIAL" ? "SUBSCRIPTION REMINDER" : "FEE DUE ALERT",
            title: subject,
            subtitle: "নীলফামারী ক্যাডেট একাডেমি অটো রিমাইন্ডার সিস্টেম",
            bodyHtml: htmlBody,
            ctaPrimary: {
              label: target.kind === "TRIAL" ? "সাবস্ক্রিপশন দেখুন" : "পেমেন্ট সম্পন্ন করুন",
              url: target.kind === "TRIAL" ? `${siteUrl}/teacher/subscription` : `${siteUrl}/student/my-notes`,
            },
          });
        },
      });

      const ok = Boolean(res?.sent);
      if (ok) sentCount++;
      else failedCount++;

      newLogs.push({
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: target.kind,
        email: target.email,
        name: target.name,
        detail: target.detail,
        sentAt: new Date().toISOString(),
        status: ok ? "sent" : "failed",
      });
    }

    await setDbSetting(
      REMINDER_LOG_KEY,
      [...newLogs, ...(Array.isArray(existingLogs) ? existingLogs : [])].slice(0, 100)
    );

    return NextResponse.json({
      success: true,
      sentCount,
      failedCount,
      logs: newLogs,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "ইমেইল রিমাইন্ডার পাঠানো যায়নি";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
