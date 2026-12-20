import type { Metadata } from "next";

export const SITE_URL = "https://shikkhanova.com";
export const SITE_NAME = "নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

export const BRAND_KEYWORDS: string[] = [
  "shikkhanova",
  "shikkha nova",
  "shikha nova",
  "sikhanova",
  "sikkhanova",
  "shikhanova",
  "shikkhanova.com",
  "shikkha-nova",
  "shikkhanova website",
  "nilphamari cadet academy",
  "shikkha nova online coaching",
  "shikkhanova portal",
  "shikkhanova login",
  "shikkhanova register",
  "shikkhanova contact",
  "shikkhanova result",
  "নীলফামারী ক্যাডেট একাডেমি",
  "নীলফামারী ক্যাডেট একাডেমি",
  "নীলফামারী ক্যাডেট একাডেমি",
  "নীলফামারী ক্যাডেট একাডেমি কোচিং",
  "নীলফামারী ক্যাডেট একাডেমি নীলফামারী",
  "shikkha nova nilphamari",
  "আনন্দবাবুর পুল নীলফামারী কোচিং",
  "মোঃ সুজন হোসেন ",
  "Md. Robiul Islam",
];

export const STUDENT_COACHING_KEYWORDS: string[] = [
  "অনলাইন কুইজ পরীক্ষা",
  "নৈর্ব্যক্তিক মডেল টেস্ট",
  "পিডিএফ শিট ও নোট ডাউনলোড",
  "কোচিং পরীক্ষার রেজাল্ট",
  "ডিজিটাল হাজিরা শিট",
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
  "এসএসসি অনলাইন পরীক্ষা",
  "এইচএসসি অনলাইন পরীক্ষা",
  "প্রাথমিক বৃত্তি প্রস্তুতি",
  "বিসিএস প্রস্তুতি কুইজ",
];

const SHOP_CITIES = [
  "ঢাকা", "চট্টগ্রাম", "রাজশাহী", "খুলনা", "সিলেট", "রংপুর", "বরিশাল", "ময়মনসিংহ",
  "কুমিল্লা", "গাজীপুর", "নারায়ণগঞ্জ", "নীলফামারী", "দিনাজপুর", "বগুড়া", "যশোর",
  "নোয়াখালী", "ফরিদপুর", "টাঙ্গাইল", "পাবনা", "কুষ্টিয়া", "কক্সবাজার", "সাতক্ষীরা",
  "নরসিংদী", "ব্রাহ্মণবাড়িয়া", "ফেনী", "সিরাজগঞ্জ", "জামালপুর", "কিশোরগঞ্জ", "নওগাঁ",
  "ঠাকুরগাঁও", "পঞ্চগড়", "লালমনিরহাট", "কুড়িগ্রাম", "গাইবান্ধা", "হবিগঞ্জ", "মৌলভীবাজার",
  "সুনামগঞ্জ", "চাঁদপুর", "লক্ষ্মীপুর", "রাঙামাটি", "বান্দরবান", "খাগড়াছড়ি", "পটুয়াখালী",
  "ভোলা", "বরগুনা", "ঝালকাঠি", "পিরোজপুর", "বাগেরহাট", "নড়াইল", "মাগুরা", "ঝিনাইদহ",
  "চুয়াডাঙ্গা", "মেহেরপুর", "মুন্সিগঞ্জ", "মানিকগঞ্জ", "মাদারীপুর", "শরীয়তপুর", "গোপালগঞ্জ",
  "রাজবাড়ী", "নেত্রকোনা", "শেরপুর", "জয়পুরহাট", "নাটোর", "চাঁপাইনবাবগঞ্জ",
  "Dhaka", "Chattogram", "Rajshahi", "Khulna", "Sylhet", "Rangpur", "Barishal",
  "Mymensingh", "Cumilla", "Nilphamari", "Bogura", "Jessore", "Dinajpur", "Gazipur", "Narayanganj",
];

