import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

interface FeaturePreset {
  badge: string;
  title: string;
  subtitle: string;
  accent: string;
  pills: string[];
}

const FEATURE_PRESETS: Record<string, FeaturePreset> = {
  "/": {
    badge: "BANGLADESH SMART EDTECH",
    title: "নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)",
    subtitle: "শ্রেণি ৪–১২ অনলাইন পরীক্ষা, PDF নোট, স্মার্ট টিচার পোর্টাল ও ২২টি ফ্রি টুল",
    accent: "#C8102E",
    pills: ["অনলাইন কুইজ", "টিচার পোর্টাল", "OMR স্ক্যানার", "২২+ ফ্রি টুলস"],
  },
  "/teacher": {
    badge: "SMART TEACHER PORTAL",
    title: "নীলফামারী ক্যাডেট একাডেমি টিচার ড্যাশবোর্ড",
    subtitle: "১ ক্লিকে প্রশ্ন তৈরী, স্মার্টবোর্ড, প্রশ্নব্যাংক, OMR ও কোচিং ম্যানেজমেন্ট",
    accent: "#0d6efd",
    pills: ["১ ক্লিকে প্রশ্ন", "OMR মূল্যায়ন", "ব্যাচ ও বেতন", "পার্সোনাল ডেটাবেজ"],
  },
  "/teacher/new-question": {
    badge: "1-CLICK QUESTION MAKER",
    title: "১ ক্লিকে প্রশ্নপত্র তৈরী সফটওয়্যার",
    subtitle: "MCQ, সৃজনশীল (CQ) ও সংক্ষিপ্ত প্রশ্ন — NCTB সিলেবাস ও কাস্টম হেডারসহ",
    accent: "#0d6efd",
    pills: ["৩০ MCQ", "৫০ সৃজনশীল", "JSON ইম্পোর্ট", "A4/A5 PDF"],
  },
  "/teacher/omr": {
    badge: "AUTOMATIC OMR SYSTEM",
    title: "OMR শিট তৈরী ও অটো স্ক্যানার",
    subtitle: "সেট কোডসহ OMR শিট প্রিন্ট ও মোবাইল ক্যামেরায় দ্রুত খাতা মূল্যায়ন",
    accent: "#059669",
    pills: ["OMR শিট", "টোকেন সিস্টেম", "অটো রেজাল্ট", "মেধাতালিকা"],
  },
  "/teacher/omr/evaluate": {
    badge: "OMR EVALUATOR",
    title: "ডিজিটাল OMR খাতা মূল্যায়ন",
    subtitle: "মোবাইল বা স্ক্যানার ছবি থেকে কয়েক সেকেন্ডেই শত শত OMR খাতা চেক",
    accent: "#059669",
    pills: ["দ্রুত স্ক্যান", "নেগেটিভ মার্কিং", "এক্সেল রিপোর্ট"],
  },
  "/teacher/smartboard": {
    badge: "CLASSROOM SMARTBOARD",
    title: "ডিজিটাল ক্লাসরুম স্মার্টবোর্ড",
    subtitle: "প্রজেক্টর ও স্মার্ট টিভিতে প্রশ্ন ও সমাধান সরাসরি উপস্থাপন করুন",
    accent: "#7c3aed",
    pills: ["ফুলস্ক্রিন", "পেন টুল", "লাইভ উত্তর"],
  },
  "/teacher/question-bank": {
    badge: "BOARD & ADMISSION BANK",
    title: "টিচার প্রশ্নব্যাংক (বোর্ড, কলেজ ও ভর্তি)",
    subtitle: "সকল শিক্ষা বোর্ড, শীর্ষ কলেজ, মেডিকেল ও বিশ্ববিদ্যালয়ের প্রশ্ন ১ ক্লিকে লোড",
    accent: "#0d6efd",
    pills: ["১১ শিক্ষা বোর্ড", "শীর্ষ কলেজ", "মেডিকেল", "বিশ্ববিদ্যালয়"],
  },
  "/teacher/fees": {
    badge: "COACHING FEE & RECEIPT",
    title: "ব্যাচভিত্তিক মাসিক বেতন ও ডিজিটাল রিসিট",
    subtitle: "বকেয়া তালিকা দেখা ও ১ ক্লিকে প্রিন্ট বা WhatsApp মানি-রিসিট পাঠানো",
    accent: "#059669",
    pills: ["বকেয়া তালিকা", "WhatsApp রিসিট", "প্রিন্ট মানি-রিসিট"],
  },
  "/tools/photo-resizer": {
    badge: "FREE UTILITY TOOLS",
    title: "ভর্তি ও পরীক্ষার ছবি ও স্বাক্ষর রিসাইজার",
    subtitle: "300×300px ছবি ও 300×80px স্বাক্ষর এবং নির্ধারিত KB সাইজ কমানোর টুল",
    accent: "#0d6efd",
    pills: ["300×300 ছবি", "300×80 স্বাক্ষর", "KB কমপ্রেস"],
  },
  "/tools/pdf-utility": {
    badge: "FREE PDF UTILITY",
    title: "Image to PDF, PDF Merge ও Compress",
    subtitle: "ছবি থেকে PDF তৈরি, একাধিক PDF একত্রিত ও MB থেকে KB-তে কমপ্রেস",
    accent: "#C8102E",
    pills: ["Image to PDF", "Merge PDF", "Compress PDF"],
  },
  "/tools/gpa-calculator": {
    badge: "BOARD GPA CALCULATOR",
    title: "SSC / HSC / দাখিল GPA ক্যালকুলেটর",
    subtitle: "4th Subject বোনাস পয়েন্টসহ বাংলাদেশের শিক্ষা বোর্ডের নিয়মে GPA হিসাব",
    accent: "#059669",
    pills: ["SSC / Dakhil", "HSC / Alim", "4th Subject Bonus"],
  },
  "/tools/pdf-booklet": {
    badge: "PRINT-READY BOOKLET",
    title: "PDF বুকলেট মেকার (A4-এ A5 প্রিন্ট)",
    subtitle: "স্বয়ংক্রিয় Page Reordering-এর মাধ্যমে কাগজ সাশ্রয়ী বুকলেট PDF তৈরি",
    accent: "#d97706",
    pills: ["A4-এ A5", "Auto Reorder", "৫০% কাগজ সাশ্রয়"],
  },
  "/tools/pdf-protect": {
    badge: "PDF SECURITY TOOL",
    title: "PDF পাসওয়ার্ড সুরক্ষা ও ওয়াটারমার্ক",
    subtitle: "প্রশ্নপত্র ও নোট PDF-এ ওপেন পাসওয়ার্ড দিয়ে নিরাপদ ডাউনলোড",
    accent: "#4f46e5",
    pills: ["ওপেন পাসওয়ার্ড", "১০০% নিরাপদ", "তাত্ক্ষণিক ডাউনলোড"],
  },
  "/tools/seat-plan": {
    badge: "EXAM MANAGEMENT TOOL",
    title: "পরীক্ষার সিট প্ল্যান মেকার (২/৩ জন বেঞ্চ)",
    subtitle: "৩টি শ্রেণি মিক্স ও রোল এলোমেলো (Shuffle) সহ প্রিন্ট-রেডি সিট প্ল্যান",
    accent: "#059669",
    pills: ["২/৩ জন বেঞ্চ", "৩ শ্রেণি মিক্স", "Shuffle & Print"],
  },
  "/tools/qr-generator": {
    badge: "QR CODE GENERATOR",
    title: "কাস্টম QR Code জেনারেটর",
    subtitle: "URL, Text, Email, SMS, WiFi ও V-Card — ফ্রেম, রঙ ও লোগোসহ HD PNG/SVG",
    accent: "#0A1E3C",
    pills: ["Frames & Logo", "WiFi / V-Card", "HD PNG & SVG"],
  },
  "/quiz": {
    badge: "ONLINE MODEL TEST",
    title: "অনলাইন MCQ কুইজ ও মডেল টেস্ট",
    subtitle: "শ্রেণি ৪–১২ NCTB অধ্যায়ভিত্তিক পরীক্ষা, তাৎক্ষণিক রেজাল্ট ও লিডারবোর্ড",
    accent: "#C8102E",
    pills: ["শ্রেণি ৪–১২", "অধ্যায়ভিত্তিক", "লাইভ লিডারবোর্ড"],
  },
  "/pdfs": {
    badge: "DIGITAL NOTES & SHEETS",
    title: "লেকচার শিট ও PDF হ্যান্ডনোট ভান্ডার",
    subtitle: "সকল শ্রেণির বোর্ড-স্ট্যান্ডার্ড PDF শিট ও সাজেশন ডাউনলোড",
    accent: "#0d6efd",
    pills: ["ফ্রি ও প্রিমিয়াম শিট", "NCTB সিলেবাস", "তাৎক্ষণিক ডাউনলোড"],
  },
};

