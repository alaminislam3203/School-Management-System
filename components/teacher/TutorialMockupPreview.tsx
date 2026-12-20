"use client";

import React from "react";
import {
  FaArrowRight,
  FaCheck,
  FaCloudArrowUp,
  FaDatabase,
  FaFileCode,
  FaFilePdf,
  FaLock,
  FaPenToSquare,
  FaPrint,
  FaQrcode,
  FaReceipt,
  FaSliders,
} from "react-icons/fa6";

interface TutorialMockupPreviewProps {
  mockupId: string;
  caption?: string;
}

export default function TutorialMockupPreview({
  mockupId,
  caption,
}: TutorialMockupPreviewProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 sm:p-4 space-y-2.5 shadow-2xs">
      {/* Mockup Content */}
      {mockupId === "editing-mode" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white rounded-xl border border-slate-200 p-3">
          {/* Paper preview */}
          <div className="md:col-span-7 border border-slate-200 rounded-lg p-3 space-y-2 text-[11px] bg-white">
            <div className="text-center border-b border-slate-200 pb-1.5">
              <div className="font-black text-slate-900">
                নীলফামারী ক্যাডেট একাডেমি — ১ ক্লিকে প্রশ্ন তৈরী!
              </div>
              <div className="text-[10px] text-slate-600">
                ষষ্ঠ শ্রেণি • বাংলা ১ম পত্র • পূর্ণমান: ৭০
              </div>
            </div>
            <div className="space-y-1 text-slate-700 leading-relaxed">
              <div className="font-bold text-slate-900">সৃজনশীল অংশ:</div>
              <p>
                ০১. একবার কাটা ফুটল বাঘের গলায়। এ নিয়ে মহা দুশ্চিন্তায় পড়ল বাঘ...
              </p>
              <div className="pl-2 text-[10px] space-y-0.5 text-slate-600">
                <div>ক. কে বহুভাষাবিদ পণ্ডিত ছিলেন? — ১</div>
                <div>খ. বাঘ কীভাবে বিপদমুক্ত হলো? — ২</div>
              </div>
            </div>
          </div>

          {/* Right Settings Panel with RED highlight */}
          <div className="md:col-span-5 border border-slate-200 rounded-lg p-3 bg-slate-50/70 space-y-2.5">
            <div className="text-[11px] font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
              ডকুমেন্ট কাস্টমাইজেশন
            </div>

            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 px-2">
              <span>ক্রমিক (Auto / BN / EN)</span>
              <span className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[10px]">
                BN
              </span>
            </div>

            {/* Highlighted Editing Mode Box */}
            <div className="relative p-2.5 rounded-xl border-2 border-red-500 bg-red-50/60 ring-4 ring-red-500/15 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center">
                  ১
                </span>
                <span className="text-xs font-black text-slate-900">
                  এডিটিং মোড (Editing Mode)
                </span>
              </div>
              <div className="w-9 h-5 rounded-full bg-emerald-500 flex items-center justify-end p-0.5">
                <span className="w-4 h-4 rounded-full bg-white shadow" />
              </div>
              <div className="hidden sm:flex items-center gap-1 absolute -left-24 top-1/2 -translate-y-1/2 text-red-600 font-black text-[11px] bg-white px-2 py-0.5 rounded-full border border-red-300 shadow-xs">
                <span>এখানে অন করুন</span>
                <FaArrowRight className="w-3 h-3" />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-bold text-slate-600">
              <div className="py-1.5 rounded bg-white border border-blue-400 text-blue-700">
                A4
              </div>
              <div className="py-1.5 rounded bg-white border border-slate-200">
                Letter
              </div>
              <div className="py-1.5 rounded bg-white border border-slate-200">
                Legal
              </div>
              <div className="py-1.5 rounded bg-white border border-slate-200">
                A5
              </div>
            </div>
          </div>
        </div>
      )}

      {mockupId === "section-divider" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
              <FaPenToSquare className="text-blue-600" />
              <span>বিভাগ ও সেকশন হেডার যুক্তকরণ</span>
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              Editing Mode: ON
            </span>
          </div>
          <div className="p-2.5 rounded-xl border-2 border-red-500 bg-red-50/40 flex flex-wrap items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center">
              ১
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-black text-slate-800">
              ক-বিভাগ: পাটিগণিত
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-black text-slate-800">
              খ-বিভাগ: বীজগণিত
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-black text-slate-800">
              গ-বিভাগ: জ্যামিতি
            </span>
          </div>
          <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700">
            <div className="font-black text-slate-900 border-b border-slate-300 pb-0.5 mb-1 inline-block">
              ক-বিভাগ: পাটিগণিত
            </div>
            <div>১। হাবিব একটি সাইকেল ১০% ক্ষতিতে বিক্রয় করল...</div>
          </div>
        </div>
      )}

      {mockupId === "page-setup" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-bold">
            <div className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-center">
              A4 পেপার
            </div>
            <div className="p-2 rounded-lg border-2 border-red-500 bg-red-50/60 text-red-700 text-center flex items-center justify-center gap-1">
              <span className="w-4 h-4 rounded-full bg-red-600 text-white text-[9px] flex items-center justify-center">
                ১
              </span>
              <span>A5 (বুকলেট)</span>
            </div>
            <div className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-center">
              পৃষ্ঠা নম্বর: ON
            </div>
            <div className="p-2 rounded-lg border-2 border-blue-500 bg-blue-50 text-blue-700 text-center flex items-center justify-center gap-1">
              <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] flex items-center justify-center">
                ২
              </span>
              <span>ওয়াটারমার্ক</span>
            </div>
          </div>
        </div>
      )}

      {mockupId === "header-toggle" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
          <div className="text-[11px] font-black text-slate-700 flex items-center gap-1.5">
            <FaSliders className="text-blue-600" />
            <span>কুইক সেটিংস টগল</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-bold">
            {[
              { label: "শ্রেণির নাম", on: true, hi: false },
              { label: "সেট কোড", on: true, hi: false },
              { label: "সময় ও পূর্ণমান", on: true, hi: true },
              { label: "ওয়েবসাইট লিংক", on: false, hi: true },
              { label: "নির্দেশনা", on: true, hi: false },
              { label: "উত্তরপত্র (Answer)", on: false, hi: false },
            ].map((t) => (
              <div
                key={t.label}
                className={`px-2.5 py-2 rounded-lg flex items-center justify-between border ${
                  t.hi
                    ? "border-2 border-red-500 bg-red-50/60"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <span className="truncate">{t.label}</span>
                <span
                  className={`w-7 h-4 rounded-full flex items-center p-0.5 ${
                    t.on
                      ? "bg-emerald-500 justify-end"
                      : "bg-slate-300 justify-start"
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-white" />
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {(mockupId === "new-question-form" || mockupId === "json-import") && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-bold">
            <div className="p-2 rounded-lg border border-slate-200 bg-slate-50">
              ১. শ্রেণি: ৭ম শ্রেণি
            </div>
            <div className="p-2 rounded-lg border border-slate-200 bg-slate-50">
              ২. বিষয়: গণিত (109)
            </div>
            <div className="p-2 rounded-lg border border-slate-200 bg-slate-50">
              ৩. অধ্যায়: সকল
            </div>
            <div className="p-2 rounded-lg border-2 border-red-500 bg-red-50/50 text-red-700">
              ৪. ধরন: সৃজনশীল / MCQ
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="px-3.5 py-2 rounded-xl bg-[#772B91] text-white text-xs font-black">
              প্রশ্ন তৈরী করুন
            </div>
            <div
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                mockupId === "json-import"
                  ? "border-2 border-red-500 bg-emerald-50 text-emerald-800 ring-2 ring-red-500/20"
                  : "bg-emerald-50 text-emerald-800 border border-emerald-200"
              }`}
            >
              <FaFileCode />
              <span>JSON ফাইল থেকে ১-ক্লিকে লোড ও সেভ</span>
            </div>
          </div>
        </div>
      )}

      {mockupId === "neon-db" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black text-slate-800">
              <FaDatabase className="text-emerald-600" />
              <span>Personal Database Storage</span>
            </div>
            <div className="flex gap-1.5 text-[10px] font-black">
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                PRIVATE
              </span>
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                INSTITUTE
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                PUBLIC
              </span>
            </div>
          </div>
          <div className="p-2.5 rounded-xl border-2 border-red-500 bg-red-50/40 flex items-center justify-between gap-2">
            <div className="text-[11px] font-mono text-slate-600 truncate">
              postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#772B91] text-white text-[10px] font-black shrink-0">
              Connect Neon DB
            </span>
          </div>
        </div>
      )}

      {mockupId === "omr-flow" && (
        <div className="grid grid-cols-3 gap-2 bg-white rounded-xl border border-slate-200 p-3 text-center">
          {[
            { step: "১", title: "OMR শিট তৈরি", desc: "সেট কোডসহ প্রিন্ট" },
            { step: "২", title: "OMR টোকেন", desc: "উত্তরপত্র সেভ করুন" },
            { step: "৩", title: "Evaluate OMR", desc: "ছবি/ক্যামেরায় রেজাল্ট" },
          ].map((item, i) => (
            <div
              key={item.step}
              className={`p-2.5 rounded-xl border ${
                i === 1
                  ? "border-2 border-red-500 bg-red-50/40"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <span className="inline-flex w-5 h-5 rounded-full bg-[#772B91] text-white text-[10px] font-black items-center justify-center">
                {item.step}
              </span>
              <div className="text-[11px] font-black text-slate-900 mt-1">
                {item.title}
              </div>
              <div className="text-[10px] text-slate-500">{item.desc}</div>
            </div>
          ))}
        </div>
      )}

      {mockupId === "exam-batch" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-black text-slate-900">
              এক্সাম ব্যাচ: এসএসসি বিজ্ঞান ব্যাচ ২০২৬
            </div>
            <div className="text-[11px] text-slate-500">
              শ্রেণি: ১০ম • সময়: ৩০ মিনিট • ১ ক্লিকে অনলাইন লিংক
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl border-2 border-red-500 bg-emerald-50 text-emerald-800 text-xs font-black flex items-center gap-1.5">
            <FaCheck />
            <span>পরীক্ষা প্রকাশ করুন</span>
          </div>
        </div>
      )}

      {mockupId === "fee-receipt" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <FaReceipt className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-900">
                বকেয়া তালিকা ও ডিজিটাল মানি রিসিট
              </div>
              <div className="text-[11px] text-slate-500">
                মাসিক বেতন: ৳১,২০০ • স্ট্যাটাস: বকেয়া / পরিশোধিত
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="px-2.5 py-1.5 rounded-lg border-2 border-red-500 bg-emerald-600 text-white text-[10px] font-black">
              WhatsApp রিসিট
            </span>
            <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center gap-1">
              <FaPrint className="w-3 h-3" /> প্রিন্ট
            </span>
          </div>
        </div>
      )}

      {mockupId === "booklet-tool" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px]">
          <div className="p-2 rounded-lg border border-slate-200 bg-slate-50 font-bold">
            Front: ৮ + ১
          </div>
          <div className="p-2 rounded-lg border border-slate-200 bg-slate-50 font-bold">
            Back: ২ + ৭
          </div>
          <div className="p-2 rounded-lg border border-slate-200 bg-slate-50 font-bold">
            Front: ৬ + ৩
          </div>
          <div className="p-2 rounded-lg border-2 border-red-500 bg-blue-50 text-blue-800 font-black flex items-center justify-center gap-1">
            <FaFilePdf /> A4-এ A5 বুকলেট
          </div>
        </div>
      )}

      {mockupId === "pdf-protect" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FaCloudArrowUp className="w-5 h-5 text-blue-600" />
            <span className="text-xs font-bold text-slate-700">
              question-paper.pdf (আপলোড সম্পন্ন)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-[11px] font-mono">
              ••••••
            </span>
            <span className="px-3 py-1.5 rounded-xl border-2 border-red-500 bg-indigo-600 text-white text-[11px] font-black flex items-center gap-1">
              <FaLock className="w-3 h-3" /> PDF সুরক্ষিত করুন
            </span>
          </div>
        </div>
      )}

      {mockupId === "seat-plan" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-black">
            <span className="px-2 py-1 rounded bg-blue-50 border border-blue-200 text-blue-800">
              ৯ম: রোল ১
            </span>
            <span className="px-2 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-800">
              ৮ম: রোল ১
            </span>
            <span className="px-2 py-1 rounded bg-amber-50 border border-amber-200 text-amber-800">
              ১০ম: রোল ১
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg border-2 border-red-500 bg-amber-50 text-amber-800 text-[10px] font-black">
              এলোমেলো (Shuffle)
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center gap-1">
              <FaQrcode className="w-3 h-3" /> QR কোড
            </span>
          </div>
        </div>
      )}

      {caption && (
        <p className="text-[11px] font-semibold text-slate-500 text-center">
          {caption}
        </p>
      )}
    </div>
  );
}
