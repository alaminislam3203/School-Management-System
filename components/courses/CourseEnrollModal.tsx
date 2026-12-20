"use client";

import React, { useState } from "react";
import { CourseItem } from "@/lib/defaultCourses";
import {
  FaXmark,
  FaPhoneVolume,
  FaWhatsapp,
  FaCheck,
  FaCopy,
  FaShieldHalved,
  FaCircleInfo,
} from "react-icons/fa6";
import toast from "react-hot-toast";

interface CourseEnrollModalProps {
  course: CourseItem | null;
  onClose: () => void;
}

export default function CourseEnrollModal({
  course,
  onClose,
}: CourseEnrollModalProps) {
  const [studentName, setStudentName] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [institution, setInstitution] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "bkash" | "nagad" | "helpline"
  >("bkash");
  const [trxId, setTrxId] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!course) return null;

  const bKashNumber = "01723464173";
  const helplineNumber = "01723464173";

  const copyNumber = (num: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(num);
      toast.success(`${num} নম্বরটি কপি করা হয়েছে!`);
    }
  };

  const handleWhatsAppEnroll = () => {
    const text = encodeURIComponent(
      `আসসালামু আলাইকুম, আমি নীলফামারী ক্যাডেট একাডেমির "${course.title}" কোর্সে ভর্তি হতে আগ্রহী।\nকোর্স ফি: ৳${course.price}\nআমার নাম: ${studentName || "শিক্ষার্থী"}\nমোবাইল: ${studentPhone || ""}`,
    );
    window.open(`https://wa.me/8801723464173?text=${text}`, "_blank");
  };

  const handleSubmitEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentPhone.trim()) {
      toast.error("আপনার নাম এবং মোবাইল নম্বর প্রদান করুন!");
      return;
    }
    setSubmitted(true);
    toast.success(
      "ভর্তি রিকোয়েস্ট গ্রহণ করা হয়েছে! আমাদের টিম দ্রুত যোগাযোগ করবে।",
    );
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full overflow-hidden border border-slate-200 shadow-2xl animate-in zoom-in-95 duration-200 my-8"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#0A1E3C] to-[#772B91] text-white p-4 sm:p-5 relative flex items-center justify-between">
          <div>
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded text-amber-300">
              {course.category}
            </span>
            <h3 className="text-base sm:text-lg font-black mt-1 line-clamp-1 pr-6 text-white">
              {course.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-red-600 text-white flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <FaXmark className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {submitted ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center text-2xl font-bold">
                <FaCheck />
              </div>
              <h4 className="text-xl font-black text-[#0A1E3C]">
                ভর্তি আবেদন সফলভাবে গৃহীত হয়েছে!
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                ধন্যবাদ, <strong>{studentName}</strong>। আমাদের ভর্তি বিভাগ
                আপনার দেওয়া নম্বর ({studentPhone})-এ দ্রুত যোগাযোগ করে
                কনফার্মেশন ও ক্লাস লিংক বুঝিয়ে দেবে।
              </p>
              <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
                <button
                  type="button"
                  onClick={handleWhatsAppEnroll}
                  className="inline-flex items-center justify-center gap-2 bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <FaWhatsapp className="w-4 h-4" />
                  <span>হোয়াটসঅ্যাপে দ্রুত মেসেজ দিন</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <span>সম্পন্ন</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Price & Discount Bar */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/90 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    কোর্স ফি
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-emerald-600">
                      ৳{course.price}
                    </span>
                    {course.originalPrice > course.price && (
                      <span className="text-xs text-slate-400 line-through">
                        ৳{course.originalPrice}
                      </span>
                    )}
                  </div>
                </div>
                {course.discountAmount && course.discountAmount > 0 ? (
                  <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-300 px-2.5 py-1 rounded-md">
                    ৳{course.discountAmount} ছাড়!
                  </span>
                ) : null}
              </div>

              {/* Payment Instruction */}
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 space-y-2 text-xs sm:text-sm text-slate-700">
                <div className="flex items-center gap-1.5 font-bold text-[#0A1E3C]">
                  <FaShieldHalved className="w-3.5 h-3.5 text-[#772B91]" />
                  <span>বিকাশ / নগদ পেমেন্ট নির্দেশিকা (Send Money)</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  নিচের বিকাশ বা নগদ পার্সোনাল নম্বরে কোর্স ফি Send Money করে
                  TrxID দিন অথবা সরাসরি হোয়াটসঅ্যাপে মেসেজ দিন:
                </p>
                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-blue-200 font-mono font-bold text-[#0A1E3C] text-sm">
                  <span>{bKashNumber} (পার্সোনাল)</span>
                  <button
                    type="button"
                    onClick={() => copyNumber(bKashNumber)}
                    className="inline-flex items-center gap-1 text-xs text-[#772B91] hover:underline cursor-pointer"
                  >
                    <FaCopy className="w-3 h-3" />
                    <span>কপি</span>
                  </button>
                </div>
              </div>

              {/* Direct Fast Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleWhatsAppEnroll}
                  className="flex items-center justify-center gap-1.5 bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white font-bold py-2.5 px-3 rounded-xl text-xs transition cursor-pointer"
                >
                  <FaWhatsapp className="w-4 h-4" />
                  <span>WhatsApp ভর্তি</span>
                </button>
                <a
                  href={`tel:${helplineNumber}`}
                  className="flex items-center justify-center gap-1.5 bg-[#0A1E3C] hover:bg-[#772B91] text-white font-bold py-2.5 px-3 rounded-xl text-xs transition cursor-pointer text-center"
                >
                  <FaPhoneVolume className="w-3.5 h-3.5 text-amber-400" />
                  <span>কল দিয়ে ভর্তি</span>
                </a>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-3 text-[11px] text-slate-400 font-semibold uppercase shrink-0">
                  অথবা ফর্ম পূরণ করুন
                </span>
                <div className="border-t border-slate-200 w-full" />
              </div>

              {/* Enrollment Form */}
              <form onSubmit={handleSubmitEnrollment} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    শিক্ষার্থীর নাম <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="আপনার পূর্ণ নাম লিখুন"
                    className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91] transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    মোবাইল নম্বর <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    placeholder="০১XXXXXXXXX"
                    className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91] transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    স্কুল / কলেজ / প্রতিষ্ঠান (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="আপনার শিক্ষাপ্রতিষ্ঠানের নাম"
                    className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91] transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    পেমেন্ট TrxID (ফি পাঠিয়ে থাকলে লিখুন)
                  </label>
                  <input
                    type="text"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="উদা: BKL892DXN2"
                    className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#772B91] transition font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#772B91] hover:bg-[#5e2173] text-white font-bold py-3 rounded-xl text-sm transition shadow-sm hover:shadow-md cursor-pointer mt-2"
                >
                  ভর্তি কনফার্ম করুন (৳{course.price})
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
