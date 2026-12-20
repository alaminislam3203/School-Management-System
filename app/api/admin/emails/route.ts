import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  getAllSentEmailLogs,
  deleteSentEmailLog,
  clearAllSentEmailLogs,
} from "@/lib/emailLogStore";
import {
  fetchNilphamari Cadet AcademyInboxEmails,
  deleteNilphamari Cadet AcademyInboxEmails,
} from "@/lib/gmailInbox";
import {
  sendBrandEmail,
  renderBrandCardEmail,
  getBrandImageUrls,
} from "@/lib/templates/brandEmailLayout";

export const dynamic = "force-dynamic";

function escapeHtml(val = ""): string {
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const box = (searchParams.get("box") || "sent").toLowerCase();

    if (box === "inbox") {
      const result = await fetchNilphamari Cadet AcademyInboxEmails(60);
      return NextResponse.json({
        success: !result.error,
        configured: result.configured,
        gmailUser: result.gmailUser || null,
        emails: result.emails,
        scannedCount: result.scannedCount,
        error: result.error,
      });
    }

    const emails = await getAllSentEmailLogs();
    return NextResponse.json({
      success: true,
      emails,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "ইমেইল লোড করা যায়নি।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const to = String(body?.to || "").trim().toLowerCase();
    const subject = String(body?.subject || "").trim();
    const message = String(body?.message || "").trim();
    const recipientName = String(body?.recipientName || "").trim();

    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return NextResponse.json(
        { success: false, error: "সঠিক প্রাপকের ইমেইল ঠিকানা দিন।" },
        { status: 400 }
      );
    }

    if (!subject || !message) {
      return NextResponse.json(
        { success: false, error: "ইমেইলের বিষয় ও বার্তা লিখুন।" },
        { status: 400 }
      );
    }

    const finalSubject = subject.toLowerCase().startsWith("re:")
      ? subject
      : `Re: ${subject}`;

    const sent = await sendBrandEmail({
      to,
      subject: finalSubject,
      text: message,
      buildHtml: (useCid) => {
        const { siteUrl } = getBrandImageUrls(useCid);
        return renderBrandCardEmail({
          useCid,
          badgeText: "SHIKKHA NOVA SUPPORT",
          title: finalSubject,
          subtitle: "অফিসিয়াল অ্যাডমিন বার্তা",
          bodyHtml: `
            <p style="margin:0 0 12px;font-size:15px;color:#0f172a;">
              প্রিয় <strong>${escapeHtml(recipientName || "গ্রাহক")}</strong>,
            </p>
            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:14px;padding:18px;font-size:14px;color:#0f172a;line-height:1.75;white-space:pre-line;">
              ${escapeHtml(message)}
            </div>
          `,
          ctaPrimary: {
            label: "নীলফামারী ক্যাডেট একাডেমি ওয়েবসাইট ভিজিট করুন",
            url: siteUrl,
          },
        });
      },
    });

    if (!sent.sent) {
      return NextResponse.json(
        { success: false, error: sent.error || "ইমেইল পাঠানো যায়নি।" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "ইমেইল সফলভাবে পাঠানো হয়েছে!",
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "ইমেইল পাঠানো যায়নি।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const box = (searchParams.get("box") || "sent").toLowerCase();
    const deleteAll = searchParams.get("all") === "true";

    if (box === "inbox") {
      if (deleteAll) {
        const res = await deleteNilphamari Cadet AcademyInboxEmails();
        if (res.error) {
          return NextResponse.json(
            { success: false, error: res.error },
            { status: 500 }
          );
        }
        return NextResponse.json({
          success: true,
          deletedCount: res.deletedCount,
          message:
            res.deletedCount > 0
              ? `Nilphamari Cadet Academy সম্পর্কিত ${res.deletedCount}টি ইনবক্স ইমেইল ডিলিট করা হয়েছে।`
              : "ডিলিট করার মতো কোনো Nilphamari Cadet Academy ইনবক্স ইমেইল নেই।",
        });
      }

      const uid = Number(searchParams.get("uid") || 0);
      if (!uid) {
        return NextResponse.json(
          { success: false, error: "ইমেইল UID আবশ্যক।" },
          { status: 400 }
        );
      }
      const res = await deleteNilphamari Cadet AcademyInboxEmails([uid]);
      if (res.error) {
        return NextResponse.json(
          { success: false, error: res.error },
          { status: 500 }
        );
      }
      return NextResponse.json({
        success: true,
        deletedCount: res.deletedCount,
        message: "ইনবক্স ইমেইল ডিলিট করা হয়েছে।",
      });
    }

    // Sent email logs
    if (deleteAll) {
      const deletedCount = await clearAllSentEmailLogs();
      return NextResponse.json({
        success: true,
        deletedCount,
        message: `সকল পাঠানো ইমেইল (${deletedCount}টি) মুছে ফেলা হয়েছে।`,
      });
    }

    const id = (searchParams.get("id") || "").trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "ইমেইল আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const deletedCount = await deleteSentEmailLog(id);
    return NextResponse.json({
      success: true,
      deletedCount,
      message: "পাঠানো ইমেইল লগ মুছে ফেলা হয়েছে।",
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "ডিলিট করতে সমস্যা হয়েছে।";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
