export interface LandingStatItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
  description: string;
  icon?: string;
}

export interface LandingDirectorInfo {
  name: string;
  designation: string;
  quote: string;
  message: string;
  phone: string;
  email: string;
  image?: string;
}

export interface LandingAboutPreview {
  titlePrefix: string;
  titleHighlight: string;
  description: string;
  ctaLabel: string;
}

export interface LandingTeacherShowcase {
  badge: string;
  trialBadge: string;
  headingPrefix: string;
  headingHighlight: string;
  description: string;
  stepsHeading: string;
  plansHeading: string;
  plansSubheading: string;
}

export interface LandingWhyUsItem {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface LandingFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface LandingContactInfo {
  helpline: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  mapUrl?: string;
  tradeLicense?: string;
  academyBio?: string;
  facebookPageUrl?: string;
}

export interface LandingContent {
  stats: LandingStatItem[];
  chairman?: LandingDirectorInfo;
  director: LandingDirectorInfo;
  aboutPreview: LandingAboutPreview;
  teacherShowcase: LandingTeacherShowcase;
  whyUs: LandingWhyUsItem[];
  faqs: LandingFaqItem[];
  contact: LandingContactInfo;
  marqueeAnnouncement?: string;
  marqueeEnabled?: boolean;
  updatedAt?: string;
}

const BN_TO_EN_DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

export function parseStatNumericValue(
  rawValue: string | number | undefined,
  fallbackNum: number,
  rawSuffix?: string,
): { value: number; suffix: string } {
  if (typeof rawValue === "number" && !Number.isNaN(rawValue)) {
    return {
      value: Math.max(0, Math.round(rawValue)),
      suffix: rawSuffix ?? "+",
    };
  }
  const str = String(rawValue || "").trim();
  if (!str) {
    return { value: fallbackNum, suffix: rawSuffix ?? "+" };
  }
  const enStr = str.replace(/[০-৯]/g, (d) => BN_TO_EN_DIGITS[d] || d);
  const matched = enStr.match(/\d+/g);
  const num = matched ? parseInt(matched.join(""), 10) : fallbackNum;
  const inferredSuffix = str.includes("%")
    ? "%"
    : str.includes("+")
      ? "+"
      : (rawSuffix ?? "+");
  return {
    value: Number.isNaN(num) ? fallbackNum : num,
    suffix: inferredSuffix,
  };
}

export const DEFAULT_LANDING_CONTENT: LandingContent = {
  stats: [
    {
      id: "stat-1",
      value: 1500,
      suffix: "+",
      label: "সফল শিক্ষার্থী",
      description: "দেশসেরা প্রতিষ্ঠানে ভর্তির সুযোগ",
      icon: "users",
    },
    {
      id: "stat-2",
      value: 98,
      suffix: "%",
      label: "জিপিএ-৫ ও পাশের হার",
      description: "বিগত ৫ বছরের ঈর্ষণীয় ফলাফল",
      icon: "award",
    },
    {
      id: "stat-3",
      value: 50,
      suffix: "+",
      label: "এক্সক্লুসিভ শিট ও নোট",
      description: "অধ্যায়ভিত্তিক পূর্ণাঙ্গ রঙিন শিট",
      icon: "book",
    },
    {
      id: "stat-4",
      value: 5700,
      suffix: "+",
      label: "মডেল টেস্ট ও কুইজ",
      description: "মেধা যাচাই ও লাইভ র‍্যাঙ্কিং",
      icon: "clock",
    },
  ],
  chairman: {
    name: "মোঃ সুজন হোসেন",
    designation: "সভাপতি — নীলফামারী ক্যাডেট একাডেমি",
    quote:
      "সুশৃঙ্খল পরিবেশ ও মানসম্মত শিক্ষার মাধ্যমে আগামী প্রজন্মকে আদর্শ নাগরিক হিসেবে গড়ে তোলাই আমাদের অঙ্গীকার।",
    message: "",
    phone: "01723464173",
    email: "ncasn2019@gmail.com",
    image: "/chairman.webp",
  },
  director: {
    name: "মোঃ সুজন হোসেন ",
    designation: "প্রতিষ্ঠাতা ও পরিচালক - নীলফামারী ক্যাডেট একাডেমি",
    quote:
      "আমাদের লক্ষ্য শুধুমাত্র পরীক্ষায় ভালো ফলাফল নয়, বরং প্রতিটি শিক্ষার্থীর ভেতরে শেখার আনন্দ ও মানবিক মূল্যবোধ জাগ্রত করা।",
    message:
      "নীলফামারী ক্যাডেট একাডেমিতে আমরা প্রতিটি শিক্ষার্থীর মেধা ও দুর্বলতাকে আলাদাভাবে বিশ্লেষণ করে যত্ন নিয়ে থাকি। প্লে থেকে দশম শ্রেণির ভিত্তি মজবুত করার জন্য আমাদের রয়েছে বাস্তবসম্মত সিলেবাস, নিয়মিত মূল্যায়ন পরীক্ষা, আধুনিক ডিজিটাল উপস্থিতি, রঙিন হ্যান্ডনোট এবং শিক্ষকদের জন্য স্মার্ট ডিজিটাল টিচার প্যানেল।",
    phone: "01723464173",
    email: "ncasn2019@gmail.com",
    image: "/chairman.webp",
  },
  aboutPreview: {
    titlePrefix: "মানসম্মত শিক্ষা ও সাফল্যের অঙ্গীকার নিয়ে এগিয়ে চলেছে",
    titleHighlight: "নীলফামারী ক্যাডেট একাডেমি পরিবার !!!",
    description:
      "শিক্ষার মূল উদ্দেশ্য হলো একজন শিক্ষার্থীর সুপ্ত মেধা ও প্রতিভাকে বিকশিত করা, তার চিন্তা শক্তিকে ত্বরান্বিত করা এবং তাকে ধৈর্যশীল, আত্মবিশ্বাসী, নীতিবান ও দায়িত্ববান মানুষ হিসেবে গড়ে তোলা—এই নীতিকে সামনে নিয়ে শুরু থেকেই নীলফামারী ক্যাডেট একাডেমি পরিবারের পথচলা। সততা, নিষ্ঠা, গভীর যত্ন ও পরিবর্তনের মানসিকতা নিয়ে আমরা প্রতিটি শিক্ষার্থীর মেধা বিকাশ ও বোর্ড পরীক্ষায় শ্রেষ্ঠত্ব অর্জনে অঙ্গীকারবদ্ধ। এগিয়ে চলেছে পরিবর্তনের প্রত্যয় নিয়ে, এগিয়ে চলেছে প্রতিটি শিক্ষার্থীর স্বপ্ন পূরণের এক উজ্জ্বল পথচলা।",
    ctaLabel: "আরও পড়ুন",
  },
  teacherShowcase: {
    badge: "শিক্ষক ও একাডেমি পরিচালকদের স্মার্ট পোর্টাল",
    trialBadge: "৩ মাস (৯০ দিন) ফ্রি ট্রায়াল",
    headingPrefix: "আপনার স্কুল বা একাডেমিয়ের জন্য",
    headingHighlight: "ডিজিটাল টিচার প্যানেল",
    description:
      "নীলফামারী ক্যাডেট একাডেমি শুধু শিক্ষার্থীদের একাডেমি নয়—বাংলাদেশের সকল শিক্ষক ও শিক্ষাপ্রতিষ্ঠানের জন্য প্রশ্ন তৈরি, OMR খাতা মূল্যায়ন, স্মার্টবোর্ড ও অনলাইন পরীক্ষার একটি পূর্ণাঙ্গ ডিজিটাল সমাধান।",
    stepsHeading:
      "মাত্র ৩টি সহজ ধাপে আপনার প্রতিষ্ঠানের ডিজিটাল যাত্রা শুরু করুন",
    plansHeading: "শিক্ষক ও প্রতিষ্ঠানের সাশ্রয়ী সাবস্ক্রিপশন প্ল্যান",
    plansSubheading:
      "কোনো কার্ড ছাড়াই ফ্রি ট্রায়ালে সব টুলস ব্যবহার করে দেখুন — পছন্দ হলে তবেই প্ল্যান নিন।",
  },
  whyUs: [
    {
      id: "why-1",
      title: "অনলাইন ভর্তি ও ডিজিটাল প্রবেশপত্র",
      description:
        "প্লে থেকে ১০ম শ্রেণি পর্যন্ত অনলাইন আবেদন, পেমেন্ট যাচাই ও তাৎক্ষণিক QR যুক্ত অ্যাডমিট কার্ড ডাউনলোড সুবিধা।",
      icon: "chart",
    },
    {
      id: "why-2",
      title: "QR আইডি কার্ড, টিসি ও সনদপত্র স্টুডিও",
      description:
        "শিক্ষার্থীদের স্মার্ট আইডি কার্ড, ছাড়পত্র (TC), প্রশংসাপত্র ও মানি রসিদ QR কোড ও বারকোড ভেরিফিকেশনসহ প্রিন্ট।",
      icon: "book-sparkles",
    },
    {
      id: "why-3",
      title: "দৈনিক হাজিরা ও বেতন-ফি ব্যবস্থাপনা",
      description:
        "রোলভিত্তিক ডিজিটাল উপস্থিতি ট্র্যাকিং, মাসিক ফি ও বকেয়া তালিকা এবং অভিভাবকের কাছে তাৎক্ষণিক SMS নোটিফিকেশন।",
      icon: "shield-check",
    },
    {
      id: "why-4",
      title: "ফ্রি MCQ মডেল টেস্ট ও মার্কশিট",
      description:
        "প্লে–১০ম শ্রেণির সকল বিষয়ের ফ্রি অনলাইন কুইজ, ফলাফল গ্রেডশিট, লিডারবোর্ড ও কৃতি শিক্ষার্থী সম্মাননা।",
      icon: "medal",
    },
  ],
  faqs: [
    {
      id: "faq-1",
      question: "অনলাইনে ভর্তির আবেদন ও ফি পরিশোধের নিয়ম কী?",
      answer:
        'ওয়েবসাইটের "ভর্তি" (/admission) পেজে গিয়ে শিক্ষার্থীর তথ্য দিয়ে আবেদন করুন। এরপর "পেমেন্ট" ট্যাবে আবেদন নম্বর দিয়ে সার্চ করে বিকাশ, নগদ, রকেট বা উপায়ের মাধ্যমে ফি পরিশোধ করে Transaction ID সাবমিট করুন। অ্যাডমিন অনুমোদনের পরই পেমেন্ট Paid দেখাবে।',
    },
    {
      id: "faq-2",
      question: "ভর্তি পরীক্ষার প্রবেশপত্র (Admit Card) ও মানি রসিদ কীভাবে ডাউনলোড করব?",
      answer:
        "পেমেন্ট অ্যাডমিন কর্তৃক অনুমোদিত হলে ও অ্যাডমিট কার্ড ডাউনলোডের অনুমতি সক্রিয় থাকলে আবেদন নম্বর দিয়ে সরাসরি QR কোডযুক্ত প্রবেশপত্র ও মানি রসিদ প্রিন্ট বা PDF ডাউনলোড করা যাবে।",
    },
    {
      id: "faq-3",
      question: "প্লে থেকে ১০ম শ্রেণির ফ্রি মডেল টেস্ট ও পিডিএফ নোট কীভাবে পাওয়া যাবে?",
      answer:
        'ওয়েবসাইটের "মডেল টেস্ট" (/quiz) এবং "হ্যান্ডনোট" (/pdfs) পেজ থেকে প্লে–১০ম শ্রেণির যেকোনো শিক্ষার্থী সম্পূর্ণ বিনামূল্যে অনলাইন MCQ পরীক্ষা দিতে এবং পাঠ্যবই ও নোট ডাউনলোড করতে পারবে।',
    },
    {
      id: "faq-4",
      question: "পরীক্ষার ফলাফল, মার্কশিট ও সঠিক উত্তর কীভাবে দেখব?",
      answer:
        '"রেজাল্ট" (/results) পেজে শিক্ষার্থীর রোল ও শ্রেণি দিয়ে ডিজিটাল মার্কশিট দেখা যায়। এছাড়া অনলাইন কুইজ সাবমিট করার সাথে সাথেই প্রাপ্ত নম্বর, গ্রেড ও প্রতিটি প্রশ্নের ব্যাখ্যাসহ সঠিক উত্তর দেখতে পারবেন।',
    },
    {
      id: "faq-5",
      question: "শিক্ষার্থীর মাসিক বেতন, হাজিরা ও QR আইডি কার্ড কোথায় পাওয়া যাবে?",
      answer:
        'শিক্ষার্থী পোর্টালে লগইন করে ডিজিটাল QR আইডি কার্ড, দৈনিক উপস্থিতির তথ্য এবং "অনলাইন বেতন" (/pay-fee) পেজ থেকে মাসিক স্কুল ফি ও মানি রসিদ দেখা যাবে।',
    },
    {
      id: "faq-6",
      question: "বিদ্যালয়ের নোটিশ ও পরীক্ষার রুটিন কীভাবে দেখব?",
      answer:
        'ওয়েবসাইটের "নোটিশ" (/notices) পেজ থেকে সকল প্রাতিষ্ঠানিক বিজ্ঞপ্তি, পরীক্ষার রুটিন এবং সংযুক্ত PDF সরাসরি ওয়েবসাইটেই প্রিভিউ ও ডাউনলোড করা যায়।',
    },
    {
      id: "faq-7",
      question: "বিদ্যালয়ের ঠিকানা ও যোগাযোগের সময় কখন?",
      answer:
        "আমাদের ক্যাম্পাস আনন্দবাবুর পুল, নীলফামারী সদর, নীলফামারী। ভর্তি বা যেকোনো তথ্যের জন্য হেল্পলাইন ০১৭২৩৪৬৪১৭৩ নম্বরে কল বা হোয়াটসঅ্যাপ করুন।",
    },
  ],
  contact: {
    helpline: "01723464173",
    whatsapp: "01723464173",
    email: "ncasn2019@gmail.com",
    address: "আনন্দবাবুর পুল, নীলফামারী সদর, নীলফামারী।",
    hours: "শনিবার – বৃহস্পতিবার: সকাল ৮:০০ – রাত ১০:০০",
    mapUrl: "https://maps.google.com?q=Jummapara,Nilphamari",
    tradeLicense: "Trade License : 06891",
    academyBio:
      "প্লে থেকে দশম শ্রেণির শিক্ষার্থীদের জন্য নীলফামারীর নির্ভরযোগ্য ডিজিটাল শিক্ষাপ্রতিষ্ঠান। আধুনিক ডিজিটাল রেজাল্ট অনুসন্ধান, অধ্যায়ভিত্তিক প্রিমিয়াম শিট ও গুণগত পাঠদান।",
    facebookPageUrl: "https://www.facebook.com/ncasn2019",
  },
  marqueeAnnouncement:
    "সম্মানিত অভিভাবকবৃন্দ, নীলফামারী ক্যাডেট একাডেমিতে ২০২৬ শিক্ষাবর্ষে ভর্তি ও নিয়মিত পাঠদান চলছে — বিস্তারিত জানতে নোটিশ বোর্ড দেখুন অথবা ০১৭২৩৪৬৪১৭৩ নম্বরে যোগাযোগ করুন।",
  marqueeEnabled: true,
};

export function normalizeLandingContent(raw: any): LandingContent {
  const source = raw && typeof raw === "object" ? raw : {};

  const rawStats = Array.isArray(source.stats)
    ? source.stats
    : DEFAULT_LANDING_CONTENT.stats;

  const stats: LandingStatItem[] = DEFAULT_LANDING_CONTENT.stats.map(
    (defStat, idx) => {
      const incoming = rawStats[idx] || {};
      const parsed = parseStatNumericValue(
        incoming.value,
        defStat.value,
        incoming.suffix ?? defStat.suffix,
      );
      return {
        id: String(incoming.id || defStat.id),
        value: parsed.value,
        suffix: String(incoming.suffix || parsed.suffix || defStat.suffix),
        label: String(incoming.label || defStat.label),
        description: String(incoming.description || defStat.description),
        icon: String(incoming.icon || defStat.icon || "users"),
      };
    },
  );

  // Include any extra stat cards beyond the 4 default ones if added
  if (rawStats.length > DEFAULT_LANDING_CONTENT.stats.length) {
    for (
      let i = DEFAULT_LANDING_CONTENT.stats.length;
      i < rawStats.length;
      i++
    ) {
      const extra = rawStats[i];
      if (!extra || typeof extra !== "object") continue;
      const parsed = parseStatNumericValue(extra.value, 100, extra.suffix);
      stats.push({
        id: String(extra.id || `stat-${i + 1}`),
        value: parsed.value,
        suffix: String(extra.suffix || parsed.suffix || "+"),
        label: String(extra.label || "নতুন পরিসংখ্যান"),
        description: String(extra.description || ""),
        icon: String(extra.icon || "award"),
      });
    }
  }

  return {
    stats,
    chairman: {
      ...(DEFAULT_LANDING_CONTENT.chairman as LandingDirectorInfo),
      ...(source.chairman || {}),
    },
    director: (() => {
      const merged = {
        ...DEFAULT_LANDING_CONTENT.director,
        ...(source.director || {}),
      };
      const envPhone = process.env.NEXT_PUBLIC_PHONE || "01723464173";
      const envEmail = process.env.NEXT_PUBLIC_EMAIL || "ncasn2019@gmail.com";
      if (!merged.name || merged.name.includes("রবিউল ইসলাম")) {
        merged.name = DEFAULT_LANDING_CONTENT.director.name.trim();
      }
      if (!merged.designation || merged.designation.includes("শিক্ষানোভা")) {
        merged.designation = DEFAULT_LANDING_CONTENT.director.designation;
      }
      if (!merged.phone || merged.phone === "01712592519") {
        merged.phone = envPhone;
      }
      if (!merged.email || merged.email.toLowerCase() === "robiulnil101@gmail.com") {
        merged.email = envEmail;
      }
      if (!merged.message || merged.message.includes("শিক্ষানোভা")) {
        merged.message = DEFAULT_LANDING_CONTENT.director.message;
      }
      return merged;
    })(),
    aboutPreview: (() => {
      const merged = {
        ...DEFAULT_LANDING_CONTENT.aboutPreview,
        ...(source.aboutPreview || {}),
      };
      if (merged.titleHighlight?.includes("শিক্ষানোভা")) {
        merged.titleHighlight = DEFAULT_LANDING_CONTENT.aboutPreview.titleHighlight;
      }
      if (merged.description?.includes("শিক্ষানোভা")) {
        merged.description = DEFAULT_LANDING_CONTENT.aboutPreview.description;
      }
      return merged;
    })(),
    teacherShowcase: (() => {
      const merged = {
        ...DEFAULT_LANDING_CONTENT.teacherShowcase,
        ...(source.teacherShowcase || {}),
      };
      if (merged.description?.includes("শিক্ষানোভা")) {
        merged.description = DEFAULT_LANDING_CONTENT.teacherShowcase.description;
      }
      return merged;
    })(),
    whyUs:
      Array.isArray(source.whyUs) && source.whyUs.length > 0
        ? source.whyUs.map((w: any, idx: number) => ({
            id: String(w?.id || `why-${idx + 1}`),
            title: String(w?.title || ""),
            description: String(w?.description || ""),
            icon: w?.icon ? String(w.icon) : undefined,
          }))
        : DEFAULT_LANDING_CONTENT.whyUs,
    faqs:
      Array.isArray(source.faqs) && source.faqs.length > 0
        ? source.faqs.map((f: any, idx: number) => ({
            id: String(f?.id || `faq-${idx + 1}`),
            question: String(f?.question || ""),
            answer: String(f?.answer || "")
              .replace(/০১৭১২৫৯২৫১৯/g, "০১৭২৩৪৬৪১৭৩")
              .replace(/01712592519/g, process.env.NEXT_PUBLIC_PHONE || "01723464173")
              .replace(/শিক্ষানোভা/g, "নীলফামারী ক্যাডেট একাডেমি"),
          }))
        : DEFAULT_LANDING_CONTENT.faqs,
    contact: (() => {
      const merged = {
        ...DEFAULT_LANDING_CONTENT.contact,
        ...(source.contact || {}),
      };
      const envPhone = process.env.NEXT_PUBLIC_PHONE || "01723464173";
      const envEmail = process.env.NEXT_PUBLIC_EMAIL || "ncasn2019@gmail.com";
      const envLoc = process.env.NEXT_PUBLIC_LOCATION || "আনন্দবাবুর পুল, নীলফামারী সদর।";
      if (!merged.helpline || merged.helpline === "01712592519") merged.helpline = envPhone;
      if (!merged.whatsapp || merged.whatsapp === "01712592519") merged.whatsapp = envPhone;
      if (!merged.email || merged.email.toLowerCase() === "robiulnil101@gmail.com") merged.email = envEmail;
      if (!merged.address || merged.address.includes("জুম্মাপাড়া") || merged.address.includes("জুম্মাপাড়া")) merged.address = envLoc;
      if (!merged.facebookPageUrl) merged.facebookPageUrl = DEFAULT_LANDING_CONTENT.contact.facebookPageUrl;
      return merged;
    })(),
    marqueeAnnouncement:
      typeof source.marqueeAnnouncement === "string" && source.marqueeAnnouncement.trim()
        ? source.marqueeAnnouncement.trim()
        : DEFAULT_LANDING_CONTENT.marqueeAnnouncement,
    marqueeEnabled:
      typeof source.marqueeEnabled === "boolean"
        ? source.marqueeEnabled
        : DEFAULT_LANDING_CONTENT.marqueeEnabled,
    updatedAt: source.updatedAt ? String(source.updatedAt) : undefined,
  };
}

export function getStoredLandingContent(): LandingContent {
  if (typeof window === "undefined") return DEFAULT_LANDING_CONTENT;
  try {
    const raw = localStorage.getItem("sn_landing_content_v1");
    if (raw) {
      return normalizeLandingContent(JSON.parse(raw));
    }
  } catch {}
  return DEFAULT_LANDING_CONTENT;
}

export function saveStoredLandingContent(content: LandingContent): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("sn_landing_content_v1", JSON.stringify(content));
  } catch {}
}
