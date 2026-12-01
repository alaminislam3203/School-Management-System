"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FaFilePdf,
  FaDownload,
  FaCircleCheck,
  FaSpinner,
  FaTriangleExclamation,
  FaPrint,
  FaHouse,
} from "react-icons/fa6";
import type { PublicQuestionPaperSnapshot } from "@/lib/publicQuestionPdf";
import DynamicQRCode from "@/components/common/DynamicQRCode";
import { nativePrintHtml, triggerUrlDownload } from "@/lib/questionPaperPdf";

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const OPTION_LETTERS = ["ক", "খ", "গ", "ঘ", "ঙ", "চ"];

function toBn(num: number | string): string {
  return String(num)
    .split("")
    .map((ch) => {
      const n = parseInt(ch, 10);
      return Number.isNaN(n) ? ch : BANGLA_DIGITS[n];
    })
    .join("");
}

export default function PublicQuestionPdfAutoDownloadPage() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";

  const [paper, setPaper] = useState<PublicQuestionPaperSnapshot | null>(null);
  const [printHtml, setPrintHtml] = useState<string>("");
  const [status, setStatus] = useState<
    "loading" | "generating" | "downloaded" | "print-fallback" | "error"
  >("loading");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [fileName, setFileName] = useState<string>("question-paper.pdf");
  const [serverPdfAvailable, setServerPdfAvailable] = useState<boolean>(false);
  const [qrUrl, setQrUrl] = useState<string>("");

  const hasAutoTriggeredRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined" && id) {
      setQrUrl(`${window.location.origin}/q/${id}`);
    }
  }, [id]);

  useEffect(() => {
    if (!id) {
      setErrorMsg("সঠিক প্রশ্নপত্রের QR লিংক পাওয়া যায়নি।");
      setStatus("error");
      return;
    }

    let cancelled = false;

    async function loadAndAutoDownload() {
      setStatus("loading");
      setErrorMsg("");

      try {
        // 1. Load paper metadata/questions + stored WYSIWYG print HTML in parallel
        const [metaRes, htmlRes] = await Promise.all([
          fetch(`/api/public/question-pdf?id=${encodeURIComponent(id)}`, {
            cache: "no-store",
          }),
          fetch(
            `/api/public/question-pdf?id=${encodeURIComponent(id)}&html=1`,
            { cache: "no-store" }
          ),
        ]);

        const metaData = await metaRes.json();
        const htmlData = await htmlRes.json().catch(() => null);

        if (cancelled) return;

        if (!metaRes.ok || !metaData?.success || !metaData?.paper) {
          setErrorMsg(
            metaData?.error || "এই QR কোডের প্রশ্নপত্রটি খুঁজে পাওয়া যায়নি।"
          );
          setStatus("error");
          return;
        }

        setPaper(metaData.paper);
        if (htmlData?.success && htmlData?.html) {
          setPrintHtml(htmlData.html);
          if (htmlData.fileName) {
            setFileName(`${htmlData.fileName}.pdf`);
          }
        }

        // 2. Prepare TRUE vector HD PDF on server (real selectable/copyable text + crisp QR code)
        setStatus("generating");
        const pdfCheckRes = await fetch(
          `/api/q/${encodeURIComponent(id)}?check=1`,
          { cache: "no-store" }
        );

        if (cancelled) return;

        if (pdfCheckRes.ok) {
          const checkData = await pdfCheckRes.json();
          if (checkData?.fileName) setFileName(checkData.fileName);
          setServerPdfAvailable(true);

          if (!hasAutoTriggeredRef.current) {
            hasAutoTriggeredRef.current = true;
            triggerUrlDownload(
              `/api/q/${encodeURIComponent(id)}`,
              checkData?.fileName || "question-paper.pdf"
            );
          }
          setStatus("downloaded");
          return;
        }

        // 3. Fallback when headless Chromium is unavailable in local dev:
        // Use browser native Print -> "Save as PDF" (still 100% vector HD copyable text!)
        setServerPdfAvailable(false);
        setStatus("print-fallback");
        if (!hasAutoTriggeredRef.current) {
          hasAutoTriggeredRef.current = true;
          if (htmlData?.success && htmlData?.html) {
            await nativePrintHtml(htmlData.html);
          } else {
            window.print();
          }
        }
      } catch (err) {
        console.error("Auto PDF download error:", err);
        if (!cancelled) {
          setErrorMsg("PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
          setStatus("error");
        }
      }
    }

    loadAndAutoDownload();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleManualDownload = async () => {
    if (serverPdfAvailable) {
      triggerUrlDownload(`/api/q/${encodeURIComponent(id)}`, fileName);
      return;
    }
    setStatus("generating");
    try {
      const checkRes = await fetch(
        `/api/q/${encodeURIComponent(id)}?check=1`,
        { cache: "no-store" }
      );
      if (checkRes.ok) {
        const data = await checkRes.json();
        setServerPdfAvailable(true);
        triggerUrlDownload(
          `/api/q/${encodeURIComponent(id)}`,
          data?.fileName || fileName
        );
        setStatus("downloaded");
        return;
      }
    } catch {}

    setStatus("print-fallback");
    if (printHtml) {
      await nativePrintHtml(printHtml);
    } else {
      window.print();
    }
  };

  const handlePrint = async () => {
    if (printHtml) {
      await nativePrintHtml(printHtml);
    } else {
      window.print();
    }
  };

  if (status === "error") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg max-w-md w-full p-7 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <FaTriangleExclamation className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#051e36]">
            প্রশ্নপত্র পাওয়া যায়নি
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            {errorMsg || "এই QR কোডটি সঠিক নয় বা প্রশ্নপত্রটি মুছে ফেলা হয়েছে।"}
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#051e36] hover:bg-[#0a3054] text-white text-sm font-bold transition-colors"
          >
            <FaHouse className="w-3.5 h-3.5" />
            <span>হোম পেজে ফিরে যান</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-3 sm:px-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Top Auto-Download Status Bar (Hidden during print) */}
        <div className="no-print bg-gradient-to-r from-[#051e36] via-[#073157] to-[#0a3e6b] text-white rounded-2xl p-5 shadow-lg border border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              {status === "downloaded" || status === "print-fallback" ? (
                <FaCircleCheck className="w-6 h-6 text-emerald-400" />
              ) : (
                <FaSpinner className="w-6 h-6 text-sky-300 animate-spin" />
              )}
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold leading-tight">
                {status === "loading" && "প্রশ্নপত্র লোড হচ্ছে..."}
                {status === "generating" &&
                  "অরিজিনাল HD PDF তৈরি ও ডাউনলোড হচ্ছে..."}
                {status === "downloaded" &&
                  "অরিজিনাল HD PDF অটো ডাউনলোড শুরু হয়েছে!"}
                {status === "print-fallback" &&
                  "প্রিন্ট / 'Save as PDF' প্রস্তুত হয়েছে!"}
              </h1>
              <p className="text-xs sm:text-sm text-sky-100/85 mt-0.5">
                {status === "downloaded"
                  ? `${fileName} (HD ভেক্টর টেক্সট ও QR কোডসহ) — ডাউনলোড শুরু না হলে পাশের বাটনে ক্লিক করুন।`
                  : status === "print-fallback"
                  ? "প্রিন্ট ডায়ালগ থেকে 'Save as PDF' সিলেক্ট করলে একদম ক্লিয়ার কপিযোগ্য টেক্সট PDF সেভ হবে।"
                  : "কোনো বাটনে ক্লিক করতে হবে না, কয়েক সেকেন্ডের মধ্যে অরিজিনাল PDF ডাউনলোড হয়ে যাবে।"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleManualDownload}
              disabled={status === "loading" || status === "generating"}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <FaDownload className="w-3.5 h-3.5" />
              <span>PDF ডাউনলোড</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={!paper}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              <FaPrint className="w-3.5 h-3.5" />
              <span>প্রিন্ট</span>
            </button>
          </div>
        </div>

        {/* Clean On-Screen Question Paper Preview (with Vector QR Code in Header) */}
        {paper ? (
          <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-5 sm:p-10 text-slate-900">
            {/* Header */}
            <div className="text-center border-b border-slate-300 pb-4 mb-5 relative min-h-[78px] px-16 sm:px-20">
              {/* Top-Left: Dynamic Scannable QR Code */}
              {qrUrl && (
                <div
                  data-qr-header-box="true"
                  className="absolute top-0 left-0 flex flex-col items-center shrink-0"
                >
                  <div className="bg-white border border-slate-300 rounded-md p-1 shadow-2xs">
                    <DynamicQRCode
                      value={qrUrl}
                      size={52}
                      fgColor="#0f172a"
                      bgColor="#ffffff"
                      includeMargin={true}
                      clickableDownload={false}
                      title={`PDF অটো ডাউনলোড QR: ${qrUrl}`}
                    />
                  </div>
                  <span className="text-[8px] font-bold text-slate-600 mt-0.5 leading-none">
                    PDF স্ক্যান
                  </span>
                </div>
              )}

              {paper.showSetCode && (
                <div className="sm:absolute sm:top-0 sm:right-0 inline-flex items-center gap-1.5 text-xs font-bold mb-2 sm:mb-0">
                  <span>সেট কোড:</span>
                  <span className="border border-slate-900 px-2 py-0.5 font-black">
                    {paper.setCode || "ক"}
                  </span>
                </div>
              )}

              {paper.institutionName &&
                paper.institutionName !== "প্রধান প্রতিষ্ঠান" && (
                  <h2
                    className="text-xl sm:text-2xl font-black leading-tight"
                    style={{ color: paper.institutionColor || "#0f172a" }}
                  >
                    {paper.institutionName}
                  </h2>
                )}
              {paper.addressText && (
                <p className="text-xs text-slate-500 mt-0.5">
                  {paper.addressText}
                </p>
              )}
              {paper.showExamName && paper.examName && (
                <p className="text-base font-bold text-slate-800 mt-1">
                  {paper.examName}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-sm font-bold text-slate-900 mt-1">
                {paper.showClassName && paper.className && (
                  <span>{paper.className}</span>
                )}
                {paper.showSubjectName && paper.subject && (
                  <span>{paper.subject}</span>
                )}
              </div>
              {paper.showChapterName && paper.chapter && (
                <p className="text-xs text-slate-500 italic mt-0.5">
                  অধ্যায়: {paper.chapter}
                </p>
              )}

              <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800 mt-4">
                <span>
                  সময়— {toBn(paper.timeMinutes || paper.questions.length)} মিনিট
                </span>
                <span>পূর্ণমান— {toBn(paper.questions.length)}</span>
              </div>
            </div>

            {/* Questions Grid */}
            <div
              className={`grid gap-x-8 gap-y-4 ${
                paper.columns === 1
                  ? "grid-cols-1"
                  : "grid-cols-1 md:grid-cols-2"
              }`}
            >
              {paper.questions.map((qItem, idx) => (
                <div
                  key={qItem.id || idx}
                  className="text-sm leading-relaxed space-y-1.5 break-inside-avoid"
                >
                  {qItem.context && (
                    <p className="text-xs text-slate-600 italic border-l-2 border-slate-300 pl-2.5 whitespace-pre-line">
                      {qItem.context}
                    </p>
                  )}

                  <p className="font-semibold text-slate-900">
                    <span className="font-bold mr-1">{toBn(idx + 1)}।</span>
                    {qItem.q}
                    {qItem.boardInfo && (
                      <span className="text-xs font-normal text-slate-500 ml-1.5">
                        [{qItem.boardInfo}]
                      </span>
                    )}
                  </p>

                  {Array.isArray(qItem.romanPoints) &&
                    qItem.romanPoints.length > 0 && (
                      <div className="pl-5 text-xs text-slate-700 space-y-0.5">
                        {qItem.romanPoints.map((pt, rIdx) => (
                          <div key={rIdx}>
                            {["i", "ii", "iii", "iv"][rIdx] || rIdx + 1}. {pt}
                          </div>
                        ))}
                      </div>
                    )}

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-4 text-xs sm:text-[13px] text-slate-700">
                    {(qItem.opts || []).map((opt, oIdx) => {
                      const isAns = paper.showAnswerSheet && qItem.ans === oIdx;
                      return (
                        <div
                          key={oIdx}
                          className={
                            isAns ? "font-bold text-emerald-700" : ""
                          }
                        >
                          <span className="font-bold mr-1">
                            ({OPTION_LETTERS[oIdx] || oIdx + 1})
                          </span>
                          {opt}
                          {isAns ? " ✓" : ""}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center flex flex-col items-center justify-center gap-3 text-slate-500">
            <FaFilePdf className="w-10 h-10 text-[#051e36]/30" />
            <p className="text-sm font-semibold">
              প্রশ্নপত্র প্রস্তুত করা হচ্ছে...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
