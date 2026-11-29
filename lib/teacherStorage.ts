import { getDbSetting, setDbSetting } from './dbSettings';

export interface TeacherInstitution {
  id?: string;
  userId: string;
  teacherName: string;
  email: string;
  phone?: string;
  institutionName: string;
  institutionEnglishName?: string;
  institutionLogo?: string;
  division: string;
  district: string;
  upazila: string;
  address: string;
  officialPhone: string;
  helpline?: string;
  isApproved: boolean;
  trialStartDate: string; // ISO date string
  trialEndDate: string; // ISO date string (90 days from approval)
  subscriptionPlan: 'FREE_TRIAL' | 'MONTHLY' | 'YEARLY' | 'EXPIRED';
  createdAt: string;
  updatedAt: string;
}

export interface OmrSettings {
  institutionName: string;
  institutionEnglishName?: string;
  institutionAddress: string;
  institutionLogo?: string;
  fontSize: number;
  templateType: 'SIGNATURE' | 'STANDARD';
  themeColor: string; // hex
  headerSize: 'SMALL' | 'BIG';
  infoType: 'DIGITAL' | 'MANUAL';
  questionCount: 20 | 25 | 40 | 50 | 60 | 75 | 80 | 100;
  bubbleFormat: 'BANGLA' | 'ENGLISH';
  examTitle: string;
  classGrade?: string;
  subjectName?: string;
  timeMinutes?: number;
  totalMarks?: number;
}

export const DEFAULT_OMR_SETTINGS: OmrSettings = {
  institutionName: 'আদর্শ উচ্চ বিদ্যালয়',
  institutionEnglishName: 'Adarsha High School',
  institutionAddress: 'ঢাকা, বাংলাদেশ',
  fontSize: 14,
  templateType: 'SIGNATURE',
  themeColor: '#e11d48', // rose / red default
  headerSize: 'BIG',
  infoType: 'DIGITAL',
  questionCount: 100,
  bubbleFormat: 'BANGLA',
  examTitle: 'বহুনির্বাচনি অভীক্ষার উত্তরপত্র',
  timeMinutes: 60,
  totalMarks: 100,
};

export const OMR_THEME_COLORS = [
  { name: 'Red', hex: '#e11d48', bg: 'bg-[#e11d48]' },
  { name: 'Slate', hex: '#475569', bg: 'bg-[#475569]' },
  { name: 'Blue', hex: '#2563eb', bg: 'bg-[#2563eb]' },
  { name: 'Green', hex: '#16a34a', bg: 'bg-[#16a34a]' },
  { name: 'Purple', hex: '#9333ea', bg: 'bg-[#9333ea]' },
  { name: 'Orange', hex: '#ea580c', bg: 'bg-[#ea580c]' },
  { name: 'Cyan', hex: '#0891b2', bg: 'bg-[#0891b2]' },
  { name: 'Pink', hex: '#db2777', bg: 'bg-[#db2777]' },
  { name: 'Yellow', hex: '#ca8a04', bg: 'bg-[#ca8a04]' },
  { name: 'Lime', hex: '#65a30d', bg: 'bg-[#65a30d]' },
];

/**
 * Reads a teacher's institution profile from storage
 */
export async function getTeacherInstitution(userId: string): Promise<TeacherInstitution | null> {
  if (!userId) return null;
  const key = `teacher_inst_${userId}`;
  return await getDbSetting<TeacherInstitution | null>(key, null);
}

/**
 * Saves a teacher's institution profile into storage
 */
export async function saveTeacherInstitution(data: TeacherInstitution): Promise<boolean> {
  if (!data.userId) return false;
  const key = `teacher_inst_${data.userId}`;
  
  // Calculate trial dates if not set
  if (!data.trialStartDate) {
    const now = new Date();
    data.trialStartDate = now.toISOString();
    const expiry = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000); // 90 days (3 months)
    data.trialEndDate = expiry.toISOString();
  }
  
  data.updatedAt = new Date().toISOString();
  if (!data.createdAt) {
    data.createdAt = data.updatedAt;
  }
  
  // Save specific teacher
  const saved = await setDbSetting(key, data);
  
  // Also append to global list of teacher institutions for admin
  try {
    const list = await getAllTeacherInstitutions();
    const idx = list.findIndex((item) => item.userId === data.userId);
    if (idx >= 0) {
      list[idx] = data;
    } else {
      list.push(data);
    }
    await setDbSetting('all_teacher_institutions', list);
  } catch (err) {
    console.error('Error updating all_teacher_institutions:', err);
  }

  return saved;
}

/**
 * Reads all registered teacher institutions (for Admin Panel)
 */
export async function getAllTeacherInstitutions(): Promise<TeacherInstitution[]> {
  return await getDbSetting<TeacherInstitution[]>('all_teacher_institutions', []);
}

/**
 * Calculates remaining trial days
 */
export function getRemainingTrialDays(endDateStr?: string): number {
  if (!endDateStr) return 90;
  const end = new Date(endDateStr).getTime();
  const now = Date.now();
  const diff = end - now;
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