const SHOP_SUBJECTS = [
  "বাংলা", "ইংরেজি", "গণিত", "উচ্চতর গণিত", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান",
  "আইসিটি", "হিসাববিজ্ঞান", "ফিন্যান্স", "অর্থনীতি", "পৌরনীতি", "ইতিহাস", "ভূগোল",
  "সমাজবিজ্ঞান", "যুক্তিবিদ্যা", "ইসলাম শিক্ষা", "কৃষিশিক্ষা", "সাধারণ বিজ্ঞান", "সাধারণ জ্ঞান",
];

const SHOP_CLASSES = [
  "ক্লাস ১", "ক্লাস ২", "ক্লাস ৩", "ক্লাস ৪", "ক্লাস ৫", "ক্লাস ৬", "ক্লাস ৭",
  "ক্লাস ৮", "ক্লাস ৯", "ক্লাস ১০", "এসএসসি", "এইচএসসি", "দাখিল", "আলিম",
  "অনার্স", "ডিগ্রি", "বিসিএস", "ভর্তি",
];

const SHOP_PUBLISHERS = [
  "পাঞ্জেরী", "লেকচার", "অনুপম", "রয়েল", "জুপিটার", "প্রফেসরস", "ওরাকেল",
  "অ্যাসিওরেন্স", "জয়কলি", "আসপেক্ট", "উদ্ভাস", "রেটিনা", "এমপিথ্রি", "খায়রুলস",
  "সাইফুরস", "আদর্শ", "অন্যপ্রকাশ", "প্রথমা", "সমকালীন", "মাকতাবাতুল আসলাফ",
  "গার্ডিয়ান পাবলিকেশন্স", "সত্যায়ন", "তাম্রলিপি", "কাকলী প্রকাশনী", "ঐতিহ্য", "বাতিঘর",
];

