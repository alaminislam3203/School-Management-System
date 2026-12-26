export type NavRoleScope = "PUBLIC" | "STUDENT" | "TEACHER" | "ADMIN";

export interface VoiceNavTarget {
  id: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  categoryLabel: string;
  href: string;
  badge?: string;
  scope: NavRoleScope;
  aliases: string[];
}

export const PUBLIC_AND_STUDENT_NAV_TARGETS: VoiceNavTarget[] = [
  {
    id: "pub-home",
    title: "হোম পেইজ (নীলফামারী ক্যাডেট একাডেমি)",
    shortLabel: "হোম পেইজ",
    subtitle: "মূল পাতা ও একাডেমি ওভারভিউ",
    categoryLabel: "পেইজ",
    href: "/",
    scope: "PUBLIC",
    aliases: ["হোম", "হোম পেজ", "হোম পেইজ", "মূল পাতা", "প্রথম পাতা", "home", "homepage", "main page"],
  },
  {
    id: "pub-courses",
    title: "কোর্স ও অনলাইন ব্যাচসমূহ",
    shortLabel: "কোর্সসমূহ",
    subtitle: "এসএসসি, এইচএসসি ও স্কিলস ডেভেলপমেন্ট কোর্স",
    categoryLabel: "কোর্স",
    href: "/courses",
    badge: "কোর্স",
    scope: "PUBLIC",
    aliases: ["কোর্স", "কোর্সসমূহ", "অনলাইন ব্যাচ", "ব্যাচ", "ক্লাস কোর্স", "ভর্তি কোর্স", "course", "courses", "batch", "batches"],
  },
  {
    id: "pub-pdfs",
    title: "পিডিএফ শিট ও হ্যান্ডনোট শপ",
    shortLabel: "পিডিএফ শিট",
    subtitle: "প্লে–১০ম শ্রেণির অধ্যায়ভিত্তিক নোট ও সাজেশন",
    categoryLabel: "হ্যান্ডনোট",
    href: "/pdfs",
    badge: "PDF",
    scope: "PUBLIC",
    aliases: ["পিডিএফ", "পিডিএফ শিট", "শিট", "নোট", "হ্যান্ডনোট", "সাজেশন", "শিট ও নোট", "pdf", "pdfs", "sheet", "notes", "handnote", "suggestion"],
  },
  {
    id: "pub-quiz",
    title: "অনলাইন কুইজ ও মডেল টেস্ট",
    shortLabel: "মডেল টেস্ট",
    subtitle: "অধ্যায়ভিত্তিক MCQ পরীক্ষা ও তাৎক্ষণিক ফলাফল",
    categoryLabel: "মডেল টেস্ট",
    href: "/quiz",
    badge: "MCQ",
    scope: "PUBLIC",
    aliases: ["কুইজ", "মডেল টেস্ট", "এমসিকিউ", "অনলাইন কুইজ", "পরীক্ষা দেবো", "টেস্ট", "quiz", "mcq", "model test", "online test"],
  },
  {
    id: "pub-leaderboard",
    title: "লিডারবোর্ড ও মেধাতালিকা",
    shortLabel: "লিডারবোর্ড",
    subtitle: "সেরা শিক্ষার্থীদের র‍্যাঙ্কিং ও স্কোর",
    categoryLabel: "লিডারবোর্ড",
    href: "/student/leaderboard",
    badge: "Rank",
    scope: "PUBLIC",
    aliases: ["লিডারবোর্ড", "মেধাতালিকা", "মেধা তালিকা", "র‍্যাঙ্কিং", "টপার লিস্ট", "leaderboard", "ranking", "merit list"],
  },
  {
    id: "pub-results",
    title: "পরীক্ষার রেজাল্ট ও মার্কশিট",
    shortLabel: "রেজাল্ট",
    subtitle: "রোল ও শ্রেণি দিয়ে পরীক্ষার ফলাফল অনুসন্ধান",
    categoryLabel: "রেজাল্ট",
    href: "/results",
    scope: "PUBLIC",
    aliases: ["রেজাল্ট দেখবো", "পরীক্ষার রেজাল্ট", "ফলাফল", "রেজাল্ট", "মার্কশিট দেখবো", "গ্রেডশিট", "result", "results", "check result", "marksheet"],
  },
  {
    id: "pub-notices",
    title: "অফিশিয়াল নোটিশ বোর্ড",
    shortLabel: "নোটিশ বোর্ড",
    subtitle: "পরীক্ষার রুটিন ও জরুরি বিজ্ঞপ্তি",
    categoryLabel: "নোটিশ",
    href: "/notices",
    scope: "PUBLIC",
    aliases: ["নোটিশ", "নোটিশ বোর্ড", "বিজ্ঞপ্তি", "ঘোষণা", "notice", "notices", "notice board"],
  },
  {
    id: "pub-videos",
    title: "ভিডিও ক্লাস ও লেকচার",
    shortLabel: "ভিডিও ক্লাস",
    subtitle: "অধ্যায়ভিত্তিক ইউটিউব ভিডিও লেকচার",
    categoryLabel: "ভিডিও",
    href: "/videos",
    scope: "PUBLIC",
    aliases: ["ভিডিও", "ভিডিও ক্লাস", "লেকচার", "ইউটিউব ক্লাস", "video", "videos", "video class", "lecture"],
  },
  {
    id: "pub-gallery",
    title: "ফটো গ্যালারি",
    shortLabel: "ফটো গ্যালারি",
    subtitle: "একাডেমির ক্লাসরুম ও অনুষ্ঠানের ছবিসমূহ",
    categoryLabel: "গ্যালারি",
    href: "/gallery",
    scope: "PUBLIC",
    aliases: ["গ্যালারি", "ফটো গ্যালারি", "ছবি", "অ্যালবাম", "gallery", "photo gallery", "photos"],
  },
  {
    id: "pub-pay-fee",
    title: "কোচিং মাসিক ফি প্রদান (৳১,২০০)",
    shortLabel: "ফি প্রদান",
    subtitle: "বিকাশ, নগদ ও রকেটে অনলাইনে ফি জমা ও রসিদ",
    categoryLabel: "ফি পেমেন্ট",
    href: "/pay-fee",
    badge: "৳১২০০",
    scope: "STUDENT",
    aliases: ["ফি প্রদান", "ফি দেবো", "বেতন দেবো", "কোচিং ফি জমা", "ফি পেমেন্ট", "পে ফি", "pay fee", "pay coaching fee", "tuition fee pay"],
  },
  {
    id: "stu-overview",
    title: "স্টুডেন্ট ড্যাশবোর্ড ওভারভিউ",
    shortLabel: "ড্যাশবোর্ড ওভারভিউ",
    subtitle: "স্ট্রিক, র‍্যাংক, বিষয়ভিত্তিক দক্ষতা, টাইমার ও সার্টিফিকেট",
    categoryLabel: "স্টুডেন্ট",
    href: "/student",
    scope: "STUDENT",
    aliases: ["ড্যাশবোর্ড ওভারভিউ", "ওভারভিউ", "স্টুডেন্ট ওভারভিউ", "স্ট্রিক", "সার্টিফিকেট", "student overview", "streak", "certificate"],
  },
  {
    id: "stu-syllabus",
    title: "সিলেবাস প্রগ্রেস ট্র্যাকার",
    shortLabel: "সিলেবাস ট্র্যাকার",
    subtitle: "অধ্যায়ভিত্তিক পড়া ও রিভিশন চেকলিস্ট",
    categoryLabel: "স্টুডেন্ট",
    href: "/student/syllabus",
    scope: "STUDENT",
    aliases: ["সিলেবাস প্রগ্রেস ট্র্যাকার", "সিলেবাস", "অধ্যায় চেকলিস্ট", "পড়া ও রিভিশন", "syllabus", "syllabus tracker"],
  },
  {
    id: "stu-mistakes",
    title: "ভুল প্রশ্নের খাতা (Mistake Notebook)",
    shortLabel: "ভুল প্রশ্নের খাতা",
    subtitle: "কুইজে ভুল হওয়া প্রশ্নগুলো অনুশীলন ও সমাধান করুন",
    categoryLabel: "স্টুডেন্ট",
    href: "/student/mistakes",
    scope: "STUDENT",
    aliases: ["ভুল প্রশ্নের খাতা", "ভুল প্রশ্ন", "মিসটেক নোটবুক", "রিভিশন", "mistakes", "mistake notebook"],
  },
  {
    id: "stu-results",
    title: "আমার পরীক্ষার ফলাফল ও মার্কশিট",
    shortLabel: "আমার ফলাফল",
    subtitle: "ডিজিটাল মার্কশিট, GPA ও প্রিন্ট",
    categoryLabel: "স্টুডেন্ট",
    href: "/student/results",
    scope: "STUDENT",
    aliases: ["আমার ফলাফল", "আমার রেজাল্ট", "মার্কশিট", "my results", "marksheet"],
  },
  {
    id: "stu-account",
    title: "আমার অ্যাকাউন্ট ও প্রোফাইল",
    shortLabel: "আমার অ্যাকাউন্ট",
    subtitle: "প্রোফাইল তথ্য, ছবি ও স্টুডেন্ট ড্যাশবোর্ড",
    categoryLabel: "স্টুডেন্ট",
    href: "/account",
    scope: "STUDENT",
    aliases: ["আমার অ্যাকাউন্ট", "আমার একাউন্ট", "একাউন্ট", "আমার প্রোফাইল", "স্টুডেন্ট ড্যাশবোর্ড", "আমার ড্যাশবোর্ড", "my account", "account", "my profile", "student dashboard"],
  },
  {
    id: "stu-notes",
    title: "আমার সংগৃহীত শিট ও নোট",
    shortLabel: "আমার শিট",
    subtitle: "ক্রয়কৃত ও সংগৃহীত পিডিএফ হ্যান্ডনোট ডাউনলোড",
    categoryLabel: "স্টুডেন্ট",
    href: "/student/my-notes",
    scope: "STUDENT",
    aliases: ["আমার নোট", "আমার শিট", "সংগৃহীত শিট", "কেনা শিট", "ডাউনলোড শিট", "my notes", "my sheets", "purchased notes"],
  },
  {
    id: "stu-attendance",
    title: "আমার উপস্থিতি ও হাজিরা রিপোর্ট",
    shortLabel: "আমার হাজিরা",
    subtitle: "মাসিক ক্লাস উপস্থিতি ও অনুপস্থিতির হিসাব",
    categoryLabel: "স্টুডেন্ট",
    href: "/student/attendance",
    scope: "STUDENT",
    aliases: ["আমার হাজিরা", "উপস্থিতি দেখবো", "হাজিরা রিপোর্ট", "ক্লাস উপস্থিতি", "my attendance", "attendance report"],
  },
  {
    id: "stu-password",
    title: "পাসওয়ার্ড ও নিরাপত্তা সেটিংস",
    shortLabel: "পাসওয়ার্ড পরিবর্তন",
    subtitle: "অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন ও ২এফএ",
    categoryLabel: "নিরাপত্তা",
    href: "/password",
    scope: "STUDENT",
    aliases: ["পাসওয়ার্ড পরিবর্তন", "পাসওয়ার্ড বদলাবো", "পাসওয়ার্ড", "নিরাপত্তা", "change password", "password"],
  },
  {
    id: "stu-join-inst",
    title: "প্রতিষ্ঠানে যুক্ত হোন",
    shortLabel: "প্রতিষ্ঠানে যুক্ত",
    subtitle: "স্কুল বা কোচিং প্রতিষ্ঠানের সাথে যুক্ত হোন",
    categoryLabel: "স্টুডেন্ট",
    href: "/join-institute",
    scope: "STUDENT",
    aliases: ["প্রতিষ্ঠানে যুক্ত", "ইনস্টিটিউট জয়েন", "স্কুলে যুক্ত", "join institute"],
  },
  {
    id: "pub-photo-resizer",
    title: "ছবি ও স্বাক্ষর রিসাইজার (300x300 / 300x80)",
    shortLabel: "ছবি রিসাইজার",
    subtitle: "ভর্তি ও চাকরির ফর্মের জন্য ছবি ও স্বাক্ষর রিসাইজ",
    categoryLabel: "টুলস",
    href: "/tools/photo-resizer",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["ছবি রিসাইজার", "স্বাক্ষর রিসাইজার", "ফটো রিসাইজ", "photo resizer", "signature resizer"],
  },
  {
    id: "pub-pdf-utility",
    title: "Image to PDF, PDF Merge ও Compress",
    shortLabel: "PDF ইউটিলিটি",
    subtitle: "ছবি থেকে PDF, মার্জ ও সাইজ কমানোর টুল",
    categoryLabel: "টুলস",
    href: "/tools/pdf-utility",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["ইমেজ টু পিডিএফ", "পিডিএফ মার্জ", "পিডিএফ কমপ্রেস", "image to pdf", "pdf merge", "pdf compress"],
  },
  {
    id: "pub-gpa-calc",
    title: "SSC / HSC / দাখিল GPA ক্যালকুলেটর",
    shortLabel: "GPA ক্যালকুলেটর",
    subtitle: "4th Subject হিসাবসহ বোর্ড নিয়মে GPA ক্যালকুলেটর",
    categoryLabel: "টুলস",
    href: "/tools/gpa-calculator",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["জিপিএ ক্যালকুলেটর", "এসএসসি জিপিএ", "এইচএসসি জিপিএ", "gpa calculator", "ssc gpa", "hsc gpa"],
  },
  {
    id: "pub-pdf-protect",
    title: "PDF সুরক্ষিত করুন ও ওয়াটারমার্ক",
    shortLabel: "PDF Protect",
    subtitle: "পিডিএফ ফাইলে পাসওয়ার্ড ও ওয়াটারমার্ক যুক্ত করুন",
    categoryLabel: "টুলস",
    href: "/tools/pdf-protect",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["পিডিএফ সুরক্ষিত", "পিডিএফ প্রোটেক্ট", "pdf protect", "protect pdf"],
  },
  {
    id: "pub-pdf-booklet",
    title: "PDF বুকলেট মেকার",
    shortLabel: "PDF Booklet",
    subtitle: "A4 কাগজে A5 প্রিন্ট-রেডি বুকলেট তৈরি",
    categoryLabel: "টুলস",
    href: "/tools/pdf-booklet",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["পিডিএফ বুকলেট", "বুকলেট মেকার", "pdf booklet", "booklet"],
  },
  {
    id: "pub-pdf-split",
    title: "Split PDF — নির্দিষ্ট পৃষ্ঠা আলাদা করা",
    shortLabel: "Split PDF",
    subtitle: "বড় PDF থেকে প্রয়োজনীয় পৃষ্ঠা আলাদা করুন",
    categoryLabel: "টুলস",
    href: "/tools/pdf-split",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["স্প্লিট পিডিএফ", "পিডিএফ আলাদা", "split pdf", "extract pdf pages"],
  },
  {
    id: "pub-pdf-to-image",
    title: "PDF to JPG / ছবি কনভার্টার",
    shortLabel: "PDF to JPG",
    subtitle: "PDF পৃষ্ঠাগুলোকে JPG ছবিতে রূপান্তর করুন",
    categoryLabel: "টুলস",
    href: "/tools/pdf-to-image",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["পিডিএফ থেকে ছবি", "পিডিএফ টু জেপিজি", "pdf to jpg", "pdf to image"],
  },
  {
    id: "pub-age-calc",
    title: "বয়স ক্যালকুলেটর (Age Calculator)",
    shortLabel: "বয়স ক্যালকুলেটর",
    subtitle: "ভর্তি ও চাকরির আবেদনের সঠিক বয়স হিসাব",
    categoryLabel: "টুলস",
    href: "/tools/age-calculator",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["বয়স ক্যালকুলেটর", "বয়স হিসাব", "age calculator"],
  },
  {
    id: "pub-word-counter",
    title: "বাংলা ও ইংরেজি শব্দ গণনা টুল",
    shortLabel: "Word Counter",
    subtitle: "শব্দ, অক্ষর, বাক্য ও পড়ার সময় গণনা",
    categoryLabel: "টুলস",
    href: "/tools/word-counter",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["শব্দ গণনা", "ওয়ার্ড কাউন্টার", "word counter"],
  },
  {
    id: "pub-doc-scanner",
    title: "মোবাইল ডকুমেন্ট স্ক্যানার",
    shortLabel: "ডকুমেন্ট স্ক্যানার",
    subtitle: "ছায়াযুক্ত ছবিকে পরিষ্কার স্ক্যান কপিতে রূপান্তর",
    categoryLabel: "টুলস",
    href: "/tools/document-scanner",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["ডকুমেন্ট স্ক্যানার", "স্ক্যানার", "document scanner", "clean scan"],
  },
  {
    id: "pub-seat-plan",
    title: "পরীক্ষার সিট প্ল্যান জেনারেটর",
    shortLabel: "সিট প্ল্যান",
    subtitle: "রোল নম্বর দিয়ে প্রিন্ট-রেডি সিট প্ল্যান",
    categoryLabel: "টুলস",
    href: "/tools/seat-plan",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["সিট প্ল্যান", "পরীক্ষার সিট প্ল্যান", "seat plan", "exam seat plan"],
  },
  {
    id: "pub-rank-sorter",
    title: "কুইক মেধাক্রম / Rank Sorter",
    shortLabel: "Rank Sorter",
    subtitle: "নম্বর থেকে ১ম, ২য়, ৩য় মেধাতালিকা তৈরি",
    categoryLabel: "টুলস",
    href: "/tools/rank-sorter",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["মেধাক্রম", "র‍্যাংক সর্টার", "rank sorter", "merit list"],
  },
  {
    id: "pub-qr-generator",
    title: "QR Code জেনারেটর",
    shortLabel: "QR Code",
    subtitle: "লিংক বা টেক্সটের জন্য QR কোড তৈরি",
    categoryLabel: "টুলস",
    href: "/tools/qr-generator",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["কিউআর কোড", "qr code", "qr generator"],
  },
  {
    id: "pub-bmi-calc",
    title: "BMI ক্যালকুলেটর",
    shortLabel: "BMI ক্যালকুলেটর",
    subtitle: "উচ্চতা ও ওজন অনুযায়ী আদর্শ ওজন হিসাব",
    categoryLabel: "টুলস",
    href: "/tools/bmi-calculator",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["বিএমআই", "বডি মাস", "আদর্শ ওজন", "bmi", "bmi calculator"],
  },
  {
    id: "pub-cover-page",
    title: "অ্যাসাইনমেন্ট কভার পেজ মেকার",
    shortLabel: "কভার পেজ মেকার",
    subtitle: "প্রিন্ট-রেডি অ্যাসাইনমেন্ট ও ল্যাব রিপোর্ট কভার",
    categoryLabel: "টুলস",
    href: "/tools/cover-page-maker",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["কভার পেজ", "অ্যাসাইনমেন্ট কভার", "cover page", "assignment cover"],
  },
  {
    id: "pub-bijoy-unicode",
    title: "বিজয় ↔ ইউনিকোড কনভার্টার",
    shortLabel: "বিজয় ইউনিকোড",
    subtitle: "SutonnyMJ থেকে ইউনিকোড এবং ইউনিকোড থেকে বিজয়",
    categoryLabel: "টুলস",
    href: "/tools/bijoy-unicode",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["বিজয় ইউনিকোড", "বিজয় থেকে ইউনিকোড", "bijoy to unicode", "unicode to bijoy"],
  },
  {
    id: "pub-unit-conv",
    title: "সায়েন্টিফিক ইউনিট কনভার্টার ও সমীকরণ সলভার",
    shortLabel: "ইউনিট কনভার্টার",
    subtitle: "বিজ্ঞান একক রূপান্তর ও দ্বিঘাত সমীকরণ সমাধান",
    categoryLabel: "টুলস",
    href: "/tools/unit-converter",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["ইউনিট কনভার্টার", "সমীকরণ সলভার", "unit converter", "equation solver"],
  },
  {
    id: "pub-flashcards",
    title: "ডিজিটাল ফ্ল্যাশকার্ড মেকার",
    shortLabel: "ফ্ল্যাশকার্ড",
    subtitle: "সূত্র ও ভোকাবুলারি মুখস্থ করার ফ্লিপ কার্ড",
    categoryLabel: "টুলস",
    href: "/tools/flashcards",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["ফ্ল্যাশকার্ড", "flashcards", "study flashcards"],
  },
  {
    id: "pub-admit-card",
    title: "প্রবেশপত্র (Admit Card) জেনারেটর",
    shortLabel: "প্রবেশপত্র মেকার",
    subtitle: "রোল রেঞ্জ দিয়ে একসাথে প্রিন্ট-রেডি প্রবেশপত্র",
    categoryLabel: "টুলস",
    href: "/tools/admit-card",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["প্রবেশপত্র", "অ্যাডমিট কার্ড", "admit card", "admit card generator"],
  },
  {
    id: "pub-certificate",
    title: "প্রত্যয়নপত্র ও প্রশংসাপত্র মেকার",
    shortLabel: "প্রত্যয়নপত্র",
    subtitle: "স্কুল/কোচিং শিক্ষার্থীদের জন্য প্রত্যয়নপত্র তৈরি",
    categoryLabel: "টুলস",
    href: "/tools/certificate-maker",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["প্রত্যয়নপত্র", "প্রশংসাপত্র", "সার্টিফিকেট মেকার", "testimonial", "certificate maker"],
  },
  {
    id: "pub-exam-timer",
    title: "পরীক্ষার হলের ডিজিটাল টাইমার",
    shortLabel: "এক্সাম টাইমার",
    subtitle: "ফুলস্ক্রিন পরীক্ষার সময় গণনাকারী ঘড়ি",
    categoryLabel: "টুলস",
    href: "/tools/exam-timer",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["এক্সাম টাইমার", "পরীক্ষার ঘড়ি", "exam timer", "countdown clock"],
  },
  {
    id: "pub-photo-bg",
    title: "পাসপোর্ট ছবির ব্যাকগ্রাউন্ড চেঞ্জার",
    shortLabel: "ছবির ব্যাকগ্রাউন্ড",
    subtitle: "সাদা বা নীল ব্যাকগ্রাউন্ড পাসপোর্ট ছবি তৈরি",
    categoryLabel: "টুলস",
    href: "/tools/photo-bg",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["ছবির ব্যাকগ্রাউন্ড", "পাসপোর্ট ছবি", "photo background", "passport photo bg"],
  },
  {
    id: "pub-ai-math-solver",
    title: "এআই ম্যাথ সলভার",
    shortLabel: "ম্যাথ সলভার",
    subtitle: "ধাপে ধাপে গণিত সমাধান",
    categoryLabel: "টুলস",
    href: "/tools/ai-math-solver",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["এআই ম্যাথ সলভার", "ম্যাথ সলভার", "অংক সমাধান", "ai math solver", "math solver"],
  },
  {
    id: "pub-equation-solver",
    title: "ইকুয়েশন সলভার",
    shortLabel: "ইকুয়েশন সলভার",
    subtitle: "রৈখিক, দ্বিঘাত ও সহসমীকরণ সমাধান",
    categoryLabel: "টুলস",
    href: "/tools/equation-solver",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["ইকুয়েশন সলভার", "সমীকরণ সমাধান", "equation solver", "quadratic solver"],
  },
  {
    id: "pub-science-calc",
    title: "সায়েন্স ক্যালকুলেটর",
    shortLabel: "সায়েন্স ক্যালকুলেটর",
    subtitle: "ত্রিকোণমিতি ও বৈজ্ঞানিক ক্যালকুলেটর",
    categoryLabel: "টুলস",
    href: "/tools/science-calculator",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["সায়েন্স ক্যালকুলেটর", "সায়েন্টিফিক ক্যালকুলেটর", "science calculator", "scientific calculator"],
  },
  {
    id: "pub-grammar-checker",
    title: "গ্রামার চেকার",
    shortLabel: "গ্রামার চেকার",
    subtitle: "ইংরেজি ও বাংলা ব্যাকরণ যাচাই",
    categoryLabel: "টুলস",
    href: "/tools/grammar-checker",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["গ্রামার চেকার", "ইংরেজি গ্রামার", "grammar checker", "grammar check"],
  },
  {
    id: "pub-vocab-builder",
    title: "ভোকাবুলারি বিল্ডার",
    shortLabel: "ভোকাবুলারি",
    subtitle: "ইংরেজি শব্দার্থ ও Synonym প্র্যাকটিস",
    categoryLabel: "টুলস",
    href: "/tools/vocabulary-builder",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["ভোকাবুলারি", "শব্দার্থ", "vocabulary builder", "english words"],
  },
  {
    id: "pub-mcq-generator",
    title: "এমসিকিউ প্র্যাকটিস জেনারেটর",
    shortLabel: "MCQ জেনারেটর",
    subtitle: "টপিক অনুযায়ী MCQ প্র্যাকটিস",
    categoryLabel: "টুলস",
    href: "/tools/mcq-generator",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["এমসিকিউ জেনারেটর", "mcq generator", "mcq practice"],
  },
  {
    id: "pub-study-planner",
    title: "স্টাডি প্ল্যানার",
    shortLabel: "স্টাডি প্ল্যানার",
    subtitle: "দৈনিক পড়াশোনার রুটিন ও টাস্ক ট্র্যাকার",
    categoryLabel: "টুলস",
    href: "/tools/study-planner",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["স্টাডি প্ল্যানার", "পড়ার রুটিন", "study planner", "routine maker"],
  },
  {
    id: "pub-pdf-translator",
    title: "পিডিএফ ট্রান্সলেটর",
    shortLabel: "পিডিএফ ট্রান্সলেটর",
    subtitle: "PDF বাংলা-ইংরেজি অনুবাদ",
    categoryLabel: "টুলস",
    href: "/tools/pdf-translator",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["পিডিএফ ট্রান্সলেটর", "অনুবাদ", "pdf translator", "translate pdf"],
  },
  {
    id: "pub-text-to-speech",
    title: "টেক্সট টু স্পিচ",
    shortLabel: "টেক্সট টু স্পিচ",
    subtitle: "বাংলা ও ইংরেজি লেখা ভয়েসে শুনুন",
    categoryLabel: "টুলস",
    href: "/tools/text-to-speech",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["টেক্সট টু স্পিচ", "ভয়েস পড়া", "text to speech", "tts"],
  },
  {
    id: "pub-career-guide",
    title: "ক্যারিয়ার গাইড",
    shortLabel: "ক্যারিয়ার গাইড",
    subtitle: "উচ্চশিক্ষা ও ক্যারিয়ার রোডম্যাপ",
    categoryLabel: "টুলস",
    href: "/tools/career-guide",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["ক্যারিয়ার গাইড", "উচ্চশিক্ষা", "career guide"],
  },
  {
    id: "pub-ai-study-assistant",
    title: "এআই স্টাডি অ্যাসিস্ট্যান্ট",
    shortLabel: "স্টাডি অ্যাসিস্ট্যান্ট",
    subtitle: "সহজ বাংলায় পড়া ও নোট বোঝা",
    categoryLabel: "টুলস",
    href: "/tools/ai-study-assistant",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["স্টাডি অ্যাসিস্ট্যান্ট", "এআই শিক্ষক", "ai study assistant"],
  },
  {
    id: "pub-assignment-helper",
    title: "অ্যাসাইনমেন্ট হেল্পার",
    shortLabel: "অ্যাসাইনমেন্ট হেল্পার",
    subtitle: "অ্যাসাইনমেন্টের কাঠামো ও ড্রাফট তৈরি",
    categoryLabel: "টুলস",
    href: "/tools/assignment-helper",
    badge: "Tools",
    scope: "PUBLIC",
    aliases: ["অ্যাসাইনমেন্ট হেল্পার", "assignment helper", "assignment outline"],
  },
  {
    id: "pub-about",
    title: "নীলফামারী ক্যাডেট একাডেমি সম্পর্কে",
    shortLabel: "আমাদের সম্পর্কে",
    subtitle: "লক্ষ্য, রূপকল্প ও একাডেমিক বৈশিষ্ট্য",
    categoryLabel: "পরিচিতি",
    href: "/about",
    scope: "PUBLIC",
    aliases: ["আমাদের সম্পর্কে", "নীলফামারী ক্যাডেট একাডেমি সম্পর্কে", "পরিচিতি", "about", "about us"],
  },
  {
    id: "pub-chairman",
    title: "চেয়ারম্যানের বার্তা",
    shortLabel: "চেয়ারম্যানের বার্তা",
    subtitle: "পরিচালক মোঃ সুজন হোসেন ের বার্তা",
    categoryLabel: "পরিচিতি",
    href: "/chairman-message",
    scope: "PUBLIC",
    aliases: ["চেয়ারম্যানের বার্তা", "পরিচালকের বার্তা", "চেয়ারম্যান", "রবিউল ইসলাম", "chairman message", "director"],
  },
  {
    id: "pub-contact",
    title: "যোগাযোগ ও হেল্পলাইন",
    shortLabel: "যোগাযোগ",
    subtitle: "ঠিকানা, ফোন নম্বর ও মেসেজ পাঠানোর ফর্ম",
    categoryLabel: "হেল্পলাইন",
    href: "/contact-us",
    scope: "PUBLIC",
    aliases: ["যোগাযোগ", "হেল্পলাইন", "ঠিকানা", "কন্টাক্ট", "contact", "contact us", "helpline"],
  },
  {
    id: "pub-login",
    title: "লগইন পেইজ",
    shortLabel: "লগইন",
    subtitle: "অ্যাকাউন্টে প্রবেশ করুন",
    categoryLabel: "অ্যাকাউন্ট",
    href: "/login",
    scope: "PUBLIC",
    aliases: ["লগইন", "লগ ইন", "সাইন ইন", "প্রবেশ", "login", "sign in"],
  },
  {
    id: "pub-register",
    title: "নতুন অ্যাকাউন্ট রেজিস্ট্রেশন",
    shortLabel: "রেজিস্ট্রেশন",
    subtitle: "শিক্ষার্থী রেজিস্ট্রেশন ফর্ম",
    categoryLabel: "অ্যাকাউন্ট",
    href: "/register",
    scope: "PUBLIC",
    aliases: ["রেজিস্ট্রেশন", "সাইন আপ", "নতুন একাউন্ট", "নিবন্ধন", "register", "sign up"],
  },
];

