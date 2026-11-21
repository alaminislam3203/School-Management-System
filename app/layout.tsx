import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import AppLayout from "@/components/common/AppLayout";
import { Toaster } from "react-hot-toast";
import { migrateExistingQuestionsDir } from "@/lib/quizStorage";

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
});

const exo2 = localFont({
  src: [
    {
      path: "./fonts/exo_2/Exo2-Thin.otf",
      weight: "100",
      style: "normal",
    },
    {
      path: "./fonts/exo_2/Exo2-ExtraLight.otf",
      weight: "200",
      style: "normal",
    },
    {
      path: "./fonts/exo_2/Exo2-Light.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/exo_2/Exo2-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/exo_2/Exo2-Medium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/exo_2/Exo2-SemiBold.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/exo_2/Exo2-Bold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/exo_2/Exo2-ExtraBold.otf",
      weight: "800",
      style: "normal",
    },
    {
      path: "./fonts/exo_2/Exo2-Black.otf",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-exo2",
  display: "swap",
});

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
    "shikkhanova.com",
    "শিক্ষানোভা",
    "শিক্ষা নোভা",
    "শিক্ষানোভা নীলফামারী",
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
    "hsc suggestion pdf",
    "অনলাইন কুইজ পরীক্ষা",
    "নৈর্ব্যক্তিক মডেল টেস্ট",
    "পিডিএফ শিট ও নোট ডাউনলোড",
    "কোচিং পরীক্ষার রেজাল্ট",
    "ডিজিটাল হাজিরা শিট",
    "shikkhanova login",
    "shikkhanova result",
  ],
  authors: [{ name: "মোঃ রবিউল ইসলাম (Md. Robiul Islam)", url: "https://shikkhanova.com" }],
  creator: "মোঃ রবিউল ইসলাম",
  publisher: "শিক্ষানোভা একাডেমি (Shikkha Nova Academy)",
  category: "Education",
  classification: "Educational Institution, Online MCQ Examination & Coaching Management System",
  icons: {
    icon: "/logo.svg",
    apple: "/logo.svg",
  },
  openGraph: {
    title: "শিক্ষানোভা (Shikkha Nova) - শিখবো, জিতবো | শ্রেণি ৪-১২ শিক্ষা প্ল্যাটফর্ম",
    description:
      "৪র্থ থেকে দ্বাদশ শ্রেণির রোল ভিত্তিক ডিজিটাল হাজিরা, কোচিং ফলাফল, অনলাইন MCQ মডেল টেস্ট, প্রিমিয়াম হ্যান্ডনোট ও ইউটিউব ভিডিও ক্লাস। জুম্মাপাড়া, নীলফামারী সদর। হেল্পলাইন: ০১৭১২৫৯২৫১৯",
    url: "https://shikkhanova.com",
    siteName: "শিক্ষানোভা (Shikkha Nova)",
    images: [
      {
        url: "/logo.svg",
        width: 1200,
        height: 630,
        alt: "শিক্ষানোভা (Shikkha Nova) লোগো ও ব্র্যান্ডিং",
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
    images: ["/logo.svg"],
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
      name: "শিক্ষানোভা একাডেমি",
      alternateName: ["Shikkha Nova", "Shikkha Nova Academy", "শিক্ষা নোভা", "shikkhanova.com"],
      url: "https://shikkhanova.com",
      logo: {
        "@type": "ImageObject",
        url: "https://shikkhanova.com/logo.svg",
        caption: "শিক্ষানোভা লোগো",
      },
      image: "https://shikkhanova.com/logo.svg",
      description:
        "৪র্থ থেকে দ্বাদশ (HSC) শ্রেণি পর্যন্ত ডিজিটাল শিক্ষা, অনলাইন কুইজ, মডেল টেস্ট, লেকচার শিট ও পরীক্ষার ফলাফল ব্যবস্থাপনা একাডেমি।",
      telephone: "01712592519",
      email: "robiulnil101@gmail.com",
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
      url: "https://shikkhanova.com",
      telephone: "01712592519",
      priceRange: "৳1200",
      image: "https://shikkhanova.com/logo.svg",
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
      alternateName: "Shikkha Nova",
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="bn"
      className={`scroll-smooth ${exo2.variable} ${hindSiliguri.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </head>
      <body
        className="min-h-screen bg-[#F4F6F9] text-[#1E293B] font-sans antialiased selection:bg-[#C8102E] selection:text-white"
        suppressHydrationWarning
      >
        <AuthProvider>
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
