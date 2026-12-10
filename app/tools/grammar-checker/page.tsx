import React from "react";
import AiToolWorkbench from "@/components/tools/AiToolWorkbench";

export default function GrammarCheckerPage() {
  return (
    <AiToolWorkbench
      tool="grammar-checker"
      breadcrumbLabel="Grammar Checker"
      title="গ্রামার চেকার (Grammar Checker)"
      subtitle="ইংরেজি প্যারাগ্রাফ, ইমেইল বা বাংলা লেখার ব্যাকরণ ও বানান ভুল যাচাই করে সঠিক করুন।"
      inputLabel="যাচাই করার লেখাটি লিখুন *"
      placeholder="যেমন: He go to school yesterday and he don't know the homework."
      submitLabel="গ্রামার যাচাই করুন"
      examples={[
        "He go to school yesterday and did not took his book.",
        "If I was a bird, I will fly in the sky.",
        "বাংলাদেশের রাজধানী ঢাকা একটি জনবহুল ও ঐতিহাসিক শহর।",
      ]}
      relatedHref="/tools/vocabulary-builder"
      relatedLabel="ভোকাবুলারি বিল্ডার"
    />
  );
}
