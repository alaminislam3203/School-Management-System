import React from "react";
import AiToolWorkbench from "@/components/tools/AiToolWorkbench";

export default function AssignmentHelperPage() {
  return (
    <AiToolWorkbench
      tool="assignment-helper"
      breadcrumbLabel="Assignment Helper"
      title="অ্যাসাইনমেন্ট হেল্পার (Assignment Helper)"
      subtitle="যেকোনো বিষয়ের অ্যাসাইনমেন্টের শিরোনাম, ভূমিকা, মূল পয়েন্ট ও উপসংহারের গোছানো কাঠামো তৈরি করুন।"
      inputLabel="অ্যাসাইনমেন্টের বিষয় বা প্রশ্ন লিখুন *"
      placeholder="যেমন: নবম শ্রেণির বিজ্ঞান — নবায়নযোগ্য শক্তির গুরুত্ব ও বাংলাদেশে এর সম্ভাবনা নিয়ে অ্যাসাইনমেন্টের কাঠামো তৈরি করো।"
      submitLabel="অ্যাসাইনমেন্ট ড্রাফট তৈরি করুন"
      examples={[
        "বাংলাদেশ ও বিশ্বপরিচয়: মুক্তিযুদ্ধে বুদ্ধিজীবীদের অবদান (শ্রেণি ৯-১০)",
        "Write an assignment outline on Climate Change and Bangladesh (HSC English).",
        "তথ্য ও যোগাযোগ প্রযুক্তি: শিক্ষা ক্ষেত্রে AI-এর ভূমিকা ও সতর্কতা।",
      ]}
      relatedHref="/tools/cover-page-maker"
      relatedLabel="কভার পেজ মেকার"
    />
  );
}
