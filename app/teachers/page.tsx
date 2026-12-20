"use client";

import React, { useEffect, useState } from "react";
import { FaChalkboardUser, FaPhone, FaEnvelope, FaGraduationCap } from "react-icons/fa6";

export default function PublicTeachersDirectoryPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/school/public")
      .then((r) => r.json())
      .then((d) => setTeachers(d.teachers || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#772B91] text-white p-6 md:p-8 rounded-2xl shadow-md">
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-3">
            <FaChalkboardUser /> শিক্ষক ও প্রশাসনিক পর্ষদ ডিরেক্টরি
          </h1>
          <p className="text-purple-100 mt-1 text-sm">
            নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)-র সম্মানিত শিক্ষকমণ্ডলী
          </p>
        </div>

        {loading ? (
          <div className="bg-white p-10 rounded-2xl border text-center text-slate-500">
            তথ্য লোড হচ্ছে...
          </div>
        ) : teachers.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border text-center text-slate-500">
            এখনও কোনো শিক্ষকের তথ্য যুক্ত করা হয়নি। অ্যাডমিন প্যানেল থেকে যুক্ত করলে এখানে দেখাবে।
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {teachers.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 hover:shadow-md transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center text-[#772B91] font-extrabold text-xl overflow-hidden shrink-0">
                    {t.photoUrl ? (
                      <img src={t.photoUrl} alt={t.name} className="w-full h-full object-cover" />
                    ) : (
                      t.name?.charAt(0) || "T"
                    )}
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900 text-base">{t.name}</h2>
                    {t.nameBn && <p className="text-xs text-slate-500">{t.nameBn}</p>}
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-purple-50 text-[#772B91] text-xs font-bold">
                      {t.designation}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
                  {t.qualification && (
                    <div className="flex items-center gap-2">
                      <FaGraduationCap className="text-[#772B91]" />
                      <span>{t.qualification}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <FaPhone className="text-emerald-600" />
                    <span>{t.phone}</span>
                  </div>
                  {t.email && (
                    <div className="flex items-center gap-2">
                      <FaEnvelope className="text-slate-500" />
                      <span>{t.email}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
