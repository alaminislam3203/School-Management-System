import { getDbSetting, setDbSetting } from "@/lib/dbSettings";

export interface TeacherAffiliateProfile {
  userId: string;
  teacherName: string;
  referralCode: string;
  commissionRate: number;
  referralsCount: number;
  totalEarned: number;
  pendingPayout: number;
  status: "active" | "paused";
  joinedAt: string;
}

const AFFILIATES_KEY = "teacher_affiliates_v1";

export async function getAllAffiliates(): Promise<TeacherAffiliateProfile[]> {
  const list = await getDbSetting<TeacherAffiliateProfile[]>(
    AFFILIATES_KEY,
    []
  );
  return Array.isArray(list) ? list : [];
}

export async function getAffiliateByUserId(
  userId: string
): Promise<TeacherAffiliateProfile | null> {
  if (!userId) return null;
  const list = await getAllAffiliates();
  return list.find((a) => a.userId === userId) || null;
}

function generateReferralCode(name: string, userId: string): string {
  const clean = name
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 4);
  const prefix = clean.length >= 2 ? clean : "SN";
  const tail = userId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(-4);
  const rand = Math.floor(100 + Math.random() * 900);
  return `SN-${prefix}-${tail || rand}`;
}

export async function activateAffiliateForTeacher(params: {
  userId: string;
  teacherName: string;
}): Promise<TeacherAffiliateProfile> {
  const list = await getAllAffiliates();
  const existing = list.find((a) => a.userId === params.userId);
  if (existing) return existing;

  const created: TeacherAffiliateProfile = {
    userId: params.userId,
    teacherName: params.teacherName || "শিক্ষক",
    referralCode: generateReferralCode(params.teacherName || "", params.userId),
    commissionRate: 20,
    referralsCount: 0,
    totalEarned: 0,
    pendingPayout: 0,
    status: "active",
    joinedAt: new Date().toISOString(),
  };

  await setDbSetting(AFFILIATES_KEY, [created, ...list]);
  return created;
}