function resolvePreset(req: NextRequest): FeaturePreset {
  const { searchParams } = new URL(req.url);
  const pathParam = (searchParams.get("path") || "").trim();
  const featureParam = (searchParams.get("feature") || "").trim();
  const customTitle = (searchParams.get("title") || "").trim();
  const customSubtitle = (searchParams.get("subtitle") || "").trim();

  const lookupKey =
    pathParam ||
    (featureParam === "teacher"
      ? "/teacher"
      : featureParam === "omr"
      ? "/teacher/omr"
      : featureParam === "tools"
      ? "/tools/photo-resizer"
      : featureParam === "quiz"
      ? "/quiz"
      : featureParam === "pdfs"
      ? "/pdfs"
      : "/");

  const preset = FEATURE_PRESETS[lookupKey];
  if (preset && !customTitle) return preset;

  return {
    badge: preset?.badge || (pathParam.startsWith("/teacher") ? "SHIKKHA NOVA TEACHER" : pathParam.startsWith("/tools") ? "SHIKKHA NOVA TOOLS" : "SHIKKHA NOVA ACADEMY"),
    title: customTitle ? customTitle.slice(0, 72) : preset?.title || "নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)",
    subtitle: customSubtitle
      ? customSubtitle.slice(0, 120)
      : preset?.subtitle || "বাংলাদেশের স্মার্ট ডিজিটাল শিক্ষা ও শিক্ষক পোর্টাল",
    accent: preset?.accent || (pathParam.startsWith("/tools") ? "#0d6efd" : "#C8102E"),
    pills: preset?.pills || ["নীলফামারী ক্যাডেট একাডেমি", "অনলাইন পরীক্ষা", "টিচার পোর্টাল", "ফ্রি টুলস"],
  };
}

