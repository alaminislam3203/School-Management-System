import fs from 'fs';
import path from 'path';
import { getDbSetting, setDbSetting } from './dbSettings';

export interface StudentProfileExtra {
  fatherName?: string;
  motherName?: string;
  schoolName?: string;
  dateOfBirth?: string;
  religion?: 'ইসলাম' | 'হিন্দু' | string;
  fourthSubject?: 'উচ্চতর গণিত' | 'কৃষিশিক্ষা' | 'গার্হস্থ্য বিজ্ঞান' | string;
  studentType?: 'coaching' | 'school' | string;
}

const PROFILES_PATH = path.join(process.cwd(), 'data', 'student_profiles.json');

// In-memory cache for ultra-fast sync access across requests
let cachedProfiles: Record<string, StudentProfileExtra> | null = null;

export async function getStudentProfilesFromDb(): Promise<Record<string, StudentProfileExtra>> {
  if (cachedProfiles && Object.keys(cachedProfiles).length > 0) {
    return cachedProfiles;
  }

  try {
    const dbData = await getDbSetting<Record<string, StudentProfileExtra> | null>('student_profiles', null);
    if (dbData && typeof dbData === 'object' && Object.keys(dbData).length > 0) {
      cachedProfiles = dbData;
      return dbData;
    }

    // Seed from local file
    const seed = readProfilesFile();
    if (Object.keys(seed).length > 0) {
      await setDbSetting('student_profiles', seed);
      cachedProfiles = seed;
      return seed;
    }
  } catch (err) {
    console.error('Error fetching student profiles from DB:', err);
  }

  const fallback = readProfilesFile();
  cachedProfiles = fallback;
  return fallback;
}

// Preload from DB on module initialization
try {
  getStudentProfilesFromDb().catch(() => {});
} catch {}

// Ensure nctb-mark-grading.png exists in public folder
try {
  const targetPath = path.join(process.cwd(), 'public', 'nctb-mark-grading.png');
  const sourcePath = 'C:\\Users\\AL AMIN\\.gemini\\antigravity\\brain\\ac40c9e4-9e84-4560-92b8-3fe0bb211df5\\.user_uploaded\\media_1794339585242_c5d7cc14.png';
  if (!fs.existsSync(targetPath) && fs.existsSync(sourcePath)) {
    fs.copyFileSync(sourcePath, targetPath);
  }
} catch {}

const BENGALI_FATHERS = [
  'মো: রফিকুল ইসলাম',
  'মো: শাহ আলম',
  'মো: আব্দুল মালেক',
  'মো: আনোয়ার হোসেন',
  'মো: নজরুল ইসলাম',
  'মো: গোলাম মোস্তফা',
  'মো: সিরাজুল ইসলাম',
  'মো: আবুল কাশেম',
  'মো: মোস্তাফিজুর রহমান',
  'মো: আমিনুর রশীদ',
];

const BENGALI_MOTHERS = [
  'মোসা: রোকেয়া বেগম',
  'মোসা: শাহানাজ বেগম',
  'মোসা: পারভীন আক্তার',
  'মোসা: নাছিমা খাতুন',
  'মোসা: ফরিদা ইয়াসমিন',
  'মোসা: রেহানা সুলতানা',
  'মোসা: মমতাজ বেগম',
  'মোসা: সালমা আক্তার',
  'মোসা: জাহানারা বেগম',
  'মোসা: রাশেদা পারভীন',
];

const UNIFIED_INSTITUTE_NAME = 'নীলফামারী ক্যাডেট একাডেমি';

const DEFAULT_SCHOOLS = [UNIFIED_INSTITUTE_NAME];

const LEGACY_DEFAULT_SCHOOLS = new Set([
  'নীলফামারী সরকারি উচ্চ বিদ্যালয়',
  'নীলফামারী সরকারি বালিকা উচ্চ বিদ্যালয়',
  'নীলফামারী মডেল হাই স্কুল',
  'কালেক্টরেট পাবলিক স্কুল ও কলেজ, নীলফামারী',
  'ছমির উদ্দিন মেমোরিয়াল কলেজ ও স্কুল',
]);

