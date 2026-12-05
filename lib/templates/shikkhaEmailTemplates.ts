import { renderBrandCardEmail, getBrandImageUrls } from "./brandEmailLayout";

function escapeHtml(value: unknown = ""): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * 1. NEW USER WELCOME EMAIL TEMPLATE (Student & Teacher)
 */
export function welcomeUserTemplate({
  name = "শিক্ষার্থী",
  email = "",
  role = "STUDENT",
  useCid = true,
}: {
  name?: string;
  email?: string;
  role?: string;
  useCid?: boolean;
}) {
  const { siteUrl } = getBrandImageUrls(useCid);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const isTeacher = String(role).toUpperCase() === "TEACHER";

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:16px;color:#0f172a;">
      প্রিয় <strong>${safeName}</strong>,
    </p>
    <p style="margin:0 0 22px;font-size:14.5px;color:#334155;line-height:1.7;">
      <strong>শিক্ষানোভা একাডেমি (Shikkha Nova)</strong>-তে আপনাকে স্বাগতম! আপনার ${
        isTeacher ? "শিক্ষক" : "শিক্ষার্থী"
      } অ্যাকাউন্ট (<span style="color:#0F2C59;font-weight:700;">${safeEmail}</span>) সফলভাবে চালু হয়েছে।
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px 22px;margin-bottom:18px;">
      <tr>
        <td>
          <div style="font-size:11px;font-weight:800;color:#0F2C59;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:12px;">
            আপনার অ্যাকাউন্ট থেকে যা যা করতে পারবেন
          </div>
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
            ${
              isTeacher
                ? `<tr><td style="padding:6px 0;font-size:13.5px;color:#1e293b;">✅ <strong>১ ক্লিকে প্রশ্ন ও OMR শিট:</strong> যেকোনো শ্রেণি ও অধ্যায়ের মানসম্মত প্রশ্নপত্র ও OMR তৈরি করুন।</td></tr>
                   <tr><td style="padding:6px 0;font-size:13.5px;color:#1e293b;">✅ <strong>প্রতিষ্ঠানের ব্র্যান্ডিং:</strong> প্রশ্নপত্রে নিজের স্কুল বা কোচিংয়ের নাম ও লোগো যুক্ত করুন।</td></tr>
                   <tr><td style="padding:6px 0;font-size:13.5px;color:#1e293b;">✅ <strong>ডিজিটাল মূল্যায়ন:</strong> অনলাইন পরীক্ষা, স্মার্টবোর্ড ও পার্সোনাল ডেটাবেজ ব্যবহার করুন।</td></tr>`
                : `<tr><td style="padding:6px 0;font-size:13.5px;color:#1e293b;">✅ <strong>অনলাইন মডেল টেস্ট ও কুইজ:</strong> ৪র্থ–১২শ শ্রেণির অধ্যায়ভিত্তিক MCQ পরীক্ষা ও লাইভ লিডারবোর্ড।</td></tr>
                   <tr><td style="padding:6px 0;font-size:13.5px;color:#1e293b;">✅ <strong>প্রিমিয়াম পিডিএফ শিট ও হ্যান্ডনোট:</strong> রঙিন নোট ও সাজেশন তাৎক্ষণিক সংগ্রহ ও ডাউনলোড।</td></tr>
                   <tr><td style="padding:6px 0;font-size:13.5px;color:#1e293b;">✅ <strong>রেজাল্ট ও ডিজিটাল কার্ড:</strong> পরীক্ষার মার্কশিট, প্রোফাইল কার্ড ও পেমেন্ট আপডেট দেখুন।</td></tr>`
            }
          </table>
        </td>
      </tr>
    </table>
  `;

  return renderBrandCardEmail({
    title: "শিক্ষানোভা একাডেমিতে স্বাগতম!",
    badgeText: isTeacher ? "Teacher Account Active" : "Student Account Active",
    badgeBg: "#ecfdf5",
    badgeBorder: "#a7f3d0",
    badgeColor: "#059669",
    subtitle: "আপনার শিক্ষানোভা পোর্টাল এখন ব্যবহারের জন্য সম্পূর্ণ প্রস্তুত।",
    bodyHtml,
    ctaPrimary: {
      label: isTeacher ? "শিক্ষক ড্যাশবোর্ডে যান" : "আমার অ্যাকাউন্ট দেখুন",
      url: `${siteUrl}${isTeacher ? "/teacher" : "/account"}`,
    },
    ctaSecondary: {
      label: "মডেল টেস্ট দেখুন",
      url: `${siteUrl}/quiz`,
    },
    useCid,
  });
}

/**
 * 2. PASSWORD RESET / PASSWORD CHANGE CONFIRMATION EMAIL
 */
export function passwordChangedTemplate({
  name = "ব্যবহারকারী",
  email = "",
  method = "reset",
  useCid = true,
}: {
  name?: string;
  email?: string;
  method?: "reset" | "change";
  useCid?: boolean;
}) {
  const { siteUrl } = getBrandImageUrls(useCid);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const nowStr = new Date().toLocaleString("bn-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15.5px;color:#0f172a;">
      প্রিয় <strong>${safeName}</strong>,
    </p>
    <p style="margin:0 0 20px;font-size:14px;color:#334155;line-height:1.7;">
      আপনার শিক্ষানোভা অ্যাকাউন্ট (<span style="font-family:'Courier New',Courier,monospace;color:#0F2C59;font-weight:700;">${safeEmail}</span>)-এর পাসওয়ার্ড সফলভাবে ${
        method === "reset" ? "রিসেট" : "পরিবর্তন"
      } করা হয়েছে।
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:18px 20px;margin-bottom:18px;">
      <tr>
        <td style="font-size:13px;color:#475569;line-height:1.7;">
          <div><strong>কার্যক্রম:</strong> ${
            method === "reset" ? "OTP ভেরিফিকেশনের মাধ্যমে পাসওয়ার্ড রিসেট" : "অ্যাকাউন্ট সেটিংস থেকে পাসওয়ার্ড পরিবর্তন"
          }</div>
          <div><strong>সময়:</strong> ${escapeHtml(nowStr)}</div>
          <div><strong>স্ট্যাটাস:</strong> <span style="color:#059669;font-weight:700;">সুরক্ষিত ও সম্পন্ন</span></div>
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13px;color:#64748b;line-height:1.6;background-color:#fef2f2;border-left:4px solid #C8102E;padding:12px 16px;border-radius:8px;">
      আপনি নিজে এই পরিবর্তন না করে থাকলে অবিলম্বে আমাদের হেল্পলাইনে যোগাযোগ করুন অথবা পুনরায় পাসওয়ার্ড রিসেট করুন।
    </p>
  `;

  return renderBrandCardEmail({
    title: "পাসওয়ার্ড সফলভাবে আপডেট হয়েছে",
    badgeText: "Security Update",
    badgeBg: "#ecfdf5",
    badgeBorder: "#a7f3d0",
    badgeColor: "#059669",
    subtitle: "আপনার অ্যাকাউন্টের পাসওয়ার্ড সংক্রান্ত নিরাপত্তা আপডেট।",
    bodyHtml,
    ctaPrimary: {
      label: "নতুন পাসওয়ার্ড দিয়ে লগইন করুন",
      url: `${siteUrl}/login`,
    },
    ctaSecondary: {
      label: "পাসওয়ার্ড রিসেট",
      url: `${siteUrl}/forgot-password`,
    },
    useCid,
  });
}

