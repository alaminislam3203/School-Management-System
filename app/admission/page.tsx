"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import AdmissionTopNav from "@/components/admission/AdmissionTopNav";
import PrintableApplicantsCopy from "@/components/admission/PrintableApplicantsCopy";
import PrintableAdmissionForm from "@/components/admission/PrintableAdmissionForm";
import { printPrintableArea } from "@/lib/printHelper";
import {
  FaCircleCheck,
  FaPaperPlane,
  FaPrint,
  FaMagnifyingGlass,
  FaIdCard,
  FaTrophy,
} from "react-icons/fa6";

export default function OnlineAdmissionPage() {
  const [tab, setTab] = useState<"apply" | "lookup" | "merit">("apply");
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<any>(null);
  const [submittedPrintView, setSubmittedPrintView] = useState<"applicant" | "form">("applicant");
  const [showBlankFormModal, setShowBlankFormModal] = useState(false);

  const [form, setForm] = useState({
    studentUniqueId: "",
    studentNameBn: "",
    studentName: "",
    guardianPhone: "",
    fatherName: "",
    fatherNid: "",
    motherName: "",
    motherNid: "",
    nationality: "বাংলাদেশি",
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
    field: "photoUrl" | "vaccineCertUrl" | "birthCertDocUrl" | "otherDocUrl",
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
          permanentAddress: form.sameAsPresent
            ? form.presentAddress
            : form.permanentAddress,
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
    const param = val.startsWith("ADM-")
      ? `applicationNo=${val}`
      : `phone=${val}`;
    const res = await fetch(`/api/school/admissions?${param}`);
    const data = await res.json();
    setLookupResults(data.applications || []);
  };

  const loadMerit = async (cls: string) => {
    setMeritClass(cls);
    const res = await fetch(
      `/api/school/admissions?meritList=1&classGrade=${cls}`,
    );
    const data = await res.json();
    setMeritList(data.meritList || []);
  };

  const sectionHeaderClass =
    "w-full bg-slate-100 border-y border-slate-200 py-3 px-4 text-center text-base sm:text-lg font-extrabold text-[#772B91] rounded-lg";
  const inputClass =
    "w-full mt-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#772B91] focus:ring-2 focus:ring-[#772B91]/10";
  const labelClass = "block text-xs sm:text-sm font-bold text-slate-800";

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <AdmissionTopNav />

      {/* Application Form */}
      {tab === "apply" && (
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm">
          {submittedApp ? (
            <div className="space-y-6 py-4">
              <div className="text-center space-y-3 print:hidden">
                <FaCircleCheck className="text-5xl text-emerald-600 mx-auto" />
                <h2 className="text-2xl font-bold text-[#772B91]">
                  ভর্তি আবেদন সফল হয়েছে!
                </h2>
                <p className="text-slate-700">
                  আবেদন নম্বর:{" "}
                  <span className="font-bold text-emerald-700">
                    {submittedApp.applicationNo}
                  </span>{" "}
                  | ভর্তি পরীক্ষার রোল:{" "}
                  <span className="font-bold">{submittedApp.examRoll}</span>
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link
                    href={`/admission/makePayment?appNo=${encodeURIComponent(submittedApp.applicationNo)}`}
                    className="px-5 py-2.5 rounded-xl bg-[#772B91] text-white font-bold flex items-center gap-2 hover:bg-[#5e2173]"
                  >
                    ভর্তি ফি পেমেন্ট করুন →
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedPrintView("applicant");
                      setTimeout(
                        () =>
                          printPrintableArea(
                            "printableArea",
                            `Applicant Copy - ${submittedApp.applicationNo}`
                          ),
                        100
                      );
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-2 text-sm"
                  >
                    <FaPrint /> Applicant&apos;s Copy (QR সহ)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedPrintView("form");
                      setTimeout(
                        () =>
                          printPrintableArea(
                            "printableArea",
                            `ভর্তি ফরম - ${submittedApp.applicationNo}`
                          ),
                        100
                      );
                    }}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-2 text-sm"
                  >
                    <FaPrint /> অফিশিয়াল ভর্তি ফরম প্রিন্ট
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedApp(null)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
                  >
                    আরেকটি আবেদন করুন
                  </button>
                </div>
              </div>

              {submittedPrintView === "applicant" ? (
                <PrintableApplicantsCopy app={submittedApp} id="printableArea" />
              ) : (
                <PrintableAdmissionForm app={submittedApp} id="printableArea" />
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* 1. Student Information */}
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 border-y border-slate-200 py-3 px-4 rounded-lg">
                  <span className="text-base sm:text-lg font-extrabold text-[#772B91]">
                    অনলাইন আবেদনপত্র (শিক্ষার্থীর তথ্য)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowBlankFormModal(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-white border border-[#772B91] text-[#772B91] hover:bg-[#772B91] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <FaPrint /> খালি ভর্তি ফরম প্রিন্ট (অফিস)
                  </button>
                </div>
                <p className="text-xs font-bold text-rose-600">
                  * চিহ্নিত ঘরগুলো অবশ্যই পূরণ করতে হবে।
                </p>

                <div className="max-w-md">
                  <label className={labelClass}>স্টুডেন্ট ইউনিক আইডি</label>
                  <input
                    value={form.studentUniqueId}
                    onChange={(e) =>
                      setForm({ ...form, studentUniqueId: e.target.value })
                    }
                    className={inputClass}
                  />
                  <p className="text-xs text-rose-600 italic mt-1">
                    *নোট: বেসরকারি বিদ্যালয়ে ভর্তির ইউজার আইডি (যদি থাকে)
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
                      onChange={(e) =>
                        setForm({ ...form, studentNameBn: e.target.value })
                      }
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
                      onChange={(e) =>
                        setForm({ ...form, studentName: e.target.value })
                      }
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
                      onChange={(e) =>
                        setForm({ ...form, guardianPhone: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      পিতার নাম (ইংরেজি){" "}
                      <span className="text-rose-600">*</span>
                    </label>
                    <input
                      required
                      value={form.fatherName}
                      onChange={(e) =>
                        setForm({ ...form, fatherName: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      পিতার জাতীয় পরিচয় নম্বর / পাসপোর্ট নং{" "}
                      <span className="text-rose-600">*</span>
                    </label>
                    <input
                      required
                      value={form.fatherNid}
                      onChange={(e) =>
                        setForm({ ...form, fatherNid: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      মাতার নাম (ইংরেজি){" "}
                      <span className="text-rose-600">*</span>
                    </label>
                    <input
                      required
                      value={form.motherName}
                      onChange={(e) =>
                        setForm({ ...form, motherName: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      মাতার জাতীয় পরিচয় নম্বর / পাসপোর্ট নং{" "}
                      <span className="text-rose-600">*</span>
                    </label>
                    <input
                      required
                      value={form.motherNid}
                      onChange={(e) =>
                        setForm({ ...form, motherNid: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      জাতীয়তা <span className="text-rose-600">*</span>
                    </label>
                    <input
                      required
                      value={form.nationality}
                      onChange={(e) =>
                        setForm({ ...form, nationality: e.target.value })
                      }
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
                      onChange={(e) =>
                        setForm({ ...form, dateOfBirth: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>জন্ম নিবন্ধন নম্বর</label>
                    <input
                      value={form.birthRegNo}
                      onChange={(e) =>
                        setForm({ ...form, birthRegNo: e.target.value })
                      }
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
                        ছাত্র
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          checked={form.gender === "Female"}
                          onChange={() =>
                            setForm({ ...form, gender: "Female" })
                          }
                        />
                        ছাত্রী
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
                      onChange={(e) =>
                        setForm({ ...form, religion: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                      <option value="Islam">ইসলাম</option>
                      <option value="Hinduism">হিন্দু</option>
                      <option value="Christianity">খ্রিস্টান</option>
                      <option value="Buddhism">বৌদ্ধ</option>
                      <option value="Other">অন্যান্য</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      রক্তের গ্রুপ <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={form.bloodGroup}
                      onChange={(e) =>
                        setForm({ ...form, bloodGroup: e.target.value })
                      }
                      className={inputClass}
                    >
                      {[
                        "N/A",
                        "A+",
                        "A-",
                        "B+",
                        "B-",
                        "O+",
                        "O-",
                        "AB+",
                        "AB-",
                      ].map((bg) => (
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
                      onChange={(e) =>
                        setForm({ ...form, presentAddress: e.target.value })
                      }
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
                        বর্তমান ঠিকানার অনুরূপ
                      </label>
                    </div>
                    <textarea
                      required={!form.sameAsPresent}
                      rows={2}
                      disabled={form.sameAsPresent}
                      value={
                        form.sameAsPresent
                          ? form.presentAddress
                          : form.permanentAddress
                      }
                      onChange={(e) =>
                        setForm({ ...form, permanentAddress: e.target.value })
                      }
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
                      শিক্ষাবর্ষ / সেশন <span className="text-rose-600">*</span>
                    </label>
                    <select
                      required
                      value={form.academicYear}
                      onChange={(e) =>
                        setForm({ ...form, academicYear: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="2025">২০২৫</option>
                      <option value="2026">২০২৬</option>
                      <option value="2027">২০২৭</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      শ্রেণি <span className="text-rose-600">*</span>
                    </label>
                    <select
                      required
                      value={form.applyingClass}
                      onChange={(e) =>
                        setForm({ ...form, applyingClass: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
                        <option key={c} value={c}>
                          শ্রেণি {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      শিফট{" "}
                      <span className="text-rose-600">
                        * প্রতি শিফট এর জন্য আলাদাভাবে আবেদন করতে হবে
                      </span>
                    </label>
                    <select
                      required
                      value={form.shift}
                      onChange={(e) =>
                        setForm({ ...form, shift: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                      <option value="Morning">প্রভাতী</option>
                      <option value="Day">দিবা</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      বিভাগ / গ্রুপ <span className="text-rose-600">*</span>
                    </label>
                    <select
                      required
                      value={form.group}
                      onChange={(e) =>
                        setForm({ ...form, group: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                      <option value="General">সাধারণ</option>
                      <option value="Science">বিজ্ঞান</option>
                      <option value="Humanities">মানবিক</option>
                      <option value="Business">ব্যবসায় শিক্ষা</option>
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
                      onChange={(e) =>
                        setForm({ ...form, guardianName: e.target.value })
                      }
                      placeholder="অভিভাবকের নাম"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>সম্পর্ক</label>
                    <input
                      value={form.guardianRelation}
                      onChange={(e) =>
                        setForm({ ...form, guardianRelation: e.target.value })
                      }
                      placeholder="যেমন: পিতা / মাতা"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>মোবাইল নং</label>
                    <input
                      value={form.guardianAltPhone}
                      onChange={(e) =>
                        setForm({ ...form, guardianAltPhone: e.target.value })
                      }
                      placeholder="01XXXXXXXXX"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <hr className="border-slate-300" />

              {/* 4. Quota Information */}
              <div className="space-y-4">
                <div className={sectionHeaderClass}>কোটা সংক্রান্ত তথ্য</div>
                <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-slate-800">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.quotaFreedomFighter}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          quotaFreedomFighter: e.target.checked,
                        })
                      }
                    />
                    মুক্তিযোদ্ধা কোটা
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.quotaDependent}
                      onChange={(e) =>
                        setForm({ ...form, quotaDependent: e.target.checked })
                      }
                    />
                    পোষ্য কোটা
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.quotaDisability}
                      onChange={(e) =>
                        setForm({ ...form, quotaDisability: e.target.checked })
                      }
                    />
                    প্রতিবন্ধী কোটা
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.quotaOther}
                      onChange={(e) =>
                        setForm({ ...form, quotaOther: e.target.checked })
                      }
                    />
                    অন্যান্য
                  </label>
                  <input
                    disabled={!form.quotaOther}
                    placeholder="অন্যান্য কোটার নাম লিখুন"
                    value={form.quotaOtherName}
                    onChange={(e) =>
                      setForm({ ...form, quotaOtherName: e.target.value })
                    }
                    className={`px-3 py-2 rounded-lg border border-slate-300 text-sm ${
                      form.quotaOther
                        ? "bg-white text-slate-900"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  />
                </div>
              </div>

              <hr className="border-slate-300" />

              {/* 5. Covid-19 Vaccine Information */}
              <div className="space-y-4">
                <div className={sectionHeaderClass}>
                  কোভিড-১৯ টিকা সংক্রান্ত তথ্য
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className={labelClass}>
                      টিকা নেওয়া হয়েছে কি?{" "}
                      <span className="text-rose-600">*</span>
                    </label>
                    <select
                      required
                      value={form.vaccinated}
                      onChange={(e) =>
                        setForm({ ...form, vaccinated: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                      <option value="Yes">হ্যাঁ</option>
                      <option value="No">না</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      টিকার নাম <span className="text-rose-600">*</span>
                    </label>
                    <select
                      required
                      value={form.vaccineName}
                      onChange={(e) =>
                        setForm({ ...form, vaccineName: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">-- অনুগ্রহ করে নির্বাচন করুন --</option>
                      <option value="Pfizer">ফাইজার (Pfizer)</option>
                      <option value="Moderna">মডার্না (Moderna)</option>
                      <option value="Sinopharm">সিনোফার্ম (Sinopharm)</option>
                      <option value="AstraZeneca">অ্যাস্ট্রাজেনেকা</option>
                      <option value="N/A">প্রযোজ্য নয়</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>টিকা সনদ (যদি থাকে)</label>
                    <div className="mt-1.5 p-2 rounded-lg border border-slate-300 bg-white">
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) =>
                          uploadFileToServer(e, "vaccineCertUrl")
                        }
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
                      ছবির মাপ: ৩০০×৩০০ পিক্সেল অথবা ৫৭০×৪৫০ পিক্সেল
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
                    <label className={labelClass}>
                      জন্ম নিবন্ধন / জাতীয় পরিচয়পত্র
                    </label>
                    <div className="mt-1.5 p-2 rounded-lg border border-slate-300 bg-white">
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) =>
                          uploadFileToServer(e, "birthCertDocUrl")
                        }
                        className="text-xs text-slate-700 w-full"
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>অন্যান্য ডকুমেন্ট</label>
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

              <button
                disabled={submitting}
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-base shadow-md flex items-center justify-center gap-2 transition"
              >
                <FaPaperPlane />{" "}
                {submitting
                  ? "জমা হচ্ছে..."
                  : "আবেদন জমা দিন ও পেমেন্ট পেজ এ যান"}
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
              className="px-6 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white font-bold flex items-center gap-2"
            >
              <FaMagnifyingGlass /> খুঁজুন
            </button>
          </div>

          {lookupResults.map((app) => (
            <div key={app.id} className="space-y-3">
              <div className="flex justify-end gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() =>
                    printPrintableArea(
                      `printableArea-${app.id}`,
                      `Applicant Copy - ${app.applicationNo}`
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-[#772B91] text-white text-xs font-bold flex items-center gap-2"
                >
                  <FaPrint /> Applicant&apos;s Copy প্রিন্ট / PDF
                </button>
              </div>
              <PrintableApplicantsCopy app={app} id={`printableArea-${app.id}`} />
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Merit List */}
      {tab === "merit" && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2 text-[#772B91]">
              <FaTrophy className="text-amber-500" /> ভর্তি পরীক্ষার ফলাফল ও
              মেধাতালিকা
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

      {/* Blank Office Admission Form Print Modal */}
      {showBlankFormModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-extrabold text-[#772B91]">
                অফিশিয়াল খালি ভর্তি ফরম (অফিস কপি ও শিক্ষার্থীর কপি)
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    printPrintableArea(
                      "blankAdmissionFormPrint",
                      "খালি ভর্তি ফরম - নীলফামারী ক্যাডেট একাডেমি"
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-[#772B91] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <FaPrint /> প্রিন্ট / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowBlankFormModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
            <PrintableAdmissionForm id="blankAdmissionFormPrint" />
          </div>
        </div>
      )}
    </div>
  );
}
