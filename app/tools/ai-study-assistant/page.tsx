import React from "react";
import AiToolWorkbench from "@/components/tools/AiToolWorkbench";

export default function AiStudyAssistantPage() {
  return (
    <AiToolWorkbench
      tool="study-assistant"
      breadcrumbLabel="AI Study Assistant"
      title="এআই স্টাডি অ্যাসিস্ট্যান্ট (AI Study Assistant)"
      subtitle="যেকোনো কঠিন বিষয় বা অধ্যায় সহজ বাংলায় উদাহরণ ও শর্ট নোটসহ বুঝে নিন।"
      inputLabel="কী বুঝতে বা শিখতে চান লিখুন *"
      placeholder="যেমন: নিউটনের গতির ৩টি সূত্র বাস্তব উদাহরণসহ সহজ ভাষায় বুঝিয়ে দাও।"
      submitLabel="সহজভাবে বুঝিয়ে দাও"
      examples={[
        "সালোকসংশ্লেষণ প্রক্রিয়া ও এর গুরুত্ব সহজ ভাষায় বুঝিয়ে দাও।",
        "অষ্টম শ্রেণির পাটিগণিত: মুনাফা ও চক্রবৃদ্ধি মুনাফার পার্থক্য কী?",
        "ইংরেজি Tense চেনার সহজ কৌশল উদাহরণসহ দাও।",
      ]}
      relatedHref="/tools/mcq-generator"
      relatedLabel="MCQ জেনারেটর"
    />
  );
}
