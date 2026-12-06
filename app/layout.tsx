import type { Metadata, Viewport } from "next";
import {
  Hind_Siliguri,
  Exo_2,
  Noto_Sans_Bengali,
  Noto_Serif_Bengali,
  Poppins,
  Plus_Jakarta_Sans,
} from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import AppLayout from "@/components/common/AppLayout";
import AppearanceLiveSync from "@/components/common/AppearanceLiveSync";
import { Toaster } from "react-hot-toast";
import { migrateExistingQuestionsDir } from "@/lib/quizStorage";
import {
  DEFAULT_APPEARANCE,
  generateAppearanceCss,
} from "@/lib/appearance";
import {
  getSiteAppearance,
  scanLocalFontFaces,
} from "@/lib/appearanceServer";

// Automatically run filename migration for quiz files
try {
  migrateExistingQuestionsDir();
} catch {}

const hindSiliguri = Hind_Siliguri({
  weight: ["400", "600", "700"],
  subsets: ["bengali"],
  variable: "--font-hind-siliguri",
  display: "swap",
  preload: false,
});

const notoSansBengali = Noto_Sans_Bengali({
  weight: ["400", "500", "600", "700"],
  subsets: ["bengali"],
  variable: "--font-noto-bengali",
  display: "swap",
  preload: false,
});

const notoSerifBengali = Noto_Serif_Bengali({
  weight: ["400", "600", "700"],
  subsets: ["bengali"],
  variable: "--font-noto-serif-bengali",
  display: "swap",
  preload: false,
});

const exo2 = Exo_2({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-exo2",
  display: "swap",
  preload: false,
});

