"use client";

import React, { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import {
  FaCloudArrowUp,
  FaFileCode,
  FaTrashCan,
  FaLayerGroup,
  FaCheck,
} from "react-icons/fa6";

type QuestionBankCategory = "board" | "test" | "medical" | "university";

interface QuestionBankSet {
  id: string;
  category: QuestionBankCategory;
  institution: string;
  title: string;
  year: string;
  classGrade: number;
  subject: string;
  questionType: "MCQ" | "CREATIVE" | "SHORT" | "COMBINED";
  questions: any[];
  pdfUrl?: string;
  createdAt: string;
}

const CATEGORY_LABELS: Record<QuestionBankCategory, string> = {
  board: "বোর্ড পরীক্ষা",
  test: "নির্বাচনী পরীক্ষা",
  medical: "মেডিকেল",
  university: "বিশ্ববিদ্যালয়",
};

const INSTITUTION_PRESETS: Record<QuestionBankCategory, string[]> = {
  board: [
    "ঢাকা বোর্ড",
    "রাজশাহী বোর্ড",
    "চট্টগ্রাম বোর্ড",
    "কুমিল্লা বোর্ড",
    "যশোর বোর্ড",
    "সিলেট বোর্ড",
    "বরিশাল বোর্ড",
    "দিনাজপুর বোর্ড",
    "ময়মনসিংহ বোর্ড",
    "মাদরাসা বোর্ড",
  ],
  test: [
    "আদমজী ক্যান্টনমেন্ট কলেজ, ঢাকা",
    "নটর ডেম কলেজ, ঢাকা",
    "ভিকারুননিসা নূন স্কুল অ্যান্ড কলেজ, ঢাকা",
    "হলিক্রস কলেজ, ঢাকা",
    "রাজউক উত্তরা মডেল কলেজ, ঢাকা",
    "ঢাকা কলেজ",
    "ঢাকা সিটি কলেজ",
    "ঢাকা রেসিডেনসিয়াল মডেল কলেজ",
    "সেন্ট জোসেফ উচ্চ মাধ্যমিক বিদ্যালয়, ঢাকা",
    "বীরশ্রেষ্ঠ নূর মোহাম্মদ পাবলিক কলেজ, ঢাকা",
    "বীরশ্রেষ্ঠ মুন্সী আব্দুর রউফ পাবলিক কলেজ, ঢাকা",
    "শহীদ রমিজ উদ্দিন ক্যান্টনমেন্ট কলেজ, ঢাকা",
    "আইডিয়াল স্কুল অ্যান্ড কলেজ, মতিঝিল",
    "গভর্নমেন্ট ল্যাবরেটরি হাই স্কুল, ঢাকা",
    "চট্টগ্রাম কলেজ",
    "রাজশাহী কলেজ",
    "এম সি কলেজ, সিলেট",
    "ক্যান্টনমেন্ট পাবলিক স্কুল ও কলেজ, রংপুর",
  ],
  medical: ["মেডিকেল", "AFMC", "ডেন্টাল"],
  university: [
    "ঢাকা বিশ্ববিদ্যালয়",
    "চট্টগ্রাম বিশ্ববিদ্যালয়",
    "রাজশাহী বিশ্ববিদ্যালয়",
    "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়",
    "বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (বুয়েট)",
    "খুলনা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (কুয়েট)",
    "রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (রুয়েট)",
    "চট্টগ্রাম প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (চুয়েট)",
    "জগন্নাথ বিশ্ববিদ্যালয়",
    "খুলনা বিশ্ববিদ্যালয়",
    "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (শাবিপ্রবি)",
    "বাংলাদেশ কৃষি বিশ্ববিদ্যালয় (বাকৃবি)",
    "ইসলামী বিশ্ববিদ্যালয়, কুষ্টিয়া",
    "কুমিল্লা বিশ্ববিদ্যালয়",
    "বরিশাল বিশ্ববিদ্যালয়",
    "বেগম রোকেয়া বিশ্ববিদ্যালয়, রংপুর",
    "গুচ্ছ ভর্তি পরীক্ষা (GST)",
  ],
};

export default function AdminQuestionBankManager() {
  const [sets, setSets] = useState<QuestionBankSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [category, setCategory] = useState<QuestionBankCategory>("board");
  const [institution, setInstitution] = useState("ঢাকা বোর্ড");
  const [year, setYear] = useState("২০২৫");
  const [classGrade, setClassGrade] = useState(10);
  const [subject, setSubject] = useState("গণিত");
  const [questionType, setQuestionType] = useState<
    "MCQ" | "CREATIVE" | "SHORT" | "COMBINED"
  >("CREATIVE");
  const [pdfUrl, setPdfUrl] = useState("");
  const [pasteJson, setPasteJson] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filterCat, setFilterCat] = useState<string>("all");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadSets = async () => {
    try {
      const res = await fetch("/api/admin/question-bank", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.sets)) {
        setSets(data.sets);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSets();
  }, []);

  const handleCategoryChange = (nextCat: QuestionBankCategory) => {
    setCategory(nextCat);
    const firstPreset = INSTITUTION_PRESETS[nextCat]?.[0];
    if (firstPreset) setInstitution(firstPreset);
  };

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0 && !pasteJson.trim() && !pdfUrl.trim()) {
      toast.error("অনুগ্রহ করে JSON ফাইল সিলেক্ট করুন অথবা JSON কোড পেস্ট করুন।");
      return;
    }

    setUploading(true);
    try {
      const setsToUpload: any[] = [];

      // 1. Parse multiple selected JSON files
      for (const file of selectedFiles) {
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);

          if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.questions) {
            // Array of sets
            for (const item of parsed) {
              setsToUpload.push({
                category: item.category || category,
                institution: item.institution || institution,
                title: item.title,
                year: item.year || year,
                classGrade: item.classGrade || classGrade,
                subject: item.subject || subject,
                questionType: item.questionType || questionType,
                pdfUrl: item.pdfUrl || pdfUrl || undefined,
                questions: item.questions,
              });
            }
          } else if (Array.isArray(parsed)) {
            // Plain array of questions
            setsToUpload.push({
              category,
              institution,
              title: `${institution} — ${file.name.replace(/\.json$/i, "")} (${year})`,
              year,
              classGrade,
              subject,
              questionType,
              pdfUrl: pdfUrl || undefined,
              questions: parsed,
            });
          } else if (parsed && typeof parsed === "object") {
            setsToUpload.push({
              category: parsed.category || category,
              institution: parsed.institution || institution,
              title: parsed.title,
              year: parsed.year || year,
              classGrade: parsed.classGrade || classGrade,
              subject: parsed.subject || subject,
              questionType: parsed.questionType || questionType,
              pdfUrl: parsed.pdfUrl || pdfUrl || undefined,
              questions: parsed.questions || [],
            });
          }
        } catch {
          toast.error(`${file.name} ফাইলটি সঠিক JSON নয়!`);
        }
      }

      // 2. Parse pasted JSON if provided
      if (pasteJson.trim()) {
        try {
          const parsed = JSON.parse(pasteJson.trim());
          if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.questions) {
            for (const item of parsed) {
              setsToUpload.push({
                category: item.category || category,
                institution: item.institution || institution,
                title: item.title,
                year: item.year || year,
                classGrade: item.classGrade || classGrade,
                subject: item.subject || subject,
                questionType: item.questionType || questionType,
                pdfUrl: item.pdfUrl || pdfUrl || undefined,
                questions: item.questions,
              });
            }
          } else {
            setsToUpload.push({
              category,
              institution,
              year,
              classGrade,
              subject,
              questionType,
              pdfUrl: pdfUrl || undefined,
              questions: Array.isArray(parsed) ? parsed : parsed.questions || [],
            });
          }
        } catch {
          toast.error("পেস্ট করা JSON ফরম্যাট সঠিক নয়!");
          setUploading(false);
          return;
        }
      }

      // 3. PDF-only entry if no JSON
      if (setsToUpload.length === 0 && pdfUrl.trim()) {
        setsToUpload.push({
          category,
          institution,
          title: `${institution} — ${subject} (${year})`,
          year,
          classGrade,
          subject,
          questionType,
          pdfUrl: pdfUrl.trim(),
          questions: [],
        });
      }

      if (setsToUpload.length === 0) {
        toast.error("আপলোড করার মতো কোনো বৈধ ডেটা পাওয়া যায়নি।");
        setUploading(false);
        return;
      }

      const res = await fetch("/api/admin/question-bank", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sets: setsToUpload }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "আপলোড ব্যর্থ হয়েছে");
        return;
      }

      setSets(Array.isArray(data.sets) ? data.sets : []);
      setSelectedFiles([]);
      setPasteJson("");
      setPdfUrl("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast.success(
        `${data.addedSets}টি সেট (${data.totalQuestionsImported}টি প্রশ্ন) সফলভাবে প্রশ্নব্যাংকে যুক্ত হয়েছে!`
      );
    } catch {
      toast.error("সার্ভার সমস্যা হয়েছে");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteSet = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/question-bank?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        setSets(Array.isArray(data.sets) ? data.sets : []);
        toast.success("প্রশ্ন সেট মুছে ফেলা হয়েছে");
      }
    } catch {
      toast.error("মুছে ফেলা যায়নি");
    }
  };

  const visibleSets =
    filterCat === "all" ? sets : sets.filter((s) => s.category === filterCat);

  return (
    <div className="space-y-6">
      {/* Bulk Upload Form Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-[#772B91] to-[#1E3A8A] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <FaCloudArrowUp className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black">
                টিচার প্রশ্নব্যাংক — বাল্ক আপলোড (Bulk Upload)
              </h2>
              <p className="text-xs text-blue-100/90">
                একসাথে একাধিক JSON ফাইল (বোর্ড, নির্বাচনী, মেডিকেল, বিশ্ববিদ্যালয়) আপলোড করুন
              </p>
            </div>
          </div>
          <span className="text-xs font-black bg-white/15 px-3 py-1 rounded-full">
            মোট সেট: {sets.length}
          </span>
        </div>

        <form onSubmit={handleBulkUpload} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ক্যাটাগরি
              </label>
              <select
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as QuestionBankCategory)
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
              >
                <option value="board">বোর্ড পরীক্ষা</option>
                <option value="test">নির্বাচনী পরীক্ষা</option>
                <option value="medical">মেডিকেল</option>
                <option value="university">বিশ্ববিদ্যালয়</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                বোর্ড / প্রতিষ্ঠান / বিশ্ববিদ্যালয়
              </label>
              <input
                type="text"
                list="qb-institution-presets"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="যেমন: ঢাকা বোর্ড বা কলেজের নাম"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
              <datalist id="qb-institution-presets">
                {INSTITUTION_PRESETS[category].map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                বিষয় (ডিফল্ট)
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="যেমন: গণিত / পদার্থবিজ্ঞান"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                শ্রেণি
              </label>
              <select
                value={classGrade}
                onChange={(e) => setClassGrade(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
              >
                {[
                  { g: -2, l: "প্লে (Play)" },
                  { g: -1, l: "নার্সারি (Nursery)" },
                  { g: 0, l: "কেজি (KG)" },
                  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => ({ g: c, l: `শ্রেণি ${c}` })),
                ].map((item) => (
                  <option key={item.g} value={item.g}>
                    {item.l}
                  </option>
                ))}
                <option value={99}>ভর্তি পরীক্ষা (Admission)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                সাল (Year)
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="২০২৫"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রশ্নের ধরন
              </label>
              <select
                value={questionType}
                onChange={(e) =>
                  setQuestionType(
                    e.target.value as "MCQ" | "CREATIVE" | "SHORT" | "COMBINED"
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
              >
                <option value="CREATIVE">সৃজনশীল (CREATIVE)</option>
                <option value="MCQ">বহুনির্বাচনী (MCQ)</option>
                <option value="SHORT">সংক্ষিপ্ত প্রশ্ন (SHORT)</option>
                <option value="COMBINED">সমন্বিত (COMBINED)</option>
              </select>
            </div>
          </div>

          {/* Multi-file JSON Dropzone */}
          <div className="p-5 rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/40 text-center space-y-2">
            <FaFileCode className="w-8 h-8 text-[#772B91] mx-auto" />
            <div className="text-xs font-black text-slate-800">
              একসাথে একাধিক JSON ফাইল সিলেক্ট করুন (Bulk Upload)
            </div>
            <p className="text-[11px] text-slate-500">
              প্রতিটি ফাইলে `questions` অ্যারে থাকলে স্বয়ংক্রিয়ভাবে বোর্ড/কলেজ/মেডিকেল/বিশ্ববিদ্যালয় সেটে যুক্ত হয়ে যাবে।
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".json,application/json"
              onChange={(e) =>
                setSelectedFiles(Array.from(e.target.files || []))
              }
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-blue-300 text-blue-700 text-xs font-black hover:bg-blue-50 cursor-pointer"
            >
              <FaCloudArrowUp className="w-3.5 h-3.5" />
              <span>JSON ফাইল বাছাই করুন ({selectedFiles.length}টি নির্বাচিত)</span>
            </button>
            {selectedFiles.length > 0 && (
              <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                {selectedFiles.map((f) => (
                  <span
                    key={f.name}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold"
                  >
                    <FaCheck className="w-2.5 h-2.5" />
                    {f.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                অথবা JSON কোড সরাসরি পেস্ট করুন (ঐচ্ছিক)
              </label>
              <textarea
                rows={4}
                value={pasteJson}
                onChange={(e) => setPasteJson(e.target.value)}
                placeholder='{ "subject": "গণিত", "questions": [...] }'
                className="w-full p-3 rounded-xl border border-slate-300 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রশ্নের PDF লিংক (ঐচ্ছিক)
              </label>
              <input
                type="url"
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-black shadow-sm transition cursor-pointer disabled:opacity-60"
            >
              <FaCloudArrowUp className="w-4 h-4" />
              <span>{uploading ? "আপলোড হচ্ছে..." : "প্রশ্নব্যাংকে বাল্ক আপলোড করুন"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Sets List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
            <FaLayerGroup className="w-4 h-4 text-[#772B91]" />
            <span>আপলোডকৃত প্রশ্নব্যাংক সেট ({visibleSets.length}টি)</span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {["all", "board", "test", "medical", "university"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFilterCat(c)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  filterCat === c
                    ? "bg-[#772B91] text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {c === "all"
                  ? "সকল"
                  : CATEGORY_LABELS[c as QuestionBankCategory]}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400 font-bold">
            লোড হচ্ছে...
          </div>
        ) : visibleSets.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 font-bold">
            এখনো কোনো কাস্টম প্রশ্নব্যাংক সেট আপলোড করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {visibleSets.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    {CATEGORY_LABELS[s.category]} • {s.institution}
                  </span>
                  <h4 className="text-xs font-black text-slate-900 truncate">
                    {s.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-semibold">
                    {s.subject} • {s.year} • {s.questions?.length || 0}টি প্রশ্ন
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSet(s.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                  title="মুছে ফেলুন"
                >
                  <FaTrashCan className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
