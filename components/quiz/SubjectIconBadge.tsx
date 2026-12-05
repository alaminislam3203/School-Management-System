"use client";

import React from "react";

interface SubjectIconBadgeProps {
  subjectName: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Normalizes subject name to find corresponding icon
 */
function normalizeSubjectKey(name: string): string {
  const n = (name || "").trim().toLowerCase();

  if (
    n.includes("বাংলা ২য়") ||
    n.includes("বাংলা ২য়") ||
    n.includes("ব্যাকরণ")
  ) {
    return "bangla_2nd";
  }
  if (n.includes("বাংলা")) {
    return "bangla_1st";
  }
  if (n.includes("প্রাথমিক গণিত")) {
    return "math_primary";
  }
  if (n.includes("উচ্চতর গণিত") || n.includes("higher math")) {
    return "higher_math";
  }
  if (n.includes("গণিত") || n.includes("math")) {
    return "math_general";
  }
  if (
    n.includes("english 2") ||
    n.includes("grammar") ||
    n.includes("ইংরেজি ২য়") ||
    n.includes("ইংরেজি ২য়")
  ) {
    return "english_2nd";
  }
  if (n.includes("english") || n.includes("ইংরেজি")) {
    return "english_1st";
  }
  if (n.includes("পদার্থ") || n.includes("physics")) {
    return "physics";
  }
  if (n.includes("রসায়ন") || n.includes("রসায়ন") || n.includes("chemistry")) {
    return "chemistry";
  }
  if (n.includes("জীববিজ্ঞান") || n.includes("biology")) {
    return "biology";
  }
  if (
    n.includes("বাংলাদেশ ও বিশ্বপরিচয়") ||
    n.includes("বাংলাদেশ ও বিশ্বপরিচয়") ||
    n.includes("bgs")
  ) {
    return "bgs";
  }
  if (n.includes("বিজ্ঞান") || n.includes("science")) {
    return "science";
  }
  if (
    n.includes("তথ্য ও যোগাযোগ") ||
    n.includes("আইসিটি") ||
    n.includes("ict")
  ) {
    return "ict";
  }
  if (n.includes("ইসলাম")) {
    return "islam";
  }
  if (n.includes("হিন্দু")) {
    return "hindu";
  }
  if (n.includes("বৌদ্ধ")) {
    return "buddhist";
  }
  if (n.includes("খ্রিস্ট") || n.includes("খ্রিষ্ট")) {
    return "christian";
  }
  if (n.includes("কৃষি")) {
    return "agriculture";
  }
  if (n.includes("গার্হস্থ্য")) {
    return "home_science";
  }
  if (n.includes("ইতিহাস") || n.includes("সভ্যতা")) {
    return "history";
  }
  if (n.includes("ভূগোল") || n.includes("পরিবেশ")) {
    return "geography";
  }
  if (n.includes("পৌরনীতি") || n.includes("নাগরিকতা")) {
    return "civics";
  }
  if (n.includes("ব্যবসায়") || n.includes("ব্যবসায়") || n.includes("উদ্যোগ")) {
    return "business";
  }
  if (n.includes("ফিন্যান্স") || n.includes("ব্যাংকিং")) {
    return "finance";
  }
  if (n.includes("হিসাববিজ্ঞান") || n.includes("হিসাব বিজ্ঞান")) {
    return "accounting";
  }
  if (n.includes("অর্থনীতি")) {
    return "economics";
  }
  if (n.includes("পরিসংখ্যান")) {
    return "statistics";
  }
  if (n.includes("শারীরিক") || n.includes("স্বাস্থ্য")) {
    return "physical_ed";
  }
  if (n.includes("চারু") || n.includes("কারুকলা")) {
    return "art_craft";
  }

  return "default";
}

export default function SubjectIconBadge({
  subjectName,
  className = "",
  size = "md",
}: SubjectIconBadgeProps) {
  const key = normalizeSubjectKey(subjectName);

  const sizeClasses = {
    sm: "w-6 h-6 rounded-md",
    md: "w-7 h-7 sm:w-8 sm:h-8 rounded-lg",
    lg: "w-9 h-9 sm:w-10 sm:h-10 rounded-xl",
  }[size];

  // Specific subject styling & vector icons matching the user's uploaded images
  switch (key) {
    // 1. বাংলা / বাংলা ১ম পত্র (Stylized 'অ' in soft pink container)
    case "bangla_1st":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-pink-50/90 border border-pink-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            <text
              x="16"
              y="23.5"
              textAnchor="middle"
              fontSize="23"
              fontWeight="900"
              fontFamily="'Hind Siliguri', 'SolaimanLipi', 'Noto Sans Bengali', sans-serif"
              stroke="#e11d48"
              strokeWidth="1.2"
              fill="#ffe4e6"
            >
              অ
            </text>
          </svg>
        </div>
      );

    // 2. বাংলা ২য় পত্র / ব্যাকরণ (Pen writing 'অ' in soft rose container)
    case "bangla_2nd":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-rose-50/90 border border-rose-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            {/* Pen at 45 degree angle */}
            <path
              d="M7 6l4-4 4 4-7 7-4-1 3-6z"
              fill="#f43f5e"
              fillOpacity="0.2"
              stroke="#e11d48"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M4 17l3-4" stroke="#e11d48" strokeWidth="1.3" />
            <path
              d="M3 18l1-1"
              stroke="#e11d48"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Bengali letter 'অ' */}
            <text
              x="21.5"
              y="24"
              textAnchor="middle"
              fontSize="14.5"
              fontWeight="900"
              fontFamily="'Hind Siliguri', 'SolaimanLipi', 'Noto Sans Bengali', sans-serif"
              fill="#e11d48"
            >
              অ
            </text>
          </svg>
        </div>
      );

    // 3. প্রাথমিক গণিত (Calculator grid with + - × ÷ in soft orange container)
    case "math_primary":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-amber-50/90 border border-amber-200/80 shadow-2xs flex items-center justify-center p-1 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#d97706"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Rounded outer box */}
            <rect
              x="4"
              y="4"
              width="24"
              height="24"
              rx="5"
              fill="#fef3c7"
              fillOpacity="0.5"
            />
            {/* Divider grid */}
            <line
              x1="16"
              y1="4"
              x2="16"
              y2="28"
              stroke="#f59e0b"
              strokeWidth="1"
              strokeDasharray="1.5 1.5"
            />
            <line
              x1="4"
              y1="16"
              x2="28"
              y2="16"
              stroke="#f59e0b"
              strokeWidth="1"
              strokeDasharray="1.5 1.5"
            />
            {/* Key 1: + */}
            <path d="M10 8v4M8 10h4" strokeWidth="1.6" />
            {/* Key 2: - */}
            <path d="M20 10h4" strokeWidth="1.6" />
            {/* Key 3: × */}
            <path d="M8.5 20.5l3 3M11.5 20.5l-3 3" strokeWidth="1.6" />
            {/* Key 4: ÷ */}
            <circle cx="22" cy="19.5" r="0.8" fill="#d97706" stroke="none" />
            <line x1="20" y1="22" x2="24" y2="22" strokeWidth="1.6" />
            <circle cx="22" cy="24.5" r="0.8" fill="#d97706" stroke="none" />
          </svg>
        </div>
      );

    // 4. গণিত / সাধারণ গণিত (Greek Pi 'π' in soft sky blue container)
    case "math_general":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-sky-50/90 border border-sky-200/80 shadow-2xs flex items-center justify-center p-1 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            <path
              d="M7 10c2-1.5 6-1 9-1 4 0 7-1 9 1.5M11.5 9.5v12.5c0 1.2-1 2-2.5 2M20.5 9.5v13.5c0 .6.4 1 1 1h1"
              stroke="#0284c7"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );

    // 5. উচ্চতর গণিত (Scroll with Integral ∫ x² in soft indigo container)
    case "higher_math":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-indigo-50/90 border border-indigo-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            {/* Parchment outline */}
            <rect
              x="5"
              y="4"
              width="22"
              height="24"
              rx="4"
              fill="#e0e7ff"
              fillOpacity="0.4"
              stroke="#4f46e5"
              strokeWidth="1.4"
            />
            {/* Integral sign ∫ */}
            <path
              d="M11 9c1-1 2.5-.5 2.5 1.2 0 4-3 7-3 10.5 0 1.8 1.2 2.3 2.5 1.5"
              stroke="#4338ca"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* x² */}
            <text
              x="18"
              y="15"
              fontSize="9"
              fontWeight="bold"
              fill="#4338ca"
              fontFamily="serif, 'Times New Roman'"
            >
              x²
            </text>
            {/* Coordinate mini graph */}
            <path
              d="M16 23h8M19 25v-8"
              stroke="#6366f1"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M19 21c2-1 4 1 5-2"
              stroke="#4f46e5"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    // 6. English for Today / English 1st ('Aa' in soft sky blue container)
    case "english_1st":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-sky-50/90 border border-sky-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            {/* Stylized double letter 'Aa' outline */}
            <text
              x="16"
              y="22.5"
              textAnchor="middle"
              fontSize="19"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, sans-serif"
              stroke="#0284c7"
              strokeWidth="1.2"
              fill="#e0f2fe"
              letterSpacing="-0.5"
            >
              Aa
            </text>
          </svg>
        </div>
      );

    // 7. English 2nd Paper (Open book with 'Abc' & pen in soft indigo container)
    case "english_2nd":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-indigo-50/90 border border-indigo-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            {/* Book outline */}
            <path
              d="M5 8c3-1.5 8-1.5 11 1v15c-3-2-8-2-11-1V8z"
              fill="#e0e7ff"
              fillOpacity="0.4"
              stroke="#4f46e5"
              strokeWidth="1.3"
            />
            <path
              d="M27 8c-3-1.5-8-1.5-11 1v15c3-2 8-2 11-1V8z"
              fill="#e0e7ff"
              fillOpacity="0.4"
              stroke="#4f46e5"
              strokeWidth="1.3"
            />
            {/* 'Abc' on left page */}
            <text
              x="10.5"
              y="16"
              fontSize="6"
              fontWeight="bold"
              fill="#4338ca"
              textAnchor="middle"
            >
              Abc
            </text>
            <line
              x1="8"
              y1="18.5"
              x2="13"
              y2="18.5"
              stroke="#6366f1"
              strokeWidth="0.9"
            />
            {/* Pencil on right page */}
            <path
              d="M21 11l4 4-5 5-2 .5.5-2 2.5-7.5z"
              fill="#818cf8"
              stroke="#4338ca"
              strokeWidth="1"
            />
          </svg>
        </div>
      );

    // 8. বিজ্ঞান / প্রাথমিক বিজ্ঞান (Microscope in soft teal container)
    case "science":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-teal-50/90 border border-teal-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#facc15"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Eyepiece tube */}
            <path d="M12 6l5 5M10 8l5 5" />
            <path d="M10 5l3-3 2 2-3 3-2-2z" fill="#99f6e4" />
            {/* Objective lens */}
            <path d="M14 14l-2 2" strokeWidth="2" />
            {/* Arm curve */}
            <path d="M15 11c3 1 5 4 4 8-1 3-3 5-6 5" />
            {/* Stage */}
            <line x1="8" y1="19" x2="16" y2="19" strokeWidth="2" />
            {/* Base */}
            <path d="M7 27h14c1.5 0 2-1 2-2H5c0 1 .5 2 2 2z" fill="#99f6e4" />
            {/* Adjustment knob */}
            <circle cx="18" cy="16" r="1.5" fill="#facc15" />
          </svg>
        </div>
      );

    // 9. পদার্থবিজ্ঞান (Physics Horseshoe Magnet with N/S poles)
    case "physics":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-blue-50/90 border border-blue-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            {/* U Magnet: Left Red, Right Blue */}
            {/* Left red arm */}
            <path
              d="M8 8v8c0 4.5 3.5 8 8 8V18c-1.8 0-3.5-1.4-3.5-3.5V8H8z"
              fill="#3b82f6"
            />
            {/* Right blue arm */}
            <path
              d="M19.5 8v6.5c0 2.1-1.7 3.5-3.5 3.5V24c4.5 0 8-3.5 8-8V8h-4.5z"
              fill="#ef4444"
            />
            {/* Metal tips */}
            <rect
              x="8"
              y="6"
              width="4.5"
              height="4"
              fill="#cbd5e1"
              stroke="#64748b"
              strokeWidth="0.8"
              rx="0.5"
            />
            <rect
              x="19.5"
              y="6"
              width="4.5"
              height="4"
              fill="#cbd5e1"
              stroke="#64748b"
              strokeWidth="0.8"
              rx="0.5"
            />
            {/* Magnetic field waves */}
            <path
              d="M9 3c1-1 3-1 3 0M20 3c1-1 3-1 3 0"
              stroke="#ef4444"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    // 10. রসায়ন (Chemistry Erlenmeyer Flask with pink liquid)
    case "chemistry":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-rose-50/90 border border-rose-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            {/* Liquid inside */}
            <path
              d="M9.5 22.5l2-4.5h9l2 4.5c.8 1.8-.4 3.5-2.2 3.5H11.7c-1.8 0-3-1.7-2.2-3.5z"
              fill="#f43f5e"
              fillOpacity="0.4"
            />
            {/* Bubbles */}
            <circle cx="14" cy="22" r="1.2" fill="#e11d48" />
            <circle cx="17.5" cy="20" r="0.9" fill="#e11d48" />
            {/* Flask outline */}
            <path
              d="M13 5h6M14 5v6l-6.5 12c-1 1.8.2 4 2.2 4h12.6c2 0 3.2-2.2 2.2-4L18 11V5"
              stroke="#e11d48"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );

    // 11. জীববিজ্ঞান (Biology DNA Double Helix in emerald)
    case "biology":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-emerald-50/90 border border-yellow-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#facc15"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            {/* Double helix curves */}
            <path d="M10 6c3 3 9 5 12 8s-3 6-6 8-9 5-6 8" />
            <path d="M22 6c-3 3-9 5-12 8s3 6 6 8 9 5 6 8" />
            {/* Base pair rungs */}
            <line
              x1="12"
              y1="8"
              x2="20"
              y2="8"
              stroke="#facc15"
              strokeWidth="1.2"
            />
            <line
              x1="10.5"
              y1="13"
              x2="21.5"
              y2="13"
              stroke="#facc15"
              strokeWidth="1.2"
            />
            <line
              x1="10.5"
              y1="19"
              x2="21.5"
              y2="19"
              stroke="#facc15"
              strokeWidth="1.2"
            />
            <line
              x1="12"
              y1="24"
              x2="20"
              y2="24"
              stroke="#facc15"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      );

    // 12. বাংলাদেশ ও বিশ্বপরিচয় (Globe with Bangladesh Map)
    case "bgs":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-blue-50/90 border border-blue-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            {/* Globe outline & grid lines */}
            <circle
              cx="16"
              cy="16"
              r="11"
              stroke="#0284c7"
              strokeWidth="1.3"
              fill="#f0f9ff"
            />
            <ellipse
              cx="16"
              cy="16"
              rx="6"
              ry="11"
              stroke="#38bdf8"
              strokeWidth="0.9"
            />
            <line
              x1="5"
              y1="16"
              x2="27"
              y2="16"
              stroke="#38bdf8"
              strokeWidth="0.9"
            />
            <path
              d="M7.5 11c2.5 1.5 5.5 2.5 8.5 2.5s6-1 8.5-2.5M7.5 21c2.5-1.5 5.5-2.5 8.5-2.5s6 1 8.5 2.5"
              stroke="#38bdf8"
              strokeWidth="0.7"
            />
            {/* Bangladesh Map silhouette in center */}
            <path
              d="M14.5 10.5l1.5.5 1.5-.5 1 2-.5 2 1.5 1.5-1 2.5-.5-1-1.5 1-.5-2-1.5-.5 1-2.5-1-1.5.5-.5z"
              fill="#facc15"
              stroke="#facc15"
              strokeWidth="0.8"
            />
          </svg>
        </div>
      );

    // 13. তথ্য ও যোগাযোগ প্রযুক্তি / আইসিটি (Desktop Monitor in slate)
    case "ict":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-slate-100 border border-slate-200 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#334155"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Monitor screen */}
            <rect x="5" y="6" width="22" height="15" rx="2.5" fill="#f8fafc" />
            {/* Inner screen content */}
            <rect
              x="7"
              y="8"
              width="18"
              height="11"
              rx="1"
              fill="#e2e8f0"
              stroke="none"
            />
            {/* Stand & Base */}
            <path d="M16 21v4M11 25h10" />
          </svg>
        </div>
      );

    // 14. ইসলাম ও নৈতিক শিক্ষা (Quran on Rehal bookstand in emerald)
    case "islam":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-yellow-50/90 border border-yellow-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            {/* Quran Open Pages */}
            <path
              d="M6 10c3-1.5 7-1.5 10 1v8c-3-2-7-2-10-1v-8z"
              fill="#dcfce7"
              stroke="#facc15"
              strokeWidth="1.3"
            />
            <path
              d="M26 10c-3-1.5-7-1.5-10 1v8c3-2 7-2 10-1v-8z"
              fill="#dcfce7"
              stroke="#facc15"
              strokeWidth="1.3"
            />
            {/* Rehal (X Wooden Stand) */}
            <path
              d="M7 25l9-8 9 8M25 25l-9-8-9 8"
              stroke="#facc15"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );

    // 15. হিন্দুধর্ম ও নৈতিক শিক্ষা (Sacred 'ॐ' Om in amber/orange)
    case "hindu":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-amber-50/90 border border-amber-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
            <text
              x="16"
              y="23.5"
              textAnchor="middle"
              fontSize="23"
              fontWeight="bold"
              fontFamily="serif, 'Times New Roman', sans-serif"
              stroke="#ea580c"
              strokeWidth="1.2"
              fill="#fed7aa"
            >
              ॐ
            </text>
          </svg>
        </div>
      );

    // 16. কৃষিশিক্ষা (Sprouting plant from soil)
    case "agriculture":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-yellow-50/90 border border-yellow-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#facc15"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Curved ground soil line */}
            <path d="M6 25c4-2 16-2 20 0" stroke="#facc15" strokeWidth="1.6" />
            {/* Sprout stem */}
            <path d="M16 24V14" />
            {/* Left Leaf */}
            <path
              d="M16 18c-4 0-7-2-7-6 4 0 7 2 7 6z"
              fill="#bbf7d0"
              fillOpacity="0.6"
            />
            {/* Right Leaf */}
            <path
              d="M16 15c4 0 7-2 7-6-4 0-7 2-7 6z"
              fill="#bbf7d0"
              fillOpacity="0.6"
            />
          </svg>
        </div>
      );

    // 17. গার্হস্থ্য বিজ্ঞান (Home Science: house + needle/spool + bowl)
    case "home_science":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-purple-50/90 border border-purple-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#9333ea"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* House roof & body */}
            <path d="M11 9l5-4 5 4v6h-10v-6z" fill="#f3e8ff" />
            <rect x="13" y="10" width="2" height="2" />
            {/* Cooking bowl on left */}
            <path d="M6 22c0 3 4 3 4 3s4 0 4-3H6z" fill="#f3e8ff" />
            <line x1="5" y1="22" x2="15" y2="22" />
            {/* Thread spool with needle on right */}
            <rect x="19" y="19" width="6" height="7" rx="1" fill="#f3e8ff" />
            <line x1="18" y1="19" x2="26" y2="19" />
            <line x1="18" y1="26" x2="26" y2="26" />
            <line
              x1="26"
              y1="16"
              x2="22"
              y2="24"
              stroke="#c084fc"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      );

    // 18. ইতিহাস ও বিশ্বসভ্যতা (Ancient Column & Papyrus Scroll)
    case "history":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-stone-100 border border-stone-200 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#78716c"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Scroll in background */}
            <path d="M6 8c2-2 6-1 8 0v16c-2-1-6-2-8 0V8z" fill="#f5f5f4" />
            {/* Classical Column Pillar in foreground */}
            <rect
              x="16"
              y="8"
              width="10"
              height="2"
              rx="0.5"
              fill="#e7e5e4"
              stroke="#57534e"
              strokeWidth="1.2"
            />
            <rect
              x="17"
              y="10"
              width="8"
              height="13"
              fill="#e7e5e4"
              stroke="#57534e"
              strokeWidth="1.2"
            />
            <line
              x1="19.5"
              y1="10"
              x2="19.5"
              y2="23"
              stroke="#a8a29e"
              strokeWidth="0.9"
            />
            <line
              x1="22.5"
              y1="10"
              x2="22.5"
              y2="23"
              stroke="#a8a29e"
              strokeWidth="0.9"
            />
            <rect
              x="15"
              y="23"
              width="12"
              height="3"
              rx="0.5"
              fill="#e7e5e4"
              stroke="#57534e"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      );

    // 19. ভূগোল ও পরিবেশ (Desk Globe on stand)
    case "geography":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-cyan-50/90 border border-cyan-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#0891b2"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Globe sphere */}
            <circle cx="15" cy="14" r="8" fill="#cffafe" fillOpacity="0.4" />
            <path
              d="M12 9c2 1 4 1 5 3s0 4-2 5M10 16c2 1 3 0 5 1"
              stroke="#06b6d4"
              strokeWidth="1"
            />
            {/* C-shaped arm */}
            <path d="M21 7c4 4 4 10 0 14" />
            {/* Stand */}
            <path d="M22 19l2 5M18 26h8" strokeWidth="1.6" />
          </svg>
        </div>
      );

    // 20. পৌরনীতি ও নাগরিকতা (Courthouse & Scales of Justice)
    case "civics":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-blue-50/90 border border-blue-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Temple Pediment Roof */}
            <path d="M5 11l11-6 11 6H5z" fill="#dbeafe" />
            <line x1="4" y1="11" x2="28" y2="11" strokeWidth="1.5" />
            {/* Pillars */}
            <line x1="7" y1="12" x2="7" y2="23" />
            <line x1="25" y1="12" x2="25" y2="23" />
            {/* Scales of Justice in center */}
            <line x1="16" y1="12" x2="16" y2="23" strokeWidth="1.6" />
            <line x1="11" y1="15" x2="21" y2="15" strokeWidth="1.5" />
            {/* Left pan */}
            <path d="M11 15l-2 4h4l-2-4z" fill="#bfdbfe" />
            {/* Right pan */}
            <path d="M21 15l-2 4h4l-2-4z" fill="#bfdbfe" />
            {/* Base */}
            <line x1="4" y1="25" x2="28" y2="25" strokeWidth="2" />
          </svg>
        </div>
      );

    // 21. ব্যবসায় উদ্যোগ (Briefcase with ascending 3-bar growth chart)
    case "business":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-amber-50/90 border border-amber-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#b45309"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Briefcase */}
            <rect x="5" y="10" width="22" height="15" rx="3" fill="#fef3c7" />
            <path d="M11 10V7a2 2 0 012-2h6a2 2 0 012 2v3" strokeWidth="1.3" />
            <line
              x1="5"
              y1="15"
              x2="27"
              y2="15"
              stroke="#d97706"
              strokeWidth="1"
            />
            <rect
              x="14"
              y="14"
              width="4"
              height="2.5"
              rx="0.5"
              fill="#f59e0b"
              stroke="none"
            />
            {/* Rising growth chart on bottom right */}
            <rect
              x="16"
              y="20"
              width="2.5"
              height="3"
              fill="#b45309"
              stroke="none"
            />
            <rect
              x="19.5"
              y="18"
              width="2.5"
              height="5"
              fill="#b45309"
              stroke="none"
            />
            <rect
              x="23"
              y="16"
              width="2.5"
              height="7"
              fill="#b45309"
              stroke="none"
            />
            <path d="M16 19l4-3 5-1" stroke="#ea580c" strokeWidth="1.2" />
          </svg>
        </div>
      );

    // 22. ফিন্যান্স ও ব্যাংকিং (Bank facade with ৳ Taka coin)
    case "finance":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-teal-50/90 border border-teal-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#facc15"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Bank pediment */}
            <path d="M5 11l10-6 10 6H5z" fill="#ccfbf1" />
            <circle cx="15" cy="9" r="1.5" fill="#facc15" stroke="none" />
            {/* Pillars */}
            <line x1="7" y1="12" x2="7" y2="21" strokeWidth="1.6" />
            <line x1="11" y1="12" x2="11" y2="21" strokeWidth="1.6" />
            <line x1="15" y1="12" x2="15" y2="21" strokeWidth="1.6" />
            <line x1="19" y1="12" x2="19" y2="21" strokeWidth="1.6" />
            <line x1="5" y1="21" x2="25" y2="21" strokeWidth="2" />
            {/* Taka coin in front */}
            <circle
              cx="23"
              cy="22"
              r="5"
              fill="#fef08a"
              stroke="#ca8a04"
              strokeWidth="1.2"
            />
            <text
              x="23"
              y="24.5"
              textAnchor="middle"
              fontSize="6.5"
              fontWeight="bold"
              fill="#854d0e"
              stroke="none"
            >
              ৳
            </text>
          </svg>
        </div>
      );

    // 23. হিসাববিজ্ঞান (Accounting Calculator with '123' display)
    case "accounting":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-teal-50/90 border border-teal-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#facc15"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Calculator shell */}
            <rect x="7" y="5" width="18" height="22" rx="3.5" fill="#f0fdfa" />
            {/* Screen */}
            <rect
              x="9.5"
              y="8"
              width="13"
              height="4.5"
              rx="1"
              fill="#ccfbf1"
              stroke="#5eead4"
              strokeWidth="1"
            />
            <text
              x="21"
              y="11.5"
              textAnchor="end"
              fontSize="4.5"
              fontWeight="bold"
              fill="#facc15"
              stroke="none"
            >
              123
            </text>
            {/* Keypad 3x3 */}
            <circle cx="11.5" cy="15.5" r="1.1" fill="#facc15" stroke="none" />
            <circle cx="16" cy="15.5" r="1.1" fill="#facc15" stroke="none" />
            <circle cx="20.5" cy="15.5" r="1.1" fill="#facc15" stroke="none" />
            <circle cx="11.5" cy="19" r="1.1" fill="#facc15" stroke="none" />
            <circle cx="16" cy="19" r="1.1" fill="#facc15" stroke="none" />
            <circle cx="20.5" cy="19" r="1.1" fill="#facc15" stroke="none" />
            <circle cx="11.5" cy="22.5" r="1.1" fill="#facc15" stroke="none" />
            <circle cx="16" cy="22.5" r="1.1" fill="#facc15" stroke="none" />
            <rect
              x="19.5"
              y="21.5"
              width="2.2"
              height="2"
              rx="0.5"
              fill="#facc15"
              stroke="none"
            />
          </svg>
        </div>
      );

    // 24. অর্থনীতি (Economics line chart + coin)
    case "economics":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-amber-50/90 border border-amber-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#d97706"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Axes */}
            <path d="M6 6v19h20" />
            {/* Upward Line Graph */}
            <path d="M8 20l5-6 4 3 7-9" stroke="#ea580c" strokeWidth="1.8" />
            <circle cx="24" cy="8" r="1.5" fill="#ea580c" stroke="none" />
          </svg>
        </div>
      );

    // 25. পরিসংখ্যান (Statistics Bell Curve)
    case "statistics":
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-indigo-50/90 border border-indigo-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="#4f46e5"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="5" y1="24" x2="27" y2="24" />
            {/* Bell curve */}
            <path
              d="M6 23c4 0 7-1 8-10s4-10 8 0c1 9 4 10 5 10"
              stroke="#6366f1"
              strokeWidth="1.8"
            />
          </svg>
        </div>
      );

    // Default Fallback: Book icon with pleasant styling
    default:
      return (
        <div
          title={subjectName}
          className={`${sizeClasses} shrink-0 bg-slate-50 border border-slate-200/80 shadow-2xs flex items-center justify-center p-0.5 select-none text-slate-600 ${className}`}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M6 8c3-1.5 7-1.5 10 1v15c-3-2-7-2-10-1V8z"
              fill="#f1f5f9"
            />
            <path
              d="M26 8c-3-1.5-7-1.5-10 1v15c3-2 7-2 10-1V8z"
              fill="#f1f5f9"
            />
            <line x1="16" y1="9" x2="16" y2="24" />
          </svg>
        </div>
      );
  }
}
