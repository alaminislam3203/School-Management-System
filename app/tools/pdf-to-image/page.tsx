"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaImages,
  FaUpload,
  FaDownload,
  FaSpinner,
  FaArrowRight,
  FaFilePdf,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import { loadPdfJs } from "@/lib/clientPdfTools";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
}

export default function PdfToImagePage() {
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [fileName, setFileName] = useState("");
  const [working, setWorking] = useState(false);

  const handlePdfPick = async (file?: File | null) => {
    if (!file) return;
    setFileName(file.name.replace(/\.pdf$/i, "") || "page");
    setPages([]);
    setWorking(true);

    try {
      const pdfjsLib = await loadPdfJs();
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await pdfjsLib.getDocument({ data: bytes }).promise;
      const limit = Math.min(doc.numPages, 25);
      const rendered: RenderedPage[] = [];

      for (let i = 1; i <= limit; i++) {
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale: 1.8 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        await page.render({ canvasContext: ctx, viewport }).promise;
        rendered.push({
          pageNumber: i,
          dataUrl: canvas.toDataURL("image/jpeg", 0.92),
        });
      }

      setPages(rendered);
      toast.success(`${rendered.length}টি পৃষ্ঠা JPG ছবিতে রূপান্তর হয়েছে!`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "PDF পড়া যায়নি");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">PDF to JPG</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            PDF to JPG / Image কনভার্টার
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            যেকোনো PDF-এর প্রতিটি পৃষ্ঠা হাই-রেজোলিউশন JPG ছবিতে রূপান্তর করে ডাউনলোড করুন।
          </p>
        </div>

        <Link
          href="/tools/pdf-utility?tab=img2pdf"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaFilePdf className="w-3.5 h-3.5" />
          <span>Image to PDF</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="border-2 border-dashed border-slate-200 hover:border-[#0d6efd] rounded-xl p-6 text-center bg-slate-50/50 cursor-pointer">
          <input
            type="file"
            accept=".pdf,application/pdf"
            id="pdf2img-input"
            className="hidden"
            onChange={(e) => void handlePdfPick(e.target.files?.[0])}
          />
          <label htmlFor="pdf2img-input" className="cursor-pointer block">
            {working ? (
              <FaSpinner className="w-8 h-8 text-[#0d6efd] animate-spin mx-auto mb-2" />
            ) : (
              <FaUpload className="w-8 h-8 text-[#0d6efd] mx-auto mb-2" />
            )}
            <span className="text-xs sm:text-sm font-bold text-slate-700 block">
              {working ? "পৃষ্ঠাগুলো ছবিতে রূপান্তর হচ্ছে..." : "PDF ফাইল আপলোড করুন (সর্বোচ্চ ২৫ পৃষ্ঠা)"}
            </span>
          </label>
        </div>

        {pages.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pages.map((p) => (
              <div
                key={p.pageNumber}
                className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2.5"
              >
                <img
                  src={p.dataUrl}
                  alt={`Page ${p.pageNumber}`}
                  className="w-full h-56 object-contain rounded-lg bg-white border border-slate-200"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-700">
                    পৃষ্ঠা {p.pageNumber}
                  </span>
                  <a
                    href={p.dataUrl}
                    download={`${fileName}-page-${p.pageNumber}.jpg`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-xs font-bold"
                  >
                    <FaDownload className="w-3 h-3" />
                    <span>JPG সেভ</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h3 className="text-sm font-black text-slate-800">🖼️ কীভাবে কাজ করে?</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            PDF নির্বাচন করার সাথে সাথেই প্রতিটি পৃষ্ঠা স্পষ্ট JPG ছবিতে রূপান্তর হয়ে যাবে। পছন্দের পৃষ্ঠাটি ১ ক্লিকে সেভ করুন।
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-black text-slate-800">🔒 গোপনীয়তা</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            কোনো ফাইল সার্ভারে পাঠানো হয় না; আপনার ব্রাউজারেই অফলাইন-গতিতে রেন্ডার হয়।
          </p>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
