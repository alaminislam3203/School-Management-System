"use client";

import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  FaUserGraduate,
  FaPrint,
  FaMagnifyingGlass,
  FaCircleCheck,
  FaTrophy,
  FaIdCard,
  FaPaperPlane,
} from "react-icons/fa6";

export default function OnlineAdmissionPage() {
  const [tab, setTab] = useState<"apply" | "lookup" | "merit">("apply");
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<any>(null);

  const [form, setForm] = useState({
    studentUniqueId: "",
    studentNameBn: "",
    studentName: "",
    guardianPhone: "",
    fatherName: "",
    fatherNid: "",
    motherName: "",
    motherNid: "",
    nationality: "Bangladeshi",
    dateOfBirth: "",
    birthRegNo: "",
    gender: "Male",
    religion: "",
    bloodGroup: "N/A",
    presentAddress: "",
    permanentAddress: "",
    sameAsPresent: false,
    academicYear: String(new Date().getFullYear()),
    applyingClass: "",
    shift: "",
    group: "",
    previousSchool: "",
    guardianName: "",
    guardianRelation: "পিতা",
    guardianAltPhone: "",
    quotaFreedomFighter: false,
    quotaDependent: false,
    quotaDisability: false,
    quotaOther: false,
    quotaOtherName: "",
    vaccinated: "",
    vaccineName: "",
    vaccineCertUrl: "",
    photoUrl: "",
    birthCertDocUrl: "",
    otherDocUrl: "",
    feeAmount: "500",
    paymentMethod: "BKASH",
    trxId: "",
  });

  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupResults, setLookupResults] = useState<any[]>([]);
  const [meritClass, setMeritClass] = useState("ALL");
  const [meritList, setMeritList] = useState<any[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lq = params.get("lookup");
    if (lq) {
      setTab("lookup");
      setLookupQuery(lq);
      handleLookup(lq);
    }
  }, []);

  const uploadFileToServer = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "photoUrl" | "vaccineCertUrl" | "birthCertDocUrl" | "otherDocUrl"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const t = toast.loading("ফাইল আপলোড হচ্ছে...");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((p) => ({ ...p, [field]: data.url }));
        toast.success("ফাইল আপলোড সম্পন্ন", { id: t });
      } else {
        toast.error("আপলোড ব্যর্থ", { id: t });
      }
    } catch {
      toast.error("আপলোড ত্রুটি", { id: t });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.applyingClass) {
      toast.error("অনুগ্রহ করে শ্রেণি নির্বাচন করুন");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        academicYear: form.academicYear,
        studentName: form.studentName,
        studentNameBn: form.studentNameBn,
        gender: form.gender,
        dateOfBirth: form.dateOfBirth,
        bloodGroup: form.bloodGroup,
        religion: form.religion,
        applyingClass: form.applyingClass,
        previousSchool: form.previousSchool,
        photoUrl: form.photoUrl,
        fatherName: form.fatherName,
        motherName: form.motherName,
        guardianName: form.guardianName || form.fatherName,
        guardianPhone: form.guardianAltPhone || form.guardianPhone,
        guardianNid: form.fatherNid || form.motherNid,
        address: form.presentAddress,
        feeAmount: form.feeAmount,
        paymentMethod: form.paymentMethod,
        trxId: form.trxId,
        documentUrls: {
          vaccineCertUrl: form.vaccineCertUrl,
          birthCertDocUrl: form.birthCertDocUrl,
          otherDocUrl: form.otherDocUrl,
        },
        extraDetails: {
          studentUniqueId: form.studentUniqueId,
          studentPhone: form.guardianPhone,
          fatherNid: form.fatherNid,
          motherNid: form.motherNid,
          nationality: form.nationality,
          birthRegNo: form.birthRegNo,
          permanentAddress: form.sameAsPresent ? form.presentAddress : form.permanentAddress,
          shift: form.shift,
          group: form.group,
          guardianRelation: form.guardianRelation,
          quotas: {
            freedomFighter: form.quotaFreedomFighter,
            dependent: form.quotaDependent,
            disability: form.quotaDisability,
            other: form.quotaOther ? form.quotaOtherName : "",
          },
          vaccine: {
            vaccinated: form.vaccinated,
            vaccineName: form.vaccineName,
          },
        },
      };

      const res = await fetch("/api/school/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmittedApp(data.application);
        toast.success("ভর্তি আবেদন সফলভাবে জমা হয়েছে!");
      } else {
        toast.error(data.error || "আবেদন জমা হয়নি");
      }
    } catch {
      toast.error("সার্ভার সমস্যা");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (q?: string) => {
    const val = (q ?? lookupQuery).trim();
    if (!val) return;
    const param = val.startsWith("ADM-") ? `applicationNo=${val}` : `phone=${val}`;
    const res = await fetch(`/api/school/admissions?${param}`);
    const data = await res.json();
    setLookupResults(data.applications || []);
  };

  const loadMerit = async (cls: string) => {
    setMeritClass(cls);
    const res = await fetch(`/api/school/admissions?meritList=1&classGrade=${cls}`);
    const data = await res.json();
    setMeritList(data.meritList || []);
  };

  const sectionHeaderClass =
    "w-full bg-slate-100 border-y border-slate-200 py-3 px-4 text-center text-base sm:text-lg font-extrabold text-[#0A1E3C] rounded-lg";
  const inputClass =
    "w-full mt-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#0A1E3C] focus:ring-2 focus:ring-[#0A1E3C]/10";
  const labelClass = "block text-xs sm:text-sm font-bold text-slate-800";

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0A1E3C] to-[#132f5c] text-white p-6 md:p-8 rounded-2xl shadow-md">
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-3">
            <FaUserGraduate className="text-amber-400" /> নীলফামারী ক্যাডেট একাডেমি — অনলাইন ভর্তি পোর্টাল
          </h1>
          <p className="text-slate-200 mt-1 text-sm">
            অনলাইন আবেদনপত্র, ভর্তি ফি পরিশোধ, অটোমেটিক মানি রিসিট, অ্যাডমিট কার্ড ও ফলাফল
          </p>
          <div className="flex flex-wrap gap-2 mt-5 print:hidden">
            <button
              onClick={() => setTab("apply")}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                tab === "apply"
                  ? "bg-amber-400 text-slate-950"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              অনলাইন আবেদনপত্র
            </button>
            <button
              onClick={() => setTab("lookup")}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                tab === "lookup"
                  ? "bg-amber-400 text-slate-950"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              অ্যাডমিট কার্ড ও মানি রিসিট
            </button>
            <button
              onClick={() => {
                setTab("merit");
                loadMerit("ALL");
              }}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                tab === "merit"
                  ? "bg-amber-400 text-slate-950"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              ফলাফল ও মেধাতালিকা
            </button>
          </div>
        </div>

        {/* Tab 1: Apply */}
        {tab === "apply" && (
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm">
            {submittedApp ? (
              <div className="space-y-4 text-center py-8">
                <FaCircleCheck className="text-5xl text-emerald-600 mx-auto" />
                <h2 className="text-2xl font-bold text-[#0A1E3C]">ভর্তি আবেদন সফল হয়েছে!</h2>
                <p className="text-slate-700">
                  আবেদন নম্বর:{" "}
                  <span className="font-bold text-emerald-700">{submittedApp.applicationNo}</span>{" "}
                  | ভর্তি পরীক্ষার রোল: <span className="font-bold">{submittedApp.examRoll}</span>
                </p>
                {submittedApp.receiptNo && (
                  <p className="text-sm text-indigo-700 font-semibold">
                    মানি রিসিট নম্বর: {submittedApp.receiptNo}
                  </p>
                )}
                <div className="flex flex-wrap justify-center gap-3 pt-4">
                  <button
                    onClick={() => {
                      setTab("lookup");
                      setLookupQuery(submittedApp.applicationNo);
                      handleLookup(submittedApp.applicationNo);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#0A1E3C] text-white font-bold flex items-center gap-2 hover:bg-[#132f5c]"
                  >
                    <FaPrint /> অ্যাডমিট কার্ড ও রিসিট প্রিন্ট করুন
                  </button>
                  <button
                    onClick={() => setSubmittedApp(null)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold"
                  >
                    আরেকটি আবেদন করুন
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* 1. Student Information */}
                <div className="space-y-5">
                  <div className={sectionHeaderClass}>অনলাইন আবেদনপত্র (শিক্ষার্থীর তথ্য)</div>
                  <p className="text-xs font-bold text-rose-600">* Must be filled.</p>

                  <div className="max-w-md">
                    <label className={labelClass}>স্টুডেন্ট ইউনিক আইডি</label>
                    <input
                      value={form.studentUniqueId}
                      onChange={(e) => setForm({ ...form, studentUniqueId: e.target.value })}
                      className={inputClass}
                    />
                    <p className="text-xs text-rose-600 italic mt-1">
                      *নোট [&quot;বেসরকারি বিদ্যালয়ে ভর্তির ইউজার আইডি (User_ID)&quot;]
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className={labelClass}>
                        নাম (বাংলা) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        required
                        value={form.studentNameBn}
                        onChange={(e) => setForm({ ...form, studentNameBn: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        নাম (ইংরেজি) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        required
                        value={form.studentName}
                        onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        মোবাইল নং <span className="text-rose-600">*</span>
                      </label>
                      <input
                        required
                        placeholder="01XXXXXXXXX"
                        value={form.guardianPhone}
                        onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        পিতার নাম (ইংরেজি) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        required
                        value={form.fatherName}
                        onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        পিতার জাতীয় পরিচয় নম্বর/Passport No. <span className="text-rose-600">*</span>
                      </label>
                      <input
                        required
                        value={form.fatherNid}
                        onChange={(e) => setForm({ ...form, fatherNid: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        মাতার নাম (ইংরেজি) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        required
                        value={form.motherName}
                        onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        মাতার জাতীয় পরিচয় নম্বর/Passport No. <span className="text-rose-600">*</span>
                      </label>
                      <input
                        required
                        value={form.motherNid}
                        onChange={(e) => setForm({ ...form, motherNid: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        Nationality <span className="text-rose-600">*</span>
                      </label>
                      <input
                        required
                        value={form.nationality}
                        onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
                    <div>
                      <label className={labelClass}>
                        জন্ম তারিখ <span className="text-rose-600">*</span>
                      </label>
                      <input
                        required
                        type="date"
                        value={form.dateOfBirth}
                        onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>জন্ম নিবন্ধন নম্বর</label>
                      <input
                        value={form.birthRegNo}
                        onChange={(e) => setForm({ ...form, birthRegNo: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        লিঙ্গ <span className="text-rose-600">*</span>
                      </label>
                      <div className="flex items-center gap-4 mt-3 text-sm text-slate-800">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="gender"
                            checked={form.gender === "Male"}
                            onChange={() => setForm({ ...form, gender: "Male" })}
                          />
                          Male
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="gender"
                            checked={form.gender === "Female"}
                            onChange={() => setForm({ ...form, gender: "Female" })}
                          />
                          Female
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>
                        ধর্ম <span className="text-rose-600">*</span>
                      </label>
                      <select
                        required
                        value={form.religion}
                        onChange={(e) => setForm({ ...form, religion: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                        <option value="Islam">ইসলাম (Islam)</option>
                        <option value="Hinduism">হিন্দু (Hinduism)</option>
                        <option value="Christianity">খ্রিস্টান (Christianity)</option>
                        <option value="Buddhism">বৌদ্ধ (Buddhism)</option>
                        <option value="Other">অন্যান্য</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>
                        রক্তের গ্রুপ <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={form.bloodGroup}
                        onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                        className={inputClass}
                      >
                        {["N/A", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>
                        বর্তমান ঠিকানা <span className="text-rose-600">*</span>
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={form.presentAddress}
                        onChange={(e) => setForm({ ...form, presentAddress: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <label className={labelClass}>
                          স্থায়ী ঠিকানা <span className="text-rose-600">*</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.sameAsPresent}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                sameAsPresent: e.target.checked,
                                permanentAddress: e.target.checked
                                  ? form.presentAddress
                                  : form.permanentAddress,
                              })
                            }
                          />
                          Same as বর্তমান ঠিকানা
                        </label>
                      </div>
                      <textarea
                        required={!form.sameAsPresent}
                        rows={2}
                        disabled={form.sameAsPresent}
                        value={form.sameAsPresent ? form.presentAddress : form.permanentAddress}
                        onChange={(e) => setForm({ ...form, permanentAddress: e.target.value })}
                        className={`${inputClass} ${form.sameAsPresent ? "bg-slate-100" : ""}`}
                      />
                    </div>
                  </div>
                </div>

                <hr className="border-slate-300" />

                {/* 2. Academic Info */}
                <div className="space-y-4">
                  <div className={sectionHeaderClass}>একাডেমিক তথ্য</div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                      <label className={labelClass}>
                        বছর / Session <span className="text-rose-600">*</span>
                      </label>
                      <select
                        required
                        value={form.academicYear}
                        onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                        className={inputClass}
                      >
                        <option value="2025">২০২৫ (2025)</option>
                        <option value="2026">২০২৬ (2026)</option>
                        <option value="2027">২০২৭ (2027)</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>
                        Class <span className="text-rose-600">*</span>
                      </label>
                      <select
                        required
                        value={form.applyingClass}
                        onChange={(e) => setForm({ ...form, applyingClass: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
                          <option key={c} value={c}>
                            শ্রেণি {c} (Class {c})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>
                        শিফট <span className="text-rose-600">* প্রতি শিফট এর জন্য আলাদাভাবে আবেদন করতে হবে</span>
                      </label>
                      <select
                        required
                        value={form.shift}
                        onChange={(e) => setForm({ ...form, shift: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                        <option value="Morning">প্রভাতী (Morning)</option>
                        <option value="Day">দিবা (Day)</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>
                        Group <span className="text-rose-600">*</span>
                      </label>
                      <select
                        required
                        value={form.group}
                        onChange={(e) => setForm({ ...form, group: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                        <option value="General">সাধারণ (General)</option>
                        <option value="Science">বিজ্ঞান (Science)</option>
                        <option value="Humanities">মানবিক (Humanities)</option>
                        <option value="Business">ব্যবসায় শিক্ষা (Business)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-300" />

                {/* 3. Guardian Info */}
                <div className="space-y-4">
                  <div className={sectionHeaderClass}>অভিভাবক তথ্য</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className={labelClass}>নাম</label>
                      <input
                        value={form.guardianName}
                        onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                        placeholder="অভিভাবকের নাম"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>সম্পর্ক</label>
                      <input
                        value={form.guardianRelation}
                        onChange={(e) => setForm({ ...form, guardianRelation: e.target.value })}
                        placeholder="যেমন: পিতা / মাতা"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>মোবাইল নং</label>
                      <input
                        value={form.guardianAltPhone}
                        onChange={(e) => setForm({ ...form, guardianAltPhone: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <hr className="border-slate-300" />

                {/* 4. Quota Information */}
                <div className="space-y-4">
                  <div className={sectionHeaderClass}>Quota Information</div>
                  <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-slate-800">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.quotaFreedomFighter}
                        onChange={(e) =>
                          setForm({ ...form, quotaFreedomFighter: e.target.checked })
                        }
                      />
                      Freedom Fighters
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.quotaDependent}
                        onChange={(e) => setForm({ ...form, quotaDependent: e.target.checked })}
                      />
                      Dependent
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.quotaDisability}
                        onChange={(e) => setForm({ ...form, quotaDisability: e.target.checked })}
                      />
                      Disability
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.quotaOther}
                        onChange={(e) => setForm({ ...form, quotaOther: e.target.checked })}
                      />
                      Other
                    </label>
                    <input
                      disabled={!form.quotaOther}
                      placeholder="Other Quota Name"
                      value={form.quotaOtherName}
                      onChange={(e) => setForm({ ...form, quotaOtherName: e.target.value })}
                      className={`px-3 py-2 rounded-lg border border-slate-300 text-sm ${
                        form.quotaOther ? "bg-white text-slate-900" : "bg-slate-100 text-slate-400"
                      }`}
                    />
                  </div>
                </div>

                <hr className="border-slate-300" />

                {/* 5. Covid-19 Vaccine Information */}
                <div className="space-y-4">
                  <div className={sectionHeaderClass}>Covid-19 Vaccine Information</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                      <label className={labelClass}>
                        Vaccinated? <span className="text-rose-600">*</span>
                      </label>
                      <select
                        required
                        value={form.vaccinated}
                        onChange={(e) => setForm({ ...form, vaccinated: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                        <option value="Yes">হ্যাঁ (Yes)</option>
                        <option value="No">না (No)</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>
                        Vaccine Name <span className="text-rose-600">*</span>
                      </label>
                      <select
                        required
                        value={form.vaccineName}
                        onChange={(e) => setForm({ ...form, vaccineName: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                        <option value="Pfizer">Pfizer</option>
                        <option value="Moderna">Moderna</option>
                        <option value="Sinopharm">Sinopharm</option>
                        <option value="AstraZeneca">AstraZeneca</option>
                        <option value="N/A">প্রযোজ্য নয় (N/A)</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Vaccine Certificate</label>
                      <div className="mt-1.5 p-2 rounded-lg border border-slate-300 bg-white">
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => uploadFileToServer(e, "vaccineCertUrl")}
                          className="text-xs text-slate-700 w-full"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-300" />

                {/* 6. Attachments */}
                <div className="space-y-4">
                  <div className={sectionHeaderClass}>সংযুক্ত ফাইল</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                      <label className={labelClass}>
                        শিক্ষার্থীর ছবি <span className="text-rose-600">*</span>
                      </label>
                      <p className="text-[11px] text-rose-600 mt-0.5">
                        height:300px-width:300px OR height:570px-width:450px
                      </p>
                      <div className="mt-1.5 p-2 rounded-lg border border-slate-300 bg-white">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => uploadFileToServer(e, "photoUrl")}
                          className="text-xs text-slate-700 w-full"
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>জন্ম নিবন্ধন/জাতীয় পরিচয় নম্বর</label>
                      <div className="mt-1.5 p-2 rounded-lg border border-slate-300 bg-white">
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => uploadFileToServer(e, "birthCertDocUrl")}
                          className="text-xs text-slate-700 w-full"
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Other Document</label>
                      <div className="mt-1.5 p-2 rounded-lg border border-slate-300 bg-white">
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => uploadFileToServer(e, "otherDocUrl")}
                          className="text-xs text-slate-700 w-full"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-300" />

                {/* 7. Online Fee Payment */}
                <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <h3 className="font-bold text-[#0A1E3C]">
                    অনলাইন ভর্তি ফি পরিশোধ (৫০০ টাকা)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <select
                      value={form.paymentMethod}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                      className="px-3 py-2.5 rounded-lg border border-emerald-200 bg-white text-slate-900 text-sm"
                    >
                      <option value="BKASH">bKash (বিকাশ)</option>
                      <option value="NAGAD">Nagad (নগদ)</option>
                      <option value="CASH">অফিসে নগদ পরিশোধ</option>
                    </select>
                    <input
                      placeholder="Transaction ID (TrxID) লিখুন"
                      value={form.trxId}
                      onChange={(e) => setForm({ ...form, trxId: e.target.value })}
                      className="px-3 py-2.5 rounded-lg border border-emerald-200 bg-white text-slate-900 text-sm"
                    />
                  </div>
                </div>

                <button
                  disabled={submitting}
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#0A1E3C] hover:bg-[#132f5c] text-white font-bold text-base shadow-md flex items-center justify-center gap-2 transition"
                >
                  <FaPaperPlane />{" "}
                  {submitting ? "জমা হচ্ছে..." : "আবেদন জমা দিন ও কনফার্মেশন SMS পান"}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab 2: Admit Card & Money Receipt */}
        {tab === "lookup" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 flex gap-3 print:hidden">
              <input
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="আবেদন নম্বর (যেমন ADM-2026-1234) অথবা অভিভাবকের মোবাইল নম্বর লিখুন..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900"
              />
              <button
                onClick={() => handleLookup()}
                className="px-6 py-2.5 rounded-xl bg-[#0A1E3C] hover:bg-[#132f5c] text-white font-bold flex items-center gap-2"
              >
                <FaMagnifyingGlass /> খুঁজুন
              </button>
            </div>

            {lookupResults.map((app) => (
              <div
                key={app.id}
                className="bg-white text-slate-900 p-8 rounded-2xl border-2 border-slate-300 shadow-sm space-y-6"
              >
                <div className="flex justify-between items-start border-b pb-4">
                  <div>
                    <h2 className="text-xl font-extrabold flex items-center gap-2 text-[#0A1E3C]">
                      <FaIdCard className="text-emerald-700" /> ভর্তি পরীক্ষার প্রবেশপত্র (Admit Card) & মানি রিসিট
                    </h2>
                    <p className="text-sm text-slate-500">
                      আবেদন নং: <strong>{app.applicationNo}</strong> | রোল:{" "}
                      <strong>{app.examRoll}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="print:hidden px-4 py-2 rounded-xl bg-[#0A1E3C] text-white text-sm font-bold flex items-center gap-2"
                  >
                    <FaPrint /> প্রিন্ট / PDF
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-slate-500">নাম:</span> <strong>{app.studentName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">ভর্তিচ্ছু শ্রেণি:</span>{" "}
                    <strong>শ্রেণি {app.applyingClass}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">অভিভাবক:</span>{" "}
                    <strong>{app.guardianName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">মোবাইল:</span>{" "}
                    <strong>{app.guardianPhone}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">পরীক্ষার তারিখ:</span>{" "}
                    <strong>{app.examDate || "শীঘ্রই জানানো হবে"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">পরীক্ষার কেন্দ্র:</span>{" "}
                    <strong>{app.examVenue || "মূল ক্যাম্পাস"}</strong>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center text-sm">
                  <div>
                    <strong>মানি রিসিট নং:</strong> {app.receiptNo || "অপেক্ষমাণ"} |{" "}
                    <strong>ভর্তি ফি:</strong> {app.feeAmount} টাকা (
                    {app.feePaid ? "পরিশোধিত" : "বকেয়া"})
                  </div>
                  <div>
                    <strong>ফলাফল:</strong> {app.admissionResult}{" "}
                    {app.meritPosition ? `(মেধাক্রম: ${app.meritPosition})` : ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Merit List */}
        {tab === "merit" && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2 text-[#0A1E3C]">
                <FaTrophy className="text-amber-500" /> ভর্তি পরীক্ষার ফলাফল ও মেধাতালিকা
              </h2>
              <select
                value={meritClass}
                onChange={(e) => loadMerit(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
              >
                <option value="ALL">সকল শ্রেণি</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
                  <option key={c} value={c}>
                    শ্রেণি {c}
                  </option>
                ))}
              </select>
            </div>
            <table className="w-full text-sm text-left text-slate-800">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-3">মেধাক্রম</th>
                  <th className="p-3">আবেদন নং</th>
                  <th className="p-3">রোল</th>
                  <th className="p-3">নাম</th>
                  <th className="p-3">শ্রেণি</th>
                  <th className="p-3">নম্বর</th>
                  <th className="p-3">ফলাফল</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {meritList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-500">
                      এখনও ফলাফল প্রকাশিত হয়নি
                    </td>
                  </tr>
                ) : (
                  meritList.map((m) => (
                    <tr key={m.id}>
                      <td className="p-3 font-bold">{m.meritPosition || "—"}</td>
                      <td className="p-3">{m.applicationNo}</td>
                      <td className="p-3">{m.examRoll}</td>
                      <td className="p-3 font-semibold">{m.studentName}</td>
                      <td className="p-3">শ্রেণি {m.applyingClass}</td>
                      <td className="p-3">
                        {m.obtainedMarks}/{m.totalMarks || 100}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            m.admissionResult === "PASSED"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {m.admissionResult}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
