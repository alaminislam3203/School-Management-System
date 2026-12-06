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
  { name: 'Green', hex: '#facc15', bg: 'bg-[#facc15]' },
  { name: 'Purple', hex: '#9333ea', bg: 'bg-[#9333ea]' },
  { name: 'Orange', hex: '#ea580c', bg: 'bg-[#ea580c]' },
  { name: 'Cyan', hex: '#0891b2', bg: 'bg-[#0891b2]' },
  { name: 'Pink', hex: '#db2777', bg: 'bg-[#db2777]' },
  { name: 'Yellow', hex: '#ca8a04', bg: 'bg-[#ca8a04]' },
  { name: 'Lime', hex: '#65a30d', bg: 'bg-[#65a30d]' },
];

/**
 * Calculates remaining trial days (pure function, safe for client)
 */
export function getRemainingTrialDays(endDateStr?: string): number {
  if (!endDateStr) return 90;
  const end = new Date(endDateStr).getTime();
  const now = Date.now();
  const diff = end - now;
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export type RoutineType = "EXAM" | "CLASS";
export type RoutineOrientation = "PORTRAIT" | "LANDSCAPE";

export interface RoutineExamRow {
  id: string;
  date: string; // YYYY-MM-DD or custom text
  dayName: string;
  timeSlot: string;
  className: string;
  subjectName: string;
  subjectCode?: string;
  note?: string;
}

export interface RoutineClassPeriod {
  id: string;
  label: string;
  timeRange: string;
  isBreak?: boolean;
}

export interface RoutineClassCell {
  subject: string;
  teacher?: string;
  roomOrClass?: string;
}

export interface TeacherRoutine {
  id: string;
  routineType: RoutineType;
  title: string;
  subtitle?: string;
  classLabel?: string;
  institutionName: string;
  institutionAddress: string;
  institutionLogo?: string;
  themeColor: string;
  orientation: RoutineOrientation;
  watermarkText?: string;
  showDateColumn?: boolean;
  showCodeColumn?: boolean;
  examRows: RoutineExamRow[];
  classDays: string[];
  classPeriods: RoutineClassPeriod[];
  // Key format: `${day}::${periodId}`
  classGrid: Record<string, RoutineClassCell>;
  instructions: string[];
  leftSignatureLabel: string;
  rightSignatureLabel: string;
  createdAt: string;
  updatedAt: string;
}
