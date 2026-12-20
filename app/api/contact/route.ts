import { NextResponse } from "next/server";
import { addContactInquiry } from "@/lib/inquiryStore";
import {
  sendBrandEmail,
  renderBrandCardEmail,
  getBrandImageUrls,
} from "@/lib/templates/brandEmailLayout";
import { adminActivityAlertTemplate } from "@/lib/templates/shikkhaEmailTemplates";

export const dynamic = "force-dynamic";

function escapeHtml(val = ""): string {
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "";
  return req.headers.get("x-real-ip") || "";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const phone = String(body?.phone || "").trim();
    const subject = String(body?.subject || "").trim();
    const reason = String(body?.reason || "admission").trim();
    const rawUserType = String(body?.userType || "student_parent").trim();
    const userType: "student_parent" | "teacher_institute" | "other" =
      rawUserType === "teacher_institute" || rawUserType === "other"
        ? rawUserType
        : "student_parent";
    const message = String(body?.message || "").trim();
    const source: "homepage" | "contact_page" =
      body?.source === "homepage" ? "homepage" : "contact_page";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { success: false, error: "অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।" },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।" },
        { status: 400 }
      );
    }

    if (!message || message.length < 5) {
      return NextResponse.json(
        { success: false, error: "অনুগ্রহ করে আপনার বার্তাটি বিস্তারিত লিখুন।" },
        { status: 400 }
      );
    }

    const inquiry = await addContactInquiry({
      name,
      email,
      phone: phone || undefined,
      subject: subject || "সাধারণ যোগাযোগ বার্তা",
      reason,
      userType,
      message,
      source,
      ipAddress: getClientIp(req),
    });

    const userTypeLabel =
      userType === "teacher_institute"
        ? "শিক্ষক / শিক্ষাপ্রতিষ্ঠান"
        : userType === "other"
          ? "অন্যান্য"
          : "শিক্ষার্থী / অভিভাবক";

    // 1. Notify Admin via Branded Email (non-blocking)
    const adminEmail =
      process.env.ADMIN_EMAIL ||
      process.env.GMAIL_USER ||
      "ncasn2019@gmail.com";
    sendBrandEmail({
      to: adminEmail,
      replyTo: email,
      subject: `[নতুন ইনকোয়ারি ${inquiry.id}] ${inquiry.reasonLabel} — ${name}`,
      text: `নতুন যোগাযোগ বার্তা (${inquiry.id})\nনাম: ${name} (${userTypeLabel})\nইমেইল: ${email}\nফোন: ${phone || "প্রদত্ত নয়"}\nবিষয়: ${inquiry.subject}\nকারণ: ${inquiry.reasonLabel}\n\nবার্তা:\n${message}`,
      buildHtml: (useCid) =>
        adminActivityAlertTemplate({
          subjectTitle: `নতুন ইনকোয়ারি বার্তা (${inquiry.reasonLabel})`,
          summaryLines: [
            { label: "রেফারেন্স আইডি", value: inquiry.id },
            { label: "প্রেরকের নাম", value: `${name} (${userTypeLabel})` },
            { label: "ইমেইল ও ফোন", value: `${email}${phone ? ` • ${phone}` : ""}` },
            { label: "বিষয়", value: inquiry.subject },
            { label: "বার্তা", value: message.slice(0, 300) },
          ],
          actionUrl: "/admin?tab=inquiries",
          useCid,
        }),
    }).catch(() => {});

    // 2. Confirmation Auto-Reply to Sender (non-blocking)
    sendBrandEmail({
      to: email,
      subject: `আপনার বার্তা পৌঁছেছে (${inquiry.id}) — নীলফামারী ক্যাডেট একাডেমি`,
      text: `প্রিয় ${name}, নীলফামারী ক্যাডেট একাডেমিতে বার্তা পাঠানোর জন্য ধন্যবাদ। আপনার রেফারেন্স আইডি: ${inquiry.id}। আমাদের টিম দ্রুত উত্তর দেবে। জরুরি প্রয়োজনে: ০১৭১২৫৯২৫১৯।`,
      buildHtml: (useCid) => {
        const { siteUrl } = getBrandImageUrls(useCid);
        return renderBrandCardEmail({
          useCid,
          badgeText: "INQUIRY RECEIVED",
          title: "আপনার বার্তাটি সফলভাবে গৃহীত হয়েছে!",
          subtitle: `রেফারেন্স আইডি: ${inquiry.id}`,
          bodyHtml: `
            <p style="margin:0 0 14px;font-size:15px;color:#0f172a;">
              প্রিয় <strong>${escapeHtml(name)}</strong>,
            </p>
            <p style="margin:0 0 18px;font-size:14px;color:#334155;line-height:1.7;">
              নীলফামারী ক্যাডেট একাডেমিতে যোগাযোগ করার জন্য ধন্যবাদ। আপনার জিজ্ঞাসা (<strong>${escapeHtml(
                inquiry.reasonLabel
              )}</strong>) আমাদের অ্যাডমিন ও শিক্ষক প্যানেলের ইনবক্সে জমা হয়েছে। খুব শীঘ্রই আমাদের টিম আপনার ইমেইল বা ফোনে উত্তর দেবে।
            </p>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;margin-bottom:14px;font-size:13px;color:#1e293b;">
              <div style="margin-bottom:6px;"><strong>বিষয়:</strong> ${escapeHtml(inquiry.subject)}</div>
              <div><strong>আপনার বার্তা:</strong> ${escapeHtml(message)}</div>
            </div>
            <p style="margin:0;font-size:13px;color:#64748b;">
              জরুরি প্রয়োজনে প্রতিদিন সকাল ৮টা – রাত ৯টার মধ্যে কল বা হোয়াটসঅ্যাপ করুন: <strong>০১৭১২৫৯২৫১৯</strong>
            </p>
          `,
          ctaPrimary: {
            label: "নীলফামারী ক্যাডেট একাডেমি হোমপেজ দেখুন",
            url: `${siteUrl}/`,
          },
        });
      },
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      inquiryId: inquiry.id,
      message: "আপনার বার্তা সফলভাবে পাঠানো হয়েছে! দ্রুত উত্তর দেওয়া হবে।",
    });
  } catch (error: any) {
    console.error("Error in POST /api/contact:", error);
    return NextResponse.json(
      {
        success: false,
        error: "বার্তা পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      },
      { status: 500 }
    );
  }
}