const poppins = Poppins({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
  preload: false,
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-jakarta",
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
  let accent = DEFAULT_APPEARANCE.accentColor;
  try {
    const appearance = await getSiteAppearance();
    if (appearance?.accentColor) {
      accent = appearance.accentColor;
    }
  } catch {}
  return {
    themeColor: accent,
    width: "device-width",
    initialScale: 1,
  };
}

export const metadata: Metadata = {
  metadataBase: new URL("https://shikkhanova.com"),
  alternates: {
    canonical: "https://shikkhanova.com",
    languages: {
      "bn-BD": "https://shikkhanova.com",
      "en-US": "https://shikkhanova.com",
    },
  },
  title: {
    default:
      "শিক্ষানোভা (Shikkha Nova) - শিখবো, জিতবো | শ্রেণি ৪-১২ শিক্ষা ও অনলাইন কোচিং প্ল্যাটফর্ম",
    template: "%s | শিক্ষানোভা (Shikkha Nova)",
  },
  description:
    "শিক্ষানোভা (Shikkha Nova) - জুম্মাপাড়া, নীলফামারী সদর। ৪র্থ থেকে দ্বাদশ (HSC) শ্রেণির রোল ভিত্তিক হাজিরা, কোচিং পরীক্ষার ফলাফল, অনলাইন MCQ মডেল টেস্ট, প্রিমিয়াম NCTB হ্যান্ডনোট ও ভিডিও ক্লাস প্ল্যাটফর্ম। প্রতিষ্ঠাতা ও পরিচালক: মোঃ রবিউল ইসলাম (০১৭১২৫৯২৫১৯)।",
  keywords: [
    "shikkhanova",
    "shikkha nova",
    "shikha nova",
    "sikhanova",
    "sikha nova",
    "sikkhanova",
    "sikkha nova",
    "shikhanova",
    "shikkha nova .com",
    "shikkhanova.com",
    "sikhanova.com",
    "sikkhanova.com",
    "shikhanova.com",
    "sikha-nova",
    "shikkha-nova",
    "shikha-nova",
    "shikkhanova website",
    "sikhanova website",
    "sikha nova website",
    "shikha nova website",
    "shikkha nova online coaching",
    "shikkha nova coaching",
    "shikkha nova academy",
    "shikkhanova portal",
    "shikkhanova login",
    "shikkhanova result",
    "শিক্ষানোভা",
    "শিক্ষা নোভা",
    "শিক্ষা-নোভা",
    "শিক্ষানোভা.কম",
    "শিক্ষানোভা ডট কম",
    "শিক্ষা নোভা ডট কম",
    "শিক্ষানোভা কোচিং",
    "শিক্ষা নোভা কোচিং",
    "শিক্ষানোভা একাডেমি",
    "শিক্ষা নোভা একাডেমি",
    "শিক্ষানোভা নীলফামারী",
    "শিক্ষা নোভা নীলফামারী",
    "shikkha nova nilphamari",
    "জুম্মাপাড়া নীলফামারী কোচিং",
    "কোচিং সেন্টার নীলফামারী",
    "মোঃ রবিউল ইসলাম",
    "Md. Robiul Islam",
    "NCTB class 4 to 12",
    "class 4 mcq quiz",
    "class 5 model test",
    "class 6 handnotes",
    "class 7 result",
    "class 8 suggestion",
    "class 9 10 ssc preparation",
    "hsc model test 2026",
    "hsc ict mcq model test",
    "hsc bangla model test",
    "hsc suggestion pdf",
    "অনলাইন কুইজ পরীক্ষা",
    "নৈর্ব্যক্তিক মডেল টেস্ট",
    "পিডিএফ শিট ও নোট ডাউনলোড",
    "কোচিং পরীক্ষার রেজাল্ট",
    "ডিজিটাল হাজিরা শিট",
    "বিসিএস প্রস্তুতি কুইজ",
    "প্রাথমিক বৃত্তি প্রস্তুতি",
    "এসএসসি অনলাইন পরীক্ষা",
    "এইচএসসি অনলাইন পরীক্ষা",
  ],
  authors: [
    {
      name: "মোঃ রবিউল ইসলাম (Md. Robiul Islam)",
      url: "https://shikkhanova.com",
    },
  ],
  creator: "মোঃ রবিউল ইসলাম",
  publisher: "শিক্ষানোভা একাডেমি (Shikkha Nova Academy)",
  category: "Education",
  classification:
    "Educational Institution, Online MCQ Examination & Coaching Management System",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title:
      "শিক্ষানোভা (Shikkha Nova) - শিখবো, জিতবো | শ্রেণি ৪-১২ শিক্ষা প্ল্যাটফর্ম",
    description:
      "৪র্থ থেকে দ্বাদশ শ্রেণির রোল ভিত্তিক ডিজিটাল হাজিরা, কোচিং ফলাফল, অনলাইন MCQ মডেল টেস্ট, প্রিমিয়াম হ্যান্ডনোট ও ইউটিউব ভিডিও ক্লাস। জুম্মাপাড়া, নীলফামারী সদর। হেল্পলাইন: ০১৭১২৫৯২৫১৯",
    url: "https://shikkhanova.com",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [
      {
        url: "https://shikkhanova.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "শিক্ষানোভা (Shikkha Nova) - অনলাইন শিক্ষা ও পরীক্ষা প্ল্যাটফর্ম",
      },
    ],
    locale: "bn_BD",
    alternateLocale: ["en_US"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "শিক্ষানোভা (Shikkha Nova) - শিখবো, জিতবো",
    description:
      "৪র্থ থেকে দ্বাদশ শ্রেণির রোল ভিত্তিক হাজিরা, ফলাফল, শিট ও ভিডিও ক্লাস প্ল্যাটফর্ম। জুম্মাপাড়া, নীলফামারী।",
    images: ["https://shikkhanova.com/og-image.png"],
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

// Rich Structured Data (JSON-LD) for Google, Bing & AI Engines (ChatGPT, Gemini, Perplexity)
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": "https://shikkhanova.com/#organization",
      name: "শিক্ষানোভা একাডেমি (Shikkha Nova)",
      alternateName: [
        "Shikkha Nova",
        "ShikkhaNova",
        "shikkhanova.com",
        "Sikha Nova",
        "Sikhanova",
        "sikhanova.com",
        "Sikkha Nova",
        "Sikkhanova",
        "sikkhanova.com",
        "Shikha Nova",
        "Shikhanova",
        "shikhanova.com",
        "শিক্ষা নোভা",
        "শিক্ষানোভা",
        "শিক্ষানোভা.কম",
        "Shikkha Nova Academy",
        "Shikkha Nova Coaching",
        "শিক্ষানোভা একাডেমি",
        "শিক্ষানোভা কোচিং",
      ],
      url: "https://shikkhanova.com",
      logo: {
        "@type": "ImageObject",
        url: "https://shikkhanova.com/logo.png",
        caption: "শিক্ষানোভা লোগো",
      },
      image: "https://shikkhanova.com/og-image.png",
      description:
        "৪র্থ থেকে দ্বাদশ (HSC) শ্রেণি পর্যন্ত ডিজিটাল শিক্ষা, অনলাইন কুইজ, মডেল টেস্ট, লেকচার শিট ও পরীক্ষার ফলাফল ব্যবস্থাপনা একাডেমি।",
      telephone: "01712592519",
      email: "shikkhanova@gmail.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "জুম্মাপাড়া",
        addressLocality: "নীলফামারী সদর",
        addressRegion: "রংপুর",
        postalCode: "5300",
        addressCountry: "BD",
      },
      founder: {
        "@type": "Person",
        name: "মোঃ রবিউল ইসলাম",
        jobTitle: "প্রতিষ্ঠাতা ও পরিচালক",
      },
      sameAs: [
        "https://facebook.com/shikkhanova",
        "https://youtube.com/@shikkhanova",
      ],
    },
    {
      "@type": "LocalBusiness",
      "@id": "https://shikkhanova.com/#localbusiness",
      name: "শিক্ষানোভা কোচিং একাডেমি",
      alternateName: [
        "Shikkha Nova",
        "Sikha Nova",
        "Sikkha Nova",
        "Shikha Nova",
        "শিক্ষা নোভা",
        "শিক্ষানোভা",
      ],
      url: "https://shikkhanova.com",
      telephone: "01712592519",
      priceRange: "৳1200",
      image: "https://shikkhanova.com/og-image.png",
      address: {
        "@type": "PostalAddress",
        streetAddress: "জুম্মাপাড়া, নীলফামারী সদর",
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
      "@id": "https://shikkhanova.com/#website",
      url: "https://shikkhanova.com",
      name: "শিক্ষানোভা (Shikkha Nova)",
      alternateName: [
        "Shikkha Nova",
        "ShikkhaNova",
        "shikkhanova.com",
        "Sikha Nova",
        "Sikhanova",
        "sikhanova.com",
        "Sikkha Nova",
        "Sikkhanova",
        "sikkhanova.com",
        "Shikha Nova",
        "Shikhanova",
        "shikhanova.com",
        "শিক্ষা নোভা",
        "শিক্ষানোভা",
        "শিক্ষানোভা.কম",
      ],
      publisher: {
        "@id": "https://shikkhanova.com/#organization",
      },
      inLanguage: ["bn-BD", "en-US"],
      potentialAction: {
        "@type": "SearchAction",
        target: "https://shikkhanova.com/quiz?search={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://shikkhanova.com/#breadcrumbs",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "হোম",
          item: "https://shikkhanova.com",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "অনলাইন কুইজ ও MCQ",
          item: "https://shikkhanova.com/quiz",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "পিডিএফ হ্যান্ডনোট ও শিট",
          item: "https://shikkhanova.com/pdfs",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "কোচিং পরীক্ষার ফলাফল",
          item: "https://shikkhanova.com/results",
        },
        {
          "@type": "ListItem",
          position: 5,
          name: "আমাদের সম্পর্কে",
          item: "https://shikkhanova.com/about",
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

  const localFonts = scanLocalFontFaces();
  const appearanceCss = generateAppearanceCss(
    appearance,
    localFonts.faces,
    localFonts.families
  );

  return (
    <html
      lang="bn"
      className={`scroll-smooth ${exo2.variable} ${hindSiliguri.variable} ${liAdorNoirrit.variable} ${notoSansBengali.variable} ${notoSerifBengali.variable} ${poppins.variable} ${plusJakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="msapplication-TileColor" content={appearance.accentColor} />
        <meta
          name="msapplication-navbutton-color"
          content={appearance.accentColor}
        />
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
        className="min-h-screen bg-[#F4F6F9] text-[#1E293B] font-sans antialiased selection:bg-[#0d6efd] selection:text-white"
        suppressHydrationWarning
      >
        <AuthProvider>
          <AppearanceLiveSync />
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
