export interface NoticeItem {
  id: string;
  title: string;
  date: string;
  category: 'exam' | 'routine' | 'admission' | 'general';
  categoryLabel: string;
  targetClass: string;
  isPinned: boolean;
  summary: string;
  details: string;
  content?: string;
  attachmentUrl?: string;
  createdAt?: string;
  updatedAt?: string;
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

export const CATEGORY_LABELS: Record<NoticeItem['category'], string> = {
  exam: 'পরীক্ষা ও ফলাফল',
  admission: 'ভর্তি বিজ্ঞপ্তি',
  routine: 'ক্লাস রুটিন',
  general: 'হ্যান্ডনোট ও সাধারণ',
};

export const DEFAULT_NOTICES: NoticeItem[] = [];

