import fs from "fs";
import path from "path";

export interface CreativeSubQuestion {
  label: string;
  text: string;
  marks?: number;
}

export interface CreativeOrShortQuestion {
  id: string;
  questionType: "MCQ" | "CREATIVE" | "SHORT" | "OTHER";
  classGrade: number;
  subject: string;
  chapter: string;
  section?: string;
  boardInfo?: string;
  marks?: number;
  context?: string;
  q: string;
  options: string[];
  ans: number;
  imageUrl?: string;
  subQuestions?: CreativeSubQuestion[];
  explanation?: string;
  isCustom?: boolean;
}

export function isMathSubjectName(subjectName: string = ""): boolean {
  const s = subjectName.toLowerCase();
  return s.includes("গণিত") || s.includes("math");
}

export function normalizeQuestionRecord(
  raw: any,
  idx: number,
  defaults?: {
    classGrade?: number;
    subject?: string;
    chapter?: string;
  }
): CreativeOrShortQuestion | null {
  if (!raw || typeof raw !== "object") return null;

  const subject = String(raw.subject || defaults?.subject || "সাধারণ").trim();
  const classGrade = Number(raw.classGrade || defaults?.classGrade || 10);
  const chapter = String(raw.chapter || defaults?.chapter || subject).trim();
  const section = raw.section ? String(raw.section).trim() : undefined;

  const rawType = String(raw.questionType || "").toUpperCase();
  const hasSubQs = Array.isArray(raw.subQuestions) && raw.subQuestions.length > 0;
  const hasOpts = Array.isArray(raw.options || raw.opts) && (raw.options || raw.opts).length >= 2;

  const questionType: "MCQ" | "CREATIVE" | "SHORT" | "OTHER" =
    rawType === "CREATIVE" || rawType === "CQ"
      ? "CREATIVE"
      : rawType === "SHORT"
      ? "SHORT"
      : rawType === "OTHER"
      ? "OTHER"
      : rawType === "MCQ"
      ? "MCQ"
      : hasSubQs
      ? "CREATIVE"
      : hasOpts
      ? "MCQ"
      : "SHORT";

  const context = raw.context || raw.stem ? String(raw.context || raw.stem).trim() : undefined;
  const q = String(raw.q || "").trim();

  if (!q && !context && !raw.imageUrl) return null;

  let subQuestions: CreativeSubQuestion[] | undefined;
  if (questionType === "CREATIVE") {
    if (hasSubQs) {
      subQuestions = raw.subQuestions.map((sq: any, sIdx: number) => ({
        label: String(sq.label || ["ক", "খ", "গ", "ঘ"][sIdx] || `${sIdx + 1}`).trim(),
        text: String(sq.text || "").trim(),
        marks: typeof sq.marks === "number" ? sq.marks : undefined,
      }));
    } else if (isMathSubjectName(subject)) {
      subQuestions = [
        { label: "ক", text: "", marks: 2 },
        { label: "খ", text: "", marks: 4 },
        { label: "গ", text: "", marks: 4 },
      ];
    } else {
      subQuestions = [
        { label: "ক", text: "", marks: 1 },
        { label: "খ", text: "", marks: 2 },
        { label: "গ", text: "", marks: 3 },
        { label: "ঘ", text: "", marks: 4 },
      ];
    }
  }

  const options =
    questionType === "MCQ"
      ? (raw.options || raw.opts || []).map((o: any) => String(o || "").trim()).slice(0, 4)
      : [];

  const computedMarks =
    typeof raw.marks === "number"
      ? raw.marks
      : questionType === "CREATIVE"
      ? (subQuestions || []).reduce((sum, sq) => sum + (sq.marks || 0), 0) || 10
      : questionType === "SHORT"
      ? 2
      : 1;

  return {
    id: String(raw.id || `json-${questionType.toLowerCase()}-${Date.now()}-${idx}`),
    questionType,
    classGrade,
    subject,
    chapter,
    section,
    boardInfo: raw.boardInfo
      ? String(raw.boardInfo).trim()
      : questionType === "CREATIVE"
      ? "সৃজনশীল প্রশ্ন"
      : questionType === "SHORT"
      ? "সংক্ষিপ্ত প্রশ্ন"
      : "বোর্ড স্ট্যান্ডার্ড",
    marks: computedMarks,
    context,
    q,
    options,
    ans: typeof raw.ans === "number" ? raw.ans : 0,
    imageUrl: typeof raw.imageUrl === "string" && raw.imageUrl.trim() ? raw.imageUrl.trim() : undefined,
    subQuestions,
    explanation: raw.explanation ? String(raw.explanation).trim() : undefined,
  };
}

export function normalizeQuestionsPayload(
  payload: any,
  fallbackDefaults?: { classGrade?: number; subject?: string; chapter?: string }
): CreativeOrShortQuestion[] {
  const rootDefaults = {
    classGrade: Number(payload?.classGrade || fallbackDefaults?.classGrade || 10),
    subject: String(payload?.subject || fallbackDefaults?.subject || "সাধারণ").trim(),
    chapter: payload?.chapter ? String(payload.chapter).trim() : fallbackDefaults?.chapter,
  };

  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.questions)
    ? payload.questions
    : [];

  const out: CreativeOrShortQuestion[] = [];
  list.forEach((item: any, idx: number) => {
    const normalized = normalizeQuestionRecord(item, idx, rootDefaults);
    if (normalized) out.push(normalized);
  });
  return out;
}

export function loadCreativeQuestionsFromDisk(filters?: {
  classGrade?: number;
  subjects?: string[];
}): CreativeOrShortQuestion[] {
  const dir = path.join(process.cwd(), "data", "creative-questions");
  const collected: CreativeOrShortQuestion[] = [];

  try {
    if (!fs.existsSync(dir)) return collected;
    const files = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".json"));

    for (const file of files) {
      try {
        const rawText = fs.readFileSync(path.join(dir, file), "utf-8");
        const parsed = JSON.parse(rawText);
        const normalized = normalizeQuestionsPayload(parsed);

        for (const item of normalized) {
          if (
            filters?.classGrade &&
            item.classGrade &&
            item.classGrade !== filters.classGrade
          ) {
            // Allow 9/10 cross-match for SSC subjects
            const isSscPair =
              (filters.classGrade === 9 || filters.classGrade === 10) &&
              (item.classGrade === 9 || item.classGrade === 10);
            if (!isSscPair) continue;
          }

          if (filters?.subjects && filters.subjects.length > 0) {
            const itemSub = item.subject.toLowerCase();
            const matched = filters.subjects.some((t) => {
              const target = t.toLowerCase();
              return itemSub.includes(target) || target.includes(itemSub);
            });
            if (!matched) continue;
          }

          collected.push(item);
        }
      } catch (err) {
        console.warn(`[creativeQuestionsLoader] Failed to parse ${file}:`, err);
      }
    }
  } catch {
    // Ignore read errors
  }

  return collected;
}
