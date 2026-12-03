import path from "path";
import fs from "fs";
import nodemailer from "nodemailer";
import { Resend } from "resend";

export const getSiteUrl = (): string => {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL;
  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
    return envUrl.replace(/\/$/, "");
  }
  return "https://shikkhanova.com";
};

const SITE_URL = getSiteUrl();
const BRAND_NAME = "Shikkha Nova Academy";
const BRAND_NAME_BN = "শিক্ষানোভা একাডেমি (Shikkha Nova)";
const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_EMAIL ||
  process.env.ADMIN_EMAIL ||
  "robiulnil101@gmail.com";
const SUPPORT_PHONE = process.env.NEXT_PUBLIC_PHONE || "01712592519";

export interface EmailAttachment {
  filename: string;
  path: string;
  cid: string;
  contentDisposition: "inline";
}

/**
 * Returns Nodemailer CID inline attachments for public/logo.png and public/icon.png
 * so Gmail, Outlook, and Apple Mail always display both brand images immediately.
 */
export function getBrandEmailAttachments(): EmailAttachment[] {
  const attachments: EmailAttachment[] = [];
  try {
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    if (fs.existsSync(logoPath)) {
      attachments.push({
        filename: "logo.png",
        path: logoPath,
        cid: "shikkhanova_logo",
        contentDisposition: "inline",
      });
    }
  } catch {}

  try {
    const iconPath = path.join(process.cwd(), "public", "icon.png");
    if (fs.existsSync(iconPath)) {
      attachments.push({
        filename: "icon.png",
        path: iconPath,
        cid: "shikkhanova_icon",
        contentDisposition: "inline",
      });
    }
  } catch {}

  return attachments;
}

export function getBrandImageUrls(useCid = true) {
  const hasLogoFile = (() => {
    try {
      return fs.existsSync(path.join(process.cwd(), "public", "logo.png"));
    } catch {
      return false;
    }
  })();
  const hasIconFile = (() => {
    try {
      return fs.existsSync(path.join(process.cwd(), "public", "icon.png"));
    } catch {
      return false;
    }
  })();

  return {
    logoSrc:
      useCid && hasLogoFile ? "cid:shikkhanova_logo" : `${SITE_URL}/logo.png`,
    iconSrc:
      useCid && hasIconFile ? "cid:shikkhanova_icon" : `${SITE_URL}/icon.png`,
    siteUrl: SITE_URL,
  };
}

export function isMailConfigured(): boolean {
  return Boolean(
    (process.env.GMAIL_USER && process.env.GMAIL_PASS) ||
      process.env.RESEND_API_KEY
  );
}

/**
 * Clean White-Background Security & OTP Email Template (MerxoDev structure + Shikkha Nova Theme)
 * Uses email-client-safe fonts matching MerxoDev:
 * - Body: 'Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif
 * - OTP Code: 'Courier New',Courier,monospace
 */