export const SHOP_KEYWORDS: string[] = Array.from(
  new Set([
    // Brand & Misspellings
    "Nilphamari Cadet Academy Shop",
    "Shikkhanova Shop",
    "Nilphamari Cadet Academy Products",
    "Shikkhanova Products",
    "shop.shikkhanova.com",
    "shikkha nova book shop",
    "shikkhanova book store",
    "shikkha nova online shop",
    "shikha nova shop",
    "sikhanova shop",
    "sikkhanova shop",
    "shikhanova shop",
    "shikkha-nova-shop",
    "নীলফামারী ক্যাডেট একাডেমি শপ",
    "নীলফামারী ক্যাডেট একাডেমি শপ",
    "নীলফামারী ক্যাডেট একাডেমি প্রোডাক্টস",
    "নীলফামারী ক্যাডেট একাডেমি বুক স্টোর",
    "নীলফামারী ক্যাডেট একাডেমি অনলাইন শপ",
    "নীলফামারী ক্যাডেট একাডেমি বইয়ের দোকান",
    "নীলফামারী ক্যাডেট একাডেমি ই-বুক",
    // Lowest Price & Best Deal Book Searches
    "সবচেয়ে কম দামে বই কোথায় পাবো",
    "সবচেয়ে কম দামে বই কোথায় পাওয়া যায়",
    "কম দামে বই কেনার ওয়েবসাইট",
    "সবচেয়ে সস্তায় বই অনলাইন",
    "কম দামে অরিজিনাল বই",
    "সস্তা বইয়ের দোকান বাংলাদেশ",
    "সর্বোচ্চ ডিসকাউন্টে বই",
    "৫০% ছাড়ে বই",
    "নীলক্ষেতের দামে অনলাইনে বই",
    "বাংলাবাজারের দামে বই অনলাইন",
    "পাইকারি দামে বই",
    "ফ্রি হোম ডেলিভারি বই",
    "ক্যাশ অন ডেলিভারি বই বাংলাদেশ",
    "cheapest book shop in bangladesh",
    "lowest price books online bd",
    "where to buy books cheap in bangladesh",
    "best discount book store bd",
    "online book shop bd low price",
    "nilkhet book price online",
    "buy original books at lowest price bd",
    "kom dame boi kothay pabo",
    "kom dame boi kinar website",
    "sosta boi online bd",
    "online boi bazar bd",
    // All Book Categories in Bangladesh
    "অনলাইন বইয়ের দোকান বাংলাদেশ",
    "অনলাইনে বই কিনুন",
    "এনসিটিবি বই",
    "এসএসসি গাইড বই ও টেস্ট পেপার",
    "এইচএসসি গাইড বই ও টেস্ট পেপার",
    "দাখিল ও আলিম গাইড বই",
    "কওমি মাদ্রাসার কিতাব",
    "ইংরেজি ভার্সন বই বাংলাদেশ",
    "ক্যাডেট কলেজ ভর্তি গাইড",
    "বিশ্ববিদ্যালয় ভর্তি পরীক্ষার বই",
    "ঢাকা বিশ্ববিদ্যালয় ভর্তি বই",
    "মেডিকেল ও ডেন্টাল ভর্তি বই",
    "নার্সিং ভর্তি বই",
    "ইঞ্জিনিয়ারিং ও বুয়েট প্রশ্ন ব্যাংক",
    "গুচ্ছ (GST) ও কৃষি ভর্তি বই",
    "বিসিএস প্রিলিমিনারি ও লিখিত বই",
    "বিসিএস ও চাকরির প্রস্তুতি বই",
    "প্রাইমারি শিক্ষক নিয়োগ গাইড",
    "নিবন্ধন (NTRCA) পরীক্ষার বই",
    "ব্যাংক জব প্রস্তুতি বই",
    "জব সল্যুশন বই",
    "ইসলামিক বই বাংলাদেশ",
    "কুরআন শরীফ ও তাফসীর বই",
    "সহীহ বুখারী ও মুসলিম হাদিস বই",
    "সীরাতুন্নবী ও দোয়ার বই",
    "আরিফ আজাদ বই",
    "মিজানুর রহমান আজহারী বই",
    "হুমায়ূন আহমেদ সমগ্র ও উপন্যাস",
    "জাফর ইকবাল সায়েন্স ফিকশন",
    "রবীন্দ্রনাথ ও কাজী নজরুল বই",
    "থ্রিলার ও গোয়েন্দা বই",
    "মোটিভেশনাল ও আত্ম-উন্নয়ন বই",
    "স্পোকেন ইংলিশ ও IELTS বই",
    "প্রোগ্রামিং ও ফ্রিল্যান্সিং বই",
    "ই-বুক ও পিডিএফ নোট",
    "buy academic books online bangladesh",
    "online book shop bd",
    "islamic books online bangladesh",
    "bangla novel books online",
    "bcs preparation books bangladesh",
    "admission test books bd",
    "ebook store bangladesh",
    // stationery & student gadgets
    "স্টেশনারি ও শিক্ষা উপকরণ",
    "সায়েন্টিফিক ক্যালকুলেটর বাংলাদেশ",
    "ক্যাসিও ৯৯১EX ক্যালকুলেটর",
    "স্টুডেন্ট ব্যাকপ্যাক ও স্টাডি ল্যাম্প",
    "খাতা কলম ডায়েরি ও জ্যামিতি বক্স",
    "মেকানিক্যাল কিবোর্ড ও ওয়্যারলেস হেডফোন",
    "স্মার্ট ওয়াচ ও পানির বোতল",
    "student gadgets and stationery bd",
    "scientific calculator price in bd",
    "cash on delivery books bangladesh",
    // Voice, Question, Comparison, Long-Tail Price & 2026 Exam Keywords
    "ঘরে বসে অনলাইনে বই অর্ডার করবো কিভাবে",
    "অরিজিনাল বই ও নকল বই চেনার উপায়",
    "ঢাকার বাইরে কুরিয়ারে বই আসতে কত দিন লাগে",
    "বিকাশ নগদে পেমেন্ট করে কম দামে বই কেনার ওয়েবসাইট",
    "রকমারি নাকি নীলফামারী ক্যাডেট একাডেমি শপ",
    "rokomari alternative bangladesh",
    "wafilife alternative bd",
    "পাঞ্জেরী নাকি লেকচার গাইড কোনটা ভালো",
    "উদ্ভাস নাকি জয়কলি প্রশ্ন ব্যাংক কোনটা সেরা",
    "খায়রুলস বেসিক ম্যাথ লেটেস্ট এডিশন দাম",
    "বেলা ফুরাবার আগে বইয়ের দাম কত",
    "প্যারাডক্সিক্যাল সাজিদ ১ ও ২ দাম",
    "ক্যাসিও 991EX অরিজিনাল ক্যালকুলেটর দাম বাংলাদেশ",
    "SSC 2026 short syllabus guide book",
    "HSC 2026 test paper price bd",
    "47th BCS book list",
    "48th BCS preparation books",
    "DU Ka unit question bank 2026",
    "GST admission book 2026",
    "মিরপুরে অনলাইন বই ডেলিভারি",
    "উত্তরায় কম দামে বই",
    "সৈয়দপুরে বই হোম ডেলিভারি",
    "নীলফামারীতে ক্যাশ অন ডেলিভারি বই",
    // Programmatic City, Class, Subject & Publisher Combinations
    ...SHOP_CITIES.flatMap((c) => [
      `${c} অনলাইন বই হোম ডেলিভারি`,
      `${c} কম দামে বই শপ`,
      `${c} online book shop delivery`,
    ]),
    ...SHOP_CLASSES.flatMap((cls) => [
      `${cls} বই কম দামে`,
      `${cls} গাইড বই ২০২৬`,
      `${cls} নোট ও সাজেশন বই`,
      `${cls} প্রশ্ন ব্যাংক`,
    ]),
    ...SHOP_SUBJECTS.flatMap((sub) => [
      `${sub} বই`,
      `${sub} গাইড ও নোট`,
      `${sub} এমসিকিউ ও সৃজনশীল বই`,
      `${sub} প্রশ্ন ব্যাংক`,
    ]),
    ...SHOP_PUBLISHERS.flatMap((pub) => [
      `${pub} বই`,
      `${pub} বই কম দামে`,
      `${pub} বই ডিসকাউন্ট`,
      `${pub} বই অনলাইন অর্ডার`,
    ]),
  ]),
);

