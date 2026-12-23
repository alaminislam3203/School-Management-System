"use client";

import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import QrCodeBox from "@/components/common/QrCodeBox";
import { printPrintableArea } from "@/lib/printHelper";
import { FaCertificate, FaPrint } from "react-icons/fa6";

type CertType = "merit" | "participation" | "studentship" | "character" | "testimonial";
type BorderStyle = "bornomala" | "alpona" | "floral" | "classic";

const CERT_TITLES: Record<CertType, string> = {
  merit: "কৃতিত্ব সনদ",
  participation: "অংশগ্রহণ সনদ",
  studentship: "অধ্যয়ন সনদপত্র",
  character: "চারিত্রিক সনদপত্র",
  testimonial: "প্রত্যয়নপত্র",
};

const COLOR_THEMES = [
  { id: "purple", label: "অ্যাকাডেমি পার্পল", hex: "#772B91" },
  { id: "maroon", label: "মেরুন লাল", hex: "#7F1D1D" },
  { id: "green", label: "গাঢ় সবুজ", hex: "#14532D" },
  { id: "navy", label: "নেভি ব্লু", hex: "#1E3A8A" },
  { id: "gold", label: "সোনালি বাদামি", hex: "#78350F" },
];

const BORNOMALA_ROW = "অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ ত থ দ ধ ন প ফ ব ভ ম য র ল শ ষ স হ";