function readProfilesFile(): Record<string, StudentProfileExtra> {
  try {
    if (fs.existsSync(PROFILES_PATH)) {
      const raw = fs.readFileSync(PROFILES_PATH, 'utf-8');
      return JSON.parse(raw) || {};
    }
  } catch {}
  return {};
}

function writeProfilesFile(data: Record<string, StudentProfileExtra>) {
  try {
    const dir = path.dirname(PROFILES_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(PROFILES_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write student profiles file:', err);
  }
}

export function getStudentProfile(
  classGrade: number,
  rollNumber: number,
  email?: string
): Required<StudentProfileExtra> {
  const all = cachedProfiles || readProfilesFile();
  const key = `${classGrade}_${rollNumber}`;
  const emailKey = email ? email.toLowerCase().trim() : '';

  const matched = (emailKey && all[emailKey]) || all[key] || {};

  // Deterministic realistic birth year based on class:
  // Class 5 ~ 11 yrs (2015), Class 6 ~ 12 yrs (2014), ..., Class 10 ~ 16 yrs (2010)
  const birthYear = 2026 - (classGrade + 6);
  const birthDay = ((rollNumber * 7) % 28) + 1;
  const birthMonth = ((rollNumber * 3) % 12) + 1;
  const defaultDob = `${String(birthDay).padStart(2, '0')}/${String(birthMonth).padStart(2, '0')}/${birthYear}`;

  const defaultFather = BENGALI_FATHERS[(rollNumber - 1) % BENGALI_FATHERS.length];
  const defaultMother = BENGALI_MOTHERS[(rollNumber - 1) % BENGALI_MOTHERS.length];
  const defaultFourthSubject = classGrade >= 9 ? 'উচ্চতর গণিত' : '';

  const rawSchool = matched.schoolName?.trim() || '';
  const resolvedSchool =
    !rawSchool || LEGACY_DEFAULT_SCHOOLS.has(rawSchool)
      ? UNIFIED_INSTITUTE_NAME
      : rawSchool;

  return {
    fatherName: matched.fatherName?.trim() || defaultFather,
    motherName: matched.motherName?.trim() || defaultMother,
    schoolName: resolvedSchool,
    dateOfBirth: matched.dateOfBirth?.trim() || defaultDob,
    religion: matched.religion?.trim() || 'ইসলাম',
    fourthSubject: matched.fourthSubject?.trim() || defaultFourthSubject,
    studentType: matched.studentType || 'coaching',
  };
}

export function saveStudentProfile(
  classGrade: number,
  rollNumber: number,
  extra: StudentProfileExtra,
  email?: string
) {
  const all = { ...(cachedProfiles || readProfilesFile()) };
  const key = `${classGrade}_${rollNumber}`;
  const existing = all[key] || {};

  const updated: StudentProfileExtra = {
    ...existing,
    fatherName: extra.fatherName !== undefined ? extra.fatherName : existing.fatherName,
    motherName: extra.motherName !== undefined ? extra.motherName : existing.motherName,
    schoolName: extra.schoolName !== undefined ? extra.schoolName : existing.schoolName,
    dateOfBirth: extra.dateOfBirth !== undefined ? extra.dateOfBirth : existing.dateOfBirth,
    religion: extra.religion !== undefined ? extra.religion : existing.religion || 'ইসলাম',
    fourthSubject: extra.fourthSubject !== undefined ? extra.fourthSubject : existing.fourthSubject,
    studentType: extra.studentType !== undefined ? extra.studentType : existing.studentType || 'coaching',
  };

  all[key] = updated;
  if (email) {
    all[email.toLowerCase().trim()] = updated;
  }
  cachedProfiles = all;

  // Save to PostgreSQL Database
  setDbSetting('student_profiles', all).catch((err) => {
    console.error('Error saving student profile to DB:', err);
  });

  // Local file backup in dev
  try {
    writeProfilesFile(all);
  } catch {}

  return updated;
}

