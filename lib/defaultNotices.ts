export interface NoticeCategoryItem {
  id: string;
  label: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  date: string;
  category: string;
  categoryLabel: string;
  targetClass: string;
  isPinned: boolean;
  summary: string;
  details: string;
  content?: string;
  attachmentUrl?: string;
  pdfUrl?: string;
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function extractDriveIdFromUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const matchD = trimmed.match(/\/(?:file\/)?d\/([a-zA-Z0-9_-]{15,})/);
  if (matchD?.[1]) return matchD[1];
  const matchId = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (matchId?.[1]) return matchId[1];
  return null;
}

export function getNoticePdfUrls(url?: string): {
  hasPdf: boolean;
  isDrive: boolean;
  previewUrl: string;
  downloadUrl: string;
} {
  const clean = (url || '').trim();
  if (!clean) {
    return { hasPdf: false, isDrive: false, previewUrl: '', downloadUrl: '' };
  }
  const driveId = extractDriveIdFromUrl(clean);
  if (driveId) {
    return {
      hasPdf: true,
      isDrive: true,
      previewUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${driveId}`,
    };
  }
  return {
    hasPdf: true,
    isDrive: false,
    previewUrl: clean,
    downloadUrl: clean,
  };
}

export function formatNoticeDate(dateStr?: string, createdAt?: string): string {
  if (dateStr && dateStr.trim()) return dateStr.trim();
  if (createdAt) {
    try {
      const d = new Date(createdAt);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('bn-BD', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        });
      }
    } catch {}
  }
  return new Date().toLocaleDateString('bn-BD', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export const CATEGORY_LABELS: Record<string, string> = {
  exam: 'পরীক্ষা ও ফলাফল',
  admission: 'ভর্তি বিজ্ঞপ্তি',
  routine: 'ক্লাস রুটিন',
  general: 'হ্যান্ডনোট ও সাধারণ',
};

export const DEFAULT_NOTICE_CATEGORIES: NoticeCategoryItem[] = [
  { id: 'exam', label: 'পরীক্ষা ও ফলাফল' },
  { id: 'admission', label: 'ভর্তি বিজ্ঞপ্তি' },
  { id: 'routine', label: 'ক্লাস রুটিন' },
  { id: 'general', label: 'হ্যান্ডনোট ও সাধারণ' },
];

export const DEFAULT_NOTICES: NoticeItem[] = [
  {
    id: 'notice-nca-admission-2026',
    title: '২০২৬ শিক্ষাবর্ষে প্লে থেকে দশম শ্রেণি পর্যন্ত নতুন ভর্তি চলছে',
    date: '২৩ ডিসেম্বর, ২০২৬',
    category: 'admission',
    categoryLabel: 'ভর্তি বিজ্ঞপ্তি',
    targetClass: 'সকল শ্রেণি',
    isPinned: true,
    summary:
      'নীলফামারী ক্যাডেট একাডেমিতে ২০২৬ শিক্ষাবর্ষে সীমিত আসনে অনলাইন ও অফলাইন ভর্তি আবেদন গ্রহণ করা হচ্ছে।',
    details:
      'নীলফামারী ক্যাডেট একাডেমিতে ২০২৬ শিক্ষাবর্ষে প্লে থেকে দশম শ্রেণি পর্যন্ত নতুন শিক্ষার্থী ভর্তি চলছে। আগ্রহী অভিভাবক ও শিক্ষার্থীরা ওয়েবসাইটের অনলাইন ভর্তি পোর্টাল (/admission) থেকে আবেদন করে ভর্তি ফি পরিশোধ ও প্রবেশপত্র সংগ্রহ করতে পারবেন। বিস্তারিত জানতে হেল্পলাইন ০১৭২৩৪৬৪১৭৩ নম্বরে যোগাযোগ করুন।',
    attachmentUrl: '',
  },
  {
    id: 'notice-nca-exam-routine-2026',
    title: 'সাপ্তাহিক ও মাসিক মডেল টেস্ট পরীক্ষার সময়সূচি প্রকাশ',
    date: '২০ ডিসেম্বর, ২০২৬',
    category: 'exam',
    categoryLabel: 'পরীক্ষা ও ফলাফল',
    targetClass: '৪র্থ - ১০ম শ্রেণি',
    isPinned: true,
    summary:
      'আগামী সপ্তাহ থেকে নিয়মিত শ্রেণিভিত্তিক মূল্যায়ন ও OMR মডেল টেস্ট পরীক্ষা অনুষ্ঠিত হবে।',
    details:
      'সকল শ্রেণির শিক্ষার্থীদের অবগতির জন্য জানানো যাচ্ছে যে, প্রতি বৃহস্পতিবার সকাল ৯:০০ ঘটিকায় সাপ্তাহিক মূল্যায়ন ও OMR ভিত্তিক মডেল টেস্ট অনুষ্ঠিত হবে। পরীক্ষার ফলাফল স্বয়ংক্রিয়ভাবে অভিভাবকের মোবাইলে SMS-এর মাধ্যমে পাঠানো হবে এবং ওয়েবসাইটের রেজাল্ট পোর্টালে পাওয়া যাবে।',
    attachmentUrl: '',
  },
  {
    id: 'notice-nca-idcard-2026',
    title: 'সকল শিক্ষার্থীর ডিজিটাল QR আইডি কার্ড ও অভিভাবক সমাবেশ সংক্রান্ত বিজ্ঞপ্তি',
    date: '১৫ ডিসেম্বর, ২০২৬',
    category: 'general',
    categoryLabel: 'সাধারণ বিজ্ঞপ্তি',
    targetClass: 'সকল শ্রেণি',
    isPinned: false,
    summary:
      'নিয়মিত উপস্থিতি ও নিরাপত্তা নিশ্চিত করতে সকল শিক্ষার্থীকে ডিজিটাল QR আইডি কার্ড সাথে রাখার নির্দেশ দেওয়া হলো।',
    details:
      'নীলফামারী ক্যাডেট একাডেমির সকল শিক্ষার্থীকে শ্রেণিকক্ষে প্রবেশের সময় ডিজিটাল QR আইডি কার্ড প্রদর্শন করতে হবে। যেসব শিক্ষার্থীর আইডি কার্ড এখনো সংগ্রহ করা হয়নি, তারা স্টুডেন্ট পোর্টাল (/student/school-card) অথবা অফিস কক্ষ থেকে সংগ্রহ করতে পারবে।',
    attachmentUrl: '',
  },
  {
    id: 'notice-nca-routine-2026',
    title: 'শীতকালীন নতুন ক্লাস রুটিন ও বিশেষ রিভিশন ক্লাস শুরু',
    date: '১০ ডিসেম্বর, ২০২৬',
    category: 'routine',
    categoryLabel: 'ক্লাস রুটিন',
    targetClass: 'সকল শ্রেণি',
    isPinned: false,
    summary:
      'শীতকালীন সময়সূচি অনুযায়ী সকাল ৮:৩০ মিনিট থেকে নিয়মিত শ্রেণি কার্যক্রম পরিচালিত হবে।',
    details:
      'আগামী শনিবার থেকে শীতকালীন নতুন রুটিন অনুযায়ী সকাল ৮:৩০ ঘটিকা থেকে বিকাল ২:০০ ঘটিকা পর্যন্ত নিয়মিত শ্রেণি ও বিশেষ রিভিশন ক্লাস পরিচালিত হবে। সকল শিক্ষার্থীকে যথাসময়ে নির্ধারিত ইউনিফর্ম পরিধান করে উপস্থিত থাকার জন্য নির্দেশ দেওয়া হলো।',
    attachmentUrl: '',
  },
];

