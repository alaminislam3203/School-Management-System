"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  FaQrcode,
  FaDownload,
  FaLink,
  FaFileLines,
  FaEnvelope,
  FaCommentSms,
  FaWifi,
  FaAddressCard,
  FaChevronDown,
  FaUpload,
  FaTrashCan,
  FaCircleInfo,
  FaLightbulb,
  FaFont,
  FaArrowRight,
  FaCheck,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

type QrTab = "url" | "text" | "email" | "sms" | "wifi" | "vcard";
type FrameStyle = "none" | "bottom_banner" | "top_bottom" | "rounded_card";
type AccordionKey = "frames" | "colors" | "logo" | "presets" | null;

const PRESETS = [
  {
    id: "classic",
    name: "Classic Black",
    fg: "#000000",
    bg: "#ffffff",
    frame: "none" as FrameStyle,
    frameColor: "#000000",
    frameText: "SCAN ME",
  },
  {
    id: "navy",
    name: "Nilphamari Cadet Academy Navy",
    fg: "#0A1E3C",
    bg: "#ffffff",
    frame: "bottom_banner" as FrameStyle,
    frameColor: "#0A1E3C",
    frameText: "SCAN ME",
  },
  {
    id: "blue",
    name: "Royal Blue",
    fg: "#772B91",
    bg: "#ffffff",
    frame: "rounded_card" as FrameStyle,
    frameColor: "#772B91",
    frameText: "স্ক্যান করুন",
  },
  {
    id: "crimson",
    name: "Crimson Red",
    fg: "#C8102E",
    bg: "#ffffff",
    frame: "bottom_banner" as FrameStyle,
    frameColor: "#C8102E",
    frameText: "SCAN HERE",
  },
  {
    id: "emerald",
    name: "Emerald Green",
    fg: "#059669",
    bg: "#ffffff",
    frame: "top_bottom" as FrameStyle,
    frameColor: "#059669",
    frameText: "নীলফামারী ক্যাডেট একাডেমি",
  },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function composeQrImage(opts: {
  payload: string;
  fgColor: string;
  bgColor: string;
  frameStyle: FrameStyle;
  frameColor: string;
  frameText: string;
  logoDataUrl: string | null;
  logoTextBadge: string | null;
  outputWidth: number;
}): Promise<string> {
  const {
    payload,
    fgColor,
    bgColor,
    frameStyle,
    frameColor,
    frameText,
    logoDataUrl,
    logoTextBadge,
    outputWidth,
  } = opts;

  const hasLogo = Boolean(logoDataUrl || logoTextBadge);
  const qrCanvas = document.createElement("canvas");
  const qrSize =
    frameStyle === "none" ? outputWidth : Math.round(outputWidth * 0.84);

  await QRCode.toCanvas(qrCanvas, payload, {
    width: qrSize,
    margin: 2,
    errorCorrectionLevel: hasLogo ? "H" : "M",
    color: {
      dark: fgColor,
      light: bgColor,
    },
  });

  const bannerHeight =
    frameStyle === "none" ? 0 : Math.round(outputWidth * 0.16);
  const pad = frameStyle === "none" ? 0 : Math.round(outputWidth * 0.08);
  const totalW = frameStyle === "none" ? qrSize : qrSize + pad * 2;
  const totalH =
    frameStyle === "none"
      ? qrSize
      : frameStyle === "top_bottom"
        ? qrSize + pad * 2 + bannerHeight
        : qrSize + pad + bannerHeight + Math.round(pad * 0.6);

  const out = document.createElement("canvas");
  out.width = totalW;
  out.height = totalH;
  const ctx = out.getContext("2d");
  if (!ctx) return qrCanvas.toDataURL("image/png");

  // Fill background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, totalW, totalH);

  let qrX = 0;
  let qrY = 0;

  if (frameStyle === "bottom_banner") {
    drawRoundedRect(ctx, 4, 4, totalW - 8, totalH - 8, 28);
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = Math.max(6, Math.round(outputWidth * 0.015));
    ctx.stroke();

    qrX = pad;
    qrY = Math.round(pad * 0.6);
    ctx.drawImage(qrCanvas, qrX, qrY);

    // Bottom pill banner
    const banY = qrY + qrSize + Math.round(pad * 0.2);
    const banH = totalH - banY - 4;
    ctx.fillStyle = frameColor;
    drawRoundedRect(ctx, 4, banY, totalW - 8, banH, 20);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(outputWidth * 0.07)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      (frameText || "SCAN ME").slice(0, 22),
      totalW / 2,
      banY + banH / 2,
    );
  } else if (frameStyle === "rounded_card") {
    drawRoundedRect(ctx, 6, 6, totalW - 12, totalH - 12, 36);
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = Math.max(8, Math.round(outputWidth * 0.02));
    ctx.stroke();

    qrX = pad;
    qrY = Math.round(pad * 0.65);
    ctx.drawImage(qrCanvas, qrX, qrY);

    ctx.fillStyle = frameColor;
    ctx.font = `900 ${Math.round(outputWidth * 0.068)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      (frameText || "SCAN ME").slice(0, 22),
      totalW / 2,
      qrY + qrSize + bannerHeight * 0.52,
    );
  } else if (frameStyle === "top_bottom") {
    ctx.fillStyle = frameColor;
    ctx.fillRect(0, 0, totalW, Math.round(bannerHeight * 0.45));
    ctx.fillRect(
      0,
      totalH - Math.round(bannerHeight * 0.75),
      totalW,
      Math.round(bannerHeight * 0.75),
    );

    qrX = pad;
    qrY = Math.round(bannerHeight * 0.45) + Math.round(pad * 0.5);
    ctx.drawImage(qrCanvas, qrX, qrY);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(outputWidth * 0.065)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      (frameText || "SCAN ME").slice(0, 22),
      totalW / 2,
      totalH - Math.round(bannerHeight * 0.37),
    );
  } else {
    ctx.drawImage(qrCanvas, 0, 0);
  }

  // Draw center logo if set
  if (logoDataUrl) {
    await new Promise<void>((resolve) => {
      const img = new window.Image();
      img.onload = () => {
        const boxSize = Math.round(qrSize * 0.22);
        const cx = qrX + (qrSize - boxSize) / 2;
        const cy = qrY + (qrSize - boxSize) / 2;
        ctx.fillStyle = "#ffffff";
        drawRoundedRect(ctx, cx - 6, cy - 6, boxSize + 12, boxSize + 12, 14);
        ctx.fill();
        ctx.drawImage(img, cx, cy, boxSize, boxSize);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = logoDataUrl;
    });
  } else if (logoTextBadge) {
    const boxSize = Math.round(qrSize * 0.22);
    const cx = qrX + (qrSize - boxSize) / 2;
    const cy = qrY + (qrSize - boxSize) / 2;
    ctx.fillStyle = "#ffffff";
    drawRoundedRect(ctx, cx - 6, cy - 6, boxSize + 12, boxSize + 12, 14);
    ctx.fill();

    ctx.fillStyle = fgColor;
    drawRoundedRect(ctx, cx, cy, boxSize, boxSize, 10);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(boxSize * 0.42)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(logoTextBadge, cx + boxSize / 2, cy + boxSize / 2);
  }

  return out.toDataURL("image/png");
}

export default function QrGeneratorPage() {
  const [activeTab, setActiveTab] = useState<QrTab>("url");

  // Tab payloads
  const [urlVal, setUrlVal] = useState("https://shikkhanova.com");
  const [textVal, setTextVal] = useState("");
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [smsPhone, setSmsPhone] = useState("");
  const [smsMsg, setSmsMsg] = useState("");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [vcFirst, setVcFirst] = useState("");
  const [vcLast, setVcLast] = useState("");
  const [vcPhone, setVcPhone] = useState("");
  const [vcEmail, setVcEmail] = useState("");
  const [vcOrg, setVcOrg] = useState("");
  const [vcUrl, setVcUrl] = useState("");

  // Customization
  const [openAccordion, setOpenAccordion] = useState<AccordionKey>(null);
  const [frameStyle, setFrameStyle] = useState<FrameStyle>("none");
  const [frameColor, setFrameColor] = useState("#0A1E3C");
  const [frameText, setFrameText] = useState("SCAN ME");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoTextBadge, setLogoTextBadge] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string>("classic");

  // Preview & Download Menu
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(e.target as Node)
      ) {
        setDownloadMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const payload = (() => {
    switch (activeTab) {
      case "url":
        return urlVal.trim();
      case "text":
        return textVal.trim();
      case "email": {
        if (!emailTo.trim()) return "";
        const params = new URLSearchParams();
        if (emailSubject.trim()) params.set("subject", emailSubject.trim());
        if (emailBody.trim()) params.set("body", emailBody.trim());
        const q = params.toString();
        return `mailto:${emailTo.trim()}${q ? `?${q}` : ""}`;
      }
      case "sms": {
        const cleanNum = smsPhone.trim();
        if (!cleanNum) return "";
        return `SMSTO:${cleanNum}:${smsMsg.trim()}`;
      }
      case "wifi": {
        if (!wifiSsid.trim()) return "";
        return `WIFI:T:${wifiEnc};S:${wifiSsid.trim()};P:${
          wifiEnc === "nopass" ? "" : wifiPass
        };;`;
      }
      case "vcard": {
        if (!vcFirst.trim() && !vcLast.trim() && !vcPhone.trim()) return "";
        return [
          "BEGIN:VCARD",
          "VERSION:3.0",
          `N:${vcLast.trim()};${vcFirst.trim()};;;`,
          `FN:${`${vcFirst} ${vcLast}`.trim()}`,
          vcOrg.trim() ? `ORG:${vcOrg.trim()}` : "",
          vcPhone.trim() ? `TEL;TYPE=CELL:${vcPhone.trim()}` : "",
          vcEmail.trim() ? `EMAIL:${vcEmail.trim()}` : "",
          vcUrl.trim() ? `URL:${vcUrl.trim()}` : "",
          "END:VCARD",
        ]
          .filter(Boolean)
          .join("\n");
      }
    }
  })();

  useEffect(() => {
    let active = true;
    async function render() {
      if (!payload) {
        setPreviewDataUrl(null);
        return;
      }
      try {
        const url = await composeQrImage({
          payload,
          fgColor,
          bgColor,
          frameStyle,
          frameColor,
          frameText,
          logoDataUrl,
          logoTextBadge,
          outputWidth: 520,
        });
        if (active) setPreviewDataUrl(url);
      } catch {
        if (active) setPreviewDataUrl(null);
      }
    }
    void render();
    return () => {
      active = false;
    };
  }, [
    payload,
    fgColor,
    bgColor,
    frameStyle,
    frameColor,
    frameText,
    logoDataUrl,
    logoTextBadge,
  ]);

  const handleDownloadPng = async (size: number) => {
    if (!payload) {
      toast.error("আগে QR কোডের জন্য তথ্য লিখুন!");
      return;
    }
    try {
      const url = await composeQrImage({
        payload,
        fgColor,
        bgColor,
        frameStyle,
        frameColor,
        frameText,
        logoDataUrl,
        logoTextBadge,
        outputWidth: size,
      });
      const a = document.createElement("a");
      a.href = url;
      a.download = `shikkhanova-qr-${size}px-${Date.now()}.png`;
      a.click();
      setDownloadMenuOpen(false);
      toast.success(`PNG (${size}px) ডাউনলোড হয়েছে!`);
    } catch {
      toast.error("ডাউনলোড করা যায়নি");
    }
  };

  const handleDownloadSvg = async () => {
    if (!payload) {
      toast.error("আগে QR কোডের জন্য তথ্য লিখুন!");
      return;
    }
    try {
      const svgStr = await QRCode.toString(payload, {
        type: "svg",
        margin: 2,
        errorCorrectionLevel: logoDataUrl || logoTextBadge ? "H" : "M",
        color: { dark: fgColor, light: bgColor },
      });
      const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shikkhanova-qr-${Date.now()}.svg`;
      a.click();
      URL.revokeObjectURL(url);
      setDownloadMenuOpen(false);
      toast.success("SVG ডাউনলোড হয়েছে!");
    } catch {
      toast.error("SVG ডাউনলোড করা যায়নি");
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLogoDataUrl(String(reader.result || ""));
      setLogoTextBadge(null);
    };
    reader.readAsDataURL(file);
  };

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setActivePreset(p.id);
    setFgColor(p.fg);
    setBgColor(p.bg);
    setFrameStyle(p.frame);
    setFrameColor(p.frameColor);
    setFrameText(p.frameText);
  };

  const toggleAccordion = (key: AccordionKey) => {
    setOpenAccordion((prev) => (prev === key ? null : key));
  };

  const TABS: {
    id: QrTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "url", label: "URL", icon: FaLink },
    { id: "text", label: "Text", icon: FaFileLines },
    { id: "email", label: "Email", icon: FaEnvelope },
    { id: "sms", label: "SMS", icon: FaCommentSms },
    { id: "wifi", label: "WiFi", icon: FaWifi },
    { id: "vcard", label: "V-Card", icon: FaAddressCard },
  ];

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">
              হোম
            </Link>
            <span>/</span>
            <span>টুলস</span>
            <span>/</span>
            <span className="text-slate-800">QR Code Generator</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            QR Code জেনারেটর
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            URL, Text, Email, SMS, WiFi ও V-Card-এর জন্য ফ্রেম, রঙ ও লোগোসহ
            কাস্টম QR Code তৈরি করুন।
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

      {/* Main 2-Column Layout matching reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Card: 6 Input Tabs */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 flex flex-col">
          {/* Tabs Bar */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pb-5">
            {TABS.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? "bg-slate-100 text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Body */}
          <div className="flex-1 space-y-3">
            {activeTab === "url" && (
              <input
                type="url"
                value={urlVal}
                onChange={(e) => setUrlVal(e.target.value)}
                placeholder="Enter URL here"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            )}

            {activeTab === "text" && (
              <textarea
                rows={6}
                value={textVal}
                onChange={(e) => setTextVal(e.target.value)}
                placeholder="এখানে যেকোনো টেক্সট বা নোট লিখুন..."
                className="w-full p-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            )}

            {activeTab === "email" && (
              <div className="space-y-3">
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="প্রাপকের ইমেইল (Email address)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="বিষয় (Subject)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
                <textarea
                  rows={4}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder="ইমেইল বার্তা (Message)"
                  className="w-full p-4 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>
            )}

            {activeTab === "sms" && (
              <div className="space-y-3">
                <input
                  type="tel"
                  value={smsPhone}
                  onChange={(e) => setSmsPhone(e.target.value)}
                  placeholder="মোবাইল নম্বর (যেমন: 01723464173)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
                <textarea
                  rows={4}
                  value={smsMsg}
                  onChange={(e) => setSmsMsg(e.target.value)}
                  placeholder="SMS বার্তা লিখুন..."
                  className="w-full p-4 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>
            )}

            {activeTab === "wifi" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    placeholder="WiFi নেটওয়ার্কের নাম (SSID)"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
                <input
                  type="text"
                  disabled={wifiEnc === "nopass"}
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  placeholder="WiFi পাসওয়ার্ড"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium disabled:bg-slate-100"
                />
                <select
                  value={wifiEnc}
                  onChange={(e) =>
                    setWifiEnc(e.target.value as "WPA" | "WEP" | "nopass")
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white"
                >
                  <option value="WPA">WPA / WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No Password</option>
                </select>
              </div>
            )}

            {activeTab === "vcard" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={vcFirst}
                  onChange={(e) => setVcFirst(e.target.value)}
                  placeholder="নাম (First Name)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
                <input
                  type="text"
                  value={vcLast}
                  onChange={(e) => setVcLast(e.target.value)}
                  placeholder="পদবি (Last Name)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
                <input
                  type="tel"
                  value={vcPhone}
                  onChange={(e) => setVcPhone(e.target.value)}
                  placeholder="ফোন নম্বর"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
                <input
                  type="email"
                  value={vcEmail}
                  onChange={(e) => setVcEmail(e.target.value)}
                  placeholder="ইমেইল"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
                <input
                  type="text"
                  value={vcOrg}
                  onChange={(e) => setVcOrg(e.target.value)}
                  placeholder="প্রতিষ্ঠানের নাম (Organization)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
                <input
                  type="url"
                  value={vcUrl}
                  onChange={(e) => setVcUrl(e.target.value)}
                  placeholder="ওয়েবসাইট (Website)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Card: Preview + 4 Accordions + Download Button */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            {/* QR Preview Box */}
            <div className="flex justify-center">
              <div className="w-48 h-48 rounded-2xl border border-slate-200/80 shadow-xs bg-white p-2.5 flex items-center justify-center overflow-hidden">
                {previewDataUrl ? (
                  <img
                    src={previewDataUrl}
                    alt="QR Code Preview"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center text-slate-300 space-y-1">
                    <FaQrcode className="w-12 h-12 mx-auto" />
                    <span className="text-[10px] font-bold block text-slate-400">
                      তথ্য লিখুন
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 4 Accordions: Frames, Colors, Logo, Presets */}
            <div className="space-y-2">
              {/* 1. Frames */}
              <div className="rounded-xl bg-slate-100/90 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("frames")}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800 cursor-pointer hover:bg-slate-200/60 transition"
                >
                  <span>Frames</span>
                  <FaChevronDown
                    className={`w-3 h-3 text-slate-600 transition-transform duration-200 ${
                      openAccordion === "frames" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openAccordion === "frames" && (
                  <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-slate-200/70">
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: "none" as const, label: "No Frame" },
                        {
                          id: "bottom_banner" as const,
                          label: "Bottom Banner",
                        },
                        { id: "rounded_card" as const, label: "Rounded Card" },
                        { id: "top_bottom" as const, label: "Top & Bottom" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFrameStyle(f.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            frameStyle === f.id
                              ? "bg-[#772B91] text-white border-[#772B91]"
                              : "bg-white text-slate-700 border-slate-200"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    {frameStyle !== "none" && (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={frameText}
                          onChange={(e) => setFrameText(e.target.value)}
                          placeholder="SCAN ME"
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold"
                        />
                        <input
                          type="color"
                          value={frameColor}
                          onChange={(e) => setFrameColor(e.target.value)}
                          title="Frame Color"
                          className="w-8 h-8 rounded-lg border border-slate-200 cursor-pointer p-0.5 bg-white"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 2. Colors */}
              <div className="rounded-xl bg-slate-100/90 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("colors")}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800 cursor-pointer hover:bg-slate-200/60 transition"
                >
                  <span>Colors</span>
                  <FaChevronDown
                    className={`w-3 h-3 text-slate-600 transition-transform duration-200 ${
                      openAccordion === "colors" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openAccordion === "colors" && (
                  <div className="px-3.5 pb-3.5 pt-2 space-y-2.5 border-t border-slate-200/70">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-700">
                        QR Dots Color
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[
                          "#000000",
                          "#0A1E3C",
                          "#772B91",
                          "#C8102E",
                          "#059669",
                        ].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setFgColor(c)}
                            className={`w-5 h-5 rounded-full border cursor-pointer ${
                              fgColor === c
                                ? "ring-2 ring-amber-400 border-white"
                                : "border-slate-300"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                        <input
                          type="color"
                          value={fgColor}
                          onChange={(e) => setFgColor(e.target.value)}
                          className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-white"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-700">
                        Background Color
                      </span>
                      <div className="flex items-center gap-1.5">
                        {["#ffffff", "#f8fafc", "#fef9c3"].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setBgColor(c)}
                            className={`w-5 h-5 rounded-full border cursor-pointer ${
                              bgColor === c
                                ? "ring-2 ring-blue-500 border-white"
                                : "border-slate-300"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                        <input
                          type="color"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Logo */}
              <div className="rounded-xl bg-slate-100/90 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("logo")}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800 cursor-pointer hover:bg-slate-200/60 transition"
                >
                  <span>Logo</span>
                  <FaChevronDown
                    className={`w-3 h-3 text-slate-600 transition-transform duration-200 ${
                      openAccordion === "logo" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openAccordion === "logo" && (
                  <div className="px-3.5 pb-3.5 pt-2 space-y-2 border-t border-slate-200/70">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setLogoDataUrl(null);
                          setLogoTextBadge(null);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          !logoDataUrl && !logoTextBadge
                            ? "bg-[#0A1E3C] text-white border-[#0A1E3C]"
                            : "bg-white text-slate-700 border-slate-200"
                        }`}
                      >
                        No Logo
                      </button>
                      {["SN", "URL", "WiFi", "PDF"].map((badge) => (
                        <button
                          key={badge}
                          type="button"
                          onClick={() => {
                            setLogoDataUrl(null);
                            setLogoTextBadge(badge);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                            logoTextBadge === badge
                              ? "bg-[#772B91] text-white border-[#772B91]"
                              : "bg-white text-slate-700 border-slate-200"
                          }`}
                        >
                          {badge}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white text-blue-700 border border-blue-200 hover:bg-blue-50 cursor-pointer"
                      >
                        <FaUpload className="w-2.5 h-2.5" />
                        <span>Upload</span>
                      </button>
                      {logoDataUrl && (
                        <button
                          type="button"
                          onClick={() => setLogoDataUrl(null)}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-200 cursor-pointer"
                        >
                          <FaTrashCan className="w-2.5 h-2.5" />
                        </button>
                      )}
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Presets */}
              <div className="rounded-xl bg-slate-100/90 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("presets")}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800 cursor-pointer hover:bg-slate-200/60 transition"
                >
                  <span>Presets</span>
                  <FaChevronDown
                    className={`w-3 h-3 text-slate-600 transition-transform duration-200 ${
                      openAccordion === "presets" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openAccordion === "presets" && (
                  <div className="px-3.5 pb-3.5 pt-2 grid grid-cols-2 gap-1.5 border-t border-slate-200/70">
                    {PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => applyPreset(p)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border flex items-center justify-between cursor-pointer transition ${
                          activePreset === p.id
                            ? "bg-white border-[#772B91] text-[#772B91] ring-1 ring-[#772B91]/30"
                            : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: p.fg }}
                          />
                          <span className="truncate">{p.name}</span>
                        </span>
                        {activePreset === p.id && (
                          <FaCheck className="w-2.5 h-2.5 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom-right Download Dropdown Button */}
          <div className="flex justify-end pt-1" ref={downloadMenuRef}>
            <div className="relative">
              <button
                type="button"
                onClick={() => setDownloadMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4b5563] hover:bg-[#374151] text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                <span>Download</span>
                <FaChevronDown
                  className={`w-3 h-3 transition-transform ${
                    downloadMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {downloadMenuOpen && (
                <div className="absolute right-0 bottom-full mb-2 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-30">
                  <button
                    type="button"
                    onClick={() => handleDownloadPng(1024)}
                    className="w-full px-3.5 py-2 text-left text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center justify-between cursor-pointer"
                  >
                    <span>Download PNG (HD 1024px)</span>
                    <FaDownload className="w-3 h-3 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadPng(512)}
                    className="w-full px-3.5 py-2 text-left text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center justify-between cursor-pointer"
                  >
                    <span>Download PNG (512px)</span>
                    <FaDownload className="w-3 h-3 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="w-full px-3.5 py-2 text-left text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center justify-between cursor-pointer"
                  >
                    <span>Download SVG (Vector)</span>
                    <FaDownload className="w-3 h-3 text-slate-400" />
                  </button>
                </div>
              )}
            </div>
          </div>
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
            <h3 className="text-sm font-black text-slate-800">
              তথ্য নির্বাচন করুন
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              বাম পাশের ট্যাব থেকে <strong>URL, Text, Email, SMS, WiFi</strong>{" "}
              অথবা <strong>V-Card</strong> বেছে নিয়ে প্রয়োজনীয় তথ্য লিখুন।
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-black text-xs">
              ২
            </span>
            <h3 className="text-sm font-black text-slate-800">
              Frames, Colors ও Logo সাজান
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              ডান পাশের <strong>Frames, Colors, Logo</strong> এবং{" "}
              <strong>Presets</strong> অপশন থেকে আপনার পছন্দমতো ডিজাইন সেট করুন।
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-black text-xs">
              ৩
            </span>
            <h3 className="text-sm font-black text-slate-800">
              PNG বা SVG ডাউনলোড
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              নিচের <strong>Download</strong> বাটনে ক্লিক করে{" "}
              <strong>HD PNG (1024px)</strong> বা <strong>SVG</strong> ফরম্যাটে
              ডাউনলোড করুন।
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
          <FaLightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <p className="text-xs text-emerald-900 leading-relaxed">
            <strong>টিপস:</strong> প্রশ্নপত্র বা লেকচার শিটে প্রিন্টের জন্য{" "}
            <strong>Frames → Bottom Banner</strong> দিয়ে{" "}
            <em>&quot;SCAN ME&quot;</em> লিখুন এবং{" "}
            <strong>HD PNG (1024px)</strong> ডাউনলোড করুন।
          </p>
        </div>
      </div>

      <AllToolsPillBar />
    </div>
  );
}
