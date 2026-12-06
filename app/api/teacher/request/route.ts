import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getTeacherRequestByUser,
  upsertTeacherApprovalRequest,
} from "@/lib/teacherRequests";
import { sendBrandEmail } from "@/lib/templates/brandEmailLayout";
import { adminActivityAlertTemplate } from "@/lib/templates/shikkhaEmailTemplates";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id && !session?.user?.email) {
      return NextResponse.json({ authenticated: false, request: null });
    }

    const request = await getTeacherRequestByUser(
      session.user.id,
      session.user.email
    );

    return NextResponse.json({
      authenticated: true,
      role: session.user.role,
      request,
    });
  } catch (err) {
    console.error("[/api/teacher/request GET] error:", err);
    return NextResponse.json(
      { error: "আবেদনের তথ্য লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !session?.user?.email) {
      return NextResponse.json(
        { error: "আবেদন করতে অনুগ্রহ করে আগে লগইন করুন" },
        { status: 401 }
      );
    }

    const role = String(session.user.role || "").toUpperCase();
    if (role === "TEACHER" || role === "ADMIN") {
      return NextResponse.json(
        { error: "আপনি ইতোমধ্যেই শিক্ষক/অ্যাডমিন হিসেবে অনুমোদিত" },
        { status: 400 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      institutionName?: string;
      designation?: string;
      division?: string;
      district?: string;
    };

    const institutionName = String(body.institutionName || "").trim();
    if (!institutionName) {
      return NextResponse.json(
        { error: "প্রতিষ্ঠানের নাম আবশ্যক" },
        { status: 400 }
      );
    }

    const name = String(body.name || session.user.name || "").trim();
    const phone = String(
      body.phone || (session.user as { phone?: string }).phone || ""
    ).trim();

    if (!name || !phone) {
      return NextResponse.json(
        { error: "নাম এবং মোবাইল নম্বর আবশ্যক" },
        { status: 400 }
      );
    }

    const saved = await upsertTeacherApprovalRequest({
      userId: session.user.id,
      name,
      email: session.user.email,
      phone,
      institutionName,
      designation: body.designation,
      division: body.division,
      district: body.district,
    });

    const adminNotifyEmail = process.env.ADMIN_EMAIL || process.env.GMAIL_USER;
    if (adminNotifyEmail) {
      sendBrandEmail({
        to: adminNotifyEmail,
        subject: `নতুন শিক্ষক অনুমোদন আবেদন: ${name}`,
        text: `${name} (${session.user.email}) শিক্ষক ও প্রতিষ্ঠান (${institutionName}) অনুমোদনের আবেদন করেছেন।`,
        buildHtml: (useCid) =>
          adminActivityAlertTemplate({
            subjectTitle: "নতুন শিক্ষক অনুমোদন আবেদন",
            summaryLines: [
              { label: "নাম", value: name },
              { label: "ইমেইল", value: session.user.email || "" },
              { label: "মোবাইল", value: phone },
              { label: "প্রতিষ্ঠান", value: institutionName },
              ...(body.designation
                ? [{ label: "পদবি", value: body.designation }]
                : []),
            ],
            actionUrl: "/admin?tab=users",
            useCid,
          }),
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message:
        "আপনার শিক্ষক হওয়ার আবেদনটি অ্যাডমিনের কাছে পাঠানো হয়েছে! অনুমোদনের পর আপনার রোল স্বয়ংক্রিয়ভাবে Teacher হয়ে যাবে।",
      request: saved,
    });
  } catch (err) {
    console.error("[/api/teacher/request POST] error:", err);
    return NextResponse.json(
      { error: "আবেদন জমা দিতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}
