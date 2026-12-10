import { getDbSetting, setDbSetting } from "@/lib/dbSettings";
import {
  normalizeQuestionsPayload,
  type CreativeOrShortQuestion,
} from "@/lib/creativeQuestionsLoader";

export type QuestionBankCategory = "board" | "test" | "medical" | "university";

export const QUESTION_BANK_CATEGORY_LABELS: Record<QuestionBankCategory, string> = {
  board: "বোর্ড পরীক্ষা",
  test: "নির্বাচনী পরীক্ষা",
  medical: "মেডিকেল",
  university: "বিশ্ববিদ্যালয়",
};

export interface QuestionBankCardItem {
  id: string;
  category: QuestionBankCategory;
  institution: string;
}

export interface QuestionBankSet {
  id: string;
  category: QuestionBankCategory;
  institution: string;
  title: string;
  year: string;
  classGrade: number;
  subject: string;
  questionType: "MCQ" | "CREATIVE" | "SHORT" | "COMBINED";
  questions: CreativeOrShortQuestion[];
  pdfUrl?: string;
  createdAt: string;
}

export const DEFAULT_QUESTION_BANK_CARDS: QuestionBankCardItem[] = [
  // বোর্ড পরীক্ষা
  { id: "card-board-dhaka", category: "board", institution: "ঢাকা বোর্ড" },
  { id: "card-board-rajshahi", category: "board", institution: "রাজশাহী বোর্ড" },
  { id: "card-board-comilla", category: "board", institution: "কুমিল্লা বোর্ড" },
  { id: "card-board-jessore", category: "board", institution: "যশোর বোর্ড" },
  { id: "card-board-chattogram", category: "board", institution: "চট্টগ্রাম বোর্ড" },
  { id: "card-board-barishal", category: "board", institution: "বরিশাল বোর্ড" },
  { id: "card-board-sylhet", category: "board", institution: "সিলেট বোর্ড" },
  { id: "card-board-dinajpur", category: "board", institution: "দিনাজপুর বোর্ড" },
  { id: "card-board-mymensingh", category: "board", institution: "ময়মনসিংহ বোর্ড" },
  { id: "card-board-madrasah", category: "board", institution: "মাদরাসা বোর্ড" },
  { id: "card-board-technical", category: "board", institution: "কারিগরি বোর্ড" },

  // নির্বাচনী পরীক্ষা (Top Colleges & Schools)
  { id: "card-test-adamjee", category: "test", institution: "আদমজী ক্যান্টনমেন্ট কলেজ, ঢাকা" },
  { id: "card-test-ndc", category: "test", institution: "নটর ডেম কলেজ, ঢাকা" },
  { id: "card-test-vnsc", category: "test", institution: "ভিকারুননিসা নূন স্কুল অ্যান্ড কলেজ, ঢাকা" },
  { id: "card-test-hcc", category: "test", institution: "হলিক্রস কলেজ, ঢাকা" },
  { id: "card-test-rumc", category: "test", institution: "রাজউক উত্তরা মডেল কলেজ, ঢাকা" },
  { id: "card-test-dc", category: "test", institution: "ঢাকা কলেজ" },
  { id: "card-test-dcc", category: "test", institution: "ঢাকা সিটি কলেজ" },
  { id: "card-test-drmc", category: "test", institution: "ঢাকা রেসিডেনসিয়াল মডেল কলেজ" },
  { id: "card-test-sjs", category: "test", institution: "সেন্ট জোসেফ উচ্চ মাধ্যমিক বিদ্যালয়, ঢাকা" },
  { id: "card-test-bnmpc", category: "test", institution: "বীরশ্রেষ্ঠ নূর মোহাম্মদ পাবলিক কলেজ, ঢাকা" },
  { id: "card-test-bmarpc", category: "test", institution: "বীরশ্রেষ্ঠ মুন্সী আব্দুর রউফ পাবলিক কলেজ, ঢাকা" },
  { id: "card-test-srcc", category: "test", institution: "শহীদ রমিজ উদ্দিন ক্যান্টনমেন্ট কলেজ, ঢাকা" },
  { id: "card-test-isc", category: "test", institution: "আইডিয়াল স্কুল অ্যান্ড কলেজ, মতিঝিল" },
  { id: "card-test-glhs", category: "test", institution: "গভর্নমেন্ট ল্যাবরেটরি হাই স্কুল, ঢাকা" },
  { id: "card-test-cc", category: "test", institution: "চট্টগ্রাম কলেজ" },
  { id: "card-test-rc", category: "test", institution: "রাজশাহী কলেজ" },
  { id: "card-test-mcc", category: "test", institution: "এম সি কলেজ, সিলেট" },
  { id: "card-test-cpsc", category: "test", institution: "ক্যান্টনমেন্ট পাবলিক স্কুল ও কলেজ, রংপুর" },

  // মেডিকেল
  { id: "card-med-mbbs", category: "medical", institution: "মেডিকেল" },
  { id: "card-med-afmc", category: "medical", institution: "AFMC" },
  { id: "card-med-dental", category: "medical", institution: "ডেন্টাল" },

  // বিশ্ববিদ্যালয় (Top Universities)
  { id: "card-uni-du", category: "university", institution: "ঢাকা বিশ্ববিদ্যালয়" },
  { id: "card-uni-cu", category: "university", institution: "চট্টগ্রাম বিশ্ববিদ্যালয়" },
  { id: "card-uni-ru", category: "university", institution: "রাজশাহী বিশ্ববিদ্যালয়" },
  { id: "card-uni-ju", category: "university", institution: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়" },
  { id: "card-uni-buet", category: "university", institution: "বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (বুয়েট)" },
  { id: "card-uni-kuet", category: "university", institution: "খুলনা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (কুয়েট)" },
  { id: "card-uni-ruet", category: "university", institution: "রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (রুয়েট)" },
  { id: "card-uni-cuet", category: "university", institution: "চট্টগ্রাম প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (চুয়েট)" },
  { id: "card-uni-jnu", category: "university", institution: "জগন্নাথ বিশ্ববিদ্যালয়" },
  { id: "card-uni-ku", category: "university", institution: "খুলনা বিশ্ববিদ্যালয়" },
  { id: "card-uni-sust", category: "university", institution: "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (শাবিপ্রবি)" },
  { id: "card-uni-bau", category: "university", institution: "বাংলাদেশ কৃষি বিশ্ববিদ্যালয় (বাকৃবি)" },
  { id: "card-uni-iu", category: "university", institution: "ইসলামী বিশ্ববিদ্যালয়, কুষ্টিয়া" },
  { id: "card-uni-cou", category: "university", institution: "কুমিল্লা বিশ্ববিদ্যালয়" },
  { id: "card-uni-bu", category: "university", institution: "বরিশাল বিশ্ববিদ্যালয়" },
  { id: "card-uni-brur", category: "university", institution: "বেগম রোকেয়া বিশ্ববিদ্যালয়, রংপুর" },
  { id: "card-uni-gst", category: "university", institution: "গুচ্ছ ভর্তি পরীক্ষা (GST)" },
];

const QB_SETS_DB_KEY = "teacher_question_bank_sets";

export async function getQuestionBankSets(): Promise<QuestionBankSet[]> {
  try {
    const sets = await getDbSetting<QuestionBankSet[]>(QB_SETS_DB_KEY, []);
    return Array.isArray(sets) ? sets : [];
  } catch {
    return [];
  }
}

export async function saveQuestionBankSets(
  sets: QuestionBankSet[]
): Promise<boolean> {
  return await setDbSetting<QuestionBankSet[]>(QB_SETS_DB_KEY, sets);
}

export async function bulkImportQuestionBankSets(
  incomingSets: Array<{
    category?: string;
    institution?: string;
    title?: string;
    year?: string;
    classGrade?: number;
    subject?: string;
    questionType?: string;
    pdfUrl?: string;
    questions?: any;
  }>
): Promise<{
  addedSets: number;
  totalQuestionsImported: number;
  sets: QuestionBankSet[];
}> {
  const existing = await getQuestionBankSets();
  const next = [...existing];
  let addedSets = 0;
  let totalQuestionsImported = 0;

  for (let i = 0; i < incomingSets.length; i++) {
    const raw = incomingSets[i];
    if (!raw || typeof raw !== "object") continue;

    const rawCat = String(raw.category || "board").toLowerCase();
    const category: QuestionBankCategory =
      rawCat === "test" || rawCat === "নির্বাচনী পরীক্ষা"
        ? "test"
        : rawCat === "medical" || rawCat === "মেডিকেল"
        ? "medical"
        : rawCat === "university" || rawCat === "বিশ্ববিদ্যালয়"
        ? "university"
        : "board";

    const institution = String(
      raw.institution ||
        (category === "board"
          ? "ঢাকা বোর্ড"
          : category === "test"
          ? "আদমজী ক্যান্টনমেন্ট কলেজ, ঢাকা"
          : category === "medical"
          ? "মেডিকেল"
          : "ঢাকা বিশ্ববিদ্যালয়")
    ).trim();

    const classGrade = Number(raw.classGrade || 10);
    const subject = String(raw.subject || "সাধারণ").trim();
    const year = String(raw.year || "২০২৫").trim();

    const normalizedQuestions = normalizeQuestionsPayload(
      Array.isArray(raw.questions) ? raw.questions : raw,
      { classGrade, subject }
    );

    if (normalizedQuestions.length === 0 && !raw.pdfUrl) {
      continue;
    }

    const rawType = String(raw.questionType || "").toUpperCase();
    const hasCq = normalizedQuestions.some((q) => q.questionType === "CREATIVE");
    const hasMcq = normalizedQuestions.some((q) => q.questionType === "MCQ");
    const hasShort = normalizedQuestions.some((q) => q.questionType === "SHORT");

    const questionType: "MCQ" | "CREATIVE" | "SHORT" | "COMBINED" =
      rawType === "CREATIVE" || rawType === "SHORT" || rawType === "MCQ" || rawType === "COMBINED"
        ? (rawType as "MCQ" | "CREATIVE" | "SHORT" | "COMBINED")
        : hasCq && (hasMcq || hasShort)
        ? "COMBINED"
        : hasCq
        ? "CREATIVE"
        : hasShort
        ? "SHORT"
        : "MCQ";

    const title = String(
      raw.title || `${institution} — ${subject} (${year})`
    ).trim();

    const newSet: QuestionBankSet = {
      id: `qb-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      institution,
      title,
      year,
      classGrade,
      subject,
      questionType,
      questions: normalizedQuestions,
      pdfUrl: raw.pdfUrl ? String(raw.pdfUrl).trim() : undefined,
      createdAt: new Date().toISOString(),
    };

    next.unshift(newSet);
    addedSets++;
    totalQuestionsImported += normalizedQuestions.length;
  }

  await saveQuestionBankSets(next);
  return {
    addedSets,
    totalQuestionsImported,
    sets: next,
  };
}

export async function deleteQuestionBankSet(id: string): Promise<QuestionBankSet[]> {
  const existing = await getQuestionBankSets();
  const filtered = existing.filter((s) => s.id !== id);
  await saveQuestionBankSets(filtered);
  return filtered;
}