/**
 * 3. PROFILE DETAILS UPDATED EMAIL
 */
export function profileUpdatedTemplate({
  name = "ব্যবহারকারী",
  email = "",
  updatedFields = [],
  useCid = true,
}: {
  name?: string;
  email?: string;
  updatedFields?: string[];
  useCid?: boolean;
}) {
  const { siteUrl } = getBrandImageUrls(useCid);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);

  const fieldsHtml =
    updatedFields.length > 0
      ? `<div style="margin-top:8px;"><strong>আপডেটকৃত তথ্য:</strong> ${updatedFields.map(escapeHtml).join(", ")}</div>`
      : "";

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15.5px;color:#0f172a;">
      প্রিয় <strong>${safeName}</strong>,
    </p>
    <p style="margin:0 0 18px;font-size:14px;color:#334155;line-height:1.7;">
      আপনার শিক্ষানোভা অ্যাকাউন্ট (<span style="color:#0F2C59;font-weight:700;">${safeEmail}</span>)-এর প্রোফাইল তথ্য সফলভাবে হালনাগাদ করা হয়েছে।
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:18px 20px;">
      <tr>
        <td style="font-size:13px;color:#475569;line-height:1.7;">
          <div><strong>নাম:</strong> ${safeName}</div>
          ${fieldsHtml}
        </td>
      </tr>
    </table>
  `;

  return renderBrandCardEmail({
    title: "প্রোফাইল তথ্য আপডেট হয়েছে",
    badgeText: "Account Update",
    badgeBg: "#f0f4fa",
    badgeBorder: "#bdd0eb",
    badgeColor: "#0F2C59",
    subtitle: "আপনার অ্যাকাউন্টে সাম্প্রতিক পরিবর্তনের বিবরণ।",
    bodyHtml,
    ctaPrimary: {
      label: "অ্যাকাউন্ট দেখুন",
      url: `${siteUrl}/account`,
    },
    useCid,
  });
}

/**
 * 4. PAYMENT / SUBSCRIPTION / FEE UPDATE EMAIL
 */
export function paymentStatusUpdateTemplate({
  recipientName = "শিক্ষার্থী",
  itemTitle = "কোর্স / পিডিএফ শিট",
  amount = 0,
  trxId = "",
  paymentMethod = "BKASH",
  status = "PENDING",
  note = "",
  actionUrl = "/my-notes",
  actionLabel = "আমার ড্যাশবোর্ড দেখুন",
  useCid = true,
}: {
  recipientName?: string;
  itemTitle?: string;
  amount?: number;
  trxId?: string;
  paymentMethod?: string;
  status?: "PENDING" | "APPROVED" | "REJECTED" | string;
  note?: string;
  actionUrl?: string;
  actionLabel?: string;
  useCid?: boolean;
}) {
  const { siteUrl } = getBrandImageUrls(useCid);
  const safeName = escapeHtml(recipientName);
  const safeTitle = escapeHtml(itemTitle);
  const safeTrx = escapeHtml(trxId);
  const safeMethod = escapeHtml(paymentMethod);

  const isApproved = status === "APPROVED";
  const isRejected = status === "REJECTED";

  const badgeBg = isApproved ? "#ecfdf5" : isRejected ? "#fef2f2" : "#fffbeb";
  const badgeBorder = isApproved ? "#a7f3d0" : isRejected ? "#fecaca" : "#fde68a";
  const badgeColor = isApproved ? "#059669" : isRejected ? "#C8102E" : "#b45309";
  const badgeText = isApproved
    ? "Payment Approved"
    : isRejected
    ? "Payment Rejected"
    : "Payment Received";

  const title = isApproved
    ? "পেমেন্ট অনুমোদিত হয়েছে!"
    : isRejected
    ? "পেমেন্ট রিকোয়েস্ট বাতিল হয়েছে"
    : "পেমেন্ট রিকোয়েস্ট জমা হয়েছে";

  const statusLine = isApproved
    ? "আপনার পেমেন্টটি যাচাই করে সফলভাবে অনুমোদন দেওয়া হয়েছে। এখনই আপনার কনটেন্ট/সুবিধা ব্যবহার করতে পারবেন।"
    : isRejected
    ? "দুঃখিত, আপনার প্রদত্ত ট্রানজ্যাকশন তথ্য যাচাইয়ে অমিল পাওয়া গেছে। অনুগ্রহ করে সঠিক TrxID দিয়ে পুনরায় চেষ্টা করুন অথবা সাপোর্টে যোগাযোগ করুন।"
    : "আপনার পেমেন্ট রিকোয়েস্টটি গ্রহণ করা হয়েছে। অ্যাডমিন দ্রুত TrxID যাচাই করে অনুমোদন দেবেন।";

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15.5px;color:#0f172a;">
      প্রিয় <strong>${safeName}</strong>,
    </p>
    <p style="margin:0 0 20px;font-size:14px;color:#334155;line-height:1.7;">
      ${statusLine}
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:18px 20px;margin-bottom:16px;">
      <tr>
        <td style="font-size:13.5px;color:#1e293b;line-height:1.8;">
          <div><strong>বিবরণ:</strong> ${safeTitle}</div>
          <div><strong>পরিমাণ:</strong> ৳${escapeHtml(amount)}</div>
          <div><strong>মাধ্যম:</strong> ${safeMethod}</div>
          <div><strong>TrxID:</strong> <span style="font-family:'Courier New',Courier,monospace;font-weight:800;color:#0F2C59;">${safeTrx}</span></div>
          ${note ? `<div><strong>নোট:</strong> ${escapeHtml(note)}</div>` : ""}
        </td>
      </tr>
    </table>
  `;

  return renderBrandCardEmail({
    title,
    badgeText,
    badgeBg,
    badgeBorder,
    badgeColor,
    subtitle: "শিক্ষানোভা একাডেমি পেমেন্ট ও এনরোলমেন্ট আপডেট।",
    bodyHtml,
    ctaPrimary: {
      label: actionLabel,
      url: `${siteUrl}${actionUrl}`,
      bg: isApproved
        ? "linear-gradient(135deg,#059669 0%,#facc15 100%)"
        : isRejected
        ? "linear-gradient(135deg,#C8102E 0%,#9e0b22 100%)"
        : undefined,
    },
    useCid,
  });
}

