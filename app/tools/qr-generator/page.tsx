"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { FaQrcode, FaDownload, FaArrowRight, FaFont } from "react-icons/fa6";
import toast from "react-hot-toast";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function QrGeneratorPage() {
  const [value, setValue] = useState("https://shikkhanova.com");
  const [fgColor, setFgColor] = useState("#0A1E3C");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function renderQr() {
      const clean = value.trim();
      if (!clean) {
        setQrDataUrl(null);
        return;
      }

      if (!(window as any).QRCode && !loadedRef.current) {
        loadedRef.current = true;
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement("script");
          s.src =
            "https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js";
          s.async = true;
          s.onload = () => resolve();
          s.onerror = () => reject();
          document.head.appendChild(s);
        }).catch(() => {});
      }

      const QRCodeLib = (window as any).QRCode;
      if (QRCodeLib?.toDataURL && active) {
        try {
          const url = await QRCodeLib.toDataURL(clean, {
            width: 360,
            margin: 2,
            color: {
              dark: fgColor,
              light: "#ffffff",
            },
          });
          if (active) setQrDataUrl(url);
        } catch {}
      }
    }

    void renderQr();
    return () => {
      active = false;
    };
  }, [value, fgColor]);

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">হোম</Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">QR Code Generator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            QR Code জেনারেটর (নোট ও লিংকের জন্য)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            প্রশ্নপত্র, লেকচার শিট, ভিডিও ক্লাস বা যেকোনো টেক্সটের জন্য ১ ক্লিকে ডাউনলোডযোগ্য QR Code তৈরি করুন।
          </p>
        </div>

        <Link
          href="/tools/word-counter"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 self-start sm:self-auto"
        >
          <FaFont className="w-3.5 h-3.5" />
          <span>Word Counter</span>
          <FaArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              লিংক (URL) বা টেক্সট লিখুন
            </label>
            <textarea
              rows={4}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="https://shikkhanova.com"
              className="w-full p-3.5 rounded-xl border border-slate-300 text-sm font-semibold"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-700">QR রঙ:</span>
            {["#0A1E3C", "#0d6efd", "#C8102E", "#059669", "#000000"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFgColor(c)}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                  fgColor === c ? "border-amber-400 scale-110" : "border-slate-200"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col items-center gap-4">
          <div className="w-56 h-56 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center p-3">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Generated QR Code" className="w-full h-full object-contain" />
            ) : (
              <FaQrcode className="w-12 h-12 text-slate-300" />
            )}
          </div>

          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download={`shikkhanova-qr-${Date.now()}.png`}
              onClick={() => toast.success("QR Code ডাউনলোড হয়েছে!")}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-xs font-black"
            >
              <FaDownload className="w-3.5 h-3.5" /> PNG ডাউনলোড করুন
            </a>
          )}
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
