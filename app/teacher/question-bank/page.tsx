"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  FaMagnifyingGlass,
  FaArrowLeft,
  FaFilePdf,
  FaWandMagicSparkles,
  FaBookOpen,
  FaXmark,
} from "react-icons/fa6";
import toast from "react-hot-toast";

type QuestionBankCategory = "board" | "test" | "medical" | "university";

interface QuestionBankCardItem {
  id: string;
  category: QuestionBankCategory;
  institution: string;
}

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

const CATEGORY_ORDER: QuestionBankCategory[] = [
  "board",
  "test",
  "medical",
  "university",
];

const CATEGORY_LABELS: Record<QuestionBankCategory, string> = {
  board: "বোর্ড পরীক্ষা",
  test: "নির্বাচনী পরীক্ষা",
  medical: "মেডিকেল",
  university: "বিশ্ববিদ্যালয়",
};

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBn = (val: number | string) =>
  val.toString().replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);

export default function TeacherQuestionBankPage() {
  const router = useRouter();
  const [cards, setCards] = useState<QuestionBankCardItem[]>([]);
  const [sets, setSets] = useState<QuestionBankSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCard, setSelectedCard] = useState<QuestionBankCardItem | null>(
    null
  );
  const [previewSet, setPreviewSet] = useState<QuestionBankSet | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchBank() {
      try {
        const res = await fetch("/api/question-bank", { cache: "no-store" });
        const data = await res.json();
        if (active && res.ok) {
          setCards(Array.isArray(data.cards) ? data.cards : []);
          setSets(Array.isArray(data.sets) ? data.sets : []);
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchBank();
    return () => {
      active = false;
    };
  }, []);

  const filteredCardsByCategory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const map: Record<QuestionBankCategory, QuestionBankCardItem[]> = {
      board: [],
      test: [],
      medical: [],
      university: [],
    };
    for (const card of cards) {
      if (
        q &&
        !card.institution.toLowerCase().includes(q) &&
        !CATEGORY_LABELS[card.category].toLowerCase().includes(q)
      ) {
        continue;
      }
      map[card.category].push(card);
    }
    return map;
  }, [cards, searchQuery]);

  const selectedSets = useMemo(() => {
    if (!selectedCard) return [];
    return sets.filter(
      (s) =>
        s.category === selectedCard.category &&
        s.institution.toLowerCase() === selectedCard.institution.toLowerCase()
    );
  }, [sets, selectedCard]);

  const handleLoadIntoMaker = (setItem: QuestionBankSet) => {
    if (!Array.isArray(setItem.questions) || setItem.questions.length === 0) {
      toast.error("এই সেটে কোনো লোডযোগ্য প্রশ্ন নেই");
      return;
    }
    try {
      sessionStorage.setItem(
        "sn_question_bank_preload",
        JSON.stringify({
          title: setItem.title,
          subject: setItem.subject,
          classGrade: setItem.classGrade,
          questionType: setItem.questionType,
          questions: setItem.questions,
        })
      );
      router.push("/teacher/new-question?fromBank=1");
    } catch {
      toast.error("প্রশ্ন লোড করতে সমস্যা হয়েছে");
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            প্রশ্নব্যাংক (Question Bank)
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            বোর্ড পরীক্ষা, নির্বাচনী পরীক্ষা, মেডিকেল ও বিশ্ববিদ্যালয় ভর্তি পরীক্ষার প্রশ্ন ১ ক্লিকে প্রশ্নপত্র মেকারে লোড করুন।
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="বোর্ড, কলেজ বা বিশ্ববিদ্যালয় খুঁজুন..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Drill-down View for Selected Card */}
      {selectedCard ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaArrowLeft className="w-3 h-3" />
                <span>সকল ক্যাটাগরি</span>
              </button>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  {selectedCard.institution}
                </h2>
                <span className="text-[11px] font-bold text-slate-500">
                  {CATEGORY_LABELS[selectedCard.category]} • {toBn(selectedSets.length)}টি প্রশ্ন সেট
                </span>
              </div>
            </div>
          </div>

          {selectedSets.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <span className="inline-block text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                Upcoming • শীঘ্রই আসছে
              </span>
              <p className="text-sm font-bold text-slate-700 pt-1">
                {selectedCard.institution}-এর প্রশ্ন সেট শীঘ্রই যুক্ত করা হবে।
              </p>
              <p className="text-xs text-slate-500">
                অ্যাডমিন প্যানেল থেকে বাল্ক আপলোড করলে এখানে সাথে সাথে দেখা যাবে।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedSets.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between gap-4 hover:border-blue-300 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        {s.subject}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {s.year} • {s.questionType}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-slate-900">
                      {s.title}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600">
                      মোট প্রশ্ন: {toBn(s.questions?.length || 0)}টি
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    {s.questions?.length > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleLoadIntoMaker(s)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-xs font-black transition cursor-pointer"
                        >
                          <FaWandMagicSparkles className="w-3 h-3" />
                          <span>১ ক্লিকে প্রশ্নপত্রে নিন</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewSet(s)}
                          className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                        >
                          দেখুন
                        </button>
                      </>
                    )}
                    {s.pdfUrl && (
                      <a
                        href={s.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold"
                      >
                        <FaFilePdf className="w-3 h-3" />
                        <span>PDF</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : loading ? (
        <div className="py-16 text-center text-xs font-bold text-slate-400">
          প্রশ্নব্যাংক লোড হচ্ছে...
        </div>
      ) : (
        /* Category Rows Matching Screenshot Design */
        <div className="space-y-6">
          {CATEGORY_ORDER.map((cat) => {
            const catCards = filteredCardsByCategory[cat];
            if (catCards.length === 0) return null;
            const isMedical = cat === "medical";

            return (
              <div key={cat} className="space-y-2.5">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {catCards.map((card) => {
                    const count = sets.filter(
                      (s) =>
                        s.category === card.category &&
                        s.institution.toLowerCase() ===
                          card.institution.toLowerCase()
                    ).length;

                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setSelectedCard(card)}
                        className={`group rounded-xl border overflow-hidden text-center transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer flex flex-col ${
                          isMedical
                            ? "border-[#86efac] bg-[#dcfce7]"
                            : "border-[#cbd5e1] bg-[#edf2f7]"
                        }`}
                      >
                        <div className="flex-1 min-h-[145px] sm:min-h-[165px] px-4 py-6 flex flex-col items-center justify-center gap-2">
                          <span className="text-sm sm:text-base font-bold text-slate-900 leading-snug group-hover:text-[#0d6efd] transition-colors">
                            {card.institution}
                          </span>
                          {count > 0 ? (
                            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                              {toBn(count)}টি সেট
                            </span>
                          ) : (
                            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-100/90 text-amber-800 border border-amber-200">
                              Upcoming
                            </span>
                          )}
                        </div>
                        <div
                          className={`bg-white py-2 px-3 border-t text-[11px] font-bold text-slate-600 ${
                            isMedical ? "border-[#86efac]" : "border-slate-200"
                          }`}
                        >
                          {CATEGORY_LABELS[cat]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewSet && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {previewSet.title}
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  {previewSet.institution} • {previewSet.subject} • {toBn(previewSet.questions.length)}টি প্রশ্ন
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewSet(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {previewSet.questions.slice(0, 30).map((q: any, idx: number) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  {q.section && (
                    <div className="text-[11px] font-black text-blue-700">
                      {q.section}
                    </div>
                  )}
                  {q.context && (
                    <p className="text-slate-700 whitespace-pre-line leading-relaxed">
                      <strong>{toBn(idx + 1)}।</strong> {q.context}
                    </p>
                  )}
                  {q.q && (
                    <p className="font-bold text-slate-900">
                      {!q.context ? `${toBn(idx + 1)}। ` : ""}
                      {q.q}
                    </p>
                  )}
                  {Array.isArray(q.subQuestions) && q.subQuestions.length > 0 && (
                    <div className="pl-3 space-y-1 text-slate-700">
                      {q.subQuestions.map((sq: any, sIdx: number) => (
                        <div key={sIdx} className="flex justify-between gap-2">
                          <span>
                            <strong>{sq.label}.</strong> {sq.text}
                          </span>
                          {sq.marks && (
                            <span className="font-bold">{toBn(sq.marks)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {Array.isArray(q.options) && q.options.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1 text-slate-700">
                      {q.options.map((opt: string, oIdx: number) => (
                        <div key={oIdx}>
                          {["ক", "খ", "গ", "ঘ"][oIdx]}. {opt}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewSet(null)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                onClick={() => handleLoadIntoMaker(previewSet)}
                className="px-4 py-2 rounded-xl bg-[#0d6efd] text-white text-xs font-black cursor-pointer"
              >
                ১ ক্লিকে প্রশ্নপত্রে নিন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
