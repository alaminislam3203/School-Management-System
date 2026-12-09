"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  FaQrcode,
  FaDownload,
  FaArrowRight,
  FaFont,
  FaCopy,
  FaLink,
  FaWifi,
  FaPhone,
  FaCircleInfo,
  FaLightbulb,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

type QrMode = "text" | "wifi" | "whatsapp";

export default function QrGeneratorPage() {
  const [mode, setMode] = useState<QrMode>("text");
  const [value, setValue] = useState("https://shikkhanova.com");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiType, setWifiType] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [waNumber, setWaNumber] = useState("01712592519");
  const [waText, setWaText] = useState("আসসালামু আলাইকুম, আমি শিক্ষানোভা সম্পর্কে জানতে চাই।");

  const [fgColor, setFgColor] = useState("#0A1E3C");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [sizePx, setSizePx] = useState<number>(512);

  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const effectivePayload =
    mode === "text"
      ? value.trim()
      : mode === "wifi"
      ? wifiSsid.trim()
        ? `WIFI:T:${wifiType};S:${wifiSsid.trim()};P:${
            wifiType === "nopass" ? "" : wifiPass
          };;`
        : ""
      : waNumber.trim()
      ? `https://wa.me/${
          waNumber.replace(/\D/g, "").startsWith("88")
            ? waNumber.replace(/\D/g, "")
            : `88${waNumber.replace(/\D/g, "")}`
        }${waText.trim() ? `?text=${encodeURIComponent(waText.trim())}` : ""}`
      : "";

  useEffect(() => {
    let active = true;

    async function renderQr() {
      if (!effectivePayload) {
        setQrDataUrl(null);
        setQrSvg(null);
        setQrError(null);
        return;
      }

      try {
        const [dataUrl, svgStr] = await Promise.all([
          QRCode.toDataURL(effectivePayload, {
            width: sizePx,
            margin: 2,
            errorCorrectionLevel: "M",
            color: {
              dark: fgColor,
              light: bgColor,
            },
          }),
          QRCode.toString(effectivePayload, {
            type: "svg",
            margin: 2,
            errorCorrectionLevel: "M",
            color: {
              dark: fgColor,
              light: bgColor,
            },
          }),
        ]);
        if (active) {
          setQrDataUrl(dataUrl);
          setQrSvg(svgStr);
          setQrError(null);
        }
      } catch {
        if (active) {
          setQrDataUrl(null);
          setQrSvg(null);
          setQrError("QR Code তৈরি করা যায়নি। অনুগ্রহ করে তথ্য যাচাই করুন।");
        }
      }
    }

    void renderQr();
    return () => {
      active = false;
    };
  }, [effectivePayload, fgColor, bgColor, sizePx]);

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shikkhanova-qr-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("SVG QR Code ডাউনলোড হয়েছে!");
  };

  const handleCopyPayload = async () => {
    if (!effectivePayload) return;
    try {
      await navigator.clipboard.writeText(effectivePayload);
      toast.success("QR ডেটা কপি হয়েছে!");
    } catch {
      toast.error("কপি করা যায়নি");
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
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
            QR Code জেনারেটর (নোট, লিংক ও Wi-Fi)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            প্রশ্নপত্র, লেকচার শিট, ভিডিও ক্লাস, Wi-Fi বা WhatsApp-এর জন্য ১ ক্লিকে HD PNG ও SVG QR Code তৈরি করুন।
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

      {/* Main Tool Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
          {/* Mode Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
            {[
              { id: "text" as const, label: "লিংক / টেক্সট", icon: FaLink },
              { id: "wifi" as const, label: "Wi-Fi শেয়ার", icon: FaWifi },
              { id: "whatsapp" as const, label: "WhatsApp মেসেজ", icon: FaPhone },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                    mode === tab.id
                      ? "bg-[#0d6efd] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {mode === "text" && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                লিংক (URL) বা যেকোনো টেক্সট লিখুন
              </label>
              <textarea
                rows={4}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="https://shikkhanova.com বা যেকোনো নোট লিখুন..."
                className="w-full p-3.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>
          )}

          {mode === "wifi" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Wi-Fi নেটওয়ার্কের নাম (SSID)
                </label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="যেমন: ShikkhaNova_Campus"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  পাসওয়ার্ড
                </label>
                <input
                  type="text"
                  disabled={wifiType === "nopass"}
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  placeholder="Wi-Fi Password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  সিকিউরিটি ধরন
                </label>
                <select
                  value={wifiType}
                  onChange={(e) => setWifiType(e.target.value as "WPA" | "WEP" | "nopass")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="WPA">WPA / WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">পাসওয়ার্ড ছাড়া (Open)</option>
                </select>
              </div>
            </div>
          )}

          {mode === "whatsapp" && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  WhatsApp নম্বর
                </label>
                <input
                  type="text"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  প্রি-ফিল্ড মেসেজ (ঐচ্ছিক)
                </label>
                <textarea
                  rows={2}
                  value={waText}
                  onChange={(e) => setWaText(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs font-semibold"
                />
              </div>
            </div>
          )}

          {/* Color & Size Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block">
                QR কোডের রঙ:
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {["#0A1E3C", "#0d6efd", "#C8102E", "#059669", "#7c3aed", "#000000"].map(
                  (c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFgColor(c)}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer transition ${
                        fgColor === c
                          ? "border-amber-400 scale-110 ring-2 ring-amber-200"
                          : "border-slate-200"
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={`Color ${c}`}
                    />
                  )
                )}
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  title="কাস্টম রঙ নির্বাচন করুন"
                  className="w-7 h-7 rounded-full border border-slate-300 cursor-pointer p-0 overflow-hidden"
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block">
                ডাউনলোড সাইজ (HD রেজোলিউশন):
              </span>
              <div className="flex items-center gap-2">
                {[
                  { size: 360, label: "Standard (360px)" },
                  { size: 512, label: "HD (512px)" },
                  { size: 1024, label: "Print (1024px)" },
                ].map((opt) => (
                  <button
                    key={opt.size}
                    type="button"
                    onClick={() => setSizePx(opt.size)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      sizePx === opt.size
                        ? "bg-[#0A1E3C] text-white border-[#0A1E3C]"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-slate-700">ব্যাকগ্রাউন্ড:</span>
            {[
              { hex: "#ffffff", label: "সাদা" },
              { hex: "#f8fafc", label: "হালকা গ্রে" },
              { hex: "#fef9c3", label: "হালকা হলুদ" },
            ].map((bg) => (
              <button
                key={bg.hex}
                type="button"
                onClick={() => setBgColor(bg.hex)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                  bgColor === bg.hex
                    ? "border-[#0d6efd] ring-1 ring-[#0d6efd] text-[#0d6efd]"
                    : "border-slate-200 text-slate-600"
                }`}
                style={{ backgroundColor: bg.hex }}
              >
                {bg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Preview & Download */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col items-center gap-4">
          <div className="w-60 h-60 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center p-3 overflow-hidden">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Generated QR Code"
                className="w-full h-full object-contain rounded-xl"
              />
            ) : (
              <div className="text-center space-y-2 text-slate-400">
                <FaQrcode className="w-12 h-12 mx-auto text-slate-300" />
                <p className="text-xs font-semibold">
                  {qrError || "তথ্য লিখলে এখানে QR Code দেখা যাবে"}
                </p>
              </div>
            )}
          </div>

          {qrDataUrl && (
            <div className="w-full space-y-2">
              <a
                href={qrDataUrl}
                download={`shikkhanova-qr-${sizePx}px-${Date.now()}.png`}
                onClick={() => toast.success("PNG QR Code ডাউনলোড হয়েছে!")}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0d6efd] hover:bg-[#0A1E3C] text-white text-xs font-black transition"
              >
                <FaDownload className="w-3.5 h-3.5" /> PNG ডাউনলোড করুন ({sizePx}×{sizePx})
              </a>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
                >
                  <FaDownload className="w-3 h-3" /> SVG ডাউনলোড
                </button>
                <button
                  type="button"
                  onClick={handleCopyPayload}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
                >
                  <FaCopy className="w-3 h-3" /> ডেটা কপি করুন
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* How to Use Guide */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <FaCircleInfo className="w-4 h-4" />
          </span>
          <h2 className="text-base sm:text-lg font-black text-slate-800">
            কীভাবে QR Code তৈরি ও ব্যবহার করবেন?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-black text-xs">
              ১
            </span>
            <h3 className="text-sm font-black text-slate-800">তথ্য বা লিংক দিন</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              উপরের ট্যাব থেকে <strong>লিংক/টেক্সট</strong>, <strong>Wi-Fi</strong> বা <strong>WhatsApp</strong> বেছে নিয়ে প্রয়োজনীয় তথ্য লিখুন।
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-black text-xs">
              ২
            </span>
            <h3 className="text-sm font-black text-slate-800">রঙ ও সাইজ কাস্টমাইজ করুন</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              পছন্দমতো রঙ ও ব্যাকগ্রাউন্ড দিন। পোস্টার বা প্রশ্নপত্রে প্রিন্টের জন্য <strong>Print (1024px)</strong> বা <strong>SVG</strong> বেছে নিন।
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-black text-xs">
              ৩
            </span>
            <h3 className="text-sm font-black text-slate-800">ডাউনলোড ও ব্যবহার</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>PNG</strong> বা <strong>SVG ডাউনলোড</strong> বাটনে ক্লিক করে সেভ করুন এবং লেকচার শিট, প্রশ্নপত্র বা ব্যানারে বসিয়ে দিন।
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
          <FaLightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <p className="text-xs text-emerald-900 leading-relaxed">
            <strong>শিক্ষকদের জন্য টিপস:</strong> অনলাইন ক্লাসের ভিডিও লিংক, PDF নোটের Google Drive লিংক বা অনলাইন কুইজ লিংকের QR Code তৈরি করে প্রশ্নপত্রের কোনায় বসিয়ে দিলে শিক্ষার্থীরা মোবাইল ক্যামেরায় স্ক্যান করেই সরাসরি সমাধান দেখতে পারবে।
          </p>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
