"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import AdmissionTopNav from "@/components/admission/AdmissionTopNav";
import SchoolPrintHeader, { SchoolPrintSignature } from "@/components/common/SchoolPrintHeader";
import QrCodeBox from "@/components/common/QrCodeBox";
import { printPrintableArea } from "@/lib/printHelper";
import {
  FaPrint,
  FaCircleCheck,
  FaCopy,
  FaCheck,
  FaClock,
  FaPhone,
  FaKey,
  FaShieldHalved,
  FaIdCard,
} from "react-icons/fa6";

type GatewayId = "BKASH" | "NAGAD" | "ROCKET" | "UPAY";

const PAYMENT_GATEWAYS: {
  id: GatewayId;
  name: string;
  type: string;
  number: string;
  logo: string;
  badge: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  instructions: string;
}[] = [
  {
    id: "BKASH",
    name: "bKash (বিকাশ)",
    type: "Personal (Send Money)",
    number: "01723464173",
    logo: "/assets/images/bkash.png",
    badge: "সবচেয়ে জনপ্রিয়",
    color: "#E2136E",
    bgColor: "bg-pink-50",
    borderColor: "border-pink-200",
    textColor: "text-[#E2136E]",
    instructions:
      "বিকাশ অ্যাপ বা *247# ডায়াল করে 'Send Money' অপশনে গিয়ে নিচের নম্বরে নির্ধারিত ভর্তি ফি পাঠান। সফল হলে প্রাপ্ত TrxID নিচে লিখুন।",
  },
  {
    id: "NAGAD",
    name: "Nagad (নগদ)",
    type: "Personal (Send Money)",
    number: "01723464173",
    logo: "/assets/images/nagad.png",
    badge: "দ্রুততম",
    color: "#F7941D",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    textColor: "text-[#F7941D]",
    instructions:
      "নগদ অ্যাপ বা *167# ডায়াল করে 'Send Money' করুন। ট্রানজ্যাকশন শেষে SMS-এ আসা ৮ বা ১০ অক্ষরের TrxID নিচে সাবমিট করুন।",
  },
  {
    id: "ROCKET",
    name: "Rocket (রকেট)",
    type: "Personal (Send Money)",
    number: "01723464173",
    logo: "/assets/images/rocket.png",
    badge: "সহজ পেমেন্ট",
    color: "#8C3494",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-[#8C3494]",
    instructions:
      "রকেট অ্যাপ বা *322# ডায়াল করে Send Money সম্পন্ন করুন এবং TrxID নিচে লিখুন।",
  },
  {
    id: "UPAY",
    name: "Upay (উপায়)",
    type: "Personal (Send Money)",
    number: "01723464173",
    logo: "/assets/images/upay.png",
    badge: "ইউসিবি উপায়",
    color: "#00AEEF",
    bgColor: "bg-sky-50",
    borderColor: "border-sky-200",
    textColor: "text-[#00AEEF]",
    instructions:
      "উপায় অ্যাপ বা *268# ডায়াল করে Send Money করুন এবং প্রাপ্ত TrxID প্রদান করুন।",
  },
];

export default function MakePaymentPage() {
  const [appId, setAppId] = useState("");
  const [loading, setLoading] = useState(false);
  const [app, setApp] = useState<any>(null);
  const [selectedGateway, setSelectedGateway] = useState<GatewayId>("BKASH");
  const [senderPhone, setSenderPhone] = useState("");
  const [trxId, setTrxId] = useState("");
  const [paying, setPaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const lookupByAppNo = useCallback(async (id: string) => {
    const clean = id.trim();
    if (!clean) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/school/admissions?applicationNo=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      const found = data.applications?.[0];
      if (!found) {
        toast.error("এই আবেদন নম্বরটি দিয়ে কোনো আবেদন পাওয়া যায়নি।");
        setApp(null);
      } else {
        setApp(found);
        setEditMode(false);
        if (found.paymentMethod && ["BKASH", "NAGAD", "ROCKET", "UPAY"].includes(found.paymentMethod)) {
          setSelectedGateway(found.paymentMethod as GatewayId);
        }
      }
    } catch {
      toast.error("সার্ভার সমস্যা");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qAppNo = params.get("appNo") || params.get("applicationNo");
    if (qAppNo) {
      setAppId(qAppNo);
      lookupByAppNo(qAppNo);
    }
  }, [lookupByAppNo]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    await lookupByAppNo(appId);
  };

  const activeGateway =
    PAYMENT_GATEWAYS.find((g) => g.id === selectedGateway) || PAYMENT_GATEWAYS[0];

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(activeGateway.number);
    setCopied(true);
    toast.success("নম্বর কপি হয়েছে!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!app || !trxId.trim()) {
      toast.error("Transaction ID লিখুন");
      return;
    }
    setPaying(true);
    try {
      const res = await fetch("/api/school/admissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_payment",
          applicationNo: app.applicationNo,
          paymentMethod: selectedGateway,
          senderPhone: senderPhone.trim(),
          trxId: trxId.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.application) {
        setApp(data.application);
        setEditMode(false);
        toast.success("পেমেন্ট তথ্য জমা হয়েছে! অ্যাডমিন অনুমোদনের পর মানি রিসিট পাবেন।");
      } else {
        toast.error(data.error || "পেমেন্ট তথ্য জমা ব্যর্থ");
      }
    } catch {
      toast.error("নেটওয়ার্ক ত্রুটি");
    } finally {
      setPaying(false);
    }
  };

  const hasSubmittedTrx = Boolean(app?.trxId && !app?.feePaid);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <AdmissionTopNav />

      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6 print:hidden">
        <div className="w-full bg-slate-100 border-y border-slate-200 py-3 px-4 text-center text-lg sm:text-xl font-bold text-[#772B91] rounded-lg">
          ভর্তি ফি পেমেন্ট (আবেদন নম্বর দিয়ে খুঁজুন)
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3 items-end max-w-2xl mx-auto">
          <div className="flex-1 w-full">
            <label className="block text-sm font-bold text-slate-800">
              আবেদন নম্বর (Application ID) <span className="text-rose-600">*</span>
            </label>
            <input
              required
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
              placeholder="যেমন: ADM-2026-1234"
              className="w-full mt-1.5 px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#772B91]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm shadow-xs transition"
          >
            {loading ? "যাচাই হচ্ছে..." : "খুঁজুন"}
          </button>
        </form>
      </div>

      {app && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap justify-between items-center border-b pb-4 gap-3 print:hidden">
            <div>
              <h2 className="text-xl font-extrabold text-[#772B91]">
                ভর্তি ফি পেমেন্ট ও মানি রিসিট
              </h2>
              <p className="text-sm text-slate-600">
                আবেদনকারী: <strong>{app.studentName}</strong> | শ্রেণি:{" "}
                <strong>শ্রেণি {app.applyingClass}</strong> | আবেদন নং:{" "}
                <strong>{app.applicationNo}</strong>
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                app.feePaid
                  ? "bg-emerald-100 text-emerald-800"
                  : hasSubmittedTrx
                  ? "bg-blue-100 text-blue-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {app.feePaid
                ? "অনুমোদিত ও পরিশোধিত (PAID)"
                : hasSubmittedTrx
                ? "যাচাইয়ের অপেক্ষায় (Pending Approval)"
                : `বকেয়া (UNPAID): ${app.feeAmount} টাকা`}
            </span>
          </div>

          {app.feePaid ? (
            <div
              id="printableArea"
              className="relative p-6 rounded-xl bg-white border-2 border-[#772B91] space-y-4 overflow-hidden"
            >
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] z-0">
                <img src="/logo.png" alt="" className="w-60 h-60 object-contain" />
              </div>
              <div className="relative z-10 space-y-4">
                <SchoolPrintHeader
                  documentTitle="ভর্তি ফি মানি রিসিট (ADMISSION MONEY RECEIPT)"
                  subtitle={`রিসিট নং: ${app.receiptNo || "—"} | আবেদন নং: ${app.applicationNo}`}
                />
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-base print:hidden">
                  <FaCircleCheck /> আপনার ভর্তি ফি অ্যাডমিন কর্তৃক অনুমোদিত ও পরিশোধিত হয়েছে!
                </div>
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-slate-800 flex-1">
                    <div>
                      আবেদনকারীর নাম: <strong>{app.studentName}</strong>
                    </div>
                    <div>
                      ভর্তিচ্ছু শ্রেণি: <strong>শ্রেণি {app.applyingClass}</strong>
                    </div>
                    <div>
                      ভর্তি ফি: <strong>{app.feeAmount} টাকা (পরিশোধিত)</strong>
                    </div>
                    <div>
                      পেমেন্ট মাধ্যম: <strong>{app.paymentMethod || "BKASH"}</strong>
                    </div>
                    <div>
                      Transaction ID: <strong>{app.trxId || "—"}</strong>
                    </div>
                    <div>
                      পরীক্ষার রোল: <strong>{app.examRoll || "—"}</strong>
                    </div>
                  </div>
                  <QrCodeBox
                    value={`${
                      typeof window !== "undefined"
                        ? window.location.origin
                        : "https://www.ncasn.com"
                    }/verify/admission?appNo=${encodeURIComponent(
                      app.applicationNo
                    )}&type=receipt`}
                    size={82}
                    label="রিসিট ভেরিফাই QR"
                  />
                </div>
                <SchoolPrintSignature leftLabel="হিসাবরক্ষক" />
                <div className="flex flex-wrap gap-3 pt-2 print:hidden">
                  <button
                    type="button"
                    onClick={() =>
                      printPrintableArea(
                        "printableArea",
                        `মানি রিসিট - ${app.receiptNo || app.applicationNo}`
                      )
                    }
                    className="px-5 py-2.5 rounded-lg bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold inline-flex items-center gap-2"
                  >
                    <FaPrint /> মানি রিসিট প্রিন্ট / PDF
                  </button>
                  <Link
                    href={`/admission/getAdmitCard?appNo=${encodeURIComponent(app.applicationNo)}`}
                    className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2"
                  >
                    <FaIdCard /> প্রবেশপত্র ডাউনলোড পেজে যান
                  </Link>
                </div>
              </div>
            </div>
          ) : hasSubmittedTrx && !editMode ? (
            <div className="p-6 rounded-2xl bg-blue-50 border border-blue-200 space-y-4">
              <div className="flex items-start gap-3">
                <FaClock className="text-2xl text-blue-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold text-blue-900">
                    পেমেন্ট তথ্য জমা হয়েছে — অ্যাডমিন অনুমোদনের অপেক্ষায়
                  </h3>
                  <p className="text-sm text-blue-800">
                    আপনার প্রদত্ত Transaction ID যাচাই করা হচ্ছে। অ্যাডমিন প্যানেল থেকে অনুমোদন করার সাথে সাথে এখান থেকেই মানি রিসিট ডাউনলোড/প্রিন্ট করতে পারবেন।
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm bg-white p-4 rounded-xl border border-blue-100 text-slate-800">
                <div>
                  মাধ্যম: <strong>{app.paymentMethod}</strong>
                </div>
                <div>
                  Transaction ID: <strong>{app.trxId}</strong>
                </div>
                <div>
                  পরিমাণ: <strong>{app.feeAmount} টাকা</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTrxId(app.trxId || "");
                  setEditMode(true);
                }}
                className="text-xs font-bold text-[#772B91] hover:underline"
              >
                ভুল TrxID দিয়েছেন? তথ্য পরিবর্তন করুন
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-center gap-2">
                <FaShieldHalved className="text-amber-600 shrink-0" />
                <span>
                  নির্ধারিত ভর্তি ফি <strong>{app.feeAmount} টাকা</strong> নিচের যেকোনো পেমেন্ট গেটওয়েতে Send Money করে Transaction ID জমা দিন। অ্যাডমিন যাচাইয়ের পর মানি রিসিট সক্রিয় হবে।
                </span>
              </div>

              {/* 4 Gateway Selector Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {PAYMENT_GATEWAYS.map((gw) => {
                  const isActive = selectedGateway === gw.id;
                  return (
                    <button
                      key={gw.id}
                      type="button"
                      onClick={() => setSelectedGateway(gw.id)}
                      className={`p-3.5 rounded-xl border-2 text-left transition-all flex flex-col gap-2 ${
                        isActive
                          ? `${gw.bgColor} ${gw.borderColor} shadow-sm scale-[1.01]`
                          : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <img
                          src={gw.logo}
                          alt={gw.name}
                          className="h-7 w-auto object-contain"
                        />
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isActive ? "bg-white text-slate-800" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {gw.badge}
                        </span>
                      </div>
                      <div className="text-xs font-extrabold text-slate-900">{gw.name}</div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Gateway Details + Instructions */}
              <div
                className={`p-5 rounded-2xl border ${activeGateway.borderColor} ${activeGateway.bgColor} space-y-4`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold text-slate-600">
                      {activeGateway.name} — {activeGateway.type}
                    </div>
                    <div className={`text-2xl font-black tracking-wide ${activeGateway.textColor}`}>
                      {activeGateway.number}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-bold flex items-center gap-2 hover:bg-slate-50 shadow-xs"
                  >
                    {copied ? <FaCheck className="text-emerald-600" /> : <FaCopy />}
                    {copied ? "কপি হয়েছে" : "নম্বর কপি করুন"}
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {activeGateway.instructions}
                </p>
              </div>

              {/* Submission Form */}
              <form onSubmit={handlePaymentSubmit} className="space-y-4 max-w-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      যে নম্বর থেকে টাকা পাঠিয়েছেন (ঐচ্ছিক)
                    </label>
                    <div className="relative">
                      <FaPhone className="absolute left-3 top-3 text-slate-400 text-xs" />
                      <input
                        type="tel"
                        placeholder="01XXXXXXXXX"
                        value={senderPhone}
                        onChange={(e) => setSenderPhone(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#772B91]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Transaction ID (TrxID) <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative">
                      <FaKey className="absolute left-3 top-3 text-slate-400 text-xs" />
                      <input
                        required
                        placeholder="যেমন: 9K7A2B1C3D"
                        value={trxId}
                        onChange={(e) => setTrxId(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#772B91]"
                      />
                    </div>
                  </div>
                </div>
                <button
                  disabled={paying}
                  type="submit"
                  className="px-7 py-3 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-sm shadow-sm transition"
                >
                  {paying ? "সাবমিট হচ্ছে..." : "পেমেন্ট তথ্য জমা দিন"}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
