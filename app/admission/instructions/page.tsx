"use client";

import React from "react";
import Link from "next/link";
import AdmissionTopNav from "@/components/admission/AdmissionTopNav";

export default function AdmissionInstructionsPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <AdmissionTopNav />

        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
          <h1 className="text-2xl font-extrabold text-[#0A1E3C] pb-3 border-b-2 border-[#772B91]">
            ভর্তি সংক্রান্ত সাধারণ নির্দেশনা (Nilphamari Cadet Academy)
          </h1>

          <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
            <p>
              <strong>১. প্রয়োজনীয় কাগজপত্র:</strong> অনলাইন আবেদনের সময় শিক্ষার্থীর পাসপোর্ট সাইজের রঙিন ছবি
              (৩০০×৩০০ পিক্সেল), জন্ম নিবন্ধন সনদের কপি, পিতা ও মাতার জাতীয় পরিচয়পত্র (NID) নম্বর এবং পূর্ববর্তী বিদ্যালয়ের ছাড়পত্র/প্রত্যয়নপত্র (প্রযোজ্য ক্ষেত্রে) প্রস্তুত রাখুন।
            </p>
            <p>
              <strong>২. সঠিক তথ্য প্রদান:</strong> শিক্ষার্থীর নাম (বাংলা ও ইংরেজি), জন্ম তারিখ এবং অভিভাবকের সচল মোবাইল নম্বর নির্ভুলভাবে পূরণ করতে হবে। আবেদন সফল হলে এই মোবাইল নম্বরেই কনফার্মেশন SMS ও পরীক্ষার তথ্য পাঠানো হবে।
            </p>
            <p>
              <strong>৩. ভর্তি আবেদন ফি:</strong> অনলাইনে আবেদন জমা দেওয়ার পর{" "}
              <strong>পেমেন্ট</strong> মেন্যু থেকে Application ID ব্যবহার করে ভর্তি ফি (৫০০ টাকা) পরিশোধ ও মানি রিসিট সংগ্রহ করা যাবে।
            </p>
            <p>
              <strong>৪. প্রবেশপত্র ও পরীক্ষা:</strong> ফি পরিশোধের পর <strong>প্রবেশপত্র</strong> মেন্যু থেকে অ্যাডমিট কার্ড ডাউনলোড ও প্রিন্ট করে পরীক্ষার হলে সাথে আনতে হবে।
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/admission"
              className="inline-flex items-center px-6 py-2.5 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm transition"
            >
              অনলাইন আবেদন ফরমে যান →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
