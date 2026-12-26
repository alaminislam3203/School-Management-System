import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import AppLayout from "@/components/common/AppLayout";
import AppearanceLiveSync from "@/components/common/AppearanceLiveSync";
import PwaInstallPrompt from "@/components/common/PwaInstallPrompt";
import PwaSplashScreen from "@/components/common/PwaSplashScreen";
import { Toaster } from "react-hot-toast";
import { migrateExistingQuestionsDir } from "@/lib/quizStorage";
import { DEFAULT_APPEARANCE, generateAppearanceCss } from "@/lib/appearance";
import { getSiteAppearance, scanLocalFontFaces } from "@/lib/appearanceServer";
import { getDbSetting } from "@/lib/dbSettings";
import {
  DEFAULT_LANDING_CONTENT,
  LandingContent,
  normalizeLandingContent,
} from "@/lib/defaultLandingContent";
import {
  BRAND_KEYWORDS,
  SHOP_KEYWORDS,
  STUDENT_COACHING_KEYWORDS,
  TEACHER_GLOBAL_KEYWORDS,
} from "@/lib/seoConfig";

// Automatically run filename migration for quiz files
try {
  migrateExistingQuestionsDir();
} catch {}

const hindSiliguri = localFont({
  src: [
    {
      path: "./fonts/Hind_Siliguri/HindSiliguri-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/Hind_Siliguri/HindSiliguri-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Hind_Siliguri/HindSiliguri-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/Hind_Siliguri/HindSiliguri-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/Hind_Siliguri/HindSiliguri-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-hind-siliguri",
  display: "swap",
  preload: false,
});

const liAdorNoirrit = localFont({
  src: [
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit ExtraLight.ttf",
      weight: "200",
      style: "normal",
    },
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit ExtraLight Italic.ttf",
      weight: "200",
      style: "italic",
    },
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit Light Italic.ttf",
      weight: "300",
      style: "italic",
    },
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit SemiBold Italic.ttf",
      weight: "600",
      style: "italic",
    },
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/Li Ador Noirrit/Li Ador Noirrit Bold Italic.ttf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-li-ador-noirrit",
  display: "swap",
  preload: false,
});

export async function generateViewport(): Promise<Viewport> {
  let themeColor = DEFAULT_APPEARANCE.primaryColor;
  try {
    const appearance = await getSiteAppearance();
    if (appearance?.primaryColor || appearance?.accentColor) {
      themeColor = appearance.primaryColor || appearance.accentColor;
    }
  } catch {}
  return {
    themeColor: [
      { media: "(prefers-color-scheme: light)", color: themeColor },
      { media: "(prefers-color-scheme: dark)", color: themeColor },
    ],
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
  };
}

