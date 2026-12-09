export interface MistakeItem {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  userAnswer: number;
  explanation?: string;
  subject: string;
  classGrade: number;
  createdAt: string;
  mastered?: boolean;
}

const STORAGE_KEY = "sn_mistake_notebook";

export function getMistakes(): MistakeItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMistakesToNotebook(items: Omit<MistakeItem, "createdAt">[]) {
  if (typeof window === "undefined" || items.length === 0) return;
  try {
    const existing = getMistakes();
    const now = new Date().toISOString();
    const map = new Map<string, MistakeItem>();
    for (const e of existing) {
      map.set(e.question.trim(), e);
    }
    for (const item of items) {
      const key = item.question.trim();
      if (!key) continue;
      map.set(key, {
        ...item,
        createdAt: now,
        mastered: false,
      });
    }
    const merged = Array.from(map.values()).slice(-120);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {}
}

export function markMistakeMastered(id: string) {
  if (typeof window === "undefined") return;
  try {
    const next = getMistakes().map((m) =>
      m.id === id ? { ...m, mastered: true } : m
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
}

export function removeMistake(id: string) {
  if (typeof window === "undefined") return;
  try {
    const next = getMistakes().filter((m) => m.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
}

export function clearMasteredMistakes() {
  if (typeof window === "undefined") return;
  try {
    const next = getMistakes().filter((m) => !m.mastered);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
}