/**
 * 5. EXAM RESULT PUBLISHED EMAIL
 */
export function examResultEmailTemplate({
  studentName = "শিক্ষার্থী",
  examTitle = "মডেল টেস্ট",
  classGrade = 7,
  rollNumber = 1,
  obtainedMarks = 0,
  totalMarks = 100,
  grade = "A+",
  gpa = 5.0,
  useCid = true,
}: {
  studentName?: string;
  examTitle?: string;
  classGrade?: number;
  rollNumber?: number;
  obtainedMarks?: number;
  totalMarks?: number;
  grade?: string;
  gpa?: number;
  useCid?: boolean;
}) {
  const { siteUrl } = getBrandImageUrls(useCid);

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15.5px;color:#0f172a;">
      প্রিয় <strong>${escapeHtml(studentName)}</strong>,
    </p>
    <p style="margin:0 0 20px;font-size:14px;color:#334155;line-height:1.7;">
      <strong>${escapeHtml(examTitle)}</strong> পরীক্ষার ফলাফল প্রকাশিত হয়েছে। নিচে আপনার সংক্ষিপ্ত ফলাফল দেওয়া হলো:
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:18px 20px;">
      <tr>
        <td style="font-size:13.5px;color:#1e293b;line-height:1.85;">
          <div><strong>শ্রেণি ও রোল:</strong> শ্রেণি ${escapeHtml(classGrade)} • রোল <span style="font-family:'Courier New',Courier,monospace;font-weight:700;">${escapeHtml(rollNumber)}</span></div>
          <div><strong>প্রাপ্ত নম্বর:</strong> <span style="font-family:'Courier New',Courier,monospace;font-weight:800;color:#0F2C59;">${escapeHtml(obtainedMarks)} / ${escapeHtml(totalMarks)}</span></div>
          <div><strong>গ্রেড ও জিপিএ:</strong> <span style="color:#059669;font-weight:800;">${escapeHtml(grade)} (GPA ${escapeHtml(Number(gpa).toFixed(2))})</span></div>
        </td>
      </tr>
    </table>
  `;

  return renderBrandCardEmail({
    title: "পরীক্ষার ফলাফল প্রকাশিত হয়েছে!",
    badgeText: "Result Published",
    badgeBg: "#ecfdf5",
    badgeBorder: "#a7f3d0",
    badgeColor: "#059669",
    subtitle: "বিস্তারিত বিষয়ভিত্তিক মার্কশিট ও গ্রেডশিট পোর্টালে দেখুন।",
    bodyHtml,
    ctaPrimary: {
      label: "সম্পূর্ণ মার্কশিট দেখুন",
      url: `${siteUrl}/results`,
    },
    useCid,
  });
}

/**
 * 6. ADMIN NOTIFICATION EMAIL (New User / Payment Submission)
 */
export function adminActivityAlertTemplate({
  subjectTitle = "নতুন প্ল্যাটফর্ম আপডেট",
  summaryLines = [],
  actionUrl = "/admin",
  useCid = true,
}: {
  subjectTitle?: string;
  summaryLines?: { label: string; value: string }[];
  actionUrl?: string;
  useCid?: boolean;
}) {
  const { siteUrl } = getBrandImageUrls(useCid);
  const rowsHtml = summaryLines
    .map(
      (line) =>
        `<div style="padding:4px 0;font-size:13.5px;color:#1e293b;"><strong>${escapeHtml(line.label)}:</strong> ${escapeHtml(line.value)}</div>`
    )
    .join("");

  const bodyHtml = `
    <p style="margin:0 0 16px;font-size:14px;color:#334155;line-height:1.65;">
      শিক্ষানোভা পোর্টালে একটি নতুন অ্যাক্টিভিটি সম্পন্ন হয়েছে:
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:18px 20px;">
      <tr><td>${rowsHtml}</td></tr>
    </table>
  `;

  return renderBrandCardEmail({
    title: subjectTitle,
    badgeText: "Admin Alert",
    badgeBg: "#fef2f2",
    badgeBorder: "#fecaca",
    badgeColor: "#C8102E",
    subtitle: "অ্যাডমিন প্যানেল থেকে বিস্তারিত দেখুন ও প্রয়োজনীয় ব্যবস্থা নিন।",
    bodyHtml,
    ctaPrimary: {
      label: "অ্যাডমিন প্যানেলে যান",
      url: `${siteUrl}${actionUrl}`,
      bg: "linear-gradient(135deg,#051e36 0%,#C8102E 100%)",
    },
    useCid,
  });
}

/**
 * 7. LIVE CHAT TEAM REPLY EMAIL (Shikkha Nova Support Team -> Visitor)
 */
export function liveChatReplyTemplate({
  visitorName = "শিক্ষার্থী",
  agentName = "Shikkha Nova Support",
  replyMessage = "",
  chatUrl = "/",
  useCid = true,
}: {
  visitorName?: string;
  agentName?: string;
  replyMessage?: string;
  chatUrl?: string;
  useCid?: boolean;
}) {
  const { siteUrl } = getBrandImageUrls(useCid);
  const fullUrl = chatUrl.startsWith("http") ? chatUrl : `${siteUrl}${chatUrl}`;

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15.5px;color:#0f172a;">
      আসসালামু আলাইকুম <strong>${escapeHtml(visitorName || "শিক্ষার্থী")}</strong>,
    </p>
    <p style="margin:0 0 18px;font-size:14px;color:#334155;line-height:1.7;">
      শিক্ষানোভা একাডেমির লাইভ সাপোর্ট থেকে <strong>${escapeHtml(agentName)}</strong> আপনার বার্তার উত্তর দিয়েছেন:
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8fafc;border-left:4px solid #C8102E;border-radius:14px;padding:18px 20px;margin-bottom:18px;">
      <tr>
        <td style="font-size:14px;color:#0f172a;line-height:1.75;white-space:pre-wrap;">
          ${escapeHtml(replyMessage)}
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13px;color:#64748b;line-height:1.6;">
      সরাসরি ওয়েবসাইটে ফিরে গিয়ে লাইভ চ্যাট চালিয়ে যেতে নিচের বাটনে ক্লিক করুন অথবা জরুরি প্রয়োজনে কল করুন: <strong>01712592519</strong>।
    </p>
  `;

  return renderBrandCardEmail({
    title: "লাইভ চ্যাট থেকে নতুন উত্তর",
    badgeText: "Live Support Reply",
    badgeBg: "#ecfdf5",
    badgeBorder: "#a7f3d0",
    badgeColor: "#059669",
    subtitle: "শিক্ষানোভা একাডেমি সাপোর্ট টিম",
    bodyHtml,
    ctaPrimary: {
      label: "ওয়েবসাইটে ফিরে চ্যাট করুন",
      url: fullUrl,
    },
    useCid,
  });
}

