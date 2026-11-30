"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FaKey,
  FaPlus,
  FaXmark,
  FaCheck,
  FaTrashCan,
  FaCopy,
  FaCircleCheck,
  FaCircle,
  FaInfo,
  FaSquareCheck,
  FaArrowRight,
  FaQrcode,
  FaDownload,
  FaSliders,
  FaPenToSquare,
  FaClock,
  FaBullseye,
  FaFloppyDisk,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import DynamicQRCode from "@/components/common/DynamicQRCode";

const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number | string): string {
  return String(num).replace(/\d/g, (d) => BANGLA_NUMS[parseInt(d, 10)] || d);
}

export interface OmrToken {
  id: string;
  tokenCode: string;
  title: string;
  templateType: "signature" | "standard";
  sheetCode: string;
  negativeMarks: number;
  totalQuestions: number;
  createdAt: string;
  creatorName?: string;
  answerKeys?: {
    [setCode: string]: { [questionNum: number]: number };
  };
}

const STORAGE_KEY = "teacher_omr_tokens_v1";

export default function OmrTokensPage() {
  const [tokens, setTokens] = useState<OmrToken[]>([]);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [copiedTokenId, setCopiedTokenId] = useState<string | null>(null);
  const [previewQrToken, setPreviewQrToken] = useState<OmrToken | null>(null);

  // Manage Answer Sheet & Token Details State (Matching uploaded screenshot)
  const [managingToken, setManagingToken] = useState<OmrToken | null>(null);
  const [activeSetCode, setActiveSetCode] = useState<string>("ক");
  const [currentAnswers, setCurrentAnswers] = useState<{ [q: number]: number }>({});
  const [isEditingToken, setIsEditingToken] = useState<boolean>(false);
  const [editTitle, setEditTitle] = useState<string>("");
  const [editQuestions, setEditQuestions] = useState<number>(30);
  const [editNegative, setEditNegative] = useState<number>(0);

  // Form State matching Screenshot 1, 2, 4
  const [title, setTitle] = useState<string>("");
  const [templateType, setTemplateType] = useState<"signature" | "standard">("signature");
  const [sheetCode, setSheetCode] = useState<string>("0");
  const [negativeMarks, setNegativeMarks] = useState<number>(0);

  // Load saved tokens & parse URL params from Step 1 (OMR Generator)
  useEffect(() => {
    let localTokens: OmrToken[] = [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        localTokens = JSON.parse(saved);
        setTokens(localTokens);
      }
    } catch {}

    // Fetch from Database API for cross-device sync (production ready)
    const fetchServerTokens = async () => {
      try {
        const res = await fetch("/api/omr/tokens");
        const data = await res.json();
        if (data.success && Array.isArray(data.tokens)) {
          const serverTokens: OmrToken[] = data.tokens;
          const tokenMap = new Map<string, OmrToken>();
          serverTokens.forEach((t) => tokenMap.set(t.tokenCode, t));
          localTokens.forEach((t) => tokenMap.set(t.tokenCode, t));
          const merged = Array.from(tokenMap.values());
          // Sort newest first
          merged.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
          setTokens(merged);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));

          // If local had unsynced tokens, sync them up to server
          if (localTokens.length > 0) {
            fetch("/api/omr/tokens", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ bulkTokens: merged }),
            }).catch(() => {});
          }
        }
      } catch (err) {
        console.warn("Server sync error, continuing with local storage:", err);
      }
    };

    fetchServerTokens();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const codeParam = params.get("code");
      const tmplParam = params.get("template");
      const titleParam = params.get("title");
      if (codeParam) {
        setSheetCode(codeParam);
        setShowCreateModal(true);
      }
      if (tmplParam === "standard" || tmplParam === "signature") {
        setTemplateType(tmplParam);
      }
      if (titleParam) {
        setTitle(titleParam);
      }
    }
  }, []);

  // Save tokens helper
  const saveTokens = (updated: OmrToken[]) => {
    setTokens(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  // Copy token code
  const handleCopyToken = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedTokenId(id);
    toast.success(`টোকেন কপি হয়েছে: ${code}`);
    setTimeout(() => setCopiedTokenId(null), 2500);
  };

  // Delete token
  const handleDeleteToken = async (id: string) => {
    if (confirm("আপনি কি নিশ্চিত এই টোকেনটি মুছে ফেলতে চান?")) {
      const tokenToDelete = tokens.find((t) => t.id === id);
      const updated = tokens.filter((t) => t.id !== id);
      saveTokens(updated);
      toast.success("টোকেন মুছে ফেলা হয়েছে");

      // Delete from Database API
      try {
        await fetch(
          `/api/omr/tokens?id=${encodeURIComponent(id)}&tokenCode=${encodeURIComponent(
            tokenToDelete?.tokenCode || ""
          )}`,
          { method: "DELETE" }
        );
      } catch {}
    }
  };

  // Handle Token Generation (Modal Submit)
  const handleGenerateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("অনুগ্রহ করে পরীক্ষার টাইটেল দিন");
      return;
    }

    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const newToken: OmrToken = {
      id: "tkn-" + Date.now(),
      tokenCode: `OMR-${randomNum}`,
      title: title.trim(),
      templateType,
      sheetCode: sheetCode.trim() || "0",
      negativeMarks,
      totalQuestions: templateType === "signature" ? 40 : 20,
      createdAt: new Date().toLocaleDateString("bn-BD"),
      creatorName: "Merxo Dev",
      answerKeys: {
        "ক": {},
        "খ": {},
        "গ": {},
        "ঘ": {},
      },
    };

    const updated = [newToken, ...tokens];
    saveTokens(updated);
    setShowCreateModal(false);
    setTitle("");
    setSheetCode("0");
    setNegativeMarks(0);
    setTemplateType("signature");
    toast.success("নতুন OMR টোকেন সফলভাবে তৈরি হয়েছে!");

    // Save to Database API for cross-device & production sync
    try {
      await fetch("/api/omr/tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: newToken }),
      });
    } catch (err) {
      console.warn("Failed to persist token to server:", err);
    }
  };

  // Open Manage Answer Sheet & Token Details Modal
  const handleOpenManageModal = (token: OmrToken) => {
    setManagingToken(token);
    setActiveSetCode("ক");
    const existingAnswers = token.answerKeys?.["ক"] || {};
    setCurrentAnswers({ ...existingAnswers });
    setEditTitle(token.title);
    setEditQuestions(
      token.totalQuestions || (token.templateType === "signature" ? 40 : 20)
    );
    setEditNegative(token.negativeMarks || 0);
    setIsEditingToken(false);
  };

  // Switch Set (e.g. ক, খ, গ, ঘ)
  const handleSelectSet = (setCode: string) => {
    if (managingToken) {
      // Buffer current answers into token's memory
      const updatedKeys = {
        ...(managingToken.answerKeys || {}),
        [activeSetCode]: currentAnswers,
      };
      setManagingToken({
        ...managingToken,
        answerKeys: updatedKeys,
      });
      // Load selected set's answers
      const newAnswers = updatedKeys[setCode] || {};
      setCurrentAnswers({ ...newAnswers });
      setActiveSetCode(setCode);
    }
  };

  // Toggle OMR bubble choice for question
  const handleToggleAnswer = (questionNum: number, optionIdx: number) => {
    setCurrentAnswers((prev) => {
      const updated = { ...prev };
      if (updated[questionNum] === optionIdx) {
        delete updated[questionNum]; // unmark if tapped again
      } else {
        updated[questionNum] = optionIdx;
      }
      return updated;
    });
  };

  // Save Answer Sheet & Token Details to Local & Server
  const handleSaveAnswers = async () => {
    if (!managingToken) return;

    const updatedKeys = {
      ...(managingToken.answerKeys || {}),
      [activeSetCode]: currentAnswers,
    };

    const updatedToken: OmrToken = {
      ...managingToken,
      title: editTitle.trim() || managingToken.title,
      totalQuestions: Number(editQuestions) || 30,
      negativeMarks: Number(editNegative) || 0,
      answerKeys: updatedKeys,
    };

    const updatedList = tokens.map((t) =>
      t.id === updatedToken.id ? updatedToken : t
    );
    saveTokens(updatedList);
    setManagingToken(updatedToken);
    setIsEditingToken(false);
    toast.success(`সেট "${activeSetCode}" এর উত্তরপত্র সফলভাবে সংরক্ষিত হয়েছে!`);

    // Persist to Neon Postgres via API
    try {
      await fetch("/api/omr/tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: updatedToken }),
      });
    } catch (err) {
      console.warn("Server save error:", err);
    }
  };

  // Complete & Close
  const handleCompleteAnswers = () => {
    handleSaveAnswers();
    setManagingToken(null);
  };

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto font-sans">
      {/* ─── Breadcrumb ─── */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
        <Link href="/teacher" className="hover:text-slate-800 transition-colors">
          ড্যাশবোর্ড
        </Link>
        <span>/</span>
        <span className="text-slate-800">OMR টোকেন</span>
      </div>

      {/* ─── MAIN WHITE CARD (SCREENSHOT 3) ─── */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {/* Header Bar with + New Token Button */}
        <div className="p-4 sm:p-5 flex items-center justify-between border-b border-slate-100">
          <h1 className="text-base sm:text-lg font-bold text-slate-900 font-bangla">
            আমার তৈরী OMR টোকেন
          </h1>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <FaPlus className="w-3 h-3" />
            <span>+ New Token</span>
          </button>
        </div>

        {/* Tokens List or Empty State */}
        {tokens.length === 0 ? (
          /* Empty State (Matching Screenshot 3) */
          <div className="py-16 sm:py-24 px-4 text-center">
            <p className="text-xs sm:text-sm text-slate-500 font-normal">
              No OMR tokens available yet.
            </p>
          </div>
        ) : (
          /* Active Tokens Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs font-bold font-bangla">
                  <th className="py-3 px-4">টোকেন কোড</th>
                  <th className="py-3 px-3 text-center">QR কোড</th>
                  <th className="py-3 px-4">পরীক্ষার টাইটেল</th>
                  <th className="py-3 px-4">টেমপ্লেট</th>
                  <th className="py-3 px-4 text-center">নেগেটিভ মার্ক</th>
                  <th className="py-3 px-4 text-center">তারিখ</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {tokens.map((token) => (
                  <tr key={token.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Token Code */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      <div className="flex items-center gap-1.5">
                        <span className="bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md text-xs font-bold border border-slate-200">
                          {token.tokenCode}
                        </span>
                        <button
                          onClick={() => handleCopyToken(token.tokenCode, token.id)}
                          title="টোকেন কপি করুন"
                          className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {copiedTokenId === token.id ? (
                            <FaCheck className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <FaCopy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* QR Code */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => setPreviewQrToken(token)}
                        title="QR কোড বড় করে দেখুন ও ডাউনলোড করুন"
                        className="p-1 rounded-md border border-slate-200 hover:border-slate-400 bg-white shadow-2xs hover:scale-110 transition-all inline-block"
                      >
                        <DynamicQRCode value={token.tokenCode} size={28} />
                      </button>
                    </td>

                    {/* Title */}
                    <td className="py-3.5 px-4 font-bold text-slate-900 font-bangla">
                      {token.title}
                    </td>

                    {/* Template */}
                    <td className="py-3.5 px-4 font-bangla">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          token.templateType === "signature"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-blue-50 text-blue-700 border border-blue-200"
                        }`}
                      >
                        {token.templateType === "signature" ? "সিগনেচার" : "সাধারণ"}
                      </span>
                    </td>

                    {/* Negative Mark */}
                    <td className="py-3.5 px-4 text-center font-mono text-slate-600">
                      {token.negativeMarks}
                    </td>

                    {/* Created Date */}
                    <td className="py-3.5 px-4 text-center text-xs text-slate-500 font-bangla">
                      {token.createdAt}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/teacher/omr/evaluate?token=${token.tokenCode}`}
                          className="px-2.5 py-1 rounded-md bg-[#051e36] hover:bg-slate-800 text-white text-[11px] font-bold font-bangla flex items-center gap-1 shadow-2xs transition-colors"
                        >
                          <FaSquareCheck className="w-3 h-3 text-emerald-400" />
                          <span>মূল্যায়ন</span>
                        </Link>

                        <button
                          onClick={() => handleOpenManageModal(token)}
                          className="px-2.5 py-1 rounded-md bg-[#0284c7] hover:bg-[#0369a1] text-white text-[11px] font-bold font-bangla flex items-center gap-1 shadow-2xs transition-colors"
                          title="উত্তরপত্র ও তথ্য ম্যানেজ করুন"
                        >
                          <FaSliders className="w-3 h-3 text-cyan-200" />
                          <span>ম্যানেজ</span>
                        </button>

                        <button
                          onClick={() => handleDeleteToken(token.id)}
                          title="মুছে ফেলুন"
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                        >
                          <FaTrashCan className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── MODAL: নতুন টোকেন তৈরী (SCREENSHOT 1, 2, 4) ─── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
            {/* Modal Header (Dark Blue / Slate) */}
            <div className="bg-[#243547] text-white px-5 py-4 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-base font-bangla">
                নতুন টোকেন তৈরী
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleGenerateToken} className="p-5 overflow-y-auto space-y-4 flex-1">
              {/* Green Info Alert Box (Matching Screenshot 1) */}
              <div className="bg-[#edfbf2] border border-[#bbf2cd] rounded-xl p-3.5 flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                  i
                </div>
                <p className="text-xs text-[#166534] leading-relaxed font-bangla">
                  টোকেন এর মধ্যে আপনার পরীক্ষার উত্তরপত্র, কোন OMR টেমপ্লেট এ পরীক্ষা নিয়েছেন এই তথ্য গুলো থাকবে।
                </p>
              </div>

              {/* Title Input Field */}
              <div>
                <input
                  type="text"
                  required
                  placeholder="পরীক্ষা বা একটি টাইটেল দিন"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 font-bangla"
                />
              </div>

              {/* Template Selection Section */}
              <div className="space-y-2">
                <label className="block text-xs sm:text-sm font-bold text-slate-800 font-bangla">
                  OMR Template নির্বাচন করুন
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {/* Card 1: সিগনেচার */}
                  <div
                    onClick={() => setTemplateType("signature")}
                    className={`relative p-3 rounded-xl border cursor-pointer transition-all flex flex-col items-center justify-between text-center bg-white ${
                      templateType === "signature"
                        ? "border-2 border-emerald-500 shadow-2xs"
                        : "border-slate-300 hover:border-slate-400"
                    }`}
                  >
                    {/* Top Right Checkbox Circle */}
                    <div className="absolute top-2 right-2">
                      {templateType === "signature" ? (
                        <FaCircleCheck className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-slate-300" />
                      )}
                    </div>

                    {/* Thumbnail Preview representation of signature OMR */}
                    <div className="w-full h-32 bg-slate-50 rounded-lg border border-slate-200 p-1.5 flex flex-col items-center justify-between overflow-hidden">
                      {/* Top Timing row */}
                      <div className="w-full flex justify-between items-center px-1 py-0.5 border-b border-rose-200">
                        <div className="w-1.5 h-1.5 bg-black" />
                        <div className="flex gap-1">
                          <div className="w-1 h-1 bg-black" />
                          <div className="w-1 h-1 bg-black" />
                          <div className="w-1 h-1 bg-black" />
                        </div>
                        <div className="w-1.5 h-1.5 bg-black" />
                      </div>

                      {/* Header signature area */}
                      <div className="w-full border border-rose-200 bg-rose-50/50 p-1 rounded-xs text-[7px] text-rose-800 font-bangla flex justify-around">
                        <span>স্বাক্ষর ১</span>
                        <span>স্বাক্ষর ২</span>
                      </div>

                      {/* Pink Bubble Columns */}
                      <div className="w-full grid grid-cols-4 gap-1 pt-1">
                        {Array.from({ length: 4 }).map((_, c) => (
                          <div key={c} className="space-y-0.5">
                            {Array.from({ length: 6 }).map((_, r) => (
                              <div
                                key={r}
                                className="h-1 bg-rose-300/80 rounded-full"
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Label */}
                    <span className="text-xs sm:text-sm font-bold text-slate-800 font-bangla mt-2">
                      সিগনেচার
                    </span>
                  </div>

                  {/* Card 2: সাধারণ */}
                  <div
                    onClick={() => setTemplateType("standard")}
                    className={`relative p-3 rounded-xl border cursor-pointer transition-all flex flex-col items-center justify-between text-center bg-white ${
                      templateType === "standard"
                        ? "border-2 border-emerald-500 shadow-2xs"
                        : "border-slate-300 hover:border-slate-400"
                    }`}
                  >
                    {/* Top Right Checkbox Circle */}
                    <div className="absolute top-2 right-2">
                      {templateType === "standard" ? (
                        <FaCircleCheck className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-slate-300" />
                      )}
                    </div>

                    {/* Thumbnail Preview representation of standard OMR */}
                    <div className="w-full h-32 bg-slate-50 rounded-lg border border-slate-200 p-1.5 flex flex-col items-center justify-between overflow-hidden">
                      {/* Top Header */}
                      <div className="w-full text-center border-b border-slate-200 pb-0.5">
                        <div className="h-1 bg-slate-400 w-12 mx-auto rounded-full" />
                        <div className="h-0.5 bg-slate-300 w-16 mx-auto rounded-full mt-0.5" />
                      </div>

                      {/* Timing marks */}
                      <div className="w-full flex justify-between items-center px-1 my-0.5">
                        <div className="w-2 h-1.5 bg-black" />
                        <div className="flex gap-0.5">
                          <div className="w-1 h-1.5 bg-black" />
                          <div className="w-1 h-1.5 bg-black" />
                          <div className="w-1 h-1.5 bg-black" />
                        </div>
                        <div className="w-2 h-1.5 bg-black" />
                      </div>

                      {/* 2 Bubble Columns */}
                      <div className="w-full grid grid-cols-2 gap-2 pt-1 px-1">
                        {Array.from({ length: 2 }).map((_, c) => (
                          <div key={c} className="space-y-1">
                            {Array.from({ length: 5 }).map((_, r) => (
                              <div
                                key={r}
                                className="h-1 bg-slate-400 rounded-full"
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Label */}
                    <span className="text-xs sm:text-sm font-bold text-slate-800 font-bangla mt-2">
                      সাধারণ
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic Input (Matching Screenshot 1 & 4) */}
              {templateType === "standard" ? (
                /* 2 inputs side by side or code input */
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      placeholder="OMR Sheet Code"
                      value={sheetCode === "0" ? "" : sheetCode}
                      onChange={(e) => setSheetCode(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      value={sheetCode === "0" ? 0 : sheetCode}
                      onChange={(e) => setSheetCode(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
                    />
                  </div>
                </div>
              ) : (
                /* Simple number input */
                <div>
                  <input
                    type="number"
                    value={sheetCode}
                    onChange={(e) => setSheetCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
                  />
                </div>
              )}

              {/* Negative Marks Dropdown (Matching Screenshot 2) */}
              <div>
                <select
                  value={negativeMarks}
                  onChange={(e) => setNegativeMarks(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans bg-white"
                >
                  <option value={0}>Negetive Marks (0)</option>
                  <option value={0}>0</option>
                  <option value={0.25}>0.25</option>
                  <option value={0.5}>0.5</option>
                </select>
              </div>

              {/* Generate Token Button (Matching Screenshot 1, 2, 4) */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-[#22c55e] hover:bg-[#16a34a] text-white font-bold text-sm tracking-wide transition-colors shadow-2xs"
                >
                  Generate Token
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: DYNAMIC QR CODE PREVIEW & DOWNLOAD ─── */}
      {previewQrToken && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150 text-center">
            {/* Header */}
            <div className="bg-[#051e36] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaQrcode className="w-4 h-4 text-emerald-400" />
                <h4 className="font-bold text-sm font-bangla">
                  টোকেন QR কোড
                </h4>
              </div>
              <button
                onClick={() => setPreviewQrToken(null)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              <div>
                <h5 className="font-bold text-base text-slate-900 font-bangla">
                  {previewQrToken.title}
                </h5>
                <p className="text-xs text-slate-500 font-mono mt-0.5 font-bold">
                  {previewQrToken.tokenCode}
                </p>
              </div>

              {/* Dynamic QR Code Box */}
              <div className="p-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl inline-block shadow-inner">
                <DynamicQRCode
                  value={previewQrToken.tokenCode}
                  size={160}
                  title={`QR for ${previewQrToken.tokenCode}`}
                />
              </div>

              <p className="text-xs text-slate-500 font-bangla">
                QR কোডে ক্লিক করে সরাসরি PNG হিসেবে ডাউনলোড করুন অথবা মূল্যায়ন পেজে ব্যবহার করুন।
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <Link
                  href={`/teacher/omr/evaluate?token=${previewQrToken.tokenCode}`}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#051e36] hover:bg-slate-800 text-white text-xs font-bold font-bangla flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                >
                  <FaSquareCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>মূল্যায়নে যান</span>
                </Link>

                <button
                  onClick={() => setPreviewQrToken(null)}
                  className="py-2 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium font-bangla transition-colors"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
