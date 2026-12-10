import React from "react";
import AiToolWorkbench from "@/components/tools/AiToolWorkbench";

export default function CareerGuidePage() {
  return (
    <AiToolWorkbench
      tool="career-guide"
      breadcrumbLabel="Career Guide"
      title="ক্যারিয়ার গাইড (Career Guide)"
      subtitle="আপনার শ্রেণি, বিভাগ ও আগ্রহের বিষয় লিখে ভবিষ্যৎ উচ্চশিক্ষা ও ক্যারিয়ারের সঠিক রোডম্যাপ জানুন।"
      inputLabel="আপনার শ্রেণি, বিভাগ ও লক্ষ্য লিখুন *"
      placeholder="যেমন: আমি HSC বিজ্ঞান বিভাগের শিক্ষার্থী। গণিত ও প্রোগ্রামিং পছন্দ করি — বাংলাদেশে কী কী সাবজেক্ট ও ক্যারিয়ার ভালো হবে?"
      submitLabel="ক্যারিয়ার রোডম্যাপ দেখুন"
      examples={[
        "আমি দশম শ্রেণির বিজ্ঞান বিভাগের শিক্ষার্থী, ডাক্তার বা বায়োটেকনোলজি নিয়ে পড়তে চাই।",
        "HSC ব্যবসায় শিক্ষা থেকে ঢাবি বা বিবিএ ও ফিন্যান্স ক্যারিয়ার কীভাবে গড়বো?",
        "মানবিক বিভাগ থেকে আইন বা বিসিএস প্রস্তুতির সেরা পরিকল্পনা কী?",
      ]}
      relatedHref="/tools/gpa-calculator"
      relatedLabel="GPA ক্যালকুলেটর"
    />
  );
}