export default function AdminCertificateStudio() {
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");

  const [certType, setCertType] = useState<CertType>("merit");
  const [borderStyle, setBorderStyle] = useState<BorderStyle>("alpona");
  const [themeHex, setThemeHex] = useState("#772B91");
  const [showOfficeCopy, setShowOfficeCopy] = useState(false);
  const [showGradingScale, setShowGradingScale] = useState(true);
  const [showQr, setShowQr] = useState(true);

  const today = new Date();
  const [form, setForm] = useState({
    serialNo: `০${Math.floor(10 + Math.random() * 89)}`,
    day: String(today.getDate()).padStart(2, "0"),
    month: String(today.getMonth() + 1).padStart(2, "0"),
    year: String(today.getFullYear()),
    studentName: "জান্নাতুল ফেরদৌস",
    fatherName: "মোঃ তোফাজ্জল হোসেন",
    motherName: "কামরুন নাহার",
    className: "৬ষ্ঠ শ্রেণি",
    section: "ক",
    roll: "১২",
    regNo: "২৫১৪৭৫৪",
    dob: "২৪/১২/২০১৪",
    academicYear: String(today.getFullYear()),
    village: "আনন্দবাবুর পুল",
    postOffice: "নীলফামারী",
    upazila: "নীলফামারী সদর",
    district: "নীলফামারী",
    eventTitle: "বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা",
    position: "প্রথম",
    examName: "বার্ষিক",
    gpa: "৫.০০",
    grade: "A+",
    leftSigner: "শ্রেণি শিক্ষক / আহ্বায়ক",
    rightSigner: "প্রধান শিক্ষক / অধ্যক্ষ",
  });

  useEffect(() => {
    fetch("/api/school/students?status=ACTIVE")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.students)) setStudents(d.students);
      })
      .catch(() => {});
  }, []);

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    const st = students.find((s) => s.id === id);
    if (!st) return;
    setForm((prev) => ({
      ...prev,
      studentName: st.nameBn || st.name || prev.studentName,
      fatherName: st.fatherName || prev.fatherName,
      motherName: st.motherName || prev.motherName,
      className: `শ্রেণি ${st.classGrade}`,
      section: st.section || "ক",
      roll: String(st.rollNumber || ""),
      regNo: st.studentId || prev.regNo,
      dob: st.dateOfBirth || prev.dob,
      academicYear: st.academicYear || prev.academicYear,
      village: st.address || prev.village,
    }));
    toast.success(`${st.name}-এর তথ্য অটো-ফিল হয়েছে!`);
  };

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://www.ncasn.com";
  const issueDateStr = `${form.day}/${form.month}/${form.year}`;
  const verifyUrl = `${origin}/verify/certificate?serial=${encodeURIComponent(
    form.serialNo
  )}&type=${encodeURIComponent(CERT_TITLES[certType])}&name=${encodeURIComponent(
    form.studentName
  )}&cls=${encodeURIComponent(form.className)}&roll=${encodeURIComponent(
    form.roll
  )}&date=${encodeURIComponent(issueDateStr)}`;

  // Calligraphy / Reference-style filled value font (Li Ador Noirrit Italic)
  const handFontClass =
    "font-[family-name:var(--font-li-ador-noirrit)] italic font-bold border-b border-dotted border-slate-500 px-1.5 text-slate-900";

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 shadow-2xs print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <div>
            <h2 className="text-lg font-black text-[#772B91] flex items-center gap-2">
              <FaCertificate /> ডাইনামিক সনদপত্র স্টুডিও (৫টি রেফারেন্স টেমপ্লেট)
            </h2>
            <p className="text-xs text-slate-500">
              কৃতিত্ব, অংশগ্রহণ, অধ্যয়ন, চারিত্রিক ও প্রত্যয়নপত্র — অটো-ফিল, অফিস কপি ও QR ভেরিফিকেশনসহ
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              printPrintableArea(
                "certificatePrintArea",
                `${CERT_TITLES[certType]} - ${form.studentName}`
              )
            }
            className="px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm"
          >
            <FaPrint /> সনদ প্রিন্ট / PDF (A4)
          </button>
        </div>

        {/* Certificate Type + Student Auto-fill + Border + Color */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              সনদের ধরন
            </label>
            <select
              value={certType}
              onChange={(e) => setCertType(e.target.value as CertType)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="merit">১. কৃতিত্ব সনদ</option>
              <option value="participation">২. অংশগ্রহণ সনদ</option>
              <option value="studentship">৩. অধ্যয়ন সনদপত্র</option>
              <option value="character">৪. চারিত্রিক সনদপত্র</option>
              <option value="testimonial">৫. প্রত্যয়নপত্র (GPA সহ)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              শিক্ষার্থী থেকে অটো-ফিল
            </label>
            <select
              value={selectedStudentId}
              onChange={(e) => handleSelectStudent(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="">-- শিক্ষার্থী সিলেক্ট করুন --</option>
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} (শ্রেণি {st.classGrade}, রোল {st.rollNumber})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              বর্ডার ডিজাইন
            </label>
            <select
              value={borderStyle}
              onChange={(e) => setBorderStyle(e.target.value as BorderStyle)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              <option value="alpona">আলপনা / ডাবল বর্ডার</option>
              <option value="bornomala">বর্ণমালা বর্ডার (অ আ ই ঈ...)</option>
              <option value="floral">কর্নার ফ্লোরাল ফ্রেম</option>
              <option value="classic">ক্লাসিক সরল বর্ডার</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              থিম কালার
            </label>
            <div className="flex items-center gap-2 pt-1">
              {COLOR_THEMES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  onClick={() => setThemeHex(c.hex)}
                  className={`w-7 h-7 rounded-full border-2 transition ${
                    themeHex === c.hex ? "border-slate-900 scale-110" : "border-white shadow"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap gap-5 text-xs font-bold text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showOfficeCopy}
              onChange={(e) => setShowOfficeCopy(e.target.checked)}
              className="w-4 h-4 accent-[#772B91]"
            />
            বাম পাশে অফিস কপি (✂) দেখান
          </label>
          {certType === "testimonial" && (
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showGradingScale}
                onChange={(e) => setShowGradingScale(e.target.checked)}
                className="w-4 h-4 accent-[#772B91]"
              />
              ডান উপরে গ্রেডিং স্কেল টেবিল দেখান
            </label>
          )}
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showQr}
              onChange={(e) => setShowQr(e.target.checked)}
              className="w-4 h-4 accent-[#772B91]"
            />
            QR কোড ভেরিফিকেশন যুক্ত করুন
          </label>
        </div>

        {/* Editable Fields */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-xs">
          <input
            placeholder="ক্রমিক নং"
            value={form.serialNo}
            onChange={(e) => setForm({ ...form, serialNo: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300"
          />
          <input
            placeholder="শিক্ষার্থীর নাম"
            value={form.studentName}
            onChange={(e) => setForm({ ...form, studentName: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 col-span-2"
          />
          <input
            placeholder="শ্রেণি"
            value={form.className}
            onChange={(e) => setForm({ ...form, className: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300"
          />
          <input
            placeholder="রোল"
            value={form.roll}
            onChange={(e) => setForm({ ...form, roll: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300"
          />
          <input
            placeholder="শিক্ষাবর্ষ"
            value={form.academicYear}
            onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300"
          />
          {(certType === "studentship" || certType === "character" || certType === "testimonial") && (
            <>
              <input
                placeholder="পিতার নাম"
                value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="মাতার নাম"
                value={form.motherName}
                onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="গ্রাম / মহল্লা"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="ডাকঘর"
                value={form.postOffice}
                onChange={(e) => setForm({ ...form, postOffice: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="উপজেলা"
                value={form.upazila}
                onChange={(e) => setForm({ ...form, upazila: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="জেলা"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
            </>
          )}
          {(certType === "merit" || certType === "participation") && (
            <>
              <input
                placeholder="প্রতিযোগিতার নাম"
                value={form.eventTitle}
                onChange={(e) => setForm({ ...form, eventTitle: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 col-span-2"
              />
              {certType === "merit" && (
                <input
                  placeholder="স্থান (যেমন: প্রথম)"
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300"
                />
              )}
            </>
          )}
          {certType === "testimonial" && (
            <>
              <input
                placeholder="পরীক্ষার নাম"
                value={form.examName}
                onChange={(e) => setForm({ ...form, examName: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="GPA (যেমন: ৫.০০)"
                value={form.gpa}
                onChange={(e) => setForm({ ...form, gpa: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <input
                placeholder="লেটার গ্রেড (A+)"
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
            </>
          )}
        </div>
      </div>

      {/* Live Printable Certificate Preview */}
      <div
        id="certificatePrintArea"
        className="bg-white text-slate-900 flex items-stretch overflow-x-auto"
      >
        {/* Optional Office Copy Tear-off Stub */}
        {showOfficeCopy && (
          <div className="w-56 shrink-0 border-r-2 border-dashed border-slate-400 p-4 flex flex-col justify-between text-[11px] bg-white">
            <div className="space-y-2">
              <div className="text-center border-b pb-2">
                <div className="font-extrabold text-xs" style={{ color: themeHex }}>
                  নীলফামারী ক্যাডেট একাডেমি
                </div>
                <div className="text-[10px] font-bold text-slate-600">
                  {CERT_TITLES[certType]} (অফিস কপি)
                </div>
              </div>
              <div>ক্রমিক নং: <strong>{form.serialNo}</strong></div>
              <div>তারিখ: <strong>{issueDateStr}</strong></div>
              <div>শিক্ষার্থীর নাম: <strong>{form.studentName}</strong></div>
              <div>পিতার নাম: <strong>{form.fatherName}</strong></div>
              <div>মাতার নাম: <strong>{form.motherName}</strong></div>
              <div>শ্রেণি: <strong>{form.className}</strong></div>
              <div>রোল নম্বর: <strong>{form.roll}</strong></div>
              <div>শিক্ষাবর্ষ: <strong>{form.academicYear}</strong></div>
              {certType === "testimonial" && (
                <div>জিপিএ: <strong>{form.gpa} ({form.grade})</strong></div>
              )}
            </div>
            <div className="pt-8 text-center">
              <div className="border-t border-slate-500 pt-1 font-bold text-[10px]">
                গ্রহীতার স্বাক্ষর
              </div>
            </div>
          </div>
        )}

        {/* Main Certificate Frame */}
        <div className="flex-1 min-w-[680px] p-2 bg-white">
          <div
            className="relative p-1.5"
            style={{
              border:
                borderStyle === "alpona"
                  ? `6px double ${themeHex}`
                  : borderStyle === "bornomala"
                  ? `3px solid ${themeHex}`
                  : borderStyle === "floral"
                  ? `4px ridge ${themeHex}`
                  : `3px solid ${themeHex}`,
            }}
          >
            {/* Optional Bornomala Outer Strip */}
            {borderStyle === "bornomala" && (
              <div
                className="text-[9px] font-bold text-white px-2 py-0.5 text-center tracking-widest mb-1 overflow-hidden whitespace-nowrap"
                style={{ backgroundColor: themeHex }}
              >
                {BORNOMALA_ROW}
              </div>
            )}

            <div
              className="relative p-6 sm:p-8 overflow-hidden"
              style={{ border: `1.5px solid ${themeHex}` }}
            >
              {/* Centered Faint Watermark */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.07] z-0">
                <img src="/logo.png" alt="" className="w-64 h-64 object-contain" />
              </div>

              <div className="relative z-10 space-y-5">
                {/* Top Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="w-16 h-16 rounded-full border-2 p-1 bg-white flex items-center justify-center shrink-0" style={{ borderColor: themeHex }}>
                    <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
                  </div>

                  <div className="text-center flex-1">
                    <h1
                      className="text-2xl sm:text-3xl font-black leading-tight font-[family-name:var(--font-li-ador-noirrit)]"
                      style={{ color: themeHex }}
                    >
                      নীলফামারী ক্যাডেট একাডেমি
                    </h1>
                    <p className="text-xs text-slate-600 font-semibold mt-0.5">
                      আনন্দবাবুর পুল, মারকাজ মসজিদপাড়া, নীলফামারী সদর, নীলফামারী
                    </p>
                    <p className="text-[11px] text-slate-500">স্থাপিত: ২০১৯</p>
                  </div>

                  {/* Optional Grading Scale Table on Testimonial */}
                  {certType === "testimonial" && showGradingScale ? (
                    <table className="border-collapse border border-slate-500 text-[9px] text-center shrink-0 bg-white">
                      <thead>
                        <tr className="bg-slate-100 font-bold">
                          <th className="border border-slate-500 px-1.5 py-0.5">নম্বর</th>
                          <th className="border border-slate-500 px-1.5 py-0.5">গ্রেড</th>
                          <th className="border border-slate-500 px-1.5 py-0.5">পয়েন্ট</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ["৮০-১০০", "A+", "৫.০০"],
                          ["৭০-৭৯", "A", "৪.০০"],
                          ["৬০-৬৯", "A-", "৩.৫০"],
                          ["৫০-৫৯", "B", "৩.০০"],
                          ["৪০-৪৯", "C", "২.০০"],
                          ["৩৩-৩৯", "D", "১.০০"],
                          ["০-৩২", "F", "০.০০"],
                        ].map(([m, g, p]) => (
                          <tr key={g}>
                            <td className="border border-slate-500 px-1.5">{m}</td>
                            <td className="border border-slate-500 px-1.5 font-bold">{g}</td>
                            <td className="border border-slate-500 px-1.5">{p}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="w-16 shrink-0" />
                  )}
                </div>

                {/* Serial & Date Row */}
                <div className="flex items-center justify-between text-xs border-b border-slate-300 pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold">ক্রমিক নং:</span>
                    <span className="border border-slate-500 rounded-md px-3 py-0.5 font-bold">
                      {form.serialNo}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-bold mr-1">তারিখ:</span>
                    <span className="border border-slate-500 rounded px-2 py-0.5 font-bold">{form.day}</span>
                    <span className="border border-slate-500 rounded px-2 py-0.5 font-bold">{form.month}</span>
                    <span className="border border-slate-500 rounded px-2 py-0.5 font-bold">{form.year}</span>
                  </div>
                </div>

                {/* Certificate Title Ribbon */}
                <div className="text-center">
                  <span
                    className="inline-block px-8 py-1.5 rounded-md text-white text-base sm:text-lg font-extrabold shadow-xs"
                    style={{ backgroundColor: themeHex }}
                  >
                    {CERT_TITLES[certType]}
                  </span>
                </div>

                {/* Certificate Body by Type */}
                {certType === "merit" && (
                  <div className="text-center space-y-3 py-2 leading-loose text-sm sm:text-base">
                    <p className="text-slate-700">অত্যন্ত আনন্দের সঙ্গে এই সনদ প্রদান করা হচ্ছে</p>
                    <div
                      className="text-2xl sm:text-3xl font-black font-[family-name:var(--font-li-ador-noirrit)] italic"
                      style={{ color: themeHex }}
                    >
                      {form.studentName}
                    </div>
                    <div className="font-bold text-slate-800">
                      {form.className}, রোল {form.roll}
                    </div>
                    <p className="leading-relaxed">
                      <span className={handFontClass}>{form.academicYear}</span> সালের{" "}
                      <span className={handFontClass}>{form.eventTitle}</span>-এ{" "}
                      <span className={handFontClass}>{form.position}</span> স্থান অর্জন করায় তাকে আন্তরিক অভিনন্দন। তার এই সাফল্যের ধারা অব্যাহত থাকুক।
                    </p>
                  </div>
                )}

                {certType === "participation" && (
                  <div className="text-center space-y-3 py-2 leading-loose text-sm sm:text-base">
                    <p className="text-slate-700">এই সনদ প্রদান করা হচ্ছে</p>
                    <div
                      className="text-2xl sm:text-3xl font-black font-[family-name:var(--font-li-ador-noirrit)] italic"
                      style={{ color: themeHex }}
                    >
                      {form.studentName}
                    </div>
                    <div className="font-bold text-slate-800">
                      {form.className}, রোল {form.roll}
                    </div>
                    <p className="leading-relaxed">
                      <span className={handFontClass}>{form.academicYear}</span> সালের{" "}
                      <span className={handFontClass}>{form.eventTitle}</span>-এ সক্রিয়ভাবে অংশগ্রহণের স্বীকৃতিস্বরূপ। আমরা তার উত্তরোত্তর সাফল্য কামনা করি।
                    </p>
                  </div>
                )}

                {certType === "studentship" && (
                  <div className="space-y-3 py-2 text-sm leading-[2.2]">
                    <p>
                      এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,{" "}
                      <span className={handFontClass}>{form.studentName}</span>, পিতা:{" "}
                      <span className={handFontClass}>{form.fatherName}</span>, মাতা:{" "}
                      <span className={handFontClass}>{form.motherName}</span>, গ্রাম:{" "}
                      <span className={handFontClass}>{form.village}</span>, ডাকঘর:{" "}
                      <span className={handFontClass}>{form.postOffice}</span>, উপজেলা:{" "}
                      <span className={handFontClass}>{form.upazila}</span>, জেলা:{" "}
                      <span className={handFontClass}>{form.district}</span>, এই প্রতিষ্ঠানে{" "}
                      <span className={handFontClass}>{form.academicYear}</span> শিক্ষাবর্ষে{" "}
                      <span className={handFontClass}>{form.className}</span>-তে অধ্যয়নরত। তার রোল নম্বর{" "}
                      <span className={handFontClass}>{form.roll}</span>, রেজিস্ট্রেশন / আইডি নম্বর{" "}
                      <span className={handFontClass}>{form.regNo}</span> এবং প্রতিষ্ঠানের নথি অনুযায়ী জন্ম তারিখ{" "}
                      <span className={handFontClass}>{form.dob}</span>।
                    </p>
                    <p className="font-semibold text-slate-800">আমি তার সার্বিক সাফল্য কামনা করি।</p>
                  </div>
                )}

                {certType === "character" && (
                  <div className="space-y-3 py-2 text-sm leading-[2.2]">
                    <p>
                      এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,{" "}
                      <span className={handFontClass}>{form.studentName}</span>, পিতা:{" "}
                      <span className={handFontClass}>{form.fatherName}</span>, মাতা:{" "}
                      <span className={handFontClass}>{form.motherName}</span>, গ্রাম:{" "}
                      <span className={handFontClass}>{form.village}</span>, ডাকঘর:{" "}
                      <span className={handFontClass}>{form.postOffice}</span>, উপজেলা:{" "}
                      <span className={handFontClass}>{form.upazila}</span>, জেলা:{" "}
                      <span className={handFontClass}>{form.district}</span>। সে{" "}
                      <span className={handFontClass}>{form.academicYear}</span> শিক্ষাবর্ষে এই প্রতিষ্ঠানের{" "}
                      <span className={handFontClass}>{form.className}</span>-তে অধ্যয়ন করেছে এবং তার রোল নম্বর{" "}
                      <span className={handFontClass}>{form.roll}</span>।
                    </p>
                    <p>
                      আমার জানামতে সে উত্তম চরিত্রের অধিকারী এবং প্রতিষ্ঠানের শৃঙ্খলাবিরোধী কোনো কাজে জড়িত ছিল না। আমি তার উজ্জ্বল ভবিষ্যৎ কামনা করি।
                    </p>
                  </div>
                )}

                {certType === "testimonial" && (
                  <div className="space-y-3 py-2 text-sm leading-[2.2]">
                    <p>
                      এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, নাম:{" "}
                      <span className={handFontClass}>{form.studentName}</span>, পিতা:{" "}
                      <span className={handFontClass}>{form.fatherName}</span>, মাতা:{" "}
                      <span className={handFontClass}>{form.motherName}</span>, গ্রাম:{" "}
                      <span className={handFontClass}>{form.village}</span>, ডাকঘর:{" "}
                      <span className={handFontClass}>{form.postOffice}</span>, উপজেলা:{" "}
                      <span className={handFontClass}>{form.upazila}</span>, জেলা:{" "}
                      <span className={handFontClass}>{form.district}</span>। তার জন্ম তারিখ:{" "}
                      <span className={handFontClass}>{form.dob}</span>, রোল নম্বর:{" "}
                      <span className={handFontClass}>{form.roll}</span>, রেজিস্ট্রেশন নম্বর:{" "}
                      <span className={handFontClass}>{form.regNo}</span>। সে এই বিদ্যালয়ে{" "}
                      <span className={handFontClass}>{form.academicYear}</span> শিক্ষাবর্ষে{" "}
                      <span className={handFontClass}>{form.className}</span> শ্রেণিতে অধ্যয়ন করেছে এবং{" "}
                      <span className={handFontClass}>{form.examName}</span> পরীক্ষায় জিপিএ{" "}
                      <span className={handFontClass}>{form.gpa}</span> ও লেটার গ্রেড{" "}
                      <span className={handFontClass}>{form.grade}</span> অর্জন করেছে।
                    </p>
                    <p className="text-center font-bold text-slate-800">
                      আমি তার সর্বাঙ্গীণ সাফল্য কামনা করি।
                    </p>
                  </div>
                )}

                {/* Bottom Signatures + QR */}
                <div className="pt-8 flex items-end justify-between gap-4">
                  <div className="w-40 border-t border-slate-600 pt-1 text-center text-xs font-bold">
                    {form.leftSigner}
                  </div>
                  {showQr && <QrCodeBox value={verifyUrl} size={64} label="ভেরিফাই QR" />}
                  <div className="w-44 border-t border-slate-600 pt-1 text-center text-xs font-bold">
                    {form.rightSigner}
                    <div className="text-[10px] font-normal text-slate-500">
                      নীলফামারী ক্যাডেট একাডেমি
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {borderStyle === "bornomala" && (
              <div
                className="text-[9px] font-bold text-white px-2 py-0.5 text-center tracking-widest mt-1 overflow-hidden whitespace-nowrap"
                style={{ backgroundColor: themeHex }}
              >
                {BORNOMALA_ROW}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
