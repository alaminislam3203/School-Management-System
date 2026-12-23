"use client";

import React from "react";
import dynamic from "next/dynamic";

const TabLoader = () => (
  <div className="min-h-[45vh] flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200 p-8">
    <div className="w-8 h-8 border-3 border-[#772B91] border-t-transparent rounded-full animate-spin" />
    <p className="text-xs font-bold text-slate-500">লোড হচ্ছে...</p>
  </div>
);

const NewQuestionPage = dynamic(() => import("@/app/teacher/new-question/page"), { ssr: false, loading: TabLoader });
const MyQuestionsPage = dynamic(() => import("@/app/teacher/my-questions/page"), { ssr: false, loading: TabLoader });
const PersonalDbPage = dynamic(() => import("@/app/teacher/personal-database/page"), { ssr: false, loading: TabLoader });
const ExamsPage = dynamic(() => import("@/app/teacher/exams/page"), { ssr: false, loading: TabLoader });
const RoutinePage = dynamic(() => import("@/app/teacher/routine/page"), { ssr: false, loading: TabLoader });
const OmrPage = dynamic(() => import("@/app/teacher/omr/page"), { ssr: false, loading: TabLoader });
const OmrEvaluatePage = dynamic(() => import("@/app/teacher/omr/evaluate/page"), { ssr: false, loading: TabLoader });
const OmrTokensPage = dynamic(() => import("@/app/teacher/omr/tokens/page"), { ssr: false, loading: TabLoader });
const OmrTutorialPage = dynamic(() => import("@/app/teacher/omr/tutorial/page"), { ssr: false, loading: TabLoader });
const SmartboardPage = dynamic(() => import("@/app/teacher/smartboard/page"), { ssr: false, loading: TabLoader });
const StudentsPage = dynamic(() => import("@/app/teacher/students/page"), { ssr: false, loading: TabLoader });
const FeesPage = dynamic(() => import("@/app/teacher/fees/page"), { ssr: false, loading: TabLoader });
const MyHrPage = dynamic(() => import("@/app/teacher/my-hr/page"), { ssr: false, loading: TabLoader });
const PdfProtectPage = dynamic(() => import("@/app/teacher/pdf-tools/protect/page"), { ssr: false, loading: TabLoader });
const PdfBookletPage = dynamic(() => import("@/app/teacher/pdf-tools/booklet/page"), { ssr: false, loading: TabLoader });
const TutorialsPage = dynamic(() => import("@/app/teacher/tutorials/page"), { ssr: false, loading: TabLoader });
const QuestionBankPage = dynamic(() => import("@/app/teacher/question-bank/page"), { ssr: false, loading: TabLoader });

export type TeacherTabKey =
  | "new-question"
  | "my-questions"
  | "personal-database"
  | "exams"
  | "routine"
  | "omr"
  | "omr-evaluate"
  | "omr-tokens"
  | "omr-tutorial"
  | "smartboard"
  | "students"
  | "fees"
  | "my-hr"
  | "pdf-protect"
  | "pdf-booklet"
  | "tutorials"
  | "question-bank";

export default function TeacherTabRenderer({ tab }: { tab: string }) {
  switch (tab) {
    case "new-question":
      return <NewQuestionPage />;
    case "my-questions":
      return <MyQuestionsPage />;
    case "personal-database":
      return <PersonalDbPage />;
    case "exams":
      return <ExamsPage />;
    case "routine":
      return <RoutinePage />;
    case "omr":
      return <OmrPage />;
    case "omr-evaluate":
      return <OmrEvaluatePage />;
    case "omr-tokens":
      return <OmrTokensPage />;
    case "omr-tutorial":
      return <OmrTutorialPage />;
    case "smartboard":
      return <SmartboardPage />;
    case "students":
      return <StudentsPage />;
    case "fees":
      return <FeesPage />;
    case "my-hr":
      return <MyHrPage />;
    case "pdf-protect":
      return <PdfProtectPage />;
    case "pdf-booklet":
      return <PdfBookletPage />;
    case "tutorials":
      return <TutorialsPage />;
    case "question-bank":
      return <QuestionBankPage />;
    default:
      return null;
  }
}