/**
 * 8. ROLE UPDATED / PROMOTION EMAIL (Admin -> User)
 */
export function roleUpdatedEmailTemplate({
  name = "সম্মানিত ব্যবহারকারী",
  newRole = "STUDENT",
  useCid = true,
}: {
  name?: string;
  newRole?: string;
  useCid?: boolean;
}) {
  const { siteUrl } = getBrandImageUrls(useCid);
  const cleanRole = String(newRole).toUpperCase();
  const roleLabel =
    cleanRole === "ADMIN"
      ? "অ্যাডমিন (Admin)"
      : cleanRole === "TEACHER"
      ? "শিক্ষক (Teacher)"
      : "শিক্ষার্থী (Student)";
  const actionUrl =
    cleanRole === "ADMIN"
      ? "/admin"
      : cleanRole === "TEACHER"
      ? "/teacher"
      : "/account";

  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15.5px;color:#0f172a;">
      প্রিয় <strong>${escapeHtml(name)}</strong>,
    </p>
    <p style="margin:0 0 18px;font-size:14px;color:#334155;line-height:1.7;">
      শিক্ষানোভা একাডেমির অ্যাডমিন আপনার অ্যাকাউন্টের রোল পরিবর্তন করে <strong style="color:#0F2C59;">${roleLabel}</strong> হিসেবে আপডেট করেছেন।
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:16px 20px;">
      <tr>
        <td style="font-size:13.5px;color:#1e293b;line-height:1.75;">
          <div><strong>নতুন রোল:</strong> <span style="color:#C8102E;font-weight:800;">${roleLabel}</span></div>
          <div>এখন আপনার অ্যাকাউন্টে লগইন করে নির্ধারিত ড্যাশবোর্ড ব্যবহার করতে পারবেন।</div>
        </td>
      </tr>
    </table>
  `;

  return renderBrandCardEmail({
    title: "অ্যাকাউন্ট রোল আপডেট হয়েছে",
    badgeText: "Role Update",
    badgeBg: "#eff6ff",
    badgeBorder: "#bfdbfe",
    badgeColor: "#1d4ed8",
    subtitle: "শিক্ষানোভা একাডেমি অ্যাকাউন্ট ম্যানেজমেন্ট",
    bodyHtml,
    ctaPrimary: {
      label: "ড্যাশবোর্ডে প্রবেশ করুন",
      url: `${siteUrl}${actionUrl}`,
    },
    useCid,
  });
}
