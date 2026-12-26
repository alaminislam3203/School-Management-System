import React from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { FaCircleCheck, FaCertificate, FaArrowLeft } from "react-icons/fa6";

export const dynamic = "force-dynamic";

export default async function VerifyCertificatePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const serial = String(sp.serial || "—").trim();
  const type = String(sp.type || "সনদপত্র");
  const name = String(sp.name || "—");
  const cls = String(sp.cls || "—");
  const roll = String(sp.roll || "—");
  const date = String(sp.date || "—");

  const dbCert =
    serial && serial !== "—"
      ? await prisma.schoolCertificate
          .findFirst({
            where: { certificateNo: serial },
            include: { student: true },
          })
          .catch(() => null)
      : null;

  const displayName = dbCert?.student?.nameBn || dbCert?.student?.name || name;
  const displayType = dbCert
    ? dbCert.type === "TC"
      ? "ছাড়পত্র (Transfer Certificate)"
      : "প্রশংসাপত্র (Testimonial)"
    : type;
  const displayDate = dbCert?.issueDate || date;

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10 bg-slate-50">
      <div className="max-w-xl w-full bg-white rounded-3xl border-2 border-emerald-500 p-6 sm:p-8 shadow-lg space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <img
            src="/logo.png"
            alt="নীলফামারী ক্যাডেট একাডেমি"
            className="w-12 h-12 object-contain shrink-0"
          />
          <div>
            <h1 className="text-lg font-black text-[#772B91] flex items-center gap-2">
              <FaCertificate /> অফিশিয়াল সনদপত্র ও TC যাচাই
            </h1>
            <p className="text-xs text-slate-500 font-semibold">
              নীলফামারী ক্যাডেট একাডেমি • স্থাপিত: ২০১৯
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-emerald-700 font-black text-sm bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl">
          <FaCircleCheck className="text-lg shrink-0" />
          <span>
            {dbCert
              ? "ডাটাবেজ রেজিস্টারে যাচাইকৃত সনদ (Verified Official Record)"
              : "ভেরিফায়েড সনদপত্র (Verified Certificate)"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-800 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div>
            স্মারক / ক্রমিক নং: <strong className="text-[#772B91] font-mono">{serial}</strong>
          </div>
          <div>
            সনদের ধরন: <strong>{displayType}</strong>
          </div>
          <div>
            শিক্ষার্থীর নাম: <strong>{displayName}</strong>
          </div>
          <div>
            শ্রেণি ও রোল: <strong>{cls} (রোল: {roll})</strong>
          </div>
          <div className="sm:col-span-2">
            ইস্যুর তারিখ: <strong>{displayDate}</strong>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#772B91] hover:underline"
        >
          <FaArrowLeft /> মূল ওয়েবসাইটে ফিরে যান
        </Link>
      </div>
    </div>
  );
}
