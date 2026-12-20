"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import {
  toBengaliClass,
  toBengaliNumber,
  getSubjectsForClassAndGroup,
  QuizPrices,
  DEFAULT_QUIZ_PRICES,
  getStoredQuizPrices,
  PackageUnlockScope,
  UserQuizPurchase,
} from "@/lib/defaultQuizData";
import SubjectIconBadge from "@/components/quiz/SubjectIconBadge";
import {
  FaArrowLeft,
  FaShieldHalved,
  FaCopy,
  FaCheck,
  FaPhone,
  FaKey,
  FaCircleCheck,
  FaClock,
  FaUnlock,
  FaGraduationCap,
  FaBookOpen,
  FaCoins,
  FaCircleInfo,
  FaStar,
  FaHeadset,
  FaLock,
} from "react-icons/fa6";

type PaymentGatewayType = "BKASH" | "NAGAD" | "ROCKET" | "UPAY";

interface PaymentGatewayItem {
  id: PaymentGatewayType;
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
}

const PAYMENT_GATEWAYS: PaymentGatewayItem[] = [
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
      "বিকাশ অ্যাপ বা *247# ডায়াল করে 'Send Money' অপশনে গিয়ে নিচের নম্বরে নির্ধারিত ফি পাঠান। সফল হলে প্রাপ্ত TrxID নিচে লিখুন।",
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

function PaymentContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL Query Parameters (identifiers only — prices & titles are ALWAYS resolved server-side)
  const rawScope = searchParams.get("scope") || "single_class";
  const rawClass = parseInt(searchParams.get("class") || "7", 10);
  const rawSubject = searchParams.get("subject") || "";
  const rawPlan = searchParams.get("plan") || "";
  const rawCourseId = searchParams.get("courseId") || "";
  const rawPackageId = searchParams.get("packageId") || "";
  const rawMode = searchParams.get("mode") || "";
  const rawExamId = searchParams.get("examId") || "";
  const rawReturnUrl = searchParams.get("returnUrl") || "/quiz";
  const returnUrl =
    rawReturnUrl.startsWith("/") && !rawReturnUrl.startsWith("//")
      ? rawReturnUrl
      : "/quiz";

  // Form & Selection States
  const [selectedGateway, setSelectedGateway] =
    useState<PaymentGatewayType>("BKASH");
  const [targetClass, setTargetClass] = useState<number>(
    !isNaN(rawClass) ? rawClass : 7,
  );
  const [targetSubject, setTargetSubject] = useState<string>(
    rawSubject || "বাংলা",
  );
  const [packageScope, setPackageScope] = useState<
    PackageUnlockScope | "teacher_subscription" | "course"
  >(
    rawScope === "all_classes" ||
      rawScope === "single_subject" ||
      rawScope === "teacher_subscription" ||
      rawScope === "course"
      ? rawScope
      : "single_class",
  );
  const [packageName, setPackageName] = useState<string>("লোড হচ্ছে...");
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [resolvedBadge, setResolvedBadge] = useState<string>("");
  const [resolvingPayment, setResolvingPayment] = useState<boolean>(true);
  const [resolveError, setResolveError] = useState<string>("");

  const [senderPhoneInput, setSenderPhoneInput] = useState<string>("");
  const [trxIdInput, setTrxIdInput] = useState<string>("");
  const [submittingPayment, setSubmittingPayment] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [userPurchases, setUserPurchases] = useState<UserQuizPurchase[]>([]);

  // Strictly enforce login
  useEffect(() => {
    if (status === "unauthenticated") {
      toast.error("পেমেন্ট করতে অনুগ্রহ করে আগে আপনার অ্যাকাউন্টে লগইন করুন!");
      const currentUrl =
        typeof window !== "undefined"
          ? window.location.pathname + window.location.search
          : "/payment";
      router.push(`/login?callbackUrl=${encodeURIComponent(currentUrl)}`);
    }
  }, [status, router]);

  // Fetch user's existing quiz purchases for real-time status display
  const fetchUserPurchases = async () => {
    if (!session?.user) return;
    try {
      const res = await fetch("/api/quiz/purchases", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.purchases)) {
        setUserPurchases(data.purchases);
      }
    } catch {}
  };

  useEffect(() => {
    if (session?.user) {
      fetchUserPurchases();
    }
  }, [session?.user]);

  // Authoritative Server-Side Price & Package Resolution (prevents URL tampering)
  useEffect(() => {
    let active = true;
    const resolveFromServer = async () => {
      setResolvingPayment(true);
      setResolveError("");
      try {
        const params = new URLSearchParams();
        params.set("scope", packageScope);
        if (rawCourseId) params.set("courseId", rawCourseId);
        if (rawPlan) params.set("plan", rawPlan);
        if (rawPackageId) params.set("packageId", rawPackageId);
        if (rawMode) params.set("mode", rawMode);
        if (rawExamId) params.set("examId", rawExamId);
        params.set("class", String(targetClass));
        if (targetSubject) params.set("subject", targetSubject);

        const res = await fetch(`/api/payment/resolve?${params.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!active) return;

        if (!res.ok || !data?.success || !data?.payment) {
          setResolveError(
            data?.error || "অকার্যকর বা মেয়াদোত্তীর্ণ পেমেন্ট লিংক।",
          );
          return;
        }

        setPackageName(data.payment.packageName);
        setPaymentAmount(Number(data.payment.amount) || 0);
        setResolvedBadge(data.payment.badgeText || "");
      } catch {
        if (active) {
          setResolveError("সার্ভার থেকে পেমেন্ট তথ্য যাচাই করা যায়নি।");
        }
      } finally {
        if (active) setResolvingPayment(false);
      }
    };

    resolveFromServer();
    return () => {
      active = false;
    };
  }, [
    packageScope,
    rawCourseId,
    rawPlan,
    rawPackageId,
    rawMode,
    rawExamId,
    targetClass,
    targetSubject,
  ]);

  // Available subjects for selected class
  const availableSubjects = useMemo(() => {
    try {
      if (typeof getSubjectsForClassAndGroup === "function") {
        const list = getSubjectsForClassAndGroup(targetClass, "all");
        if (Array.isArray(list) && list.length > 0) return list;
      }
    } catch {}
    return [];
  }, [targetClass]);

  useEffect(() => {
    if (
      availableSubjects.length > 0 &&
      !availableSubjects.some((s) => s.name === targetSubject)
    ) {
      setTargetSubject(availableSubjects[0].name);
    }
  }, [availableSubjects, targetSubject]);

  const activeGateway = useMemo(() => {
    return (
      PAYMENT_GATEWAYS.find((g) => g.id === selectedGateway) ||
      PAYMENT_GATEWAYS[0]
    );
  }, [selectedGateway]);

  const handleCopyNumber = (num: string, name: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(num);
        toast.success(`${name} নম্বর (${num}) সফলভাবে কপি করা হয়েছে!`);
      }
    } catch {
      toast.success(`${name} নম্বর: ${num}`);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("পেমেন্ট করতে অনুগ্রহ করে আগে লগইন করুন!");
      router.push(
        `/login?callbackUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`,
      );
      return;
    }

    const code = trxIdInput.trim().toUpperCase();
    const phone = senderPhoneInput.trim();

    if (!phone) {
      toast.error("অনুগ্রহ করে যে নম্বর থেকে টাকা পাঠিয়েছেন তা লিখুন।");
      return;
    }

    if (phone.length < 11) {
      toast.error("অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।");
      return;
    }

    if (code.length < 6) {
      toast.error(
        `অনুগ্রহ করে ${activeGateway.name} থেকে পাওয়া সঠিক TrxID লিখুন (কমপক্ষে ৬ অক্ষর)।`,
      );
      return;
    }

    setSubmittingPayment(true);

    try {
      const res = await fetch("/api/quiz/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethod: activeGateway.id,
          senderPhone: phone,
          trxId: code,
          scope: packageScope,
          plan: rawPlan || undefined,
          courseId: rawCourseId || undefined,
          packageId: rawPackageId || undefined,
          mode: rawMode || undefined,
          examId: rawExamId || undefined,
          targetClass: targetClass,
          targetSubject:
            packageScope === "single_subject" ? targetSubject : null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "পেমেন্ট রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে");
      }

      setSuccessMsg(
        `পেমেন্ট রিকোয়েস্ট সফলভাবে অ্যাডমিন প্যানেলে পাঠানো হয়েছে! (TrxID: ${code}) — অ্যাডমিন স্টেটমেন্ট যাচাই করে অনুমোদন করার সাথে সাথেই আপনার ${
          packageScope === "teacher_subscription"
            ? "টিচার সাবস্ক্রিপশন"
            : packageScope === "course"
              ? "কোর্স ভর্তি"
              : "টেস্ট"
        } স্বয়ংক্রিয়ভাবে সক্রিয় হয়ে যাবে।`,
      );

      toast.success(
        `পেমেন্ট রিকোয়েস্ট জমা হয়েছে! অ্যাডমিন যাচাই করার পর সক্রিয় হবে।`,
        { duration: 6000 },
      );

      setTrxIdInput("");
      setSenderPhoneInput("");
      await fetchUserPurchases();

      // Redirect back after 3 seconds
      setTimeout(() => {
        router.push(returnUrl);
      }, 3500);
    } catch (err: any) {
      toast.error(err.message || "পেমেন্ট রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে");
    } finally {
      setSubmittingPayment(false);
    }
  };

  if (
    status === "loading" ||
    (resolvingPayment && !paymentAmount && !resolveError)
  ) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <FaClock className="w-8 h-8 text-[#C8102E] animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-700">
            সার্ভার থেকে নিরাপদ পেমেন্ট তথ্য যাচাই হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  if (resolveError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-rose-200 shadow-lg text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#C8102E] flex items-center justify-center mx-auto">
            <FaLock className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-black text-[#0A1E3C]">
            পেমেন্ট লিংক যাচাই করা যায়নি
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {resolveError}
          </p>
          <Link
            href={returnUrl}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1E3C] hover:bg-[#772B91] text-white text-xs font-bold transition"
          >
            <FaArrowLeft className="w-3.5 h-3.5" />
            <span>আগের পেজে ফিরে যান</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-100 to-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            href={returnUrl}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#C8102E] hover:border-[#C8102E]/30 font-bold text-xs shadow-xs transition"
          >
            <FaArrowLeft className="w-3.5 h-3.5" />
            <span>ফিরে যান</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
            <FaShieldHalved className="w-3.5 h-3.5 text-emerald-600" />
            <span>১০০% নিরাপদ অফিশিয়াল পেমেন্ট</span>
          </div>
        </div>

        {/* Header Hero */}
        <div className="bg-gradient-to-br from-[#0A1E3C] via-[#0E2850] to-[#163668] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="inline-block text-[11px] font-black uppercase tracking-wider text-amber-300 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
                🔒 Nilphamari Cadet Academy Payment Gateway
              </span>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                পেমেন্ট ও আনলক সেন্টার
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                {packageScope === "teacher_subscription"
                  ? "বিকাশ, নগদ, রকেট বা উপায়ের মাধ্যমে সহজে পেমেন্ট করে আপনার টিচার পোর্টাল সাবস্ক্রিপশন সক্রিয় করুন।"
                  : packageScope === "course"
                    ? "বিকাশ, নগদ, রকেট বা উপায়ের মাধ্যমে পেমেন্ট করে কাঙ্ক্ষিত কোর্সে আপনার ভর্তি সম্পন্ন করুন।"
                    : "বিকাশ, নগদ, রকেট বা উপায়ের মাধ্যমে সহজে পেমেন্ট করে তাৎক্ষণিকভাবে আপনার কাঙ্ক্ষিত মডেল টেস্ট ও অধ্যায়সমূহ আনলক করুন।"}
              </p>
            </div>

            {/* Total Fee Badge */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center shrink-0 self-stretch sm:self-auto min-w-[160px]">
              <span className="text-[11px] font-bold text-slate-300 block">
                মোট প্রদেয় ফি
              </span>
              <div className="text-3xl font-black text-amber-300 mt-1">
                ৳{paymentAmount.toLocaleString("bn-BD")}
              </div>
              <span className="text-[10px] text-emerald-300 font-semibold mt-0.5 block">
                এককালীন • নো হিডেন চার্জ
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (7 cols): Payment Steps & Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Package / Scope Information Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center text-sm font-black">
                    <FaBookOpen />
                  </span>
                  <div>
                    <h2 className="text-sm font-black text-slate-800">
                      অর্ডার সারসংক্ষেপ
                    </h2>
                    <p className="text-[11px] text-slate-500">{packageName}</p>
                  </div>
                </div>

                <span className="text-xs font-black text-[#C8102E] bg-red-50 px-2.5 py-1 rounded-lg border border-red-100">
                  {resolvedBadge ||
                    (packageScope === "teacher_subscription"
                      ? rawPlan === "YEARLY"
                        ? "বাৎসরিক প্রো (YEARLY)"
                        : "মাসিক প্রো (MONTHLY)"
                      : packageScope === "course"
                        ? "অফিশিয়াল কোর্স ভর্তি"
                        : packageScope === "all_classes"
                          ? "সকল শ্রেণি (VIP)"
                          : packageScope === "single_subject"
                            ? `${toBengaliClass(targetClass)} শ্রেণি • ${targetSubject}`
                            : `${toBengaliClass(targetClass)} শ্রেণি`)}
                </span>
              </div>

              {/* Class & Subject Selector if applicable (only for quiz packages) */}
              {packageScope !== "all_classes" &&
                packageScope !== "teacher_subscription" &&
                packageScope !== "course" && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        শ্রেণি পরিবর্তন করুন (প্রয়োজনে):
                      </label>
                      <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5">
                        {[4, 5, 6, 7, 8, 9, 10, 11, 12].map((cls) => (
                          <button
                            key={cls}
                            type="button"
                            onClick={() => setTargetClass(cls)}
                            className={`py-1.5 rounded-xl text-xs font-black transition border cursor-pointer ${
                              targetClass === cls
                                ? "bg-[#772B91] text-white border-[#C8102E] shadow-xs"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {toBengaliClass(cls)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {packageScope === "single_subject" &&
                      availableSubjects.length > 0 && (
                        <div>
                          <label className="text-xs font-bold text-slate-700 block mb-1.5">
                            বিষয় নির্বাচন করুন:
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                            {availableSubjects.map((sub) => {
                              const isSel = targetSubject === sub.name;
                              return (
                                <button
                                  key={`${sub.name}-${sub.code || ""}`}
                                  type="button"
                                  onClick={() => setTargetSubject(sub.name)}
                                  className={`p-2 rounded-xl text-left text-xs font-bold transition border flex items-center justify-between gap-2 cursor-pointer ${
                                    isSel
                                      ? "bg-[#0A1E3C] text-white border-[#0A1E3C] shadow-xs"
                                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <SubjectIconBadge
                                      subjectName={sub.name}
                                      size="md"
                                    />
                                    <div className="min-w-0">
                                      <span className="truncate block">
                                        {sub.name}
                                      </span>
                                      {sub.code && (
                                        <span
                                          className={`text-[10px] font-semibold block ${
                                            isSel
                                              ? "text-slate-300"
                                              : "text-slate-500"
                                          }`}
                                        >
                                          বিষয় কোড: {toBengaliNumber(sub.code)}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {isSel && (
                                    <span className="w-4 h-4 rounded-md bg-emerald-500 text-white flex items-center justify-center shrink-0">
                                      <FaCheck className="w-2.5 h-2.5" />
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                  </div>
                )}
            </div>

            {/* Step 1: Select Payment Gateway */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0A1E3C] text-white text-xs font-black flex items-center justify-center">
                  ১
                </span>
                <h3 className="text-sm font-black text-slate-800">
                  পেমেন্ট মেথড নির্বাচন করুন
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PAYMENT_GATEWAYS.map((gateway) => {
                  const isSelected = selectedGateway === gateway.id;
                  return (
                    <button
                      key={gateway.id}
                      type="button"
                      onClick={() => setSelectedGateway(gateway.id)}
                      className={`p-3 rounded-2xl border text-center transition cursor-pointer relative overflow-hidden flex flex-col items-center justify-between gap-2 ${
                        isSelected
                          ? `${gateway.bgColor} ${gateway.borderColor} border-2 shadow-sm scale-[1.02]`
                          : "bg-slate-50 hover:bg-white border-slate-200 text-slate-700"
                      }`}
                    >
                      <div className="w-full h-10 bg-white rounded-xl border border-slate-200/80 flex items-center justify-center p-1.5 shadow-2xs">
                        <img
                          src={gateway.logo}
                          alt={gateway.name}
                          className="h-6 sm:h-7 w-auto object-contain"
                        />
                      </div>
                      <div>
                        <span
                          className="text-xs font-black block leading-tight"
                          style={{ color: gateway.color }}
                        >
                          {gateway.name.split(" ")[0]}
                        </span>
                        <span className="text-[10px] text-slate-500 font-bold block mt-0.5">
                          {gateway.type.split(" ")[0]}
                        </span>
                      </div>
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-emerald-500 text-white text-[9px] flex items-center justify-center shadow-2xs">
                          <FaCheck />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Gateway Instruction & Number Box */}
              <div
                className={`p-4 rounded-2xl border ${activeGateway.bgColor} ${activeGateway.borderColor} space-y-3`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-10 bg-white rounded-xl border border-slate-200/80 flex items-center justify-center p-1.5 shrink-0 shadow-2xs">
                      <img
                        src={activeGateway.logo}
                        alt={activeGateway.name}
                        className="h-6 w-auto object-contain"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-500">
                        অফিশিয়াল {activeGateway.name} নম্বর:
                      </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-lg sm:text-xl font-mono font-black text-slate-900 tracking-wider">
                          {activeGateway.number}
                        </span>
                        <span className="text-[10px] font-bold bg-white text-slate-700 px-2 py-0.5 rounded-md border border-slate-200">
                          Personal
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyNumber(activeGateway.number, activeGateway.name)
                    }
                    className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 px-3.5 py-2 rounded-xl text-xs font-bold shadow-2xs transition active:scale-95 cursor-pointer self-start sm:self-auto"
                  >
                    <FaCopy className="w-3.5 h-3.5 text-slate-600" />
                    <span>নম্বর কপি করুন</span>
                  </button>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-200/60 pt-2.5">
                  👉 <strong>কীভাবে টাকা পাঠাবেন:</strong>{" "}
                  {activeGateway.instructions}
                </p>
              </div>
            </div>

            {/* Step 2: Verification Form */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#772B91] text-white text-xs font-black flex items-center justify-center">
                  ২
                </span>
                <h3 className="text-sm font-black text-slate-800">
                  পেমেন্ট তথ্য সাবমিট করুন
                </h3>
              </div>

              <form onSubmit={handleSubmitPayment} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    যে নম্বর থেকে টাকা পাঠিয়েছেন (Sender Mobile Number){" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={senderPhoneInput}
                      onChange={(e) => setSenderPhoneInput(e.target.value)}
                      placeholder="যেমন: 017XXXXXXXX"
                      className="w-full bg-slate-50 border border-slate-300 focus:border-[#C8102E] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs text-slate-800 outline-none font-mono"
                    />
                    <FaPhone className="absolute right-3.5 top-3 text-slate-400 w-3.5 h-3.5" />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    যে বিকাশ/নগদ/রকেট/উপায় মোবাইল নম্বর থেকে টাকা সেন্ড করেছেন
                    সেটি লিখুন।
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    TrxID (Transaction ID) লিখুন{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={trxIdInput}
                      onChange={(e) => setTrxIdInput(e.target.value)}
                      placeholder="যেমন: B10XYZ23A (TrxID)"
                      className="w-full bg-slate-50 border border-slate-300 focus:border-[#C8102E] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs text-slate-800 outline-none font-mono uppercase"
                    />
                    <FaKey className="absolute right-3.5 top-3 text-slate-400 w-3.5 h-3.5" />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    টাকা পাঠানোর পর প্রাপ্ত ট্রানজ্যাকশন আইডি (TrxID) টি লিখুন।
                  </p>
                </div>

                {successMsg && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-start gap-2.5">
                    <FaCircleCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{successMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#9B0D23] via-[#C8102E] to-[#E5254A] hover:opacity-95 text-white font-black text-sm shadow-lg transition active:scale-98 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submittingPayment ? (
                    <>
                      <FaClock className="w-4 h-4 animate-spin" />
                      <span>রিকোয়েস্ট যাচাই ও পাঠানো হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <FaUnlock className="w-4 h-4" />
                      <span>পেমেন্ট রিকোয়েস্ট পাঠান (অ্যাডমিন অনুমোদন)</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column (5 cols): Instructions & Pending Status */}
          <div className="lg:col-span-5 space-y-6">
            {/* User Logged In Info */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 font-black flex items-center justify-center">
                  {session?.user?.name?.charAt(0) || "U"}
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800">
                    {session?.user?.name || "শিক্ষার্থী"}
                  </h4>
                  <p className="text-[11px] font-mono text-slate-500">
                    {session?.user?.email}
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                লগইন সক্রিয়
              </span>
            </div>

            {/* Admin Verification Notice */}
            <div className="bg-gradient-to-br from-amber-50/80 to-amber-100/40 border border-amber-200/90 rounded-3xl p-5 space-y-2">
              <div className="flex items-center gap-2">
                <FaClock className="text-amber-700 w-4 h-4 shrink-0" />
                <h4 className="text-xs font-black text-amber-900">
                  অ্যাডমিন অনুমোদন প্রক্রিয়া
                </h4>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                টাকা পাঠিয়ে TrxID সাবমিট করার পর রিকোয়েস্টটি সরাসরি অ্যাডমিন
                প্যানেলে জমা হবে। অ্যাডমিন স্টেটমেন্ট যাচাই করে অনুমোদন করার
                সাথে সাথেই টেস্টটি স্বয়ংক্রিয়ভাবে আনলক হবে।
              </p>
            </div>

            {/* Pending Purchases List */}
            {userPurchases.filter((p) => p.status === "PENDING").length > 0 && (
              <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
                <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <FaClock className="text-amber-600" />
                  <span>
                    আপনার অপেক্ষমাণ রিকোয়েস্ট (
                    {userPurchases.filter((p) => p.status === "PENDING").length}
                    টি):
                  </span>
                </h4>
                <div className="space-y-2">
                  {userPurchases
                    .filter((p) => p.status === "PENDING")
                    .slice(0, 3)
                    .map((pur) => (
                      <div
                        key={pur.id}
                        className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-black text-slate-900">
                            TrxID: {pur.trxId}
                          </span>
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md border border-amber-300 flex items-center gap-1">
                            <FaClock className="w-2.5 h-2.5 animate-spin" />
                            <span>যাচাই হচ্ছে</span>
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {pur.paymentMethod} • ৳{pur.amount} •{" "}
                          {pur.packageName || "মডেল টেস্ট"}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Helpline & Support */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <FaHeadset className="text-[#0A1E3C] w-4 h-4" />
                <h4 className="text-xs font-black text-slate-800">
                  জরুরি হেল্পলাইন ও সহায়তা
                </h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                পেমেন্ট সংক্রান্ত যেকোনো সমস্যায় সরাসরি যোগাযোগ করতে পারেন:
              </p>
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <span className="text-slate-600 font-bold">
                    হেল্পলাইন নম্বর:
                  </span>
                  <span className="font-mono font-black text-slate-900">
                    01723464173
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <span className="text-slate-600 font-bold">
                    ইমেইল সাপোর্ট:
                  </span>
                  <span className="font-mono font-bold text-slate-900 text-[11px]">
                    shikkhanova@gmail.com
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="text-center space-y-3">
            <FaClock className="w-8 h-8 text-[#C8102E] animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-700">
              পেমেন্ট গেটওয়ে লোড হচ্ছে...
            </p>
          </div>
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