export const TEACHER_NAV_TARGETS: VoiceNavTarget[] = [
  {
    id: "tch-dashboard",
    title: "শিক্ষক ড্যাশবোর্ড",
    shortLabel: "শিক্ষক ড্যাশবোর্ড",
    subtitle: "শিক্ষক প্যানেলের সার্বিক চিত্র ও শর্টকাট",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher",
    badge: "Teacher",
    scope: "TEACHER",
    aliases: ["শিক্ষক ড্যাশবোর্ড", "টিচার ড্যাশবোর্ড", "শিক্ষক কর্নার", "টিচার প্যানেল", "ড্যাশবোর্ড", "teacher dashboard", "teacher panel"],
  },
  {
    id: "tch-new-question",
    title: "১ ক্লিকে প্রশ্ন তৈরী",
    shortLabel: "প্রশ্ন তৈরী",
    subtitle: "NCTB অধ্যায় থেকে সৃজনশীল ও MCQ প্রশ্নপত্র তৈরি",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/new-question",
    badge: "Studio",
    scope: "TEACHER",
    aliases: ["১ ক্লিকে প্রশ্ন", "এক ক্লিকে প্রশ্ন", "প্রশ্ন তৈরী", "প্রশ্ন তৈরি", "নতুন প্রশ্ন", "প্রশ্ন বানাবো", "প্রশ্ন স্টুডিও", "new question", "create question", "question studio"],
  },
  {
    id: "tch-smartboard",
    title: "স্মার্টবোর্ড প্রেজেন্টেশন",
    shortLabel: "স্মার্টবোর্ড",
    subtitle: "ক্লাসরুম ইন্টারঅ্যাক্টিভ ডিজিটাল স্মার্টবোর্ড",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/smartboard",
    scope: "TEACHER",
    aliases: ["স্মার্টবোর্ড", "স্মার্ট বোর্ড", "ডিজিটাল বোর্ড", "হোয়াইটবোর্ড", "smartboard", "smart board", "whiteboard"],
  },
  {
    id: "tch-tutorials",
    title: "টিচার টিউটোরিয়াল",
    shortLabel: "টিউটোরিয়াল",
    subtitle: "শিক্ষক প্যানেল ব্যবহারের ভিডিও গাইড",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/tutorials",
    scope: "TEACHER",
    aliases: ["টিউটোরিয়াল", "টিচার টিউটোরিয়াল", "ব্যবহার বিধি", "গাইড", "tutorials", "teacher tutorial"],
  },
  {
    id: "tch-question-bank",
    title: "প্রশ্নব্যাংক",
    shortLabel: "প্রশ্নব্যাংক",
    subtitle: "শ্রেণি ও বিষয়ভিত্তিক বিশাল প্রশ্ন ভান্ডার",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/question-bank",
    scope: "TEACHER",
    aliases: ["প্রশ্নব্যাংক", "প্রশ্ন ব্যাংক", "প্রশ্ন ভান্ডার", "বোর্ড প্রশ্ন", "question bank"],
  },
  {
    id: "tch-personal-db",
    title: "পার্সোনাল ডেটাবেজ",
    shortLabel: "পার্সোনাল ডেটাবেজ",
    subtitle: "নিজস্ব প্রশ্ন সংরক্ষণ, কাস্টম প্রশ্ন ভান্ডার ও Custom Neon DB",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/personal-database",
    badge: "NEW",
    scope: "TEACHER",
    aliases: ["পার্সোনাল ডেটাবেজ", "নিজস্ব ডেটাবেজ", "আমার ডেটাবেজ", "ব্যক্তিগত ডেটাবেজ", "কাস্টম নিওন ডিবি", "নিওন ডিবি", "কাস্টম ডেটাবেজ", "নিজের প্রশ্ন", "personal database", "my database", "neon db", "custom neon db"],
  },
  {
    id: "tch-my-questions",
    title: "আমার তৈরী প্রশ্ন",
    shortLabel: "আমার প্রশ্ন",
    subtitle: "সংরক্ষিত প্রশ্নপত্র দেখা, এডিট ও পিডিএফ ডাউনলোড",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/my-questions",
    scope: "TEACHER",
    aliases: ["আমার তৈরী প্রশ্ন", "আমার তৈরি প্রশ্ন", "আমার প্রশ্ন", "সেভ করা প্রশ্ন", "তৈরি করা প্রশ্ন", "my questions", "saved questions"],
  },
  {
    id: "tch-routine",
    title: "রুটিন মেকার",
    shortLabel: "রুটিন মেকার",
    subtitle: "ক্লাস ও পরীক্ষার প্রিন্টেবল রুটিন তৈরি",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/routine",
    badge: "NEW",
    scope: "TEACHER",
    aliases: ["রুটিন মেকার", "রুটিন", "রুটিন তৈরি", "ক্লাস রুটিন", "পরীক্ষার রুটিন বানাবো", "routine", "routine maker", "class routine"],
  },
  {
    id: "tch-exams",
    title: "অনলাইন পরীক্ষা ও এক্সাম ব্যাচ",
    shortLabel: "অনলাইন পরীক্ষা",
    subtitle: "শিক্ষার্থীদের জন্য এক্সাম ব্যাচ ও অনলাইন পরীক্ষা তৈরি ও ফলাফল",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/exams",
    scope: "TEACHER",
    aliases: ["অনলাইন পরীক্ষা", "টিচার পরীক্ষা", "পরীক্ষা তৈরি", "এক্সাম", "এক্সাম ব্যাচ", "কুইক এক্সাম", "ব্যাচ এক্সাম", "teacher exams", "exams", "online exam", "exam batch", "quick exam"],
  },
  {
    id: "tch-students",
    title: "শিক্ষার্থী তালিকা (টিচার প্যানেল)",
    shortLabel: "শিক্ষার্থী",
    subtitle: "প্রতিষ্ঠানের সংযুক্ত শিক্ষার্থীদের তালিকা",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/students",
    scope: "TEACHER",
    aliases: ["টিচার শিক্ষার্থী", "আমার শিক্ষার্থী", "শিক্ষার্থী", "ছাত্র ছাত্রী", "teacher students", "students"],
  },
  {
    id: "tch-institution",
    title: "আমার প্রতিষ্ঠান",
    shortLabel: "আমার প্রতিষ্ঠান",
    subtitle: "প্রতিষ্ঠানের নাম, লোগো ও তথ্য সেটিংস",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/institution",
    scope: "TEACHER",
    aliases: ["আমার প্রতিষ্ঠান", "প্রতিষ্ঠান", "স্কুল সেটিংস", "কলেজ প্রোফাইল", "institution", "my institution"],
  },
  {
    id: "tch-subscription",
    title: "আমার সাবস্ক্রিপশন ও প্ল্যান",
    shortLabel: "সাবস্ক্রিপশন",
    subtitle: "প্যাকেজ মেয়াদ, ফ্রি ট্রায়াল ও আপগ্রেড",
    categoryLabel: "টিচার প্যানেল",
    href: "/teacher/subscription",
    scope: "TEACHER",
    aliases: ["আমার সাবস্ক্রিপশন", "সাবস্ক্রিপশন", "প্ল্যান", "প্যাকেজ", "মেয়াদ", "রিনিউ", "subscription", "my plan"],
  },
  {
    id: "tch-omr-tutorial",
    title: "OMR টিউটোরিয়াল",
    shortLabel: "OMR টিউটোরিয়াল",
    subtitle: "OMR শিট তৈরি ও স্ক্যান করার নিয়মাবলি",
    categoryLabel: "OMR টুলস",
    href: "/teacher/omr/tutorial",
    scope: "TEACHER",
    aliases: ["ওএমআর টিউটোরিয়াল", "ওএমআর গাইড", "ওএমআর নিয়ম", "omr tutorial"],
  },
  {
    id: "tch-omr-create",
    title: "OMR শিট তৈরী",
    shortLabel: "OMR তৈরী",
    subtitle: "২০–১০০ প্রশ্নের প্রিন্টেবল OMR শিট জেনারেটর",
    categoryLabel: "OMR টুলস",
    href: "/teacher/omr",
    badge: "OMR",
    scope: "TEACHER",
    aliases: ["ওএমআর তৈরী", "ওএমআর তৈরি", "ওএমআর শিট", "ওএমআর মেকার", "ওএমআর জেনারেটর", "ওএমআর", "omr", "omr create", "omr generator", "omr sheet"],
  },
  {
    id: "tch-omr-tokens",
    title: "OMR টোকেন",
    shortLabel: "OMR টোকেন",
    subtitle: "OMR মূল্যায়ন টোকেন ব্যালেন্স ও হিস্ট্রি",
    categoryLabel: "OMR টুলস",
    href: "/teacher/omr/tokens",
    scope: "TEACHER",
    aliases: ["ওএমআর টোকেন", "টোকেন", "স্ক্যান টোকেন", "omr token", "omr tokens"],
  },
  {
    id: "tch-omr-evaluate",
    title: "OMR মূল্যায়ন ও স্ক্যানার",
    shortLabel: "OMR মূল্যায়ন",
    subtitle: "ক্যামেরা বা ছবি দিয়ে OMR খাতা অটো মূল্যায়ন",
    categoryLabel: "OMR টুলস",
    href: "/teacher/omr/evaluate",
    badge: "Scanner",
    scope: "TEACHER",
    aliases: ["ওএমআর মূল্যায়ন", "ওএমআর স্ক্যান", "ওএমআর স্ক্যানার", "ওএমআর চেক", "খাতা মূল্যায়ন", "খাতা দেখা", "omr evaluate", "omr scanner", "scan omr"],
  },
  {
    id: "tch-pdf-protect",
    title: "পিডিএফ সুরক্ষিত করুন ও ওয়াটারমার্ক",
    shortLabel: "PDF Protect",
    subtitle: "পিডিএফ ফাইলে পাসওয়ার্ড ও ওয়াটারমার্ক যুক্ত করুন",
    categoryLabel: "PDF টুলস",
    href: "/teacher/pdf-tools/protect",
    scope: "TEACHER",
    aliases: ["পিডিএফ প্রোটেক্ট", "পিডিএফ সুরক্ষিত", "সুরক্ষিত পিডিএফ", "পিডিএফ লক", "ওয়াটারমার্ক", "পিডিএফ পাসওয়ার্ড", "pdf protect", "protect pdf", "watermark", "lock pdf"],
  },
  {
    id: "tch-pdf-booklet",
    title: "PDF to Booklet ও ল্যান্ডস্কেপ কনভার্টার",
    shortLabel: "PDF Booklet",
    subtitle: "সাধারণ পিডিএফকে বই আকারে প্রিন্ট উপযোগী বুকলেট ও ল্যান্ডস্কেপ করুন",
    categoryLabel: "PDF টুলস",
    href: "/teacher/pdf-tools/booklet",
    scope: "TEACHER",
    aliases: ["পিডিএফ বুকলেট", "পিডিএফ টু বুকলেট", "বুকলেট", "বুকলেট লেআউট", "ল্যান্ডস্কেপ", "ল্যান্ডস্কেপ বুকলেট", "বই প্রিন্ট", "pdf to booklet", "pdf booklet", "booklet", "booklet layout", "landscape"],
  },
  {
    id: "tch-fees",
    title: "ব্যাচভিত্তিক মাসিক বেতন ও রিসিট মেকার",
    shortLabel: "ব্যাচ বেতন ও রিসিট",
    subtitle: "বকেয়া বেতন তালিকা ও ১ ক্লিকে প্রিন্ট/WhatsApp রিসিট",
    categoryLabel: "টিচার পোর্টাল",
    href: "/teacher/fees",
    badge: "NEW",
    scope: "TEACHER",
    aliases: [
      "ব্যাচ বেতন",
      "বেতন ও রিসিট",
      "মাসিক বেতন",
      "বকেয়া তালিকা",
      "মানি রিসিট",
      "রিসিট মেকার",
      "batch fee",
      "fee due",
      "money receipt",
      "teacher fees",
    ],
  },
  {
    id: "tch-account-profile",
    title: "শিক্ষক অ্যাকাউন্ট ও ছবি",
    shortLabel: "অ্যাকাউন্ট ও ছবি",
    subtitle: "প্রোফাইল তথ্য, নাম ও প্রোফাইল ছবি আপডেট",
    categoryLabel: "সেটিংস",
    href: "/teacher/account?tab=profile",
    scope: "TEACHER",
    aliases: ["অ্যাকাউন্ট ও ছবি", "আমার অ্যাকাউন্ট", "অ্যাকাউন্ট", "প্রোফাইল", "প্রোফাইল ছবি", "টিচার অ্যাকাউন্ট", "teacher account", "account", "profile"],
  },
  {
    id: "tch-account-password",
    title: "পাসওয়ার্ড পরিবর্তন (শিক্ষক)",
    shortLabel: "পাসওয়ার্ড পরিবর্তন",
    subtitle: "শিক্ষক অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করুন",
    categoryLabel: "সেটিংস",
    href: "/teacher/account?tab=password",
    scope: "TEACHER",
    aliases: ["পাসওয়ার্ড পরিবর্তন", "পাসওয়ার্ড", "পাসওয়ার্ড বদলাবো", "change password", "password"],
  },
  {
    id: "tch-account-2fa",
    title: "২FA নিরাপত্তা (শিক্ষক)",
    shortLabel: "২FA নিরাপত্তা",
    subtitle: "টু-ফ্যাক্টর অথেনটিকেশন ও অ্যাকাউন্ট নিরাপত্তা",
    categoryLabel: "সেটিংস",
    href: "/teacher/account?tab=2fa",
    scope: "TEACHER",
    aliases: ["২এফএ নিরাপত্তা", "২FA নিরাপত্তা", "টু এফ এ", "টু ফ্যাক্টর", "নিরাপত্তা সেটিংস", "2fa", "two factor", "security"],
  },
  {
    id: "tch-account-institution",
    title: "প্রতিষ্ঠান ও প্ল্যান সেটিংস",
    shortLabel: "প্রতিষ্ঠান ও প্ল্যান",
    subtitle: "প্রতিষ্ঠানের নাম, সাবস্ক্রিপশন ও প্ল্যান তথ্য",
    categoryLabel: "সেটিংস",
    href: "/teacher/account?tab=institution",
    scope: "TEACHER",
    aliases: ["প্রতিষ্ঠান ও প্ল্যান", "ইনস্টিটিউট সেটিংস", "প্ল্যান সেটিংস", "institution settings", "plan settings"],
  },
  {
    id: "tch-feedback",
    title: "মতামত ও পরামর্শ",
    shortLabel: "মতামত",
    subtitle: "শিক্ষক প্যানেল সম্পর্কে আপনার মূল্যবান মতামত দিন",
    categoryLabel: "হেল্প লাইন",
    href: "/contact-us?tab=feedback",
    scope: "TEACHER",
    aliases: ["মতামত", "পরামর্শ", "ফিডব্যাক", "feedback"],
  },
];

