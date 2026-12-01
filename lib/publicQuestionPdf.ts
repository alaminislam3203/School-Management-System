import { getDbSetting, setDbSetting } from "@/lib/dbSettings";

export interface PublicQuestionItem {
  id: number;
  q: string;
  context?: string;
  romanPoints?: string[];
  opts: string[];
  ans: number;
  isImportant?: boolean;
  info?: string;
  boardInfo?: string;
}

export interface PublicQuestionPaperSnapshot {
  shareId: string;
  institutionName: string;
  institutionColor?: string;
  headerFontSize?: number;
  addressText?: string;
  examName: string;
  className: string;
  subject: string;
  chapter?: string;
  setCode: string;
  timeMinutes: number;
  showClassName: boolean;
  showSubjectName: boolean;
  showChapterName: boolean;
  showSetCode: boolean;
  showExamName: boolean;
  showInstructions: boolean;
  showMarksBox: boolean;
  showSubjectCode: boolean;
  showStudentInfo: boolean;
  showAnswerSheet: boolean;
  showChirbut: boolean;
  columns: 1 | 2 | 3;
  optionStyle: number;
  questions: PublicQuestionItem[];
  updatedAt: string;
}

export interface StoredPrintHtml {
  html: string;
  origin: string;
  paperSize: string;
  fileName: string;
  version: string;
}

export interface CachedPdfFile {
  version: string;
  base64: string;
}

export function sanitizeShareId(raw: string): string {
  return String(raw || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
}

export const snapshotKey = (id: string) => `public_qpdf_${sanitizeShareId(id)}`;
export const htmlKey = (id: string) => `public_qpdf_html_${sanitizeShareId(id)}`;
export const pdfCacheKey = (id: string) => `public_qpdf_file_${sanitizeShareId(id)}`;

export async function getStoredPrintHtml(id: string) {
  return getDbSetting<StoredPrintHtml | null>(htmlKey(id), null);
}

export async function saveStoredPrintHtml(id: string, data: StoredPrintHtml) {
  return setDbSetting(htmlKey(id), data);
}

export async function getCachedPdf(id: string) {
  return getDbSetting<CachedPdfFile | null>(pdfCacheKey(id), null);
}

export async function saveCachedPdf(id: string, data: CachedPdfFile) {
  return setDbSetting(pdfCacheKey(id), data);
}

/** Strips scripts / inline handlers from stored HTML before rendering or serving */
export function sanitizePrintHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}
