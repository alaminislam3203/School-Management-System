import { getDbSetting, setDbSetting } from "@/lib/dbSettings";

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  reason: string;
  reasonLabel: string;
  userType: "student_parent" | "teacher_institute" | "other";
  message: string;
  source: "homepage" | "contact_page";
  status: "NEW" | "REPLIED" | "RESOLVED";
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
  ipAddress?: string;
}

const INQUIRIES_SETTING_KEY = "contact_inquiries_v1";
const MAX_STORED_INQUIRIES = 500;

export const CONTACT_REASON_LABELS: Record<string, string> = {
  admission: "ভর্তি ও কোচিং ব্যাচ",
  teacher_portal: "টিচার পোর্টাল ও ট্রায়াল",
  notes: "শিট ও হ্যান্ডনোট",
  results: "রেজাল্ট ও মার্কশিট",
  modeltest: "মডেল টেস্ট ও কুইজ",
  other: "অন্যান্য জিজ্ঞাসা",
};

export async function getAllInquiries(): Promise<ContactInquiry[]> {
  const list = await getDbSetting<ContactInquiry[]>(INQUIRIES_SETTING_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );
}

export async function saveAllInquiries(
  list: ContactInquiry[]
): Promise<boolean> {
  return setDbSetting(
    INQUIRIES_SETTING_KEY,
    list.slice(0, MAX_STORED_INQUIRIES)
  );
}

export async function addContactInquiry(
  item: Omit<ContactInquiry, "id" | "status" | "createdAt" | "reasonLabel">
): Promise<ContactInquiry> {
  const existing = await getAllInquiries();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const created: ContactInquiry = {
    ...item,
    id: `INQ-${Date.now().toString().slice(-6)}-${suffix}`,
    reasonLabel:
      CONTACT_REASON_LABELS[item.reason] ||
      CONTACT_REASON_LABELS.other,
    status: "NEW",
    createdAt: new Date().toISOString(),
  };
  await saveAllInquiries([created, ...existing]);
  return created;
}
