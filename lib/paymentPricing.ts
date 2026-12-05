import fs from "fs";
import path from "path";
import { CourseItem, DEFAULT_COURSES } from "@/lib/defaultCourses";
import {
  DEFAULT_QUIZ_PACKAGES,
  DEFAULT_QUIZ_PRICES,
  PackageUnlockScope,
  QuizPackageItem,
  QuizPrices,
  toBengaliClass,
} from "@/lib/defaultQuizData";
import {
  getQuizPackagesFromDb,
  getQuizPricesFromDb,
} from "@/lib/dbSettings";
import { CustomExam } from "@/lib/quizExamStorage";

export type PaymentScope =
  | PackageUnlockScope
  | "teacher_subscription"
  | "course";

export interface ResolvePaymentInput {
  scope?: string | null;
  courseId?: string | null;
  plan?: string | null;
  packageId?: string | null;
  mode?: string | null;
  examId?: string | null;
  classGrade?: number | string | null;
  subject?: string | null;
}

export interface ResolvedPaymentTarget {
  scope: PaymentScope;
  packageName: string;
  amount: number;
  badgeText: string;
  description: string;
  targetClass: number;
  targetSubject: string | null;
  plan?: "MONTHLY" | "YEARLY";
  courseId?: string;
  packageId?: string;
  materialId: string;
  itemTitle: string;
  itemSubject: string;
  itemUrl: string;
}

export class PaymentResolveError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export const TEACHER_PLAN_CATALOG: Record<
  "MONTHLY" | "YEARLY",
  { price: number; title: string; badgeText: string; description: string }
> = {
  MONTHLY: {
    price: 49,
    title: "টিচার পোর্টাল — মাসিক সাবস্ক্রিপশন প্ল্যান (MONTHLY)",
    badgeText: "মাসিক প্রো (MONTHLY)",
    description: "টিচার পোর্টাল মাসিক (৳৪৯) সাবস্ক্রিপশন",
  },
  YEARLY: {
    price: 299,
    title: "টিচার পোর্টাল — বাৎসরিক প্রো প্ল্যান (YEARLY)",
    badgeText: "বাৎসরিক প্রো (YEARLY)",
    description: "টিচার পোর্টাল বাৎসরিক প্রো (৳২৯৯) সাবস্ক্রিপশন",
  },
};

export function sanitizeReturnUrl(raw?: string | null, fallback = "/"): string {
  const val = String(raw || "").trim();
  if (!val || !val.startsWith("/") || val.startsWith("//")) {
    return fallback;
  }
  return val;
}