export function renderOtpSecurityEmail({
  title = "পাসওয়ার্ড রিসেট ভেরিফিকেশন",
  badgeText = "অ্যাকাউন্ট সিকিউরিটি",
  recipientName = "সম্মানিত ব্যবহারকারী",
  introText = "আপনার অ্যাকাউন্টের পাসওয়ার্ড রিসেট সম্পন্ন করতে নিচের ৬ ডিজিটের ভেরিফিকেশন কোডটি ব্যবহার করুন:",
  code = "000000",
  expiryMinutes = 2,
  footerWarning = "আপনি যদি এই রিকোয়েস্ট না করে থাকেন, তবে অনুগ্রহ করে এই ইমেইলটি এড়িয়ে যান। আপনার অ্যাকাউন্ট সম্পূর্ণ নিরাপদ রয়েছে।",
  useCid = true,
}: {
  title?: string;
  badgeText?: string;
  recipientName?: string;
  introText?: string;
  code?: string;
  expiryMinutes?: number;
  footerWarning?: string;
  useCid?: boolean;
}) {
  const { logoSrc, iconSrc, siteUrl } = getBrandImageUrls(useCid);
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${title} — ${BRAND_NAME}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:'Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;padding:36px 14px;">
    <tr>
      <td align="center">
        <table width="580" cellpadding="0" cellspacing="0" style="max-width:580px;width:100%;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:22px;overflow:hidden;box-shadow:0 12px 36px rgba(10,30,60,0.08);">

          <!-- Top Shikkha Nova Accent Bar -->
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#051e36 0%,#0F2C59 55%,#C8102E 100%);"></td>
          </tr>

          <!-- White Brand Header with icon.png + logo.png -->
          <tr>
            <td align="center" style="background-color:#ffffff;padding:32px 32px 22px;border-bottom:1px solid #f1f5f9;">
              <table cellpadding="0" cellspacing="0" style="margin:0 auto 16px;">
                <tr>
                  <td valign="middle" style="padding-right:12px;">
                    <div style="width:42px;height:42px;border-radius:12px;background-color:#ffffff;border:2px solid #0F2C59;padding:5px;box-sizing:border-box;box-shadow:0 4px 12px rgba(15,44,89,0.16);">
                      <img
                        src="${iconSrc}"
                        width="28"
                        height="28"
                        alt="Shikkha Nova Icon"
                        style="display:block;width:28px;height:28px;object-fit:contain;border:0;"
                      />
                    </div>
                  </td>
                  <td valign="middle">
                    <img
                      src="${logoSrc}"
                      height="36"
                      alt="${BRAND_NAME}"
                      style="display:block;height:36px;width:auto;max-width:210px;object-fit:contain;border:0;"
                    />
                  </td>
                </tr>
              </table>

              <div style="display:inline-block;background-color:#f0f4fa;border:1px solid #bdd0eb;border-radius:999px;padding:6px 16px;margin-bottom:10px;">
                <span style="font-size:10.5px;font-weight:800;color:#0F2C59;letter-spacing:1.8px;text-transform:uppercase;">
                  ${badgeText}
                </span>
              </div>

              <h1 style="margin:0;font-size:22px;font-weight:800;color:#0A1E3C;letter-spacing:-0.2px;">
                ${title}
              </h1>
            </td>
          </tr>

          <!-- Main White Body -->
          <tr>
            <td style="background-color:#ffffff;padding:30px 36px;">
              <p style="margin:0 0 12px;font-size:15px;color:#0f172a;">
                প্রিয় <strong>${recipientName}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:14px;color:#475569;line-height:1.65;">
                ${introText}
              </p>

              <!-- OTP Code Box on White/Light Card -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
                <tr>
                  <td align="center" style="background-color:#f8fafc;border:2px dashed #0F2C59;border-radius:16px;padding:22px 20px;">
                    <div style="font-size:11px;font-weight:700;color:#64748b;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px;">
                      Verification Code (OTP)
                    </div>
                    <div style="font-size:34px;font-weight:800;letter-spacing:10px;color:#C8102E;font-family:'Courier New',Courier,monospace;">
                      ${code}
                    </div>
                    <div style="margin-top:10px;font-size:12px;font-weight:600;color:#d97706;">
                      ⏱ এই কোডটি <strong>${expiryMinutes} মিনিট</strong> পর মেয়াদোত্তীর্ণ হবে।
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:13px;color:#64748b;line-height:1.6;background-color:#f8fafc;border-left:4px solid #C8102E;padding:12px 16px;border-radius:8px;">
                ${footerWarning}
              </p>
            </td>
          </tr>

          <!-- Clean White Footer with icon.png & logo.png -->
          <tr>
            <td align="center" style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 32px;">
              <table cellpadding="0" cellspacing="0" style="margin:0 auto 10px;">
                <tr>
                  <td valign="middle" style="padding-right:8px;">
                    <div style="width:24px;height:24px;border-radius:7px;background:#ffffff;border:1.5px solid #0F2C59;padding:3px;box-sizing:border-box;">
                      <img
                        src="${iconSrc}"
                        width="16"
                        height="16"
                        alt="Shikkha Nova"
                        style="display:block;width:16px;height:16px;object-fit:contain;border:0;"
                      />
                    </div>
                  </td>
                  <td valign="middle">
                    <img
                      src="${logoSrc}"
                      height="20"
                      alt="${BRAND_NAME}"
                      style="display:block;height:20px;width:auto;object-fit:contain;border:0;"
                    />
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 4px;font-size:12px;color:#475569;font-weight:600;">
                © ${year} ${BRAND_NAME_BN}. সর্বস্বত্ব সংরক্ষিত।
              </p>
              <p style="margin:0;font-size:11.5px;color:#64748b;">
                জুম্মাপাড়া, নীলফামারী সদর • <a href="${siteUrl}" style="color:#0F2C59;text-decoration:none;font-weight:700;">shikkhanova.com</a> • হেল্পলাইন: ${SUPPORT_PHONE}
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Universal White-Background Brand Shell for all Shikkha Nova Emails
 */
export function renderBrandCardEmail({
  title = "শিক্ষানোভা আপডেট",
  badgeText = "Official Notification",
  badgeBg = "#f0f4fa",
  badgeBorder = "#bdd0eb",
  badgeColor = "#0F2C59",
  subtitle = "",
  bodyHtml = "",
  ctaPrimary = null,
  ctaSecondary = null,
  useCid = true,
}: {
  title?: string;
  badgeText?: string;
  badgeBg?: string;
  badgeBorder?: string;
  badgeColor?: string;
  subtitle?: string;
  bodyHtml?: string;
  ctaPrimary?: { label: string; url: string; bg?: string } | null;
  ctaSecondary?: { label: string; url: string } | null;
  useCid?: boolean;
}) {
  const { logoSrc, iconSrc, siteUrl } = getBrandImageUrls(useCid);
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${title} — ${BRAND_NAME}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:'Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8fafc;padding:36px 14px;">
    <tr>
      <td align="center">
        <table width="620" cellpadding="0" cellspacing="0" role="presentation" style="max-width:620px;width:100%;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;box-shadow:0 16px 40px rgba(10,30,60,0.08);">

          <!-- Top Shikkha Nova Brand Accent Bar -->
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#051e36 0%,#0F2C59 52%,#C8102E 100%);"></td>
          </tr>

          <!-- White Header with icon.png + logo.png -->
          <tr>
            <td align="center" style="background-color:#ffffff;padding:34px 36px 24px;border-bottom:1px solid #f1f5f9;">
              <table cellpadding="0" cellspacing="0" role="presentation" style="margin:0 auto 18px;">
                <tr>
                  <td valign="middle" style="padding-right:12px;">
                    <div style="width:44px;height:44px;border-radius:12px;background-color:#ffffff;border:2px solid #0F2C59;padding:5px;box-sizing:border-box;box-shadow:0 6px 16px rgba(15,44,89,0.16);">
                      <img
                        src="${iconSrc}"
                        width="28"
                        height="28"
                        alt="Shikkha Nova Icon"
                        style="display:block;width:28px;height:28px;object-fit:contain;border:0;"
                      />
                    </div>
                  </td>
                  <td valign="middle">
                    <img
                      src="${logoSrc}"
                      height="38"
                      alt="${BRAND_NAME}"
                      style="display:block;height:38px;width:auto;max-width:220px;object-fit:contain;border:0;"
                    />
                  </td>
                </tr>
              </table>

              <div style="display:inline-block;background-color:${badgeBg};border:1px solid ${badgeBorder};border-radius:999px;padding:6px 16px;margin-bottom:12px;">
                <span style="font-size:11px;font-weight:800;color:${badgeColor};letter-spacing:1.6px;text-transform:uppercase;">
                  ${badgeText}
                </span>
              </div>

              <h1 style="margin:0 0 8px;font-size:24px;font-weight:800;color:#0A1E3C;letter-spacing:-0.3px;line-height:1.3;">
                ${title}
              </h1>
              ${
                subtitle
                  ? `<p style="margin:0;font-size:14px;color:#64748b;max-width:480px;line-height:1.6;">${subtitle}</p>`
                  : ""
              }
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="background-color:#ffffff;padding:30px 36px 26px;">
              ${bodyHtml}

              ${
                ctaPrimary || ctaSecondary
                  ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:24px;">
                      <tr>
                        <td align="center">
                          ${
                            ctaPrimary
                              ? `<a href="${ctaPrimary.url}" target="_blank" style="display:inline-block;background:${
                                  ctaPrimary.bg ||
                                  "linear-gradient(135deg,#051e36 0%,#0F2C59 100%)"
                                };color:#ffffff;font-size:13.5px;font-weight:800;text-decoration:none;padding:13px 26px;border-radius:12px;margin:4px 6px;box-shadow:0 8px 20px rgba(15,44,89,0.22);">
                                  ${ctaPrimary.label}
                                </a>`
                              : ""
                          }
                          ${
                            ctaSecondary
                              ? `<a href="${ctaSecondary.url}" target="_blank" style="display:inline-block;background-color:#f8fafc;color:#0A1E3C;border:1px solid #cbd5e1;font-size:13.5px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:12px;margin:4px 6px;">
                                  ${ctaSecondary.label}
                                </a>`
                              : ""
                          }
                        </td>
                      </tr>
                    </table>`
                  : ""
              }
            </td>
          </tr>

          <!-- Clean White Footer with icon.png & logo.png -->
          <tr>
            <td align="center" style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 32px;">
              <table cellpadding="0" cellspacing="0" role="presentation" style="margin:0 auto 10px;">
                <tr>
                  <td valign="middle" style="padding-right:8px;">
                    <div style="width:24px;height:24px;border-radius:7px;background:#ffffff;border:1.5px solid #0F2C59;padding:3px;box-sizing:border-box;">
                      <img
                        src="${iconSrc}"
                        width="16"
                        height="16"
                        alt="Shikkha Nova"
                        style="display:block;width:16px;height:16px;object-fit:contain;border:0;"
                      />
                    </div>
                  </td>
                  <td valign="middle">
                    <img
                      src="${logoSrc}"
                      height="20"
                      alt="${BRAND_NAME}"
                      style="display:block;height:20px;width:auto;object-fit:contain;border:0;"
                    />
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 4px;font-size:12px;color:#475569;font-weight:600;">
                © ${year} ${BRAND_NAME_BN}. সর্বস্বত্ব সংরক্ষিত।
              </p>
              <p style="margin:0;font-size:11.5px;color:#64748b;">
                জুম্মাপাড়া, নীলফামারী সদর • <a href="${siteUrl}" style="color:#0F2C59;text-decoration:none;font-weight:700;">shikkhanova.com</a> • <a href="mailto:${SUPPORT_EMAIL}" style="color:#C8102E;text-decoration:none;font-weight:600;">${SUPPORT_EMAIL}</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Unified non-blocking email sender with Gmail SMTP (Nodemailer) + Resend fallback.
 * Always attaches logo.png and icon.png inline for Nodemailer CID rendering.
 */
export async function sendBrandEmail({
  to,
  subject,
  buildHtml,
  text = "",
  replyTo = null,
}: {
  to: string | string[];
  subject: string;
  buildHtml: (useCid: boolean) => string;
  text?: string;
  replyTo?: string | null;
}): Promise<{ sent: boolean; provider?: "nodemailer" | "resend"; error?: string }> {
  if (!to || typeof buildHtml !== "function") {
    return { sent: false, error: "Invalid recipient or template" };
  }

  const htmlCid = buildHtml(true);
  const htmlPublic = buildHtml(false);
  let lastError = "Email credentials are not configured";

  // 1. Try Gmail SMTP first when configured so inline CID logo.png & icon.png always attach
  if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: `"${BRAND_NAME_BN}" <${process.env.GMAIL_USER}>`,
        to,
        replyTo: replyTo || process.env.GMAIL_USER,
        subject,
        text,
        html: htmlCid,
        attachments: getBrandEmailAttachments(),
      });
      return { sent: true, provider: "nodemailer" };
    } catch (smtpErr: unknown) {
      const msg = smtpErr instanceof Error ? smtpErr.message : String(smtpErr);
      lastError = msg;
      console.warn("sendBrandEmail Nodemailer warning:", msg);
    }
  }

  // 2. Fallback to Resend if configured
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const fromSender =
        process.env.RESEND_FROM_EMAIL ||
        `${BRAND_NAME} <onboarding@resend.dev>`;
      const res = await resend.emails.send({
        from: fromSender,
        to,
        replyTo: replyTo || undefined,
        subject,
        text,
        html: htmlPublic,
      });
      if (!res.error) {
        return { sent: true, provider: "resend" };
      }
      lastError = res.error.message || "Resend delivery failed";
    } catch (resendErr: unknown) {
      const msg = resendErr instanceof Error ? resendErr.message : String(resendErr);
      lastError = msg;
      console.warn("sendBrandEmail Resend warning:", msg);
    }
  }

  return { sent: false, error: lastError };
}
