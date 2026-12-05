export interface LandingStatItem {
  id: string;
  value: string | number;
  suffix?: string;
  label: string;
  description?: string;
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
}

export interface LandingContent {
  stats: LandingStatItem[];
  director: LandingDirectorInfo;
  whyUs: LandingWhyUsItem[];
  faqs: LandingFaqItem[];
  contact: LandingContactInfo;
}

export const DEFAULT_LANDING_CONTENT: LandingContent = {
  stats: [
    { id: 'stat-1', value: '১,৫০০+', label: 'সফল শিক্ষার্থী', icon: 'users' },
    { id: 'stat-2', value: '৯৮%', label: 'জিপিএ-৫ ও পাশের হার', icon: 'award' },
    { id: 'stat-3', value: '৫০+', label: 'এক্সক্লুসিভ শিট ও নোট', icon: 'book' },
    { id: 'stat-4', value: '৫,৭০০+', label: 'মডেল টেস্ট ও কুইজ', icon: 'clock' },
  ],
  director: {
    name: 'রবিউল ইসলাম',
    designation: 'পরিচালক, শিক্ষানোভা একাডেমি',
    quote: 'আমাদের লক্ষ্য শুধুমাত্র পরীক্ষায় ভালো ফলাফল নয়, বরং প্রতিটি শিক্ষার্থীর ভেতরে শেখার আনন্দ ও মানবিক মূল্যবোধ জাগ্রত করা।',
    message: 'শিক্ষানোভাতে আমরা প্রতিটি শিক্ষার্থীর মেধা ও দুর্বলতাকে আলাদাভাবে বিশ্লেষণ করে যত্ন নিয়ে থাকি। ৪র্থ থেকে দ্বাদশ শ্রেণির ভিত্তি মজবুত করার জন্য আমাদের রয়েছে বাস্তবসম্মত সিলেবাস, নিয়মিত মূল্যায়ন পরীক্ষা, আধুনিক ডিজিটাল উপস্থিতি এবং রঙিন হ্যান্ডনোট। অভিভাবক ও শিক্ষকদের সমন্বিত প্রচেষ্টাতেই গড়ে উঠবে আগামী দিনের সফল প্রজন্ম।',
    phone: '01712592519',
    email: 'robiulnil101@gmail.com',
  },
  whyUs: [
    {
      id: 'why-1',
      title: 'ডিজিটাল মূল্যায়ন ও মার্কশিট',
      description: 'প্রতিটি মডেল টেস্ট ও পরীক্ষার ফলাফল রোল নম্বর দিয়ে যেকোনো সময় ইনস্ট্যান্ট গ্রেডশিটসহ দেখার সুবিধা।',
      icon: 'chart',
    },
    {
      id: 'why-2',
      title: 'অধ্যায়ভিত্তিক রঙিন স্মার্ট শিট',
      description: 'কঠিন বিষয়গুলোকে সহজ ভাষায় রঙিন চিত্র ও ব্যাখ্যাসহ সাজানো এক্সক্লুসিভ হ্যান্ডনোট ও সাজেশন।',
      icon: 'book-sparkles',
    },
    {
      id: 'why-3',
      title: 'নিয়মিত উপস্থিতি ও নজরদারি',
      description: 'রোলভিত্তিক ডিজিটাল হাজিরা ট্র্যাকিং এবং অনুপস্থিত শিক্ষার্থীর জন্য তাৎক্ষণিক অভিভাবক যোগাযোগ।',
      icon: 'shield-check',
    },
    {
      id: 'why-4',
      title: 'মেধা তালিকা ও অনুপ্রেরণা',
      description: 'লাইভ লিডারবোর্ড, গোল্ড/সিলভার মেডেল ও বার্ষিক কৃতি শিক্ষার্থী সংবর্ধনা ও পুরস্কার।',
      icon: 'medal',
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'আমি কীভাবে ফ্রি এবং পেইড মডেল টেস্টে অংশ নিতে পারব?',
      answer: 'খুবই সহজ! আমাদের ওয়েবসাইটের "মডেল টেস্ট" পেজে গিয়ে আপনার শ্রেণি নির্বাচন করুন। ফ্রি মডেল টেস্টে যেকোনো শিক্ষার্থী এক ক্লিকেই অংশ নিতে পারে। আর প্রিমিয়াম বা ফুল কোর্স টেস্টের জন্য বিকাশ, নগদ, রকেট বা উপায়ে নির্ধারিত ফি পাঠিয়ে তাৎক্ষণিক টেস্ট আনলক করা যায়।',
    },
    {
      id: 'faq-2',
      question: 'পিডিএফ হ্যান্ডনোট বা শিট সংগ্রহ করার নিয়ম কী?',
      answer: '"হ্যান্ডনোট" পেজে গিয়ে আপনার ক্লাসের প্রয়োজনীয় শিট নির্বাচন করুন। ফ্রি শিটগুলো সরাসরি ডাউনলোড করা যাবে এবং পেইড শিটগুলোর জন্য পেমেন্ট করে TrxID সাবমিট করলেই ডাউনলোড বাটন সক্রিয় হয়ে যাবে।',
    },
    {
      id: 'faq-3',
      question: 'পেমেন্ট করার পর শিট বা মডেল টেস্ট কত দ্রুত আনলক হয়?',
      answer: 'TrxID সাবমিট করার সাথে সাথেই সিস্টেম স্বয়ংক্রিয়ভাবে ও অ্যাডমিন প্যানেল থেকে দ্রুত ভেরিফাই করে অনুমোদন দিয়ে দেয়। সাধারণত কয়েক মিনিটের মধ্যেই ডাউনলোড অপশন চালু হয়ে যায়।',
    },
    {
      id: 'faq-4',
      question: 'অনলাইন পরীক্ষা শেষে প্রতিটি প্রশ্নের সঠিক উত্তর ও ব্যাখ্যা কি দেখা যাবে?',
      answer: 'হ্যাঁ! পরীক্ষা সাবমিট করার সাথে সাথেই আপনার প্রাপ্ত নম্বর, শতাংশ, গ্রেড ও মেডেলের পাশাপাশি প্রতিটি প্রশ্নের সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা দেখতে পারবেন।',
    },
    {
      id: 'faq-5',
      question: 'অফলাইন ব্রাঞ্চের ক্লাসরুম কোথায় এবং ক্লাসের রুটিন কীভাবে জানব?',
      answer: 'আমাদের ক্লাসরুম ও ব্রাঞ্চে সরাসরি ভিজিট করতে পারেন। বিস্তারিত ক্লাসের সময়সূচী ও ব্যাচ টাইমিং জানতে আমাদের হেল্পলাইন ০১৭১২৫৯২৫১৯ নম্বরে কল বা হোয়াটসঅ্যাপ করুন।',
    },
    {
      id: 'faq-t1',
      question: 'শিক্ষক প্যানেলের ৩ মাসের (৯০ দিন) ফ্রি ট্রায়ালে কী কী পাওয়া যাবে?',
      answer: 'শিক্ষক হিসেবে রেজিস্ট্রেশন ও প্রতিষ্ঠানের তথ্য অনুমোদনের পর টানা ৯০ দিন সম্পূর্ণ বিনামূল্যে ১ ক্লিকে প্রশ্ন তৈরি (Question Studio), A4 OMR শিট জেনারেটর, ক্যামেরা OMR মূল্যায়ন, ক্লাসরুম স্মার্টবোর্ড, পার্সোনাল ডেটাবেজ এবং PDF Protect/Booklet টুলস ব্যবহার করতে পারবেন।',
    },
    {
      id: 'faq-t2',
      question: 'OMR খাতা কীভাবে মোবাইল ক্যামেরা বা ছবি আপলোড দিয়ে চেক করা যায়?',
      answer: 'টিচার প্যানেলের "OMR মূল্যায়ন" অপশনে গিয়ে পরীক্ষার সেট ও টোকেন নির্বাচন করুন, এরপর শিক্ষার্থীদের পূরণ করা OMR শিটটির ছবি তুলুন বা আপলোড করুন—সিস্টেম স্বয়ংক্রিয়ভাবে সঠিক ও ভুল উত্তর যাচাই করে তাৎক্ষণিক ফলাফল তৈরি করে দেবে।',
    },
    {
      id: 'faq-t3',
      question: 'আমি কি আমার নিজস্ব কোচিং বা স্কুলের নামে প্রশ্ন ও PDF-এ ওয়াটারমার্ক দিতে পারব?',
      answer: 'হ্যাঁ! "আমার প্রতিষ্ঠান" সেকশনে আপনার প্রতিষ্ঠানের নাম, ঠিকানা ও লোগো সেট করলে প্রতিটি প্রশ্নপত্র, OMR শিট এবং PDF Protect টুলের শিটে স্বয়ংক্রিয়ভাবে আপনার প্রতিষ্ঠানের ব্র্যান্ডিং ও ওয়াটারমার্ক যুক্ত হয়ে যাবে।',
    },
  ],
  contact: {
    helpline: '01712592519',
    whatsapp: '01712592519',
    email: 'robiulnil101@gmail.com',
    address: 'শিক্ষানোভা একাডেমি, প্রধান শাখা (৪র্থ-দ্বাদশ শ্রেণি বিশেষ কোচিং সেন্টার)',
    hours: 'শনিবার - বৃহস্পতিবার: সকাল ৮:০০ - রাত ৮:০০',
    mapUrl: 'https://maps.google.com',
  },
};

export function getStoredLandingContent(): LandingContent {
  if (typeof window === 'undefined') return DEFAULT_LANDING_CONTENT;
  try {
    const raw = localStorage.getItem('sn_landing_content_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          stats: Array.isArray(parsed.stats) ? parsed.stats : DEFAULT_LANDING_CONTENT.stats,
          director: { ...DEFAULT_LANDING_CONTENT.director, ...(parsed.director || {}) },
          whyUs: Array.isArray(parsed.whyUs) ? parsed.whyUs : DEFAULT_LANDING_CONTENT.whyUs,
          faqs: Array.isArray(parsed.faqs) ? parsed.faqs : DEFAULT_LANDING_CONTENT.faqs,
          contact: { ...DEFAULT_LANDING_CONTENT.contact, ...(parsed.contact || {}) },
        };
      }
    }
  } catch {}
  return DEFAULT_LANDING_CONTENT;
}

export function saveStoredLandingContent(content: LandingContent): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('sn_landing_content_v1', JSON.stringify(content));
  } catch {}
}