export const ADMIN_NAV_TARGETS: VoiceNavTarget[] = [
  {
    id: "adm-dashboard",
    title: "অ্যাডমিন ড্যাশবোর্ড ওভারভিউ",
    shortLabel: "অ্যাডমিন ড্যাশবোর্ড",
    subtitle: "সার্বিক পরিসংখ্যান, আয় ও সাম্প্রতিক লেনদেন",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=dashboard",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["অ্যাডমিন প্যানেল", "অ্যাডমিন ড্যাশবোর্ড", "ড্যাশবোর্ড ওভারভিউ", "অ্যাডমিন হোম", "সামারি রিপোর্ট", "admin", "admin panel", "admin dashboard"],
  },
  {
    id: "adm-users",
    title: "ইউজার ও ২FA ম্যানেজমেন্ট",
    shortLabel: "Users & 2FA",
    subtitle: "সকল ইউজার রোল ও নিরাপত্তা নিয়ন্ত্রণ",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=users",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["ইউজার ম্যানেজমেন্ট", "ইউজার লিস্ট", "টু এফ এ", "২এফএ", "ইউজার রোল", "এডমিন ইউজার", "users", "2fa", "user management", "roles"],
  },
  {
    id: "adm-teachers",
    title: "শিক্ষক ও প্রতিষ্ঠান ম্যানেজমেন্ট",
    shortLabel: "শিক্ষক ম্যানেজমেন্ট",
    subtitle: "শিক্ষক অনুমোদন ও সাবস্ক্রিপশন নিয়ন্ত্রণ",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=teachers",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["শিক্ষক ম্যানেজমেন্ট", "শিক্ষক অনুমোদন", "প্রতিষ্ঠান প্যানেল", "টিচার লিস্ট", "অ্যাডমিন টিচার", "manage teachers", "teacher approval"],
  },
  {
    id: "adm-courses",
    title: "কোর্স ও ব্যাচ ম্যানেজমেন্ট",
    shortLabel: "কোর্স ম্যানেজমেন্ট",
    subtitle: "নতুন কোর্স যোগ, ফি ও স্ট্যাটাস আপডেট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=courses",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["কোর্স ম্যানেজমেন্ট", "কোর্স আপলোড", "নতুন কোর্স যোগ", "কোর্স এডিট", "manage courses", "add course"],
  },
  {
    id: "adm-students",
    title: "শিক্ষার্থী তালিকা ও ভর্তি নিয়ন্ত্রণ",
    shortLabel: "শিক্ষার্থী তালিকা",
    subtitle: "ভর্তি তথ্য, রোল নম্বর ও শিক্ষার্থী তালিকা",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=students",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["শিক্ষার্থী তালিকা", "ভর্তি তালিকা", "স্টুডেন্ট লিস্ট", "ছাত্র তালিকা", "নতুন ভর্তি যোগ", "student list", "manage students", "admissions"],
  },
  {
    id: "adm-attendance",
    title: "দৈনিক হাজিরা শিট (অ্যাডমিন)",
    shortLabel: "হাজিরা শিট",
    subtitle: "শ্রেণিভিত্তিক দৈনিক উপস্থিতি গ্রহণ ও শিট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=attendance",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["দৈনিক হাজিরা", "হাজিরা শিট", "হাজিরা নেবো", "উপস্থিতি শিট", "হাজিরা", "daily attendance", "attendance sheet"],
  },
  {
    id: "adm-subjects",
    title: "বিষয় ও NCTB বই (৪র্থ-১২শ)",
    shortLabel: "বই ও বিষয়",
    subtitle: "শ্রেণিভিত্তিক বিষয়, অধ্যায় ও NCTB বই ব্যবস্থাপনা",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=subjects",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["বিষয় ও বই", "বই ও বিষয়", "এনসিটিবি বই", "সাবজেক্ট ম্যানেজমেন্ট", "পাঠ্যবই", "subjects", "nctb books", "manage subjects"],
  },
  {
    id: "adm-add-result",
    title: "রেজাল্ট আপলোড (অ্যাডমিন)",
    shortLabel: "রেজাল্ট আপলোড",
    subtitle: "পরীক্ষার মার্কশিট, GPA ও ফলাফল আপলোড",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=addResult",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["রেজাল্ট আপলোড", "রেজাল্ট যোগ", "নম্বর আপলোড", "মার্কশিট আপলোড", "ফলাফল আপলোড", "add result", "upload result"],
  },
  {
    id: "adm-mcq-quiz",
    title: "অনলাইন কুইজ টেস্ট ম্যানেজমেন্ট",
    shortLabel: "কুইজ ম্যানেজমেন্ট",
    subtitle: "কুইজ প্রশ্ন সেট, প্যাকেজ ও ফলাফল নিয়ন্ত্রণ",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=mcqQuiz",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["কুইজ ম্যানেজমেন্ট", "অনলাইন কুইজ টেস্ট", "কুইজ যোগ", "এমসিকিউ আপলোড", "mcq quiz", "manage quiz"],
  },
  {
    id: "adm-add-pdf",
    title: "পিডিএফ শিট আপলোড ও কার্ড",
    shortLabel: "পিডিএফ আপলোড",
    subtitle: "নতুন পিডিএফ হ্যান্ডনোট যোগ ও মূল্য নির্ধারণ",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=addPdf",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["পিডিএফ আপলোড", "শিট আপলোড", "পিডিএফ শিট ও কার্ড", "নতুন পিডিএফ যোগ", "পিডিএফ যোগ", "add pdf", "upload pdf"],
  },
  {
    id: "adm-purchases",
    title: "শিট পেমেন্ট যাচাই (অর্ডার)",
    shortLabel: "শিট পেমেন্ট",
    subtitle: "পিডিএফ ও কুইজ ক্রয়ের বিকাশ/নগদ ট্রানজেকশন অনুমোদন",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=purchases",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["শিট পেমেন্ট", "শিট পেমেন্ট যাচাই", "পেমেন্ট যাচাই", "অর্ডার যাচাই", "বিকাশ যাচাই", "পেন্ডিং অর্ডার", "purchases", "verify payment", "orders"],
  },
  {
    id: "adm-coaching-fees",
    title: "কোচিং মাসিক ফি যাচাই (অ্যাডমিন)",
    shortLabel: "কোচিং ফি প্যানেল",
    subtitle: "শিক্ষার্থীদের মাসিক বেতন রশিদ, বকেয়া ও অনুমোদন",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=coachingFees",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["কোচিং মাসিক ফি", "কোচিং ফি যাচাই", "মাসিক বেতন হিসাব", "মাসিক বেতন", "বেতন যাচাই", "বকেয়া বেতন", "মানি রসিদ", "রসিদ মেকার", "কোচিং ফি", "coaching fees", "monthly fees", "fee due", "money receipt"],
  },
  {
    id: "adm-sms",
    title: "বাল্ক এসএমএস সেন্টার",
    shortLabel: "এসএমএস সেন্টার",
    subtitle: "শিক্ষার্থী ও অভিভাবকদের মোবাইলে এসএমএস প্রেরণ",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=sms",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["বাল্ক এসএমএস", "এসএমএস সেন্টার", "এসএমএস", "মেসেজ পাঠাবো", "খুদেবার্তা", "sms", "bulk sms", "sms center"],
  },
  {
    id: "adm-live-chat",
    title: "লাইভ চ্যাট ও AI কন্ট্রোল",
    shortLabel: "Live Chat & AI",
    subtitle: "ভিজিটর চ্যাট উত্তর ও Nova AI Brain সেটিংস",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=liveChat",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["লাইভ চ্যাট", "লাইভ চ্যাট ও এআই", "নোভা এআই সেটিংস", "এআই ব্রেইন", "চ্যাট ইনবক্স", "live chat", "ai brain", "chat manager"],
  },
  {
    id: "adm-content-analytics",
    title: "কনটেন্ট ও সার্চ অ্যানালিটিক্স",
    shortLabel: "সার্চ অ্যানালিটিক্স",
    subtitle: "সাইট সার্চ ও AI চ্যাটে বেশি খোঁজা বিষয়ের রিপোর্ট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=contentAnalytics",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["কনটেন্ট অ্যানালিটিক্স", "সার্চ অ্যানালিটিক্স", "সার্চ রিপোর্ট", "content analytics", "search analytics"],
  },
  {
    id: "adm-reminders",
    title: "অটো ট্রায়াল ও ডিউ রিমাইন্ডার",
    shortLabel: "অটো রিমাইন্ডার",
    subtitle: "শিক্ষকের ট্রায়াল ও শিক্ষার্থীর বকেয়া ইমেইল অ্যালার্ট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=reminders",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["অটো রিমাইন্ডার", "ডিউ রিমাইন্ডার", "ট্রায়াল রিমাইন্ডার", "বকেয়া অ্যালার্ট", "reminders", "due alert"],
  },
  {
    id: "adm-inquiries",
    title: "ইনকোয়ারি, ইনবক্স ও পাঠানো ইমেইল",
    shortLabel: "ইনকোয়ারি ও ইমেইল",
    subtitle: "নীলফামারী ক্যাডেট একাডেমি ইনবক্স, পাঠানো ইমেইল ও যোগাযোগ মেসেজসমূহ",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=inquiries",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["ইনকোয়ারি", "ইনকোয়ারি ইনবক্স", "ইনকোয়ারি ও যোগাযোগ", "ইমেইল ইনবক্স", "পাঠানো ইমেইল", "ইমেইল", "নীলফামারী ক্যাডেট একাডেমি ইমেইল", "ইমেইল ডিলিট", "কন্টাক্ট মেসেজ", "জিজ্ঞাসা মেসেজ", "inquiries", "inquiry", "inbox", "sent email", "email"],
  },
  {
    id: "adm-visitors",
    title: "ভিজিটর ও IP ট্র্যাক",
    shortLabel: "Visitors & IP",
    subtitle: "লাইভ অনলাইন ভিজিটর, লোকেশন ও ডিভাইস ট্র্যাকিং",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=visitors",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["ভিজিটর ট্র্যাক", "ভিজিটর ও আইপি", "আইপি ট্র্যাক", "কে অনলাইনে আছে", "ভিজিটর", "visitors", "ip track", "live visitors"],
  },
  {
    id: "adm-banners",
    title: "হিরো ব্যানার স্লাইডার",
    shortLabel: "ব্যানার স্লাইডার",
    subtitle: "হোমপেজের প্রধান স্লাইডার ব্যানার পরিবর্তন",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=banners",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["হিরো ব্যানার", "ব্যানার স্লাইডার", "ব্যানার", "স্লাইডার", "banners", "hero slider"],
  },
  {
    id: "adm-notices",
    title: "নোটিশ আপলোড ও ম্যানেজমেন্ট",
    shortLabel: "নোটিশ ম্যানেজমেন্ট",
    subtitle: "নতুন নোটিশ প্রকাশ ও এডিট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=notices",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["নোটিশ আপলোড", "নোটিশ ম্যানেজমেন্ট", "নতুন নোটিশ যোগ", "manage notices", "add notice"],
  },
  {
    id: "adm-gallery",
    title: "গ্যালারি ছবি আপলোড",
    shortLabel: "গ্যালারি ম্যানেজমেন্ট",
    subtitle: "ফটো গ্যালারিতে নতুন ছবি যোগ ও মুছুন",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=gallery",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["গ্যালারি আপলোড", "গ্যালারি ম্যানেজমেন্ট", "ছবি আপলোড", "manage gallery", "upload photo"],
  },
  {
    id: "adm-achievers",
    title: "আমাদের সাফল্য গাঁথা ম্যানেজমেন্ট",
    shortLabel: "সাফল্য গাঁথা",
    subtitle: "কৃতি শিক্ষার্থী ও টপারদের তথ্য যোগ",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=achievers",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["সাফল্য গাঁথা", "সাফল্য", "কৃতি শিক্ষার্থী", "টপার যোগ", "achievers", "toppers"],
  },
  {
    id: "adm-appearance",
    title: "থিম ও ফন্ট স্টুডিও",
    shortLabel: "থিম ও ফন্ট",
    subtitle: "ওয়েবসাইটের কালার থিম ও বাংলা ফন্ট কাস্টমাইজেশন",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/admin?tab=appearance",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["থিম ও ফন্ট", "থিম স্টুডিও", "ফন্ট স্টুডিও", "কালার পরিবর্তন", "ফন্ট পরিবর্তন", "থিম", "appearance", "theme studio", "font studio"],
  },
  {
    id: "adm-settings",
    title: "অ্যাডমিন প্রোফাইল ও সাইট সেটিংস",
    shortLabel: "সাইট সেটিংস",
    subtitle: "ল্যান্ডিং পেজ টেক্সট, প্রোফাইল ও পাসওয়ার্ড সেটিংস",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/dashboard?tab=settings",
    badge: "Admin",
    scope: "ADMIN",
    aliases: ["সাইট সেটিংস", "অ্যাডমিন সেটিংস", "প্রোফাইল ও সেটিংস", "ল্যান্ডিং পেজ এডিট", "সেটিংস", "admin settings", "site settings"],
  },
  {
    id: "adm-id-cards",
    title: "আইডি কার্ড স্টুডিও (১৪ ডিজাইন)",
    shortLabel: "আইডি কার্ড স্টুডিও",
    subtitle: "শিক্ষার্থী ও শিক্ষকের বারকোড/QR আইডি কার্ড ডিজাইন ও ব্যাচ প্রিন্ট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/dashboard?tab=schoolIdCards",
    badge: "Studio",
    scope: "ADMIN",
    aliases: ["আইডি কার্ড", "আইডি কার্ড স্টুডিও", "বারকোড কার্ড", "id card", "id card studio"],
  },
  {
    id: "adm-tc-testimonial",
    title: "ছাড়পত্র (TC) ও প্রশংসাপত্র স্টুডিও",
    shortLabel: "TC ও প্রশংসাপত্র",
    subtitle: "৮টি টেমপ্লেট, বারকোড ও QR ভেরিফিকেশনসহ TC ও প্রশংসাপত্র প্রিন্ট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/dashboard?tab=tcTestimonial",
    badge: "Studio",
    scope: "ADMIN",
    aliases: ["টিসি", "ছাড়পত্র", "প্রশংসাপত্র", "tc", "transfer certificate", "testimonial"],
  },
  {
    id: "adm-certificates",
    title: "সনদপত্র স্টুডিও (৫ ধরন)",
    shortLabel: "সনদপত্র স্টুডিও",
    subtitle: "কৃতিত্ব, অংশগ্রহণ, অধ্যয়ন, চারিত্রিক সনদ ও প্রত্যয়নপত্র",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/dashboard?tab=schoolCertificates",
    badge: "Studio",
    scope: "ADMIN",
    aliases: ["সনদপত্র", "সনদ", "কৃতিত্ব সনদ", "অধ্যয়ন সনদ", "প্রত্যয়নপত্র", "certificate studio"],
  },
  {
    id: "adm-school-students",
    title: "শিক্ষার্থী তালিকা ও ক্লাস প্রমোশন",
    shortLabel: "শিক্ষার্থী তালিকা",
    subtitle: "প্লে–১০ম শ্রেণির শিক্ষার্থী নিবন্ধন, প্রমোশন ও CSV ইমপোর্ট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/dashboard?tab=schoolStudents",
    badge: "ERP",
    scope: "ADMIN",
    aliases: ["স্কুল শিক্ষার্থী", "ক্লাস প্রমোশন", "অটো রোল", "school students", "promotion"],
  },
  {
    id: "adm-school-teachers",
    title: "শিক্ষক তালিকা, হাজিরা ও বেতন",
    shortLabel: "শিক্ষক ও পে-রোল",
    subtitle: "বিষয়ভিত্তিক স্যার-ম্যাডাম, হাজিরা, ছুটি ও পে-স্লিপ",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/dashboard?tab=schoolTeachers",
    badge: "HR",
    scope: "ADMIN",
    aliases: ["স্কুল শিক্ষক", "শিক্ষক তালিকা", "স্যার ও ম্যাডাম", "পে স্লিপ", "শিক্ষক বেতন", "teacher payroll"],
  },
  {
    id: "adm-school-fees",
    title: "স্কুল ফি আদায় ও বকেয়ার তালিকা",
    shortLabel: "ফি ও বকেয়া",
    subtitle: "মাসিক বেতন, ২-কপি মানি রিসিট ও বকেয়ার তালিকা প্রিন্ট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/dashboard?tab=schoolFees",
    badge: "Accounts",
    scope: "ADMIN",
    aliases: ["স্কুল ফি", "ফি আদায়", "বকেয়ার তালিকা", "মানি রিসিট", "school fees", "due list"],
  },
  {
    id: "adm-school-exams",
    title: "পরীক্ষা, সিট প্ল্যান, অ্যাডমিট ও মেধাতালিকা",
    shortLabel: "পরীক্ষা ও ফলাফল",
    subtitle: "পরীক্ষা সেটআপ, সিট প্ল্যান, ২-আপ অ্যাডমিট ও মার্কশিট",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/dashboard?tab=schoolExams",
    badge: "Exam",
    scope: "ADMIN",
    aliases: ["স্কুল পরীক্ষা", "সিট প্ল্যান", "অ্যাডমিট কার্ড", "মেধাতালিকা", "seat plan", "admit card"],
  },
  {
    id: "adm-admission",
    title: "অনলাইন ভর্তি ব্যবস্থাপনা",
    shortLabel: "অনলাইন ভর্তি",
    subtitle: "ভর্তি আবেদন যাচাই, পেমেন্ট অনুমোদন ও প্রবেশপত্র",
    categoryLabel: "অ্যাডমিন প্যানেল",
    href: "/dashboard?tab=schoolAdmission",
    badge: "ERP",
    scope: "ADMIN",
    aliases: ["অনলাইন ভর্তি", "ভর্তি আবেদন", "ভর্তি ব্যবস্থাপনা", "online admission"],
  },
];

