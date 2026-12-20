import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  getAllInquiries,
  saveAllInquiries,
  ContactInquiry,
} from "@/lib/inquiryStore";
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

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const inquiries = await getAllInquiries();
    const newCount = inquiries.filter((i) => i.status === "NEW").length;
    return NextResponse.json({
      success: true,
      inquiries,
      newCount,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "ইনকোয়ারি লোড করা যায়নি।" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const id = String(body?.id || "").trim();
    const status = String(body?.status || "").toUpperCase();
    const replyMessage = String(body?.replyMessage || "").trim();

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ইনকোয়ারি আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const list = await getAllInquiries();
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) {
      return NextResponse.json(
        { success: false, error: "ইনকোয়ারি খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const target = list[idx];
    const updatedItem: ContactInquiry = {
      ...target,
      status:
        status === "REPLIED" || status === "RESOLVED" || status === "NEW"
          ? (status as ContactInquiry["status"])
          : replyMessage
            ? "REPLIED"
            : target.status,
      ...(replyMessage
        ? {
            adminReply: replyMessage,
            repliedAt: new Date().toISOString(),
          }
        : {}),
    };

    const nextList = [...list];
    nextList[idx] = updatedItem;
    await saveAllInquiries(nextList);

    // Send reply email to inquirer if admin entered a reply message
    if (replyMessage && target.email) {
      await sendBrandEmail({
        to: target.email,
        subject: `উত্তর (${target.id}): ${target.subject} — নীলফামারী ক্যাডেট একাডেমি`,
        text: `প্রিয় ${target.name},\n\nআপনার বার্তার ("${target.subject}") উত্তর:\n${replyMessage}\n\nধন্যবাদান্তে,\nনীলফামারী ক্যাডেট একাডেমি (০১৭১২৫৯২৫১৯)`,
        buildHtml: (useCid) => {
          const { siteUrl } = getBrandImageUrls(useCid);
          return renderBrandCardEmail({
            useCid,
            badgeText: "OFFICIAL REPLY",
            title: "আপনার ইনকোয়ারির উত্তর দেওয়া হয়েছে",
            subtitle: `রেফারেন্স: ${target.id} • ${target.reasonLabel}`,
            bodyHtml: `
              <p style="margin:0 0 14px;font-size:15px;color:#0f172a;">
                প্রিয় <strong>${escapeHtml(target.name)}</strong>,
              </p>
              <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:14px;padding:18px;margin-bottom:16px;font-size:14px;color:#0f172a;line-height:1.75;white-space:pre-line;">
                ${escapeHtml(replyMessage)}
              </div>
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 16px;font-size:12.5px;color:#475569;">
                <strong>আপনার মূল বার্তা:</strong> ${escapeHtml(target.message)}
              </div>
            `,
            ctaPrimary: {
              label: "ওয়েবসাইটে ফিরে যান",
              url: `${siteUrl}/contact-us`,
            },
          });
        },
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: replyMessage
        ? "উত্তর সফলভাবে ইমেইলে পাঠানো হয়েছে!"
        : "স্ট্যাটাস হালনাগাদ হয়েছে।",
      inquiry: updatedItem,
      newCount: nextList.filter((i) => i.status === "NEW").length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "হালনাগাদ করা যায়নি।" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const deleteAll = searchParams.get("all") === "true";
    if (deleteAll) {
      await saveAllInquiries([]);
      return NextResponse.json({
        success: true,
        message: "সকল ওয়েবসাইট ইনকোয়ারি মুছে ফেলা হয়েছে।",
        newCount: 0,
      });
    }
    const id = (searchParams.get("id") || "").trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "আইডি আবশ্যক।" },
        { status: 400 }
      );
    }
    const list = await getAllInquiries();
    const filtered = list.filter((i) => i.id !== id);
    await saveAllInquiries(filtered);
    return NextResponse.json({
      success: true,
      message: "বার্তা মুছে ফেলা হয়েছে।",
      newCount: filtered.filter((i) => i.status === "NEW").length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "মুছতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