function readServerCourses(): CourseItem[] {
  try {
    const file = path.join(process.cwd(), "data", "courses.json");
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_COURSES;
}

function readServerCustomExams(): CustomExam[] {
  try {
    const file = path.join(process.cwd(), "data", "custom_exams.json");
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export async function resolvePaymentTarget(
  input: ResolvePaymentInput
): Promise<ResolvedPaymentTarget> {
  const rawScope = String(input.scope || "single_class").trim();

  // 1. Course Enrollment Payment (Server Lookup)
  if (rawScope === "course") {
    const courseId = String(input.courseId || "").trim();
    if (!courseId) {
      throw new PaymentResolveError("কোর্স আইডি পাওয়া যায়নি।", 400);
    }

    const courses = readServerCourses();
    const course = courses.find((c) => c.id === courseId);
    if (!course) {
      throw new PaymentResolveError("দুঃখিত, এই কোর্সটি খুঁজে পাওয়া যায়নি।", 404);
    }
    if (course.status === "closed") {
      throw new PaymentResolveError(
        "দুঃখিত, এই কোর্সটিতে বর্তমানে ভর্তি বন্ধ রয়েছে।",
        400
      );
    }

    const price = Number(course.price);
    if (!Number.isFinite(price) || price <= 0) {
      throw new PaymentResolveError(
        "এই কোর্সটির পেমেন্ট ফি নির্ধারিত নয়।",
        400
      );
    }

    const safeCourseId =
      course.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "general";

    return {
      scope: "course",
      packageName: course.title,
      amount: price,
      badgeText: course.category || "অফিশিয়াল কোর্স ভর্তি",
      description: `${course.title} — কোর্স এনরোলমেন্ট ও ভর্তি`,
      targetClass: 0,
      targetSubject: null,
      courseId: course.id,
      materialId: `course_${safeCourseId}`.slice(0, 60),
      itemTitle: `[কোর্স ভর্তি] ${course.title}`,
      itemSubject: "কোর্স ভর্তি",
      itemUrl: "/courses",
    };
  }

  // 2. Teacher Subscription Plan Payment (Authoritative Server Catalog)
  if (rawScope === "teacher_subscription") {
    const planKey: "MONTHLY" | "YEARLY" =
      String(input.plan || "").toUpperCase() === "YEARLY"
        ? "YEARLY"
        : "MONTHLY";
    const planMeta = TEACHER_PLAN_CATALOG[planKey];

    return {
      scope: "teacher_subscription",
      packageName: planMeta.title,
      amount: planMeta.price,
      badgeText: planMeta.badgeText,
      description: planMeta.description,
      targetClass: 0,
      targetSubject: null,
      plan: planKey,
      materialId: `teacher_sub_${planKey.toLowerCase()}`,
      itemTitle: `[টিচার সাবস্ক্রিপশন] ${planMeta.title}`,
      itemSubject: "টিচার সাবস্ক্রিপশন",
      itemUrl: "/teacher/subscription",
    };
  }

  // 3. Quiz & Model Test Packages (Database + Default Fallback)
  const [pricesData, packagesData] = await Promise.all([
    getQuizPricesFromDb().catch(() => DEFAULT_QUIZ_PRICES),
    getQuizPackagesFromDb().catch(() => DEFAULT_QUIZ_PACKAGES),
  ]);

  const prices: QuizPrices = pricesData || DEFAULT_QUIZ_PRICES;
  const packages: QuizPackageItem[] = Array.isArray(packagesData)
    ? packagesData
    : DEFAULT_QUIZ_PACKAGES;

  const packageId = String(input.packageId || "").trim();
  const mode = String(input.mode || "").trim();
  const examId = String(input.examId || "").trim();
  const parsedClass = Number(input.classGrade);
  const safeClass =
    Number.isInteger(parsedClass) && parsedClass >= 4 && parsedClass <= 12
      ? parsedClass
      : 7;
  const safeSubject = String(input.subject || "").trim() || "বাংলা";

  // 3a. VIP / All Classes
  if (rawScope === "all_classes" || packageId === "vip_all") {
    const vipPkg =
      packages.find((p) => p.id === packageId && p.isActive) ||
      packages.find((p) => p.unlockScope === "all_classes" && p.isActive);
    const amount = Number(
      vipPkg?.price ?? prices.packages?.vipAll ?? DEFAULT_QUIZ_PRICES.packages.vipAll
    );
    const title = vipPkg?.title || "Full VIP Package";

    return {
      scope: "all_classes",
      packageName: title,
      amount,
      badgeText: "সকল শ্রেণি (VIP)",
      description: "Full VIP Package — সকল শ্রেণির সকল বিষয়ের কুইজ ও মডেল টেস্ট আনলক",
      targetClass: 0,
      targetSubject: null,
      packageId: vipPkg?.id || packageId || "vip_all",
      materialId: "quiz_pkg_all_classes_vip",
      itemTitle: `[অনলাইন কুইজ] ${title}`,
      itemSubject: "কুইজ ও মডেল টেস্ট",
      itemUrl: "/quiz",
    };
  }

  // 3b. Single Subject (Chapter unlock, Custom paid exam, or Full subject)
  if (rawScope === "single_subject") {
    let amount = Number(prices.subjectPrice || DEFAULT_QUIZ_PRICES.subjectPrice);
    let title = `${toBengaliClass(safeClass)} শ্রেণি — ${safeSubject}`;

    if (mode === "chapter") {
      amount = Number(prices.chapterPrice || DEFAULT_QUIZ_PRICES.chapterPrice || 30);
      title = `${toBengaliClass(safeClass)} শ্রেণি — ${safeSubject} (পেইড অধ্যায়সমূহ)`;
    } else if (examId) {
      const customExams = readServerCustomExams();
      const foundExam = customExams.find((ex) => ex.id === examId);
      if (foundExam) {
        amount = Number(foundExam.price || prices.subjectPrice || 50);
        title = foundExam.title;
      }
    } else if (packageId) {
      const subPkg = packages.find(
        (p) => p.id === packageId && p.unlockScope === "single_subject" && p.isActive
      );
      if (subPkg) {
        amount = Number(subPkg.price);
        title = `${subPkg.title} (${toBengaliClass(safeClass)} শ্রেণি • ${safeSubject})`;
      }
    }

    const materialId = `quiz_pkg_single_subject_${safeClass}_${encodeURIComponent(
      safeSubject
    )}`.slice(0, 60);

    return {
      scope: "single_subject",
      packageName: title,
      amount,
      badgeText: `${toBengaliClass(safeClass)} শ্রেণি • ${safeSubject}`,
      description: `${title} — অনলাইন কুইজ ও মডেল টেস্ট প্যাকেজ`,
      targetClass: safeClass,
      targetSubject: safeSubject,
      packageId: packageId || undefined,
      materialId,
      itemTitle: `[অনলাইন কুইজ] ${title}`,
      itemSubject: "কুইজ ও মডেল টেস্ট",
      itemUrl: "/quiz",
    };
  }

  // 3c. Single Class (Package or Standard Class Model Test)
  const matchedClassPkg = packageId
    ? packages.find(
        (p) => p.id === packageId && p.unlockScope === "single_class" && p.isActive
      )
    : undefined;

  const classAmount = matchedClassPkg
    ? Number(matchedClassPkg.price)
    : Number(
        prices.classPrices?.[safeClass] ??
          DEFAULT_QUIZ_PRICES.classPrices[safeClass] ??
          50
      );

  const classTitle = matchedClassPkg
    ? `${matchedClassPkg.title} (${toBengaliClass(safeClass)} শ্রেণি)`
    : `${toBengaliClass(safeClass)} শ্রেণির প্রিমিয়াম মডেল টেস্ট`;

  return {
    scope: "single_class",
    packageName: classTitle,
    amount: classAmount,
    badgeText: `${toBengaliClass(safeClass)} শ্রেণি`,
    description: `${classTitle} — অনলাইন কুইজ ও মডেল টেস্ট প্যাকেজ`,
    targetClass: safeClass,
    targetSubject: null,
    packageId: matchedClassPkg?.id || (packageId || undefined),
    materialId: `quiz_pkg_single_class_${safeClass}_all`.slice(0, 60),
    itemTitle: `[অনলাইন কুইজ] ${classTitle}`,
    itemSubject: "কুইজ ও মডেল টেস্ট",
    itemUrl: "/quiz",
  };
}
