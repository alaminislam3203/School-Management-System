export interface CourseItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  category: string; // e.g. "স্কিলস ও আইটি", "এইচএসসি প্রোগ্রাম", "এসএসসি প্রোগ্রাম", "এডমিশন প্রস্তুতি", "একাডেমিক স্কুল"
  badge?: "POPULAR" | "NEW" | "HOT" | "SPECIAL" | "" | string;
  imageUrl: string;
  price: number;
  originalPrice: number;
  discountPercent?: number; // e.g. 22
  discountAmount?: number; // e.g. 550
  status: "active" | "closed";
  enrollLink?: string; // custom external link or checkout URL
  instructors?: string;
  totalEnrolled?: string;
  duration?: string;
  features?: string[];
  displayOrder: number;
  featuredOnHome: boolean;
  createdAt?: string;
}

export const COURSE_CATEGORIES = [
  "সকল কোর্স",
  "স্কিলস ও আইটি",
  "এইচএসসি প্রোগ্রাম",
  "এসএসসি প্রোগ্রাম",
  "এডমিশন প্রস্তুতি",
  "একাডেমিক স্কুল",
] as const;

export const DEFAULT_COURSES: CourseItem[] = [
  {
    id: "course-1",
    title: "Graphic Design করে Freelancing",
    subtitle: "গ্রাফিক ডিজাইনে ক্যারিয়ার গড়তে আপনার প্রয়োজন ইন্ডাস্ট্রি স্ট্যান্ডার্ড ডিজাইন",
    description:
      "গ্রাফিক ডিজাইনে ক্যারিয়ার গড়তে আপনার প্রয়োজন ইন্ডাস্ট্রি স্ট্যান্ডার্ড ডিজাইন সফটওয়্যার (Photoshop, Illustrator) এর বাস্তবমুখী কাজ ও মার্কেটপ্লেস গাইডলাইন।",
    category: "স্কিলস ও আইটি",
    badge: "POPULAR",
    imageUrl:
      "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=800&q=80",
    price: 1950,
    originalPrice: 2500,
    discountPercent: 22,
    discountAmount: 550,
    status: "active",
    instructors: "মোঃ রবিউল ইসলাম ও অতিথি ট্রেইনার",
    totalEnrolled: "৮৫০+ শিক্ষার্থী",
    duration: "৩ মাস • ৩৫+ লাইভ ক্লাস",
    features: [
      "Adobe Photoshop & Illustrator লাইভ প্রজেক্ট",
      "Fiverr ও Upwork মার্কেটপ্লেস স্পেশাল গাইডলাইন",
      "লাইফটাইম ক্লাস রেকর্ডিং ও প্র্যাকটিস ফাইল",
      "কোর্স সমাপনী সার্টিফিকেট",
    ],
    displayOrder: 1,
    featuredOnHome: true,
  },
  {
    id: "course-2",
    title: "Microsoft Office 3 in 1 Bundle",
    subtitle: "পড়াশোনা কিংবা ক্যারিয়ার - যেকোনো ক্ষেত্রে ঘণ্টার কাজ মিনিটেই শেষ করুন",
    description:
      "পড়াশোনা কিংবা ক্যারিয়ার - যেকোনো ক্ষেত্রে ঘণ্টার কাজ মিনিটেই শেষ করুন মাইক্রোসফট ওয়ার্ড, এক্সেল এবং পাওয়ারপয়েন্টের অ্যাডভান্সড স্কিল শিখে।",
    category: "স্কিলস ও আইটি",
    badge: "",
    imageUrl:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
    price: 1890,
    originalPrice: 3750,
    discountPercent: 50,
    discountAmount: 1860,
    status: "active",
    instructors: "আইটি স্পেশালিস্ট টিম",
    totalEnrolled: "১২০০+ শিক্ষার্থী",
    duration: "২ মাস • ২৫+ প্র্যাকটিক্যাল ক্লাস",
    features: [
      "MS Word: রিপোর্ট, অ্যাসাইনমেন্ট ও বুক ফরম্যাটিং",
      "MS Excel: অ্যাডভান্সড ফর্মুলা, ডাটা এন্ট্রি ও ড্যাশবোর্ড",
      "MS PowerPoint: প্রফেশনাল প্রেজেন্টেশন স্লাইড ডিজাইন",
      "হাতে-কলমে লাইভ অ্যাসাইনমেন্ট মূল্যায়ন",
    ],
    displayOrder: 2,
    featuredOnHome: true,
  },
  {
    id: "course-3",
    title: "Basic Photography Course",
    subtitle: "ফটোগ্রাফির বেসিক থিওরি, ক্যামেরা ও লেন্সের ধারণা, এক্সপোজার ট্রায়াঙ্গল",
    description:
      "ফটোগ্রাফির বেসিক থিওরি, ক্যামেরা ও লেন্সের ধারণা, শাটার স্পিড, অ্যাপারচার, আইএসও এবং লাইটিং কন্ট্রোল শিখে হয়ে উঠুন দক্ষ ফটোগ্রাফার।",
    category: "স্কিলস ও আইটি",
    badge: "NEW",
    imageUrl:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
    price: 1950,
    originalPrice: 2500,
    discountPercent: 22,
    discountAmount: 550,
    status: "active",
    instructors: "প্রফেশনাল ফটোগ্রাফার",
    totalEnrolled: "৪২০+ শিক্ষার্থী",
    duration: "১.৫ মাস • ১৫টি সেশন",
    features: [
      "ডিএসএলআর ও মোবাইল ফটোগ্রাফি গাইড",
      "ফটো এডিটিং ও কালার গ্রেডিং (Lightroom)",
      "পোর্ট্রেট ও ল্যান্ডস্কেপ শুটিং টেকনিক",
    ],
    displayOrder: 3,
    featuredOnHome: true,
  },
  {
    id: "course-4",
    title: "Video Making & Editing Course",
    subtitle: "ভিডিও মেকিং এর খুঁটিনাটি শিখে প্রফেশনাল সিনেমাটিক ভিডিওগ্রাফি ও এডিটিং",
    description:
      "Video Making -এর খুঁটিনাটি শিখে, প্রফেশনাল ভিডিওগ্রাফি এবং এডিটিং -এর নানাদিক আয়ত্ত করুন Premiere Pro ও ক্যাপকাটের মাধ্যমে।",
    category: "স্কিলস ও আইটি",
    badge: "",
    imageUrl:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80",
    price: 1125,
    originalPrice: 1250,
    discountPercent: 10,
    discountAmount: 125,
    status: "active",
    instructors: "ভিডিও কনটেন্ট ক্রিয়েটর",
    totalEnrolled: "৬৫০+ শিক্ষার্থী",
    duration: "২ মাস • ২০টি লাইভ ক্লাস",
    features: [
      "মোবাইল ও ক্যামেরা দিয়ে ভিডিও শুট",
      "Adobe Premiere Pro ও CapCut এডিটিং",
      "সাউন্ড ডিজাইন ও কপিরাইট ফ্রি মিউজিক সোর্সিং",
      "ইউটিউব ও ফেসবুক কনটেন্ট স্ট্র্যাটেজি",
    ],
    displayOrder: 4,
    featuredOnHome: true,
  },
  {
    id: "course-5",
    title: "HSC 27 BEI (বাংলা, ইংরেজি ও ICT) ব্যাচ - ১",
    subtitle: "HSC 27 অনলাইন ব্যাচে রেগুলার লাইভ ক্লাস, বিষয়ভিত্তিক পরীক্ষা ও হ্যান্ডনোট",
    description:
      "HSC 27 অনলাইন ব্যাচ (বাংলা, ইংরেজি ও ICT) কোর্সে রেগুলার লাইভ ক্লাস, HSC 26 ব্যাচের সাথে স্পেশাল প্রবলেম সলভিং ও পূর্ণাঙ্গ সিলেবাস কমপ্লিট।",
    category: "এইচএসসি প্রোগ্রাম",
    badge: "SPECIAL",
    imageUrl:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80",
    price: 4000,
    originalPrice: 5000,
    discountPercent: 20,
    discountAmount: 1000,
    status: "closed",
    instructors: "নীলফামারী ক্যাডেট একাডেমি এক্সপার্ট শিক্ষক মণ্ডলী",
    totalEnrolled: "৫০০+ শিক্ষার্থী",
    duration: "৬ মাস • ১০০+ লাইভ ক্লাস",
    features: [
      "বাংলা ১ম ও ২য় পত্র ব্যাকরণ ও নির্মিতি",
      "English 1st & 2nd Paper Grammar Mastery",
      "ICT অধ্যায়ভিত্তিক প্র্যাকটিক্যাল কোডিং ও সিকিউ",
      "সাপ্তাহিক রিটেন ও নৈর্ব্যক্তিক পরীক্ষা",
    ],
    displayOrder: 5,
    featuredOnHome: true,
  },
  {
    id: "course-6",
    title: "SSC 26 স্পেশাল রিভিশন ও ফাইনাল মডেল টেস্ট ব্যাচ",
    subtitle: "এসএসসি পরীক্ষার্থীদের শেষ মুহূর্তের সেরা প্রস্তুতি ও বোর্ড সাজেশন",
    description:
      "এসএসসি বোর্ড পরীক্ষায় এ+ নিশ্চিত করতে পদার্থ, রসায়ন, উচ্চতর গণিত ও জীববিজ্ঞানের অধ্যায়ভিত্তিক রিভিশন ও ফুল সিলেবাস মডেল টেস্ট।",
    category: "এসএসসি প্রোগ্রাম",
    badge: "HOT",
    imageUrl:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80",
    price: 2500,
    originalPrice: 3500,
    discountPercent: 28,
    discountAmount: 1000,
    status: "active",
    instructors: "মোঃ রবিউল ইসলাম (বিজ্ঞান স্পেশালিস্ট)",
    totalEnrolled: "৭৫০+ শিক্ষার্থী",
    duration: "৩ মাস • ৬০+ ক্লাস ও পরীক্ষা",
    features: [
      "অধ্যায়ভিত্তিক সৃজনশীল (CQ) সমাধান",
      "টাইমার যুক্ত বোর্ড স্ট্যান্ডার্ড MCQ টেস্ট",
      "নীলফামারী ক্যাডেট একাডেমি প্রিমিয়াম প্রিন্টেড হ্যান্ডনোট",
      "ওয়ান-টু-ওয়ান ডাউট সলভিং কেয়ার",
    ],
    displayOrder: 6,
    featuredOnHome: true,
  },
  {
    id: "course-7",
    title: "মেডিকেল ও ভার্সিটি এডমিশন প্রস্তুতি ২০২৬",
    subtitle: "মেডিকেল ও পাবলিক বিশ্ববিদ্যালয় ক-খ-গ ইউনিটের পূর্ণাঙ্গ প্রস্তুতি",
    description:
      "টপ র‍্যাংক অর্জনে পদার্থ, রসায়ন, জীববিজ্ঞান, সাধারণ জ্ঞান ও ইংরেজির কনসেপ্ট ক্লিয়ারিং ক্লাস ও ডেইলি-উইকলি ওএমআর টেস্ট।",
    category: "এডমিশন প্রস্তুতি",
    badge: "POPULAR",
    imageUrl:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
    price: 4500,
    originalPrice: 6000,
    discountPercent: 25,
    discountAmount: 1500,
    status: "active",
    instructors: "মেডিকেল ও ঢাবি মেন্টর প্যানেল",
    totalEnrolled: "৩২০+ শিক্ষার্থী",
    duration: "৪ মাস • ৮০+ ক্লাস",
    features: [
      "বিগত ২০ বছরের প্রশ্নব্যাংক অ্যানালাইসিস",
      "ডেইলি ১৫ মিনিটের স্পিড টেস্ট",
      "নেগেটিভ মার্কিং সহ ওএমআর মূল্যায়ন",
      "মেধা তালিকা প্রকাশ ও পার্সোনাল গাইডলাইন",
    ],
    displayOrder: 7,
    featuredOnHome: false,
  },
  {
    id: "course-8",
    title: "Class 6-9 গণিত ও বিজ্ঞান বেসিক বিল্ডার ব্যাচ",
    subtitle: "নতুন কারিকুলাম অনুযায়ী গণিত ও বিজ্ঞানের ভয় দূর করার স্পেশাল কেয়ার",
    description:
      "নতুন পাঠ্যক্রমের আলোকে ৬ষ্ঠ থেকে ৯ম শ্রেণির শিক্ষার্থীদের বাস্তবমুখী প্রোজেক্ট, বিজ্ঞান এক্সপেরিমেন্ট ও গণিতের মূল ভিত্তি মজবুত করার প্রোগ্রাম।",
    category: "একাডেমিক স্কুল",
    badge: "NEW",
    imageUrl:
      "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80",
    price: 1500,
    originalPrice: 2000,
    discountPercent: 25,
    discountAmount: 500,
    status: "active",
    instructors: "নীলফামারী ক্যাডেট একাডেমি জুনিয়র উইং শিক্ষক",
    totalEnrolled: "৪৫০+ শিক্ষার্থী",
    duration: "মাসিক সাবস্ক্রিপশন",
    features: [
      "সপ্তাহে ৩ দিন ইন্টারঅ্যাক্টিভ লাইভ ক্লাস",
      "হোমওয়ার্ক ও প্রজেক্ট মূল্যায়ন",
      "প্রতি শুক্রবার সাপ্তাহিক কুইজ প্রতিযোগিতা",
      "অভিভাবকদের কাছে মাসিক অগ্রগতি রিপোর্ট",
    ],
    displayOrder: 8,
    featuredOnHome: false,
  },
];