const VOICE_FILLER_WORDS = [
  "নিয়ে যাও",
  "নিয়ে যান",
  "ওপেন করো",
  "বের করো",
  "যেতে চাই",
  "দয়া করে",
  "দেখতে চাই",
  "take me to",
  "go to",
  "আমাকে",
  "একটু",
  "প্লিজ",
  "চলো",
  "যাবো",
  "যাব",
  "ওপেন",
  "খোলো",
  "খুলো",
  "দেখাও",
  "দেখবো",
  "ট্যাবে",
  "ট্যাব",
  "প্যানেলে",
  "সেকশনে",
  "সেকশন",
  "পেজে",
  "পেইজে",
  "পেজ",
  "পেইজ",
  "মেন্যুতে",
  "মেন্যু",
  "অপশনে",
  "অপশন",
  "যাও",
  "করো",
  "দিন",
  "দাও",
  "open",
  "goto",
  "show",
  "navigate",
  "tab",
  "page",
  "section",
  "menu",
  "please",
];

export function normalizeVoiceKey(str: string): string {
  return String(str || "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[.,?!।;:'"()[\]{}\-_/\\]+/g, " ")
    .replace(/য়/g, "য়")
    .replace(/ড়/g, "ড়")
    .replace(/ঢ়/g, "ঢ়")
    .replace(/ী/g, "ি")
    .replace(/ূ/g, "ু")
    .replace(/ণ/g, "ন")
    .replace(/[শষ]/g, "স")
    .replace(/[ড়ঢ়]/g, "র")
    .replace(/ঁ/g, "")
    .replace(/ং/g, "ঙ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripSpokenFillers(str: string): string {
  let out = ` ${String(str || "").toLowerCase()} `;
  for (const phrase of VOICE_FILLER_WORDS) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`(^|\\s)${escaped}(?=\\s|$)`, "gi"), " ");
  }
  return out.replace(/\s+/g, " ").trim();
}