async function getDynamicBrandMeta() {
  let lc: LandingContent = DEFAULT_LANDING_CONTENT;
  try {
    const raw = await getDbSetting<Partial<LandingContent> | null>(
      "landing_content",
      null,
    );
    if (raw) lc = normalizeLandingContent(raw);
  } catch {}

  const envUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "";
  const siteUrl =
    envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")
      ? envUrl.replace(/\/$/, "")
      : "https://www.ncasn.com";

  const shortName =
    (lc as any)?.schoolName ||
    (lc as any)?.brandName ||
    "নীলফামারী ক্যাডেট একাডেমি";
  const fullName = shortName.includes("Nilphamari")
    ? shortName
    : `${shortName} (Nilphamari Cadet Academy)`;
  const phone =
    (lc as any)?.phone || process.env.NEXT_PUBLIC_PHONE || "01723464173";
  const email =
    (lc as any)?.email ||
    process.env.NEXT_PUBLIC_EMAIL ||
    process.env.ADMIN_EMAIL ||
    "ncasn2019@gmail.com";
  const director =
    (lc as any)?.chairman?.name ||
    (lc as any)?.principal?.name ||
    "মোঃ সুজন হোসেন";
  const address =
    (lc as any)?.address || "আনন্দবাবুর পুল, নীলফামারী সদর, নীলফামারী";

  return { shortName, fullName, siteUrl, phone, email, director, address };
}

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getDynamicBrandMeta();
  let safeMetadataBase: URL | undefined;
  try {
    safeMetadataBase = new URL(brand.siteUrl);
  } catch {
    safeMetadataBase = new URL("https://www.ncasn.com");
  }
  return {
    metadataBase: safeMetadataBase,
    applicationName: brand.fullName,
    alternates: {
      canonical: brand.siteUrl,
      languages: {
        "bn-BD": brand.siteUrl,
        "en-US": brand.siteUrl,
      },
    },
    title: {
      default: `${brand.fullName} — প্লে–১০ম শ্রেণি স্কুল, অনলাইন MCQ, ১-ক্লিক প্রশ্ন তৈরি ও OMR স্ক্যানার`,
      template: `%s | ${brand.fullName}`,
    },
    description: `${brand.fullName} — প্লে থেকে দশম শ্রেণির ডিজিটাল স্কুল ম্যানেজমেন্ট, অনলাইন ভর্তি, MCQ মডেল টেস্ট, ফলাফল পোর্টাল এবং শিক্ষক প্যানেলের স্মার্ট OMR স্ক্যানার ও PDF টুলস। হেল্পলাইন: ${brand.phone}।`,
    keywords: Array.from(
      new Set([
        ...BRAND_KEYWORDS,
        ...TEACHER_GLOBAL_KEYWORDS,
        ...STUDENT_COACHING_KEYWORDS,
        ...SHOP_KEYWORDS,
      ]),
    ),
    authors: [
      {
        name: brand.director,
        url: brand.siteUrl,
      },
    ],
    creator: brand.director,
    publisher: brand.fullName,
    category: "Education",
    classification:
      "Educational Institution, School Management & Online MCQ Examination System",
    icons: {
      icon: [
        { url: "/favicon.ico?v=2", sizes: "any" },
        { url: "/icon.png?v=2", sizes: "512x512", type: "image/png" },
        { url: "/icon.svg?v=2", type: "image/svg+xml" },
      ],
      apple: [
        { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
      ],
      shortcut: "/favicon.ico?v=2",
    },
    openGraph: {
      title: `${brand.fullName} — প্লে–১০ম শ্রেণি স্কুল, ১-ক্লিক প্রশ্ন তৈরি ও OMR স্ক্যানার`,
      description:
        "প্লে থেকে দশম শ্রেণির অনলাইন ভর্তি, MCQ মডেল টেস্ট, হ্যান্ডনোট ও রেজাল্টের পাশাপাশি শিক্ষক প্যানেলের ১-ক্লিক প্রশ্ন তৈরি, স্মার্ট OMR স্ক্যানার, স্মার্টবোর্ড ও PDF টুলস।",
      url: brand.siteUrl,
      siteName: brand.fullName,
      images: [
        {
          url: `${brand.siteUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: `${brand.fullName} — ডিজিটাল স্কুল ম্যানেজমেন্ট ও স্মার্ট টিচার পোর্টাল`,
        },
      ],
      locale: "bn_BD",
      alternateLocale: ["en_US"],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${brand.fullName} — প্রশ্ন তৈরি, OMR স্ক্যানার ও স্কুল ম্যানেজমেন্ট`,
      description:
        "১ ক্লিকে প্রশ্ন তৈরি, ক্যামেরা OMR চেকার, স্মার্টবোর্ড ও প্লে–১০ম শ্রেণির অনলাইন MCQ, শিট ও রেজাল্ট প্ল্যাটফর্ম।",
      images: [`${brand.siteUrl}/og-image.png`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

// Rich Structured Data (JSON-LD) for Google, Bing & AI Engines (ChatGPT, Gemini, Perplexity)
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": "https://www.ncasn.com/#organization",
      name: "নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)",
      alternateName: [
        "Nilphamari Cadet Academy",
        "Nilphamari Cadet Academy School",
        "ncasn",
        "ncasn.com",
        "www.ncasn.com",
        "ncasn2019",
        "নীলফামারী ক্যাডেট একাডেমি",
      ],
      url: "https://www.ncasn.com",
      logo: {
        "@type": "ImageObject",
        url: "https://www.ncasn.com/logo.png",
        caption: "নীলফামারী ক্যাডেট একাডেমি লোগো",
      },
      image: "https://www.ncasn.com/og-image.png",
      description:
        "প্লে থেকে দশম শ্রেণি পর্যন্ত ডিজিটাল স্কুল ম্যানেজমেন্ট, অনলাইন ভর্তি, কুইজ, মডেল টেস্ট, লেকচার শিট ও পরীক্ষার ফলাফল ব্যবস্থাপনা একাডেমি।",
      telephone: "01723464173",
      email: "ncasn2019@gmail.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "আনন্দবাবুর পুল",
        addressLocality: "নীলফামারী সদর",
        addressRegion: "রংপুর",
        postalCode: "5300",
        addressCountry: "BD",
      },
      founder: {
        "@type": "Person",
        name: "মোঃ সুজন হোসেন ",
        jobTitle: "প্রতিষ্ঠাতা ও পরিচালক",
      },
      sameAs: [
        "https://facebook.com/ncasn2019",
        "https://youtube.com/@ncasn2019",
        "https://www.ncasn.com",
      ],
    },
    {
      "@type": "LocalBusiness",
      "@id": "https://www.ncasn.com/#localbusiness",
      name: "নীলফামারী ক্যাডেট একাডেমি",
      alternateName: [
        "Nilphamari Cadet Academy",
        "ncasn",
        "www.ncasn.com",
        "নীলফামারী ক্যাডেট একাডেমি",
      ],
      url: "https://www.ncasn.com",
      telephone: "01723464173",
      priceRange: "৳1200",
      image: "https://www.ncasn.com/og-image.png",
      address: {
        "@type": "PostalAddress",
        streetAddress: "আনন্দবাবুর পুল, নীলফামারী সদর",
        addressLocality: "নীলফামারী",
        addressRegion: "রংপুর",
        postalCode: "5300",
        addressCountry: "BD",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 25.9317,
        longitude: 88.856,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Saturday",
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
          ],
          opens: "08:00",
          closes: "20:00",
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.ncasn.com/#website",
      url: "https://www.ncasn.com",
      name: "নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)",
      alternateName: [
        "Nilphamari Cadet Academy",
        "ncasn",
        "ncasn.com",
        "www.ncasn.com",
        "নীলফামারী ক্যাডেট একাডেমি",
      ],
      publisher: {
        "@id": "https://www.ncasn.com/#organization",
      },
      inLanguage: ["bn-BD", "en-US"],
      potentialAction: {
        "@type": "SearchAction",
        target: "https://www.ncasn.com/quiz?search={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.ncasn.com/#breadcrumbs",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "হোম",
          item: "https://www.ncasn.com",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "অনলাইন কুইজ ও MCQ",
          item: "https://www.ncasn.com/quiz",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "পিডিএফ হ্যান্ডনোট ও শিট",
          item: "https://www.ncasn.com/pdfs",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "কোচিং পরীক্ষার ফলাফল",
          item: "https://www.ncasn.com/results",
        },
        {
          "@type": "ListItem",
          position: 5,
          name: "শিক্ষক পোর্টাল ও ১-ক্লিক প্রশ্ন তৈরি",
          item: "https://www.ncasn.com/teacher",
        },
        {
          "@type": "ListItem",
          position: 6,
          name: "OMR শিট মেকার ও ক্যামেরা স্ক্যানার",
          item: "https://www.ncasn.com/teacher/omr",
        },
        {
          "@type": "ListItem",
          position: 7,
          name: "কোর্স ও অনলাইন ব্যাচ",
          item: "https://www.ncasn.com/courses",
        },
        {
          "@type": "ListItem",
          position: 8,
          name: "আমাদের সম্পর্কে",
          item: "https://www.ncasn.com/about",
        },
        {
          "@type": "ListItem",
          position: 9,
          name: "যোগাযোগ করুন",
          item: "https://www.ncasn.com/contact-us",
        },
      ],
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.ncasn.com/#teacher-software",
      name: "নীলফামারী ক্যাডেট একাডেমি স্মার্ট টিচার পোর্টাল (Question Studio & OMR Scanner)",
      alternateName: [
        "Nilphamari Cadet Academy Teacher Portal",
        "Nilphamari Cadet Academy OMR Evaluator",
        "Bangla Proshno Toiri Software",
        "১ ক্লিকে প্রশ্ন তৈরির সফটওয়্যার",
      ],
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web, Android, iOS, Windows, macOS",
      url: "https://www.ncasn.com/teacher",
      publisher: {
        "@id": "https://www.ncasn.com/#organization",
      },
      inLanguage: ["bn-BD", "en-US"],
      description:
        "বাংলাদেশের শিক্ষক, স্কুল ও কোচিং সেন্টারের জন্য ১ ক্লিকে NCTB প্রশ্নপত্র তৈরি, A4 OMR শিট মেকার ও মোবাইল ক্যামেরা OMR স্ক্যানার, ক্লাসরুম স্মার্টবোর্ড ও লোগো ওয়াটারমার্ক PDF টুলস।",
      featureList: [
        "১ ক্লিকে প্রশ্ন তৈরি (NCTB ৪র্থ-১২শ শ্রেণি MCQ ও সৃজনশীল)",
        "কাস্টম A4 OMR শিট জেনারেটর (২০-১০০ প্রশ্ন)",
        "মোবাইল ক্যামেরা ও ছবি আপলোড OMR অটো চেকার",
        "ক্লাসরুম ডিজিটাল স্মার্টবোর্ড ও লাইভ টাইমার",
        "পার্সোনাল ক্লাউড প্রশ্নব্যাংক ডেটাবেজ",
        "PDF ওয়াটারমার্ক, পাসওয়ার্ড প্রোটেক্ট ও A4 বুকলেট মেকার",
      ],
      offers: [
        {
          "@type": "Offer",
          name: "৩ মাস (৯০ দিন) ফ্রি ট্রায়াল",
          price: "0",
          priceCurrency: "BDT",
          url: "https://www.ncasn.com/teacher/register",
        },
        {
          "@type": "Offer",
          name: "মাসিক সাবস্ক্রিপশন প্ল্যান",
          price: "49",
          priceCurrency: "BDT",
          url: "https://www.ncasn.com/teacher/subscription",
        },
        {
          "@type": "Offer",
          name: "বাৎসরিক প্রো প্ল্যান",
          price: "299",
          priceCurrency: "BDT",
          url: "https://www.ncasn.com/teacher/subscription",
        },
      ],
    },
    {
      "@type": "ItemList",
      "@id": "https://www.ncasn.com/#sitelinks",
      name: "নীলফামারী ক্যাডেট একাডেমি প্রধান সেবাসমূহ ও পোর্টাল (Sitelinks)",
      itemListElement: [
        {
          "@type": "SiteNavigationElement",
          position: 1,
          name: "টিচার পোর্টাল ও ১-ক্লিক প্রশ্ন তৈরি (Teacher Portal)",
          description:
            "১ ক্লিকে NCTB প্রশ্নপত্র তৈরি, স্মার্ট OMR মেকার ও ক্যামেরা স্ক্যানার — ৩ মাস ফ্রি ট্রায়াল",
          url: "https://www.ncasn.com/teacher",
        },
        {
          "@type": "SiteNavigationElement",
          position: 2,
          name: "টিচার ফ্রি রেজিস্ট্রেশন (Teacher Register)",
          description:
            "স্কুল, কলেজ বা কোচিংয়ের জন্য ফ্রি টিচার অ্যাকাউন্ট তৈরি ও ৯০ দিন ফ্রি ট্রায়াল",
          url: "https://www.ncasn.com/teacher/register",
        },
        {
          "@type": "SiteNavigationElement",
          position: 3,
          name: "OMR শিট মেকার ও ক্যামেরা স্ক্যানার (OMR Evaluator)",
          description:
            "A4 OMR শিট তৈরি করুন এবং মোবাইল ক্যামেরায় স্বয়ংক্রিয় খাতা চেক ও মেধাতালিকা পান",
          url: "https://www.ncasn.com/teacher/omr",
        },
        {
          "@type": "SiteNavigationElement",
          position: 4,
          name: "অনলাইন কুইজ ও মডেল টেস্ট (Online Quiz)",
          description:
            "৪র্থ থেকে ১২শ শ্রেণি এবং SSC/HSC বিষয়ভিত্তিক ফ্রি ও প্রিমিয়াম MCQ পরীক্ষা",
          url: "https://www.ncasn.com/quiz",
        },
        {
          "@type": "SiteNavigationElement",
          position: 5,
          name: "কোর্স ও অনলাইন ব্যাচ (Courses)",
          description:
            "SSC, HSC, অ্যাডমিশন ও স্কিলস/আইটি কোর্সে সহজেই অনলাইন ভর্তি হোন",
          url: "https://www.ncasn.com/courses",
        },
        {
          "@type": "SiteNavigationElement",
          position: 6,
          name: "পরীক্ষার ফলাফল ও মার্কশিট (Results)",
          description:
            "শ্রেণি ও রোল নম্বর দিয়ে কোচিং পরীক্ষার ফলাফল, জিপিএ ও মেধাতালিকা অনুসন্ধান",
          url: "https://www.ncasn.com/results",
        },
        {
          "@type": "SiteNavigationElement",
          position: 7,
          name: "পিডিএফ হ্যান্ডনোট ও শিট (PDF Handnotes)",
          description:
            "অধ্যায়ভিত্তিক রঙিন লেকচার শিট, নোট ও ফাইনাল সাজেশন ডাউনলোড",
          url: "https://www.ncasn.com/pdfs",
        },
        {
          "@type": "SiteNavigationElement",
          position: 8,
          name: "যোগাযোগ করুন (Contact Nilphamari Cadet Academy)",
          description:
            "ঠিকানা: আনন্দবাবুর পুল, নীলফামারী সদর — হেল্পলাইন ০১৭২৩৪৬৪১৭৩, হোয়াটসঅ্যাপ ও সরাসরি বার্তা",
          url: "https://www.ncasn.com/contact-us",
        },
      ],
    },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let appearance = DEFAULT_APPEARANCE;
  try {
    appearance = await getSiteAppearance();
  } catch {}

  let localFonts = { faces: [] as any[], families: [] as any[] };
  try {
    localFonts = scanLocalFontFaces();
  } catch {}

  let appearanceCss = "";
  try {
    appearanceCss = generateAppearanceCss(
      appearance,
      localFonts.faces,
      localFonts.families,
    );
  } catch {}

  return (
    <html
      lang="bn"
      className={`scroll-smooth ${hindSiliguri.variable} ${liAdorNoirrit.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Exo+2:wght@400;600;700&display=swap"
        />
        <meta
          name="theme-color"
          content={appearance.primaryColor || appearance.accentColor}
        />
        <meta
          name="msapplication-TileColor"
          content={appearance.primaryColor || appearance.accentColor}
        />
        <meta
          name="msapplication-navbutton-color"
          content={appearance.primaryColor || appearance.accentColor}
        />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta
          name="apple-mobile-web-app-title"
          content="নীলফামারী ক্যাডেট একাডেমি"
        />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <style
          id="sn-appearance-style"
          dangerouslySetInnerHTML={{ __html: appearanceCss }}
        />
        {/* Preload critical mobile & desktop hero banner for immediate LCP */}
        <link
          rel="preload"
          as="image"
          type="image/webp"
          href="/banners/banner1-mobile.webp"
          media="(max-width: 768px)"
          // @ts-expect-error fetchpriority in link
          fetchpriority="high"
        />
        <link
          rel="preload"
          as="image"
          type="image/webp"
          href="/banners/banner1.webp"
          media="(min-width: 769px)"
          // @ts-expect-error fetchpriority in link
          fetchpriority="high"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </head>
      <body
        className="min-h-screen bg-[#F4F6F9] text-[#1E293B] font-sans antialiased"
        suppressHydrationWarning
      >
        <AuthProvider>
          <AppearanceLiveSync />
          <PwaSplashScreen />
          <PwaInstallPrompt />
          <Toaster
            position="top-center"
            containerStyle={{
              top: 24,
              zIndex: 99999,
            }}
          />
          <AppLayout>{children}</AppLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
