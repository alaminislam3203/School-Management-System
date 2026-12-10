import React from "react";
import AiToolWorkbench from "@/components/tools/AiToolWorkbench";

export default function AiMathSolverPage() {
  return (
    <AiToolWorkbench
      tool="math-solver"
      breadcrumbLabel="AI Math Solver"
      title="এআই ম্যাথ সলভার (AI Math Solver)"
      subtitle="গণিতের যেকোনো অঙ্ক বা সমস্যার ধাপে ধাপে বাংলা ব্যাখ্যাসহ সমাধান পান।"
      inputLabel="গণিত প্রশ্নটি লিখুন *"
      placeholder="যেমন: একটি আয়তক্ষেত্রের দৈর্ঘ্য প্রস্থের দ্বিগুণ এবং ক্ষেত্রফল ২০০ বর্গমিটার হলে পরিসীমা কত?"
      submitLabel="সমাধান দেখুন"
      examples={[
        "x + 1/x = 5 হলে x³ + 1/x³ এর মান কত?",
        "sinθ = 3/5 হলে cosθ ও tanθ এর মান নির্ণয় করো।",
        "বার্ষিক ৫% মুনাফায় ২০০০ টাকার ৩ বছরের সরল মুনাফা কত?",
      ]}
      relatedHref="/tools/equation-solver"
      relatedLabel="ইকুয়েশন সলভার"
    />
  );
}