export function diceSimilarity(a: string, b: string): number {
  const s1 = a.replace(/\s+/g, "");
  const s2 = b.replace(/\s+/g, "");
  if (!s1 || !s2) return 0;
  if (s1 === s2) return 1;
  if (s1.length < 2 || s2.length < 2) return 0;

  const bigrams = new Map<string, number>();
  for (let i = 0; i < s1.length - 1; i++) {
    const bg = s1.slice(i, i + 2);
    bigrams.set(bg, (bigrams.get(bg) || 0) + 1);
  }
  let hits = 0;
  for (let i = 0; i < s2.length - 1; i++) {
    const bg = s2.slice(i, i + 2);
    const count = bigrams.get(bg) || 0;
    if (count > 0) {
      bigrams.set(bg, count - 1);
      hits++;
    }
  }
  return (2 * hits) / (s1.length - 1 + (s2.length - 1));
}

export function getNavTargetsForRole(
  effectiveRole: string,
  isAuthenticated: boolean
): VoiceNavTarget[] {
  const role = String(effectiveRole || "").toUpperCase().trim();
  const list: VoiceNavTarget[] = [];

  if (role === "ADMIN") {
    list.push(...ADMIN_NAV_TARGETS);
    list.push(...TEACHER_NAV_TARGETS);
  } else if (role === "TEACHER") {
    list.push(...TEACHER_NAV_TARGETS);
  }

  for (const item of PUBLIC_AND_STUDENT_NAV_TARGETS) {
    if (
      !isAuthenticated &&
      item.scope === "STUDENT" &&
      item.href !== "/pay-fee"
    ) {
      continue;
    }
    list.push(item);
  }

  return list;
}