export const TEACHER_GLOBAL_KEYWORDS: string[] = [
  "প্রশ্ন তৈরির সফটওয়্যার",
  "১ ক্লিকে প্রশ্ন তৈরি",
  "অনলাইন প্রশ্ন তৈরির সফটওয়্যার",
  "বাংলা প্রশ্ন ব্যাংক সফটওয়্যার",
  "এনসিটিবি প্রশ্ন ব্যাংক ৪র্থ থেকে ১২শ",
  "সৃজনশীল ও বহুনির্বাচনি প্রশ্ন তৈরি",
  "প্রশ্নপত্র তৈরি সফটওয়্যার",
  "শিক্ষক পোর্টাল বাংলাদেশ",
  "টিচার ড্যাশবোর্ড বাংলাদেশ",
  "ওএমআর শিট তৈরির সফটওয়্যার",
  "ওএমআর শিট চেকার সফটওয়্যার",
  "মোবাইলে ওএমআর খাতা চেক",
  "ক্যামেরা দিয়ে ওএমআর মূল্যায়ন",
  "ওএমআর স্ক্যানার অ্যাপ বাংলাদেশ",
  "ক্লাসরুম স্মার্টবোর্ড সফটওয়্যার",
  "পিডিএফ ওয়াটারমার্ক ও বুকলেট মেকার",
  "কোচিং ম্যানেজমেন্ট সফটওয়্যার",
  "বিনা মূল্যে প্রশ্ন ব্যাংক সফটওয়্যার",
  "শিক্ষকদের জন্য ৩ মাস ফ্রি ট্রায়াল",
  "proshno toiri software",
  "proshno toirir apps",
  "ek click e proshno toiri",
  "proshno bananor software bangla",
  "coaching er proshno toiri software",
  "school er proshno bananor software",
  "bangla proshno bank",
  "omr sheet check korar apps",
  "omr khata dekhar software",
  "mobile diye omr check",
  "omr sheet bananor software",
  "omr software bangladesh price",
  "teacher portal bd",
  "coaching management software bd",
  "shikkhanova teacher portal",
  "shikkhanova omr scanner",
  "online question maker bangladesh",
  "1 click question paper generator bd",
  "mcq question bank software in bangladesh",
  "question paper generator software for teachers",
  "nctb curriculum based question maker",
  "omr sheet scanner software bangladesh",
  "automatic omr evaluator software",
  "digital omr sheet checker app",
  "camera omr scanner online",
  "negative marking omr software bangladesh",
  "instant merit list generator software",
  "classroom smartboard software bangladesh",
  "pdf question paper maker with watermark",
  "pdf booklet maker a4",
  "coaching center management software bangladesh",
  "online exam and omr system for schools and coaching",
  "free trial teacher software bangladesh",
];

