export interface AchieverItem {
  id: string;
  name: string;
  classGrade: number; // 4 to 12 (Class 4 to Class 12)
  classLabel: string;
  achievement: string;
  institution: string;
  photoUrl: string;
  badge?: string;
  year?: string;
}

export const DEFAULT_ACHIEVERS: AchieverItem[] = [];
