"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  FiUser,
  FiSettings,
  FiExternalLink,
  FiLogOut,
  FiCopy,
  FiCheck,
  FiChevronDown,
  FiCreditCard,
} from "react-icons/fi";
import { FaRightToBracket } from "react-icons/fa6";
import { confirmSignOut } from "@/lib/logout";

interface TeacherProfileDropdownProps {
  isLoggedIn: boolean;
  name: string;
  email?: string | null;
  avatar?: string | null;
  institutionName?: string | null;
}

export default function TeacherProfileDropdown({
  isLoggedIn,
  name,
  email,
  avatar,
  institutionName,
}: TeacherProfileDropdownProps) {
  const [open, setOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!isLoggedIn) {
    return (
      <Link
        href="/login?callbackUrl=/teacher"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white text-xs font-bold transition-colors shadow-xs"
      >
        <FaRightToBracket className="w-3 h-3" />
        <span>লগইন</span>
      </Link>
    );
  }

  const handleCopyEmail = () => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={name || "আমার অ্যাকাউন্ট"}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 transition cursor-pointer"
      >
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-slate-300 bg-[#0A1E3C] text-white flex items-center justify-center font-bold text-xs uppercase shadow-2xs shrink-0">
          {avatar ? (
            <img
              src={avatar}
              alt={name || "Teacher"}
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{name ? name.charAt(0) : "T"}</span>
          )}
        </div>
        <span className="hidden xl:inline text-xs font-bold text-slate-700 max-w-[110px] truncate">
          {name}
        </span>
        <FiChevronDown
          size={13}
          className={`text-slate-500 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Header: Avatar + Name + Email */}
          <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-blue-100 bg-[#0A1E3C] text-white flex items-center justify-center font-bold text-sm uppercase shrink-0">
              {avatar ? (
                <img
                  src={avatar}
                  alt={name || "Teacher"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{name ? name.charAt(0) : "T"}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-extrabold text-slate-900 truncate">
                {name || "শিক্ষক"}
              </h4>
              {email && (
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  title="ইমেইল কপি করুন"
                  className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 hover:text-[#0d6efd] font-mono truncate max-w-full cursor-pointer mt-0.5"
                >
                  <span className="truncate">{email}</span>
                  {emailCopied ? (
                    <FiCheck size={11} className="text-emerald-600 shrink-0" />
                  ) : (
                    <FiCopy size={11} className="text-slate-400 shrink-0" />
                  )}
                </button>
              )}
              {institutionName && (
                <p className="text-[10px] font-bold text-emerald-700 truncate mt-0.5">
                  {institutionName}
                </p>
              )}
            </div>
          </div>

          {/* Profile Links */}
          <div className="py-1.5 space-y-0.5">
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#0d6efd] transition text-left"
            >
              <FiUser size={14} className="text-slate-500" />
              <span>আমার অ্যাকাউন্ট</span>
            </Link>

            <Link
              href="/teacher/institution"
              onClick={() => setOpen(false)}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#0d6efd] transition text-left"
            >
              <FiSettings size={14} className="text-slate-500" />
              <span>প্রতিষ্ঠানের সেটিংস</span>
            </Link>

            <Link
              href="/teacher/subscription"
              onClick={() => setOpen(false)}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#0d6efd] transition text-left"
            >
              <FiCreditCard size={14} className="text-slate-500" />
              <span>সাবস্ক্রিপশন ও প্ল্যান</span>
            </Link>

            <Link
              href="/"
              target="_blank"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#0d6efd] transition text-left"
            >
              <FiExternalLink size={14} className="text-slate-500" />
              <span>মেইন ওয়েবসাইট ভিজিট</span>
            </Link>
          </div>

          {/* Sign Out Action */}
          <div className="pt-1.5 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                confirmSignOut();
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer text-left"
            >
              <FiLogOut size={14} />
              <span>সাইন আউট (Logout)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