export async function GET(req: NextRequest) {
  const data = resolvePreset(req);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A1E3C",
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(13, 110, 253, 0.25) 0%, transparent 45%), radial-gradient(circle at 85% 80%, rgba(200, 16, 46, 0.22) 0%, transparent 45%)",
          padding: "56px 72px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Brand + Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "58px",
                height: "58px",
                borderRadius: "16px",
                backgroundColor: data.accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontSize: "28px",
                fontWeight: 900,
              }}
            >
              SN
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "30px", fontWeight: 900, color: "#ffffff" }}>
                নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)
              </span>
              <span style={{ fontSize: "15px", fontWeight: 700, color: "#93C5FD" }}>
                shikkhanova.com
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.22)",
              color: "#FACC15",
              padding: "10px 20px",
              borderRadius: "999px",
              fontSize: "16px",
              fontWeight: 800,
              letterSpacing: "1px",
            }}
          >
            {data.badge}
          </div>
        </div>

        {/* Center Hero Title & Subtitle */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "1020px",
          }}
        >
          <div
            style={{
              fontSize: "52px",
              fontWeight: 900,
              color: "#ffffff",
              lineHeight: 1.2,
            }}
          >
            {data.title}
          </div>
          <div
            style={{
              fontSize: "24px",
              fontWeight: 600,
              color: "#CBD5E1",
              lineHeight: 1.4,
            }}
          >
            {data.subtitle}
          </div>
        </div>

        {/* Bottom Feature Pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid rgba(255,255,255,0.15)",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {data.pills.slice(0, 4).map((pill) => (
              <div
                key={pill}
                style={{
                  backgroundColor: "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  color: "#F8FAFC",
                  padding: "8px 18px",
                  borderRadius: "12px",
                  fontSize: "17px",
                  fontWeight: 700,
                }}
              >
                {pill}
              </div>
            ))}
          </div>

          <div
            style={{
              fontSize: "18px",
              fontWeight: 800,
              color: "#FACC15",
            }}
          >
            শিখবো, জিতবো
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
