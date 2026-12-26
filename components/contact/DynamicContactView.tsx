"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiSend,
  FiBook,
  FiFileText,
  FiAward,
  FiCheckCircle,
  FiHelpCircle,
  FiUser,
  FiClock,
} from "react-icons/fi";
import {
  FaWhatsapp,
  FaChalkboardUser,
  FaUserGraduate,
  FaArrowRight,
} from "react-icons/fa6";
import {
  DEFAULT_LANDING_CONTENT,
  getStoredLandingContent,
  LandingContactInfo,
} from "@/lib/defaultLandingContent";

interface ContactReason {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  description: string;
}

interface DynamicContactViewProps {
  variant?: "home" | "page";
}

function toBnDigits(str: string): string {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return str.replace(/\d/g, (d) => bn[parseInt(d, 10)] || d);
}

export default function DynamicContactView({
  variant = "home",
}: DynamicContactViewProps) {
  const { data: session } = useSession();
  const [contact, setContact] = useState<LandingContactInfo>(
    DEFAULT_LANDING_CONTENT.contact,
  );
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    reason: "admission",
    userType: "student_parent" as "student_parent" | "teacher_institute",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = getStoredLandingContent();
      if (stored?.contact) {
        setContact(stored.contact);
      }
    } catch {}

    fetch("/api/landing", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.content?.contact) {
          setContact(data.content.contact);
        }
      })
      .catch(() => {});

    const onLandingUpdated = (e: Event) => {
      const detail = (e as CustomEvent<any>)?.detail;
      if (detail?.contact) {
        setContact({ ...DEFAULT_LANDING_CONTENT.contact, ...detail.contact });
      }
    };
    window.addEventListener("sn-landing-updated", onLandingUpdated);
    return () =>
      window.removeEventListener("sn-landing-updated", onLandingUpdated);
  }, []);

  // Pre-fill logged-in user name / email / role convenience
  useEffect(() => {
    if (!session?.user) return;
    setFormData((prev) => ({
      ...prev,
      name: prev.name || session.user.name || "",
      email: prev.email || session.user.email || "",
    }));
  }, [session?.user]);

  const contactReasons: ContactReason[] = [
    {
      id: "admission",
      label: "অনলাইন ভর্তি ও শ্রেণি",
      icon: FiBook,
      description: "প্লে–১০ম শ্রেণি ভর্তি তথ্য",
    },
    {
      id: "fee_payment",
      label: "বেতন, ফি ও রসিদ",
      icon: FiFileText,
      description: "মাসিক ফি ও পেমেন্ট তথ্য",
    },
    {
      id: "admit_card",
      label: "প্রবেশপত্র ও আইডি কার্ড",
      icon: FaUserGraduate,
      description: "অ্যাডমিট, QR আইডি ও টিসি",
    },
    {
      id: "results",
      label: "রেজাল্ট ও মার্কশিট",
      icon: FiAward,
      description: "পরীক্ষার নম্বর ও গ্রেডশিট",
    },
    {
      id: "modeltest",
      label: "ফ্রি মডেল টেস্ট ও নোটস",
      icon: FiCheckCircle,
      description: "অনলাইন কুইজ ও পাঠ্যবই PDF",
    },
    {
      id: "other",
      label: "অন্যান্য জিজ্ঞাসা",
      icon: FiHelpCircle,
      description: "ক্যাম্পাস ও সাধারণ তথ্য",
    },
  ];

  const envPhone = process.env.NEXT_PUBLIC_PHONE || "01723464173";
  const envEmail = process.env.NEXT_PUBLIC_EMAIL || "ncasn2019@gmail.com";
  const envLocation =
    process.env.NEXT_PUBLIC_LOCATION || "আনন্দবাবুর পুল, নীলফামারী সদর।";

  const cleanPhone =
    (contact.helpline || envPhone).replace(/\D/g, "") || envPhone;
  const cleanWhatsapp =
    (contact.whatsapp || contact.helpline || envPhone).replace(/\D/g, "") ||
    envPhone;
  const displayEmail = contact.email || envEmail;
  const displayAddress = contact.address || envLocation;
  const displayHours = contact.hours || "শনিবার – বৃহস্পতিবার: সকাল ৮:০০ – বিকাল ৫:০০";
  const displayMapUrl =
    contact.mapUrl && contact.mapUrl.startsWith("http")
      ? contact.mapUrl
      : "https://www.google.com/maps/search/?api=1&query=Nilphamari+Cadet+Academy%2C+Nilphamari+Sadar";

  const contactCards = [
    {
      icon: FiMail,
      title: "অফিশিয়াল ইমেইল",
      content: displayEmail,
      description: "সাধারণত ২৪ ঘণ্টার মধ্যে উত্তর দেওয়া হয়",
      href: `mailto:${displayEmail}`,
    },
    {
      icon: FiPhone,
      title: "হেল্পলাইন ফোন",
      content: toBnDigits(cleanPhone),
      description: displayHours,
      href: `tel:${cleanPhone}`,
    },
    {
      icon: FiMapPin,
      title: "ক্যাম্পাস ও ঠিকানা",
      content: displayAddress,
      description: "নীলফামারী ক্যাডেট একাডেমি",
      href: displayMapUrl,
    },
    {
      icon: FaWhatsapp,
      title: "সরাসরি হোয়াটসঅ্যাপ",
      content: "তাৎক্ষণিক চ্যাট করুন",
      description: "ভর্তি, ফলাফল ও একাডেমিক সাপোর্ট",
      href: `https://wa.me/88${cleanWhatsapp}`,
    },
  ];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmittedRefId(null);

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.message.trim()
    ) {
      toast.error("অনুগ্রহ করে নাম, ইমেইল এবং বার্তা পূরণ করুন");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          subject: formData.subject.trim(),
          reason: formData.reason,
          userType: formData.userType,
          message: formData.message.trim(),
          source: variant === "home" ? "homepage" : "contact_page",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "বার্তা পাঠাতে সমস্যা হয়েছে।");
      }

      setSubmittedRefId(data.inquiryId || "SENT");
      toast.success(
        `আপনার বার্তা সফলভাবে পাঠানো হয়েছে! (${data.inquiryId || "সফল"})`,
        { duration: 5000 },
      );
      setFormData((prev) => ({
        ...prev,
        subject: "",
        message: "",
      }));
    } catch (err: any) {
      toast.error(
        err?.message ||
          "বার্তা পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      );
    } finally {
      setLoading(false);
    }
  };

  const HeadingTag = variant === "page" ? "h1" : "h2";

  return (
    <section
      className={
        variant === "home"
          ? "relative p-6 sm:p-10 lg:p-12 overflow-hidden"
          : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16"
      }
      suppressHydrationWarning
    >
      {/* 1. Header Section */}
      <div className="text-center mb-10 sm:mb-14">
        <div className="inline-block mb-3">
          <span
            className="text-xs font-bold tracking-widest px-4 py-1.5 rounded-full border border-slate-200 bg-white shadow-2xs"
            style={{ color: "var(--sn-primary, #772B91)" }}
          >
            সরাসরি যোগাযোগ ও ইনকোয়ারি সেন্টার
          </span>
        </div>
        <HeadingTag className="text-2xl sm:text-3xl md:text-4xl font-black mb-3 text-slate-900 tracking-tight">
          চলুন কথা বলি
        </HeadingTag>
        <p className="text-xs sm:text-sm md:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          অনলাইন ভর্তি, শ্রেণি কার্যক্রম, বেতন-ফি এবং পরীক্ষার ফলাফল নিয়ে যেকোনো প্রশ্ন থাকলে সরাসরি{" "}
          <span
            className="font-bold"
            style={{ color: "var(--sn-primary, #772B91)" }}
          >
            নীলফামারী ক্যাডেট একাডেমি
          </span>{" "}
          অফিস ও সাপোর্ট টিমের সাথে যোগাযোগ করুন।
        </p>
      </div>

      {/* 2. Top 4 Contact Info Cards Grid (2 cols on Mobile, 4 cols on Desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 mb-8 sm:mb-14">
        {contactCards.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <a
              key={index}
              href={item.href}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="group relative bg-slate-50/70 hover:bg-white rounded-2xl p-3.5 sm:p-5 lg:p-6 border border-slate-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-3 sm:mb-5 text-white bg-[#772B91] group-hover:scale-105 group-hover:bg-[#5e2173] transition-all duration-300 shadow-md">
                <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="space-y-0.5 sm:space-y-1">
                <h3 className="text-xs sm:text-base font-bold text-slate-900 truncate">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#772B91] transition-colors truncate">
                  {item.content}
                </p>
                <p className="text-[10px] sm:text-xs text-slate-500 leading-tight sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {item.description}
                </p>
              </div>
            </a>
          );
        })}
      </div>

      {/* 3. Form & Info Section (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start">
        {/* Left Column: Dynamic Inquiry Form (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-slate-50/50 rounded-2xl border border-slate-200/80 p-5 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  ইনকোয়ারি বার্তা পাঠান
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  বার্তা পাঠালে সাথে সাথে ইমেইল নিশ্চিতকরণ ও অ্যাডমিন সাপোর্ট
                  পাবেন।
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-yellow-50 border border-yellow-200 text-yellow-700 text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>সক্রিয় সাপোর্ট</span>
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              {/* Role / Panel Switcher (Student vs Guardian) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  আপনি কে হিসেবে যোগাযোগ করছেন?
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        userType: "student_parent",
                      }))
                    }
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                      formData.userType === "student_parent"
                        ? "text-white border-transparent shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                    }`}
                    style={
                      formData.userType === "student_parent"
                        ? { backgroundColor: "var(--sn-primary, #772B91)" }
                        : undefined
                    }
                  >
                    <FaUserGraduate className="w-3.5 h-3.5 shrink-0" />
                    <span>শিক্ষার্থী</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        userType: "teacher_institute",
                      }))
                    }
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                      formData.userType === "teacher_institute"
                        ? "text-white border-transparent shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                    }`}
                    style={
                      formData.userType === "teacher_institute"
                        ? { backgroundColor: "var(--sn-primary, #772B91)" }
                        : undefined
                    }
                  >
                    <FiUser className="w-3.5 h-3.5 shrink-0" />
                    <span>অভিভাবক / দর্শনার্থী</span>
                  </button>
                </div>
              </div>

              {/* Name & Phone Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    পূর্ণ নাম *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                      <FiUser size={16} />
                    </span>
                    <input
                      type="text"
                      id="contact-name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="আপনার নাম লিখুন"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:border-[#772B91] focus:outline-none transition text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    মোবাইল নম্বর (ঐচ্ছিক)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                      <FiPhone size={15} />
                    </span>
                    <input
                      type="tel"
                      id="contact-phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="01XXXXXXXXX"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:border-[#772B91] focus:outline-none transition text-sm font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Email & Subject Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    ইমেইল ঠিকানা *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                      <FiMail size={16} />
                    </span>
                    <input
                      type="email"
                      id="contact-email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      placeholder="name@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:border-[#772B91] focus:outline-none transition text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    বার্তার বিষয়
                  </label>
                  <input
                    type="text"
                    id="contact-subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder={
                      formData.userType === "teacher_institute"
                        ? "যেমন: প্লে থেকে ১০ম শ্রেণি ভর্তি বা বেতন-ফি তথ্য"
                        : "যেমন: ৭ম শ্রেণি ভর্তি, প্রবেশপত্র বা ফলাফল"
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:border-[#772B91] focus:outline-none transition text-sm"
                  />
                </div>
              </div>

              {/* Reason Selection Cards (6 Cards including Teacher Portal) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  যোগাযোগের বিষয়বস্তু নির্বাচন করুন
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {contactReasons.map((reason) => {
                    const isSelected = formData.reason === reason.id;
                    const ReasonIcon = reason.icon;
                    return (
                      <button
                        key={reason.id}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            reason: reason.id,
                          }))
                        }
                        className={`text-left p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "text-white border-transparent shadow-md"
                            : "border-slate-200 bg-white hover:border-slate-300 text-slate-700 hover:bg-slate-50"
                        }`}
                        style={
                          isSelected
                            ? { backgroundColor: "var(--sn-primary, #772B91)" }
                            : undefined
                        }
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center mb-1.5 ${
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <ReasonIcon size={14} />
                        </div>
                        <p className="text-xs font-bold leading-tight">
                          {reason.label}
                        </p>
                        <p
                          className={`text-[10px] mt-0.5 leading-snug line-clamp-1 ${
                            isSelected ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          {reason.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message Field */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  বিস্তারিত বার্তা *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  placeholder="আপনার জিজ্ঞাসা, শ্রেণি/প্রতিষ্ঠানের নাম ও বিস্তারিত তথ্য লিখুন..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:border-[#772B91] focus:outline-none transition text-sm resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 hover:opacity-95"
                style={{ backgroundColor: "var(--sn-primary, #772B91)" }}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>পাঠানো হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <FiSend size={16} />
                    <span>ইনকোয়ারি পাঠান</span>
                  </>
                )}
              </button>

              {/* Dynamic Success Confirmation Card */}
              {submittedRefId && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3 text-xs text-emerald-900 animate-in fade-in">
                  <FiCheckCircle
                    size={18}
                    className="text-emerald-600 shrink-0 mt-0.5"
                  />
                  <div className="space-y-1">
                    <p className="font-black">
                      আপনার বার্তা সফলভাবে জমা হয়েছে! (রেফারেন্স:{" "}
                      <span className="font-mono text-emerald-700">
                        {submittedRefId}
                      </span>
                      )
                    </p>
                    <p className="text-emerald-700 font-medium leading-relaxed">
                      আপনার ইমেইলে একটি নিশ্চিতকরণ বার্তা পাঠানো হয়েছে। অ্যাডমিন
                      টিম দ্রুত আপনার সাথে যোগাযোগ করবে।
                    </p>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Right Column: "Always Here" Info Box (5 cols) */}
        <div className="lg:col-span-5 h-full">
          <div className="relative rounded-2xl p-7 sm:p-9 text-white shadow-xl overflow-hidden bg-brand-gradient border border-[#772B91]">
            <div className="relative z-10 space-y-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-purple-200 font-bold">
                  নীলফামারী ক্যাডেট একাডেমি
                </span>
                <h3 className="text-2xl sm:text-3xl font-black mt-1 leading-tight">
                  আমরা সবসময় পাশে
                </h3>
                <p className="text-xs text-slate-200 mt-2 leading-relaxed">
                  শিক্ষার্থী, অভিভাবক ও শিক্ষকদের একাডেমিক এবং প্রশাসনিক যেকোনো প্রয়োজনে তাৎক্ষণিক সহায়তা।
                </p>
              </div>

              <div className="space-y-5">
                {/* Point 1 */}
                <div className="flex gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 backdrop-blur-xs text-emerald-400">
                    <FiCheckCircle size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-white mb-0.5">
                      শিক্ষার্থী ও অভিভাবক সহায়তা
                    </h4>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      অনলাইন ভর্তি, প্রবেশপত্র, মানি রিসিট, বেতন-ফি ও পরীক্ষার ফলাফল সংক্রান্ত যেকোনো প্রশ্নের দ্রুত সমাধান।
                    </p>
                  </div>
                </div>

                {/* Point 2 */}
                <div className="flex gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 backdrop-blur-xs text-amber-400">
                    <FaChalkboardUser size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-white mb-0.5">
                      ডিজিটাল একাডেমিক সেবা
                    </h4>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      QR আইডি কার্ড, প্রশংসাপত্র, ছাড়পত্র (TC), অনলাইন রেজাল্ট ও SMS নোটিফিকেশন সাপোর্ট।
                    </p>
                  </div>
                </div>

                {/* Point 3 */}
                <div className="flex gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 backdrop-blur-xs text-blue-300">
                    <FiClock size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-white mb-0.5">
                      সরাসরি যোগাযোগ ও অ্যাডমিন ইনবক্স
                    </h4>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      ফর্ম সাবমিট করা মাত্রই অ্যাডমিন প্যানেলে নোটিফিকেশন যায় এবং দ্রুত সমাধান পাবেন।
                    </p>
                  </div>
                </div>
              </div>

              {/* Admission Quick CTA Strip */}
              <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-black text-amber-300">
                    নতুন শিক্ষাবর্ষে ভর্তি চলছে
                  </p>
                  <p className="text-[11px] text-slate-200 truncate">
                    ঘরে বসেই অনলাইনে ভর্তির আবেদন করুন।
                  </p>
                </div>
                <Link
                  href="/admission"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-[11px] shrink-0 transition"
                >
                  <span>অনলাইন ভর্তি</span>
                  <FaArrowRight className="w-2.5 h-2.5" />
                </Link>
              </div>

              {/* Hotline & WhatsApp Section */}
              <div className="pt-5 border-t border-white/15 space-y-3.5">
                <p className="text-xs text-slate-300">
                  জরুরি প্রয়োজনে {displayHours} সরাসরি হেল্পলাইনে যোগাযোগ করুন:
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={`https://wa.me/88${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-4 py-2.5 rounded-full font-bold text-xs transition-transform hover:scale-105 active:scale-95 shadow-md"
                  >
                    <FaWhatsapp size={16} />
                    <span>হোয়াটসঅ্যাপে চ্যাট</span>
                  </a>

                  <a
                    href={`tel:${cleanPhone}`}
                    className="inline-flex items-center gap-2 bg-white text-[#772B91] hover:bg-slate-100 px-4 py-2.5 rounded-full font-bold text-xs transition-transform hover:scale-105 active:scale-95 shadow-md"
                  >
                    <FiPhone size={14} />
                    <span>{toBnDigits(cleanPhone)}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Google Maps Embed Section */}
      <div className="mt-14 sm:mt-16">
        <div className="rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-50">
          <div className="p-4 sm:p-5 bg-white border-b border-slate-100 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                আমাদের অবস্থান মানচিত্র
              </h4>
              <p className="text-xs text-slate-500">
                নীলফামারী ক্যাডেট একাডেমি — {displayAddress}
              </p>
            </div>
            <a
              href={displayMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[#772B91] hover:underline shrink-0 inline-flex items-center gap-1"
            >
              গুগল ম্যাপে দেখুন →
            </a>
          </div>
          <div className="relative h-[240px] sm:h-[300px] md:h-[350px]">
            <iframe
              title={`নীলফামারী ক্যাডেট একাডেমি - ${displayAddress}`}
              src="https://www.google.com/maps?q=Anandababur+Pul,Nilphamari+Sadar,Nilphamari+5300&output=embed"
              className="w-full h-full grayscale-25 opacity-90 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
              style={{ border: 0 }}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
