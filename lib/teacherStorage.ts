import { getDbSetting, setDbSetting } from './dbSettings';
import {
  TeacherInstitution,
  OmrSettings,
  DEFAULT_OMR_SETTINGS,
  OMR_THEME_COLORS,
  getRemainingTrialDays,
} from './teacherTypes';

export * from './teacherTypes';

/**
 * Reads a teacher's institution profile from storage (Server Only)
 */
export async function getTeacherInstitution(userId: string): Promise<TeacherInstitution | null> {
  if (!userId) return null;
  const key = `teacher_inst_${userId}`;
  return await getDbSetting<TeacherInstitution | null>(key, null);
}

/**
 * Saves a teacher's institution profile into storage (Server Only)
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
 * Reads all registered teacher institutions (for Admin Panel, Server Only)
 */
export async function getAllTeacherInstitutions(): Promise<TeacherInstitution[]> {
  return await getDbSetting<TeacherInstitution[]>('all_teacher_institutions', []);
}