export function matchVoiceTarget<
  T extends {
    title: string;
    shortLabel?: string;
    aliases?: string[];
    keywords?: string;
    scope?: NavRoleScope;
  }
>(
  spokenRaw: string,
  targets: T[],
  preferredScope?: NavRoleScope
): { best: T | null; bestScore: number } {
  const rawNorm = normalizeVoiceKey(spokenRaw);
  const coreNorm = normalizeVoiceKey(stripSpokenFillers(spokenRaw));
  const queryForms = Array.from(new Set([coreNorm, rawNorm].filter(Boolean)));
  if (queryForms.length === 0) {
    return { best: null, bestScore: 0 };
  }

  let best: T | null = null;
  let bestScore = 0;

  for (const target of targets) {
    const candidates = [
      target.title,
      target.shortLabel || "",
      ...(target.aliases || []),
      ...(target.keywords ? target.keywords.split(/\s+/) : []),
    ].filter(Boolean);

    let maxScore = 0;
    for (const q of queryForms) {
      const qTokens = q.split(" ").filter((t) => t.length >= 2);
      for (const candRaw of candidates) {
        const cand = normalizeVoiceKey(candRaw);
        if (!cand) continue;

        if (q === cand) {
          maxScore = Math.max(maxScore, 112 + Math.min(cand.length, 22));
          continue;
        }
        if (cand.length >= 3 && q.includes(cand)) {
          maxScore = Math.max(maxScore, 78 + Math.min(cand.length * 2, 26));
        } else if (q.length >= 3 && cand.includes(q)) {
          maxScore = Math.max(maxScore, 72 + Math.min(q.length * 2, 22));
        }

        if (qTokens.length > 0) {
          const candTokens = cand.split(" ").filter((t) => t.length >= 2);
          let matchedTokens = 0;
          for (const qt of qTokens) {
            if (
              candTokens.some(
                (ct) =>
                  ct === qt ||
                  (qt.length >= 3 && (ct.includes(qt) || qt.includes(ct))) ||
                  diceSimilarity(qt, ct) >= 0.72
              )
            ) {
              matchedTokens++;
            }
          }
          if (matchedTokens > 0) {
            const ratio =
              matchedTokens / Math.max(qTokens.length, candTokens.length);
            maxScore = Math.max(maxScore, Math.round(44 + ratio * 42));
          }
        }

        const sim = diceSimilarity(q, cand);
        if (sim >= 0.58) {
          maxScore = Math.max(maxScore, Math.round(sim * 86));
        }
      }
    }

    // Slight role-affinity tie-breaker so Admin tabs win for Admin and Teacher pages win for Teacher on equal phrases
    if (maxScore >= 46 && preferredScope && target.scope === preferredScope) {
      maxScore += 4;
    }

    if (maxScore > bestScore) {
      bestScore = maxScore;
      best = target;
    }
  }

  return { best, bestScore };
}
