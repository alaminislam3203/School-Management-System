"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import Logo from "@/components/common/Logo";
import {
  DEFAULT_LANDING_CONTENT,
  getStoredLandingContent,
  LandingContactInfo,
} from "@/lib/defaultLandingContent";
import {
  FaFacebook,
  FaYoutube,
  FaPhone,
  FaLocationDot,
  FaWhatsapp,
  FaClock,
  FaAward,
  FaChevronRight,
  FaCopy,
  FaTiktok,
  FaInstagram,
  FaEnvelope,
} from "react-icons/fa6";

function toBnDigits(numStr: string): string {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return numStr.replace(/\d/g, (d) => bn[parseInt(d, 10)] || d);
}

export default function Footer() {
  const [contact, setContact] = useState<LandingContactInfo>(
    DEFAULT_LANDING_CONTENT.contact,
  );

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
          setContact({
            ...DEFAULT_LANDING_CONTENT.contact,
            ...data.content.contact,
          });
        }
      })
      .catch(() => {});

    const onLandingUpdated = (e: Event) => {
      const detail = (e as CustomEvent<any>)?.detail;
      if (detail?.contact) {
        setContact({
          ...DEFAULT_LANDING_CONTENT.contact,
          ...detail.contact,
        });
      }
    };
    window.addEventListener("sn-landing-updated", onLandingUpdated);
    return () =>
      window.removeEventListener("sn-landing-updated", onLandingUpdated);
  }, []);

  const phoneClean =
    (contact.helpline || "01712592519").replace(/\D/g, "") || "01712592519";
  const whatsappClean =
    (contact.whatsapp || contact.helpline || "01712592519").replace(
      /\D/g,
      "",
    ) || "01712592519";
  const emailClean =
    (contact.email || "robiulnil101@gmail.com").trim() ||
    "robiulnil101@gmail.com";

  return (
    <footer className="bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-700 pt-14 pb-28 lg:pb-12 border-t border-slate-200 relative overflow-hidden mt-auto">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 relative z-10">
        {/* Pre-Footer Action Banner Image */}
        <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg border border-slate-200/80 bg-white">
          <a
            href={`tel:${phoneClean}`}
            onClick={() => {
              navigator.clipboard?.writeText(phoneClean);
              toast.success(`হেল্পলাইন নম্বর (${phoneClean}) কপি হয়েছে!`);
            }}
            aria-label={`ভর্তি ও তথ্যের জন্য কল করুন ${toBnDigits(phoneClean)}`}
            className="block w-full group cursor-pointer"
            title="কল করতে ও নম্বর কপি করতে ক্লিক করুন"
          >
            <img
              src="/banners/footer-banner.webp"
              alt="ভর্তি চলছে • শিক্ষা নোভা একাডেমি • হেল্পলাইন: ০১৭১২৫৯২৫১৯"
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-cover group-hover:scale-[1.01] transition-transform duration-300"
            />
          </a>
        </div>

        {/* 4 Main Footer Columns on White Card Surface */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pt-2">
          {/* Col 1: Brand, Bio, Location & Time (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center">
              <Logo size="md" />
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              {contact.academyBio || DEFAULT_LANDING_CONTENT.contact.academyBio}
            </p>

            {/* Location & Time info under Logo */}
            <div className="pt-2 space-y-3">
              <div className="flex items-start gap-3 text-sm sm:text-base text-slate-700 font-medium">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center shrink-0 border border-red-100 mt-0.5">
                  <FaLocationDot className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-sm sm:text-base">
                    ঠিকানা / অবস্থান:
                  </div>
                  <span className="text-slate-600 leading-snug">
                    {contact.address || DEFAULT_LANDING_CONTENT.contact.address}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm sm:text-base text-slate-700 font-medium">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100 mt-0.5">
                  <FaClock className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-sm sm:text-base">
                    কার্যক্রম ও সময়সূচী:
                  </div>
                  <span className="text-slate-600 leading-snug">
                    {contact.hours || DEFAULT_LANDING_CONTENT.contact.hours}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Col 2: Navigation Links (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-black text-[#0A1E3C] uppercase tracking-wider pb-2 border-b-2 border-red-500/20 inline-block">
              গুরুত্বপূর্ণ লিংক
            </h4>
            <ul className="space-y-3 text-sm sm:text-base font-medium text-slate-700">
              <li>
                <Link
                  href="/"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-1.5 group"
                >
                  <span>হোম পেইজ</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-1.5 group"
                >
                  <span>আমাদের সম্পর্কে</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/chairman-message"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-1.5 group"
                >
                  <span>চেয়ারম্যানের বার্তা</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/notices"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-1.5 group"
                >
                  <span>নোটিশ বোর্ড</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-1.5 group"
                >
                  <span>ফটো গ্যালারি</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/videos"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-1.5 group"
                >
                  <span>ভিডিও ক্লাস</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/contact-us"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-1.5 group"
                >
                  <span>যোগাযোগ করুন</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-1.5 group"
                >
                  <span>প্রাইভেসি পলিসি</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-and-conditions"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-1.5 group"
                >
                  <span>শর্তাবলী ও নিয়মাবলী</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Academic Services (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-base font-black text-[#0A1E3C] uppercase tracking-wider pb-2 border-b-2 border-red-500/20 inline-block">
              একাডেমিক সেবা
            </h4>
            <ul className="space-y-3 text-sm sm:text-base font-medium text-slate-700">
              <li>
                <Link
                  href="/courses"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-2 group"
                >
                  <span className="font-bold text-[#0d6efd] group-hover:text-[#C8102E]">
                    অনলাইন ও অফলাইন কোর্সসমূহ
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/quiz"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-2 group"
                >
                  <span>অনলাইন কুইজ ও মডেল টেস্ট</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/results"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-2 group"
                >
                  <span>কোচিং পরীক্ষার ফলাফল ও মার্কশিট</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/pdfs"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-2 group"
                >
                  <span>অধ্যায়ভিত্তিক শিট ও রঙিন হ্যান্ডনোট</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-2 group"
                >
                  <span>৪র্থ থেকে দ্বাদশ শ্রেণির ব্যাচসমূহ</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/pdfs"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-2 group"
                >
                  <span>মডেল টেস্ট ও স্পেশাল সাজেশন</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="hover:text-[#C8102E] transition-colors flex items-center gap-2 group"
                >
                  <span>শিক্ষার্থী ড্যাশবোর্ড</span>
                </Link>
              </li>
              <li className="pt-2 border-t border-slate-200/70">
                <p className="text-[11px] font-black uppercase tracking-wider text-yellow-500 mb-2">
                  টিচার ও প্রতিষ্ঠান পোর্টাল
                </p>
                <div className="space-y-2.5 text-sm">
                  <Link
                    href="/teacher"
                    className="hover:text-[#0d6efd] transition-colors flex items-center gap-2"
                  >
                    <span className="font-bold text-[#0A1E3C] hover:text-[#0d6efd]">
                      টিচার ড্যাশবোর্ড ও প্রশ্ন স্টুডিও
                    </span>
                  </Link>
                  <Link
                    href="/teacher/register"
                    className="hover:text-[#0d6efd] transition-colors flex items-center gap-2"
                  >
                    <span>টিচার ফ্রি রেজিস্ট্রেশন</span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-200">
                      ৩ মাস ফ্রি
                    </span>
                  </Link>
                  <Link
                    href="/teacher/omr"
                    className="hover:text-[#0d6efd] transition-colors block"
                  >
                    OMR শীট মেকার ও স্ক্যানার
                  </Link>
                  <Link
                    href="/teacher/pdf-tools"
                    className="hover:text-[#0d6efd] transition-colors block"
                  >
                    প্রাতিষ্ঠানিক PDF ও Booklet টুলস
                  </Link>
                </div>
              </li>
            </ul>
          </div>

          {/* Col 4: Payments & Social Media (3 cols) */}
          <div className="lg:col-span-3 space-y-5">
            <h4 className="text-base font-black text-[#0A1E3C] uppercase tracking-wider pb-2 border-b-2 border-red-500/20 inline-block">
              পেমেন্ট ও যোগাযোগ
            </h4>

            {/* Payment Methods Card */}
            <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-2.5">
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs sm:text-sm font-bold text-slate-700">
                  ফি পাঠানোর পার্সোনাল নম্বর:
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(phoneClean);
                    toast.success(
                      `ফি পাঠানোর নম্বর (${phoneClean}) কপি হয়েছে!`,
                    );
                  }}
                  className="font-bn-normal font-black text-[#C8102E] text-sm tracking-wider hover:underline flex items-center gap-1 cursor-pointer"
                  title="ক্লিক করে নম্বর কপি করুন"
                >
                  <span>{toBnDigits(phoneClean)}</span>
                  <FaCopy className="w-3 h-3 text-slate-400" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/90 shadow-2xs">
                <div
                  className="bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-2xs flex items-center justify-center h-8"
                  title="bKash"
                >
                  <img
                    src="/assets/images/bkash.png"
                    alt="bKash"
                    loading="lazy"
                    decoding="async"
                    className="h-4 sm:h-5 w-auto object-contain"
                  />
                </div>
                <div
                  className="bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-2xs flex items-center justify-center h-8"
                  title="Nagad"
                >
                  <img
                    src="/assets/images/nagad.png"
                    alt="Nagad"
                    loading="lazy"
                    decoding="async"
                    className="h-4 sm:h-5 w-auto object-contain"
                  />
                </div>
                <div
                  className="bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-2xs flex items-center justify-center h-8"
                  title="Rocket"
                >
                  <img
                    src="/assets/images/rocket.png"
                    alt="Rocket"
                    loading="lazy"
                    decoding="async"
                    className="h-4 sm:h-5 w-auto object-contain"
                  />
                </div>
                <div
                  className="bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-2xs flex items-center justify-center h-8"
                  title="Upay"
                >
                  <img
                    src="/assets/images/upay.png"
                    alt="Upay"
                    loading="lazy"
                    decoding="async"
                    className="h-4 sm:h-5 w-auto object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Social Links Section (Icon Only) */}
            <div className="space-y-3 pt-1 text-center sm:text-left">
              <h5 className="text-sm sm:text-base font-bold text-slate-900">
                আমাদের সাথে যুক্ত থাকুন:
              </h5>
              <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
                <a
                  href="https://www.facebook.com/share/1EkYbRrB6A"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-blue-50 text-[#1877F2] hover:bg-[#1877F2] hover:text-white flex items-center justify-center transition-all duration-200 border border-blue-100 shadow-2xs hover:scale-105 hover:shadow-md"
                >
                  <FaFacebook className="w-5 h-5" />
                </a>
                <a
                  href="https://youtube.com/@shikkhanova"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  title="YouTube"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-red-50 text-[#FF0000] hover:bg-[#FF0000] hover:text-white flex items-center justify-center transition-all duration-200 border border-red-100 shadow-2xs hover:scale-105 hover:shadow-md"
                >
                  <FaYoutube className="w-5 h-5" />
                </a>
                <a
                  href={`https://wa.me/88${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-emerald-50 text-emerald-600 hover:bg-[#25D366] hover:text-white flex items-center justify-center transition-all duration-200 border border-emerald-100 shadow-2xs hover:scale-105 hover:shadow-md"
                >
                  <FaWhatsapp className="w-5 h-5" />
                </a>
                <a
                  href={`tel:${phoneClean}`}
                  onClick={() => {
                    navigator.clipboard?.writeText(phoneClean);
                    toast.success(`হেল্পলাইন নম্বর (${phoneClean}) কপি হয়েছে!`);
                  }}
                  aria-label="Helpline Call"
                  title={`কল করুন (${toBnDigits(phoneClean)})`}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-rose-50 text-[#C8102E] hover:bg-[#0d6efd] hover:text-white flex items-center justify-center transition-all duration-200 border border-rose-100 shadow-2xs cursor-pointer hover:scale-105 hover:shadow-md"
                >
                  <FaPhone className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/shikkhanova?exln=ZzV0dGhqcXB5Z2k0"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-pink-50 text-[#E4405F] hover:bg-gradient-to-tr hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 hover:text-white flex items-center justify-center transition-all duration-200 border border-pink-100 shadow-2xs hover:scale-105 hover:shadow-md"
                >
                  <FaInstagram className="w-5 h-5" />
                </a>
                <a
                  href="https://vm.tiktok.com/ZS9f9Ak2Boe4a-bEHFm/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  title="TikTok"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-100 text-slate-800 hover:bg-black hover:text-white flex items-center justify-center transition-all duration-200 border border-slate-200 shadow-2xs hover:scale-105 hover:shadow-md"
                >
                  <FaTiktok className="w-4 h-4" />
                </a>
                <a
                  href={`mailto:${emailClean}`}
                  onClick={() => {
                    navigator.clipboard?.writeText(emailClean);
                    toast.success(`জিমেইল (${emailClean}) কপি হয়েছে!`);
                  }}
                  aria-label="Gmail"
                  title={`জিমেইল করুন (${emailClean})`}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-red-50 text-[#EA4335] hover:bg-[#EA4335] hover:text-white flex items-center justify-center transition-all duration-200 border border-red-100 shadow-2xs cursor-pointer hover:scale-105 hover:shadow-md"
                >
                  <FaEnvelope className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Slogan Bar */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm sm:text-base text-slate-600">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <div>
              © {new Date().getFullYear()}{" "}
              <strong className="text-[#0A1E3C] font-bold">
                শিক্ষানোভা (shikkhanova)
              </strong>{" "}
              একাডেমি — সর্বস্বত্ব সংরক্ষিত।
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0A1E3C] bg-slate-100 border border-slate-200 px-3 py-1 rounded-full">
              <span>{contact.tradeLicense || "Trade License : 06891"}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500">
            <span>Develop By</span>
            <a
              href="https://merxodevsolutions.pro.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold tracking-wide py-0.5 text-[#0F2C59] hover:text-[#C8102E] transition-colors"
              title="Visit Merxo Dev Solutions"
            >
              <span>
                {"Merxo Dev Solutions".split("").map((char, index) => (
                  <span
                    key={index}
                    className="animate-ocean-wave inline-block"
                    style={{
                      animationDelay: `${index * 0.05}s`,
                    }}
                  >
                    {char === " " ? "\u00A0" : char}
                  </span>
                ))}
              </span>
              <img
                src="/assets/developer.gif"
                alt="Developer"
                className="w-6 h-6 rounded-md object-contain shrink-0"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