export interface RouteSeoInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogAlt?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export function getFeatureOgImageUrl(
  path: string,
  title?: string,
  subtitle?: string
): string {
  const cleanPath = path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const params = new URLSearchParams();
  params.set("path", cleanPath);
  if (title) params.set("title", title.slice(0, 80));
  if (subtitle) params.set("subtitle", subtitle.slice(0, 120));
  return `${SITE_URL}/api/og?${params.toString()}`;
}

export function buildRouteMetadata({
  title,
  description,
  path,
  keywords = [],
  ogTitle,
  ogDescription,
  ogAlt,
  ogImage,
  noIndex = false,
}: RouteSeoInput): Metadata {
  const cleanPath = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${cleanPath}`;
  const resolvedOgImage =
    ogImage ||
    getFeatureOgImageUrl(
      cleanPath || "/",
      ogTitle || title,
      ogDescription || description
    );
  const mergedKeywords = Array.from(
    new Set([
      ...keywords,
      ...BRAND_KEYWORDS.slice(0, 10),
      ...TEACHER_GLOBAL_KEYWORDS.slice(0, 8),
    ])
  );

  return {
    title,
    description,
    keywords: noIndex ? undefined : mergedKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: ogTitle || `${title} — ${SITE_NAME}`,
      description: ogDescription || description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "bn_BD",
      type: "website",
      images: [
        {
          url: resolvedOgImage,
          width: 1200,
          height: 630,
          alt: ogAlt || title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle || `${title} — ${SITE_NAME}`,
      description: ogDescription || description,
      images: [resolvedOgImage],
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          googleBot: { index: false, follow: false },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}

export interface RouteJsonLdInput {
  title: string;
  description: string;
  path: string;
  breadcrumbName: string;
  pageType?:
    | "WebPage"
    | "AboutPage"
    | "ContactPage"
    | "CollectionPage"
    | "FAQPage"
    | "ProfilePage";
}

export function buildRouteBreadcrumbJsonLd({
  title,
  description,
  path,
  breadcrumbName,
  pageType = "WebPage",
}: RouteJsonLdInput) {
  const cleanPath = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const url = `${SITE_URL}${cleanPath}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": pageType,
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: "bn-BD",
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: getFeatureOgImageUrl(cleanPath || "/", title, description),
        },
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "হোম (Nilphamari Cadet Academy)",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: breadcrumbName,
            item: url,
          },
        ],
      },
    ],
  };
}
