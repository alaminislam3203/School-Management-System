"use client";

import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import {
  FaEnvelope,
  FaMagnifyingGlass,
  FaRotateRight,
  FaPaperPlane,
  FaCircleCheck,
  FaTrashCan,
  FaPhone,
  FaClock,
  FaChalkboardUser,
  FaUserGraduate,
  FaXmark,
  FaReply,
  FaInbox,
  FaPaperclip,
} from "react-icons/fa6";
import type { ContactInquiry } from "@/lib/inquiryStore";

interface ShikkhaInboxEmail {
  uid: number;
  messageId: string;
  fromName: string;
  fromEmail: string;
  toEmail: string;
  subject: string;
  date: string;
  snippet: string;
  textBody: string;
  seen: boolean;
  matchReason: string;
}

interface SentEmailLog {
  id: string;
  to: string;
  subject: string;
  textPreview: string;
  replyTo?: string | null;
  provider: "nodemailer" | "resend" | "none";
  status: "sent" | "failed";
  error?: string;
  createdAt: string;
}

interface AdminInquiriesManagerProps {
  onCountChange?: (newCount: number) => void;
}

const STATUS_BADGES: Record<string, { label: string; cls: string }> = {
  NEW: {
    label: "নতুন বার্তা",
    cls: "bg-rose-100 text-rose-800 border-rose-200",
  },
  REPLIED: {
    label: "উত্তর দেওয়া হয়েছে",
    cls: "bg-blue-100 text-blue-800 border-blue-200",
  },
  RESOLVED: {
    label: "সমাধান হয়েছে",
    cls: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
};

export default function AdminInquiriesManager({
  onCountChange,
}: AdminInquiriesManagerProps) {
  const [activeBox, setActiveBox] = useState<"inquiries" | "inbox" | "sent">(
    "inquiries"
  );
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [replyTarget, setReplyTarget] = useState<ContactInquiry | null>(null);
  const [replyText, setReplyText] = useState<string>("");
  const [sendingReply, setSendingReply] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ContactInquiry | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Email Inbox & Sent states
  const [inboxEmails, setInboxEmails] = useState<ShikkhaInboxEmail[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);
  const [inboxMeta, setInboxMeta] = useState<{
    gmailUser?: string | null;
    scannedCount?: number;
  }>({});
  const [expandedInboxUid, setExpandedInboxUid] = useState<number | null>(null);
  const [inboxReplyTarget, setInboxReplyTarget] =
    useState<ShikkhaInboxEmail | null>(null);
  const [inboxReplyText, setInboxReplyText] = useState<string>("");

  const [sentEmails, setSentEmails] = useState<SentEmailLog[]>([]);
  const [sentLoading, setSentLoading] = useState(false);

  const [emailSearch, setEmailSearch] = useState<string>("");
  const [deleteAllConfirmBox, setDeleteAllConfirmBox] = useState<
    "inquiries" | "inbox" | "sent" | null
  >(null);
  const [deletingAll, setDeletingAll] = useState(false);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" });
      const data = await res.json();
      if (data?.success && Array.isArray(data.inquiries)) {
        setInquiries(data.inquiries);
        onCountChange?.(Number(data.newCount || 0));
      } else {
        toast.error(data?.error || "ইনকোয়ারি লোড করা যায়নি");
      }
    } catch {
      toast.error("সার্ভার থেকে বার্তা আনা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const fetchInboxEmails = async () => {
    setInboxLoading(true);
    setInboxError(null);
    try {
      const res = await fetch("/api/admin/emails?box=inbox", {
        cache: "no-store",
      });
      const data = await res.json();
      setInboxMeta({
        gmailUser: data?.gmailUser,
        scannedCount: data?.scannedCount,
      });
      if (data?.success && Array.isArray(data.emails)) {
        setInboxEmails(data.emails);
      } else {
        setInboxEmails(Array.isArray(data?.emails) ? data.emails : []);
        setInboxError(data?.error || "ইনবক্স ইমেইল লোড করা যায়নি");
      }
    } catch {
      setInboxError("সার্ভার থেকে ইনবক্স ইমেইল আনা যায়নি");
    } finally {
      setInboxLoading(false);
    }
  };

  const fetchSentEmails = async () => {
    setSentLoading(true);
    try {
      const res = await fetch("/api/admin/emails?box=sent", {
        cache: "no-store",
      });
      const data = await res.json();
      if (data?.success && Array.isArray(data.emails)) {
        setSentEmails(data.emails);
      } else {
        toast.error(data?.error || "পাঠানো ইমেইল লোড করা যায়নি");
      }
    } catch {
      toast.error("পাঠানো ইমেইল লোড করা যায়নি");
    } finally {
      setSentLoading(false);
    }
  };

  useEffect(() => {
    if (activeBox === "inbox" && inboxEmails.length === 0 && !inboxError) {
      fetchInboxEmails();
    } else if (activeBox === "sent" && sentEmails.length === 0) {
      fetchSentEmails();
    }
  }, [activeBox]);

  const handleSendInboxReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inboxReplyTarget || !inboxReplyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch("/api/admin/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: inboxReplyTarget.fromEmail,
          recipientName: inboxReplyTarget.fromName,
          subject: inboxReplyTarget.subject,
          message: inboxReplyText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "ইমেইল পাঠানো যায়নি");
        return;
      }
      toast.success("উত্তর সফলভাবে পাঠানো হয়েছে!");
      setInboxReplyTarget(null);
      setInboxReplyText("");
      if (sentEmails.length > 0) fetchSentEmails();
    } catch {
      toast.error("ইমেইল পাঠাতে সমস্যা হয়েছে");
    } finally {
      setSendingReply(false);
    }
  };

  const handleDeleteInboxEmail = async (uid: number) => {
    setBusyId(`inbox-${uid}`);
    try {
      const res = await fetch(`/api/admin/emails?box=inbox&uid=${uid}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "ডিলিট করা যায়নি");
        return;
      }
      setInboxEmails((prev) => prev.filter((e) => e.uid !== uid));
      toast.success("ইনবক্স ইমেইল ডিলিট করা হয়েছে");
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteSentEmail = async (id: string) => {
    setBusyId(`sent-${id}`);
    try {
      const res = await fetch(
        `/api/admin/emails?box=sent&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "ডিলিট করা যায়নি");
        return;
      }
      setSentEmails((prev) => prev.filter((e) => e.id !== id));
      toast.success("পাঠানো ইমেইল লগ মুছে ফেলা হয়েছে");
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteAllInBox = async () => {
    if (!deleteAllConfirmBox) return;
    setDeletingAll(true);
    try {
      if (deleteAllConfirmBox === "inquiries") {
        const res = await fetch("/api/admin/inquiries?all=true", {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok || !data?.success) {
          toast.error(data?.error || "সব মুছে ফেলা যায়নি");
          return;
        }
        setInquiries([]);
        onCountChange?.(0);
        toast.success(data.message || "সকল ওয়েবসাইট ইনকোয়ারি মুছে ফেলা হয়েছে");
      } else if (deleteAllConfirmBox === "inbox") {
        const res = await fetch("/api/admin/emails?box=inbox&all=true", {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok || !data?.success) {
          toast.error(data?.error || "সব ইনবক্স ইমেইল ডিলিট করা যায়নি");
          return;
        }
        setInboxEmails([]);
        toast.success(data.message || "Shikkha Nova ইনবক্স ইমেইল ডিলিট হয়েছে");
      } else if (deleteAllConfirmBox === "sent") {
        const res = await fetch("/api/admin/emails?box=sent&all=true", {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok || !data?.success) {
          toast.error(data?.error || "সব পাঠানো ইমেইল ডিলিট করা যায়নি");
          return;
        }
        setSentEmails([]);
        toast.success(data.message || "সব পাঠানো ইমেইল মুছে ফেলা হয়েছে");
      }
      setDeleteAllConfirmBox(null);
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setDeletingAll(false);
    }
  };

  const handleStatusChange = async (
    id: string,
    status: ContactInquiry["status"]
  ) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "আপডেট করা যায়নি");
        return;
      }
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? data.inquiry : item))
      );
      onCountChange?.(Number(data.newCount || 0));
      toast.success(data.message || "স্ট্যাটাস আপডেট হয়েছে");
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setBusyId(null);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: replyTarget.id,
          status: "REPLIED",
          replyMessage: replyText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "উত্তর পাঠানো যায়নি");
        return;
      }
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === replyTarget.id ? data.inquiry : item
        )
      );
      onCountChange?.(Number(data.newCount || 0));
      toast.success("উত্তর সফলভাবে ইমেইলে পাঠানো হয়েছে!");
      setReplyTarget(null);
      setReplyText("");
    } catch {
      toast.error("উত্তর পাঠাতে সমস্যা হয়েছে");
    } finally {
      setSendingReply(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(
        `/api/admin/inquiries?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "মুছে ফেলা যায়নি");
        return;
      }
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      onCountChange?.(Number(data.newCount || 0));
      toast.success("বার্তাটি মুছে ফেলা হয়েছে");
      setDeleteTarget(null);
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setBusyId(null);
    }
  };

  const counts = useMemo(() => {
    return {
      total: inquiries.length,
      NEW: inquiries.filter((i) => i.status === "NEW").length,
      REPLIED: inquiries.filter((i) => i.status === "REPLIED").length,
      RESOLVED: inquiries.filter((i) => i.status === "RESOLVED").length,
    };
  }, [inquiries]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.phone || "").toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.reasonLabel.toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, searchQuery]);

  const filteredInbox = useMemo(() => {
    const q = emailSearch.trim().toLowerCase();
    if (!q) return inboxEmails;
    return inboxEmails.filter(
      (e) =>
        e.subject.toLowerCase().includes(q) ||
        e.fromEmail.toLowerCase().includes(q) ||
        e.fromName.toLowerCase().includes(q) ||
        e.textBody.toLowerCase().includes(q)
    );
  }, [inboxEmails, emailSearch]);

  const filteredSent = useMemo(() => {
    const q = emailSearch.trim().toLowerCase();
    if (!q) return sentEmails;
    return sentEmails.filter(
      (e) =>
        e.subject.toLowerCase().includes(q) ||
        e.to.toLowerCase().includes(q) ||
        e.textPreview.toLowerCase().includes(q)
    );
  }, [sentEmails, emailSearch]);

  return (
    <div className="space-y-5">
      {/* Top Sub-Tabs: Website Inquiries | Shikkha Nova Inbox | Sent Emails */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap items-center gap-2 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveBox("inquiries")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            activeBox === "inquiries"
              ? "bg-[#0A1E3C] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <FaEnvelope className="w-3.5 h-3.5" />
          <span>ওয়েবসাইট ইনকোয়ারি ({counts.total})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveBox("inbox")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            activeBox === "inbox"
              ? "bg-[#0d6efd] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <FaInbox className="w-3.5 h-3.5" />
          <span>
            ইমেইল ইনবক্স (Shikkha Nova)
            {inboxEmails.length > 0 ? ` (${inboxEmails.length})` : ""}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveBox("sent")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            activeBox === "sent"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <FaPaperPlane className="w-3.5 h-3.5" />
          <span>
            পাঠানো ইমেইল (Sent)
            {sentEmails.length > 0 ? ` (${sentEmails.length})` : ""}
          </span>
        </button>
      </div>

      {activeBox === "inquiries" && (
        <>
          {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500">মোট ইনকোয়ারি</p>
          <p className="text-2xl font-black text-[#0A1E3C] mt-1">
            {counts.total}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-rose-200 p-4 shadow-2xs">
          <p className="text-[11px] font-bold text-rose-700">নতুন (অপঠিত)</p>
          <p className="text-2xl font-black text-rose-600 mt-1">{counts.NEW}</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-200 p-4 shadow-2xs">
          <p className="text-[11px] font-bold text-[#0d6efd]">উত্তর প্রদত্ত</p>
          <p className="text-2xl font-black text-[#0d6efd] mt-1">
            {counts.REPLIED}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-200 p-4 shadow-2xs">
          <p className="text-[11px] font-bold text-emerald-700">সমাধান হয়েছে</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {counts.RESOLVED}
          </p>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="নাম, ইমেইল, রেফারেন্স ID বা বার্তা খুঁজুন..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0d6efd] focus:bg-white transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL", label: "সবগুলো" },
            { id: "NEW", label: `নতুন (${counts.NEW})` },
            { id: "REPLIED", label: "উত্তর দেওয়া" },
            { id: "RESOLVED", label: "সমাধান" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-[#0A1E3C] text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={fetchInquiries}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            <FaRotateRight
              className={`w-3 h-3 ${loading ? "animate-spin" : ""}`}
            />
            <span>রিফ্রেশ</span>
          </button>

          {inquiries.length > 0 && (
            <button
              type="button"
              onClick={() => setDeleteAllConfirmBox("inquiries")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition cursor-pointer"
            >
              <FaTrashCan className="w-3 h-3" />
              <span>সব ডিলিট (১ ক্লিক)</span>
            </button>
          )}
        </div>
      </div>

      {/* Inquiries List */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
          <FaClock className="w-7 h-7 text-[#0d6efd] animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500">
            ইনকোয়ারি ও যোগাযোগ বার্তা লোড হচ্ছে...
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
          <FaEnvelope className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-black text-slate-700">
            কোনো ইনকোয়ারি বার্তা পাওয়া যায়নি
          </p>
          <p className="text-xs text-slate-500">
            হোমপেজ বা Contact Us ফর্ম থেকে কেউ বার্তা পাঠালে এখানে দেখাবে।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((item) => {
            const statusMeta =
              STATUS_BADGES[item.status] || STATUS_BADGES.NEW;
            const isTeacher = item.userType === "teacher_institute";
            const isBusy = busyId === item.id;

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-2xs transition space-y-3 ${
                  item.status === "NEW"
                    ? "border-rose-200 bg-rose-50/15"
                    : "border-slate-200"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {item.id}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${statusMeta.cls}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          isTeacher
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-sky-50 text-sky-800 border-sky-200"
                        }`}
                      >
                        {isTeacher ? (
                          <>
                            <FaChalkboardUser className="w-2.5 h-2.5" /> শিক্ষক /
                            প্রতিষ্ঠান
                          </>
                        ) : (
                          <>
                            <FaUserGraduate className="w-2.5 h-2.5" /> শিক্ষার্থী /
                            অভিভাবক
                          </>
                        )}
                      </span>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {item.reasonLabel}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {new Date(item.createdAt).toLocaleString("bn-BD", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-black text-[#0A1E3C]">
                      {item.subject}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="font-bold text-slate-800">
                        প্রেরক: {item.name}
                      </span>
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[#0d6efd] hover:underline"
                      >
                        <FaEnvelope className="w-3 h-3" />
                        {item.email}
                      </a>
                      {item.phone && (
                        <a
                          href={`tel:${item.phone}`}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 hover:underline"
                        >
                          <FaPhone className="w-3 h-3" />
                          {item.phone}
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTarget(item);
                        setReplyText(item.adminReply || "");
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-bold transition cursor-pointer shadow-2xs"
                    >
                      <FaReply className="w-3 h-3" />
                      <span>ইমেইলে উত্তর দিন</span>
                    </button>

                    {item.status !== "RESOLVED" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(item.id, "RESOLVED")}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 text-xs font-bold transition cursor-pointer disabled:opacity-60"
                      >
                        <FaCircleCheck className="w-3 h-3" />
                        <span>সমাধান</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setDeleteTarget(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-bold transition cursor-pointer disabled:opacity-60"
                      title="মুছে ফেলুন"
                    >
                      <FaTrashCan className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Message Box */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {item.message}
                </div>

                {/* Existing Admin Reply Preview */}
                {item.adminReply && (
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700 space-y-1">
                    <p className="font-black text-[#0d6efd] text-[11px]">
                      আপনার প্রদত্ত উত্তর:
                    </p>
                    <p className="whitespace-pre-line">{item.adminReply}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
        </>
      )}

      {/* ==================== INBOX TAB (SHIKKHA NOVA ONLY) ==================== */}
      {activeBox === "inbox" && (
        <div className="space-y-4">
          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-[#0A1E3C]">
                Shikkha Nova সম্পর্কিত ইনবক্স ইমেইল{" "}
                {inboxMeta.gmailUser ? `(${inboxMeta.gmailUser})` : ""}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                আপনার ব্যক্তিগত ইমেইল বাদ দিয়ে শুধুমাত্র Shikkha Nova কীওয়ার্ড, নিবন্ধিত ইউজার ও ইনকোয়ারির উত্তরগুলোই এখানে দেখানো হচ্ছে
                {inboxMeta.scannedCount
                  ? ` (সর্বশেষ ${inboxMeta.scannedCount}টি ইমেইল স্ক্যান করা হয়েছে)`
                  : ""}
                ।
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={fetchInboxEmails}
                disabled={inboxLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaRotateRight
                  className={`w-3 h-3 ${inboxLoading ? "animate-spin" : ""}`}
                />
                <span>ইনবক্স রিফ্রেশ</span>
              </button>
              {inboxEmails.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeleteAllConfirmBox("inbox")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
                >
                  <FaTrashCan className="w-3 h-3" />
                  <span>সব ইনবক্স ডিলিট (১ ক্লিক)</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs">
            <div className="relative max-w-md">
              <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={emailSearch}
                onChange={(e) => setEmailSearch(e.target.value)}
                placeholder="প্রেরক, বিষয় বা বার্তা খুঁজুন..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0d6efd] focus:bg-white"
              />
            </div>
          </div>

          {inboxLoading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
              <FaClock className="w-7 h-7 text-[#0d6efd] animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                Gmail থেকে Shikkha Nova ইমেইল লোড হচ্ছে...
              </p>
            </div>
          ) : inboxError ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-2">
              <p className="text-sm font-black text-rose-800">{inboxError}</p>
              <p className="text-xs text-rose-700">
                Gmail-এ IMAP চালু আছে এবং .env ফাইলে GMAIL_USER ও GMAIL_PASS (App Password) সঠিক আছে কিনা যাচাই করুন।
              </p>
            </div>
          ) : filteredInbox.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <FaInbox className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-700">
                Shikkha Nova সম্পর্কিত কোনো ইনবক্স ইমেইল পাওয়া যায়নি
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredInbox.map((mail) => {
                const isExpanded = expandedInboxUid === mail.uid;
                return (
                  <div
                    key={mail.uid}
                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-[#0d6efd] border border-blue-200">
                            {mail.matchReason}
                          </span>
                          {!mail.seen && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700">
                              অপঠিত
                            </span>
                          )}
                          <span className="text-[11px] text-slate-500 font-semibold">
                            {new Date(mail.date).toLocaleString("bn-BD")}
                          </span>
                        </div>
                        <h4 className="text-sm font-black text-[#0A1E3C]">
                          {mail.subject}
                        </h4>
                        <p className="text-xs text-slate-600 font-semibold">
                          প্রেরক: <strong className="text-slate-800">{mail.fromName}</strong> ({mail.fromEmail})
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedInboxUid(isExpanded ? null : mail.uid)
                          }
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          {isExpanded ? "সংক্ষেপ দেখুন" : "পুরো ইমেইল পড়ুন"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setInboxReplyTarget(mail);
                            setInboxReplyText("");
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-bold cursor-pointer"
                        >
                          <FaReply className="w-3 h-3" />
                          <span>উত্তর দিন</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === `inbox-${mail.uid}`}
                          onClick={() => handleDeleteInboxEmail(mail.uid)}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer disabled:opacity-50"
                          title="ডিলিট করুন"
                        >
                          <FaTrashCan className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                      {isExpanded ? mail.textBody || mail.snippet : mail.snippet || "(খালি বার্তা)"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== SENT EMAILS TAB ==================== */}
      {activeBox === "sent" && (
        <div className="space-y-4">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-emerald-950">
                Shikkha Nova থেকে পাঠানো ইমেইলসমূহ (Sent Log)
              </p>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                শুধুমাত্র এই ওয়েবসাইট থেকে পাঠানো ইমেইলগুলো (ইনকোয়ারি রিপ্লাই, OTP/2FA, রসিদ, কুইজ/PDF নোটিফিকেশন) এখানে সংরক্ষিত থাকে।
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={fetchSentEmails}
                disabled={sentLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaRotateRight
                  className={`w-3 h-3 ${sentLoading ? "animate-spin" : ""}`}
                />
                <span>রিফ্রেশ</span>
              </button>
              {sentEmails.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeleteAllConfirmBox("sent")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
                >
                  <FaTrashCan className="w-3 h-3" />
                  <span>সব পাঠানো ইমেইল ডিলিট (১ ক্লিক)</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs">
            <div className="relative max-w-md">
              <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={emailSearch}
                onChange={(e) => setEmailSearch(e.target.value)}
                placeholder="প্রাপক বা বিষয় খুঁজুন..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0d6efd] focus:bg-white"
              />
            </div>
          </div>

          {sentLoading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
              <FaClock className="w-7 h-7 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                পাঠানো ইমেইল লোড হচ্ছে...
              </p>
            </div>
          ) : filteredSent.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <FaPaperPlane className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-700">
                এখনো কোনো পাঠানো ইমেইল রেকর্ড নেই
              </p>
              <p className="text-xs text-slate-500">
                সিস্টেম থেকে নতুন কোনো ইমেইল পাঠানো হলে স্বয়ংক্রিয়ভাবে এখানে জমা হবে।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSent.map((mail) => (
                <div
                  key={mail.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          mail.status === "sent"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {mail.status === "sent" ? "সফলভাবে পাঠানো হয়েছে" : "ব্যর্থ"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                        {mail.provider}
                      </span>
                      <span className="text-[11px] text-slate-500 font-semibold">
                        {new Date(mail.createdAt).toLocaleString("bn-BD")}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-[#0A1E3C]">
                      {mail.subject}
                    </h4>
                    <p className="text-xs text-slate-600 font-semibold">
                      প্রাপক: <strong className="text-slate-800">{mail.to}</strong>
                    </p>
                    {mail.textPreview && (
                      <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                        {mail.textPreview}
                      </p>
                    )}
                    {mail.error && (
                      <p className="text-[11px] text-rose-600 font-bold">
                        ত্রুটি: {mail.error}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={busyId === `sent-${mail.id}`}
                    onClick={() => handleDeleteSentEmail(mail.id)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer self-start disabled:opacity-50"
                    title="ডিলিট করুন"
                  >
                    <FaTrashCan className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Inbox Email Reply Modal */}
      {inboxReplyTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInboxReplyTarget(null)}
        >
          <form
            onSubmit={handleSendInboxReply}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-base font-black text-[#0A1E3C]">
                  ইনবক্স ইমেইলের উত্তর পাঠান
                </h4>
                <p className="text-xs text-slate-500">
                  প্রাপক: {inboxReplyTarget.fromName} ({inboxReplyTarget.fromEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInboxReplyTarget(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 max-h-28 overflow-y-auto">
              <strong className="text-slate-800">বিষয়:</strong>{" "}
              {inboxReplyTarget.subject}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                আপনার উত্তর *
              </label>
              <textarea
                rows={5}
                required
                value={inboxReplyText}
                onChange={(e) => setInboxReplyText(e.target.value)}
                placeholder="আপনার উত্তর লিখুন..."
                className="w-full p-3 rounded-xl border border-slate-300 bg-white focus:border-[#0d6efd] focus:outline-none text-sm resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setInboxReplyTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={sendingReply || !inboxReplyText.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <FaPaperPlane className="w-3 h-3" />
                <span>{sendingReply ? "পাঠানো হচ্ছে..." : "উত্তর পাঠান"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 1-Click Delete All Confirm Modal */}
      {deleteAllConfirmBox && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteAllConfirmBox(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-base font-black text-rose-700">
              সবগুলো এক ক্লিকে মুছে ফেলবেন?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {deleteAllConfirmBox === "inquiries"
                ? "সব ওয়েবসাইট ইনকোয়ারি বার্তা স্থায়ীভাবে মুছে যাবে।"
                : deleteAllConfirmBox === "inbox"
                  ? "ইনবক্সে থাকা শুধুমাত্র Shikkha Nova সম্পর্কিত সব ইমেইল Gmail Trash-এ পাঠানো হবে। আপনার ব্যক্তিগত ইমেইল অক্ষত থাকবে।"
                  : "সিস্টেমে সংরক্ষিত সব পাঠানো ইমেইল (Sent Log) স্থায়ীভাবে মুছে যাবে।"}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteAllConfirmBox(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                না, থাকুক
              </button>
              <button
                type="button"
                disabled={deletingAll}
                onClick={handleDeleteAllInBox}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {deletingAll ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, সব মুছুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email Reply Modal */}
      {replyTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setReplyTarget(null)}
        >
          <form
            onSubmit={handleSendReply}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-base font-black text-[#0A1E3C]">
                  ইমেইলে উত্তর পাঠান
                </h4>
                <p className="text-xs text-slate-500">
                  প্রাপক: {replyTarget.name} ({replyTarget.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 max-h-28 overflow-y-auto">
              <strong className="text-slate-800">মূল বার্তা:</strong>{" "}
              {replyTarget.message}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                আপনার উত্তর *
              </label>
              <textarea
                rows={5}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="প্রিয় শিক্ষার্থী/শিক্ষক, আপনার বার্তার জন্য ধন্যবাদ..."
                className="w-full p-3 rounded-xl border border-slate-300 bg-white focus:border-[#0d6efd] focus:outline-none text-sm resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={sendingReply || !replyText.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <FaPaperPlane className="w-3 h-3" />
                <span>{sendingReply ? "পাঠানো হচ্ছে..." : "উত্তর পাঠান"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
        </>
      )}

      {/* ==================== INBOX TAB (SHIKKHA NOVA ONLY) ==================== */}
      {activeBox === "inbox" && (
        <div className="space-y-4">
          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-[#0A1E3C]">
                Shikkha Nova সম্পর্কিত ইনবক্স ইমেইল{" "}
                {inboxMeta.gmailUser ? `(${inboxMeta.gmailUser})` : ""}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                আপনার ব্যক্তিগত ইমেইল বাদ দিয়ে শুধুমাত্র Shikkha Nova কীওয়ার্ড, নিবন্ধিত ইউজার ও ইনকোয়ারির উত্তরগুলোই এখানে দেখানো হচ্ছে
                {inboxMeta.scannedCount
                  ? ` (সর্বশেষ ${inboxMeta.scannedCount}টি ইমেইল স্ক্যান করা হয়েছে)`
                  : ""}
                ।
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={fetchInboxEmails}
                disabled={inboxLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaRotateRight
                  className={`w-3 h-3 ${inboxLoading ? "animate-spin" : ""}`}
                />
                <span>ইনবক্স রিফ্রেশ</span>
              </button>
              {inboxEmails.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeleteAllConfirmBox("inbox")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
                >
                  <FaTrashCan className="w-3 h-3" />
                  <span>সব ইনবক্স ডিলিট (১ ক্লিক)</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs">
            <div className="relative max-w-md">
              <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={emailSearch}
                onChange={(e) => setEmailSearch(e.target.value)}
                placeholder="প্রেরক, বিষয় বা বার্তা খুঁজুন..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0d6efd] focus:bg-white"
              />
            </div>
          </div>

          {inboxLoading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
              <FaClock className="w-7 h-7 text-[#0d6efd] animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                Gmail থেকে Shikkha Nova ইমেইল লোড হচ্ছে...
              </p>
            </div>
          ) : inboxError ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-2">
              <p className="text-sm font-black text-rose-800">{inboxError}</p>
              <p className="text-xs text-rose-700">
                Gmail-এ IMAP চালু আছে এবং .env ফাইলে GMAIL_USER ও GMAIL_PASS (App Password) সঠিক আছে কিনা যাচাই করুন।
              </p>
            </div>
          ) : filteredInbox.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <FaInbox className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-700">
                Shikkha Nova সম্পর্কিত কোনো ইনবক্স ইমেইল পাওয়া যায়নি
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredInbox.map((mail) => {
                const isExpanded = expandedInboxUid === mail.uid;
                return (
                  <div
                    key={mail.uid}
                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-[#0d6efd] border border-blue-200">
                            {mail.matchReason}
                          </span>
                          {!mail.seen && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700">
                              অপঠিত
                            </span>
                          )}
                          <span className="text-[11px] text-slate-500 font-semibold">
                            {new Date(mail.date).toLocaleString("bn-BD")}
                          </span>
                        </div>
                        <h4 className="text-sm font-black text-[#0A1E3C]">
                          {mail.subject}
                        </h4>
                        <p className="text-xs text-slate-600 font-semibold">
                          প্রেরক: <strong className="text-slate-800">{mail.fromName}</strong> ({mail.fromEmail})
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedInboxUid(isExpanded ? null : mail.uid)
                          }
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          {isExpanded ? "সংক্ষেপ দেখুন" : "পুরো ইমেইল পড়ুন"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setInboxReplyTarget(mail);
                            setInboxReplyText("");
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-bold cursor-pointer"
                        >
                          <FaReply className="w-3 h-3" />
                          <span>উত্তর দিন</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === `inbox-${mail.uid}`}
                          onClick={() => handleDeleteInboxEmail(mail.uid)}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer disabled:opacity-50"
                          title="ডিলিট করুন"
                        >
                          <FaTrashCan className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                      {isExpanded ? mail.textBody || mail.snippet : mail.snippet || "(খালি বার্তা)"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== SENT EMAILS TAB ==================== */}
      {activeBox === "sent" && (
        <div className="space-y-4">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-emerald-950">
                Shikkha Nova থেকে পাঠানো ইমেইলসমূহ (Sent Log)
              </p>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                শুধুমাত্র এই ওয়েবসাইট থেকে পাঠানো ইমেইলগুলো (ইনকোয়ারি রিপ্লাই, OTP/2FA, রসিদ, কুইজ/PDF নোটিফিকেশন) এখানে সংরক্ষিত থাকে।
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={fetchSentEmails}
                disabled={sentLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaRotateRight
                  className={`w-3 h-3 ${sentLoading ? "animate-spin" : ""}`}
                />
                <span>রিফ্রেশ</span>
              </button>
              {sentEmails.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeleteAllConfirmBox("sent")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
                >
                  <FaTrashCan className="w-3 h-3" />
                  <span>সব পাঠানো ইমেইল ডিলিট (১ ক্লিক)</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs">
            <div className="relative max-w-md">
              <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={emailSearch}
                onChange={(e) => setEmailSearch(e.target.value)}
                placeholder="প্রাপক বা বিষয় খুঁজুন..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0d6efd] focus:bg-white"
              />
            </div>
          </div>

          {sentLoading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
              <FaClock className="w-7 h-7 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                পাঠানো ইমেইল লোড হচ্ছে...
              </p>
            </div>
          ) : filteredSent.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <FaPaperPlane className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-700">
                এখনো কোনো পাঠানো ইমেইল রেকর্ড নেই
              </p>
              <p className="text-xs text-slate-500">
                সিস্টেম থেকে নতুন কোনো ইমেইল পাঠানো হলে স্বয়ংক্রিয়ভাবে এখানে জমা হবে।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSent.map((mail) => (
                <div
                  key={mail.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          mail.status === "sent"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {mail.status === "sent" ? "সফলভাবে পাঠানো হয়েছে" : "ব্যর্থ"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                        {mail.provider}
                      </span>
                      <span className="text-[11px] text-slate-500 font-semibold">
                        {new Date(mail.createdAt).toLocaleString("bn-BD")}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-[#0A1E3C]">
                      {mail.subject}
                    </h4>
                    <p className="text-xs text-slate-600 font-semibold">
                      প্রাপক: <strong className="text-slate-800">{mail.to}</strong>
                    </p>
                    {mail.textPreview && (
                      <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                        {mail.textPreview}
                      </p>
                    )}
                    {mail.error && (
                      <p className="text-[11px] text-rose-600 font-bold">
                        ত্রুটি: {mail.error}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={busyId === `sent-${mail.id}`}
                    onClick={() => handleDeleteSentEmail(mail.id)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer self-start disabled:opacity-50"
                    title="ডিলিট করুন"
                  >
                    <FaTrashCan className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Inbox Email Reply Modal */}
      {inboxReplyTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInboxReplyTarget(null)}
        >
          <form
            onSubmit={handleSendInboxReply}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-base font-black text-[#0A1E3C]">
                  ইনবক্স ইমেইলের উত্তর পাঠান
                </h4>
                <p className="text-xs text-slate-500">
                  প্রাপক: {inboxReplyTarget.fromName} ({inboxReplyTarget.fromEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInboxReplyTarget(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 max-h-28 overflow-y-auto">
              <strong className="text-slate-800">বিষয়:</strong>{" "}
              {inboxReplyTarget.subject}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                আপনার উত্তর *
              </label>
              <textarea
                rows={5}
                required
                value={inboxReplyText}
                onChange={(e) => setInboxReplyText(e.target.value)}
                placeholder="আপনার উত্তর লিখুন..."
                className="w-full p-3 rounded-xl border border-slate-300 bg-white focus:border-[#0d6efd] focus:outline-none text-sm resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setInboxReplyTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={sendingReply || !inboxReplyText.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <FaPaperPlane className="w-3 h-3" />
                <span>{sendingReply ? "পাঠানো হচ্ছে..." : "উত্তর পাঠান"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 1-Click Delete All Confirm Modal */}
      {deleteAllConfirmBox && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteAllConfirmBox(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-base font-black text-rose-700">
              সবগুলো এক ক্লিকে মুছে ফেলবেন?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {deleteAllConfirmBox === "inquiries"
                ? "সব ওয়েবসাইট ইনকোয়ারি বার্তা স্থায়ীভাবে মুছে যাবে।"
                : deleteAllConfirmBox === "inbox"
                  ? "ইনবক্সে থাকা শুধুমাত্র Shikkha Nova সম্পর্কিত সব ইমেইল Gmail Trash-এ পাঠানো হবে। আপনার ব্যক্তিগত ইমেইল অক্ষত থাকবে।"
                  : "সিস্টেমে সংরক্ষিত সব পাঠানো ইমেইল (Sent Log) স্থায়ীভাবে মুছে যাবে।"}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteAllConfirmBox(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                না, থাকুক
              </button>
              <button
                type="button"
                disabled={deletingAll}
                onClick={handleDeleteAllInBox}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {deletingAll ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, সব মুছুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirm Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-base font-black text-[#0A1E3C]">
              বার্তাটি মুছে ফেলবেন?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>{deleteTarget.name}</strong>-এর ইনকোয়ারি ({deleteTarget.id})
              স্থায়ীভাবে মুছে যাবে।
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                না, থাকুক
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget.id}
                onClick={() => handleDelete(deleteTarget.id)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                হ্যাঁ, মুছুন
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}

      {/* ==================== INBOX TAB (SHIKKHA NOVA ONLY) ==================== */}
      {activeBox === "inbox" && (
        <div className="space-y-4">
          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-[#0A1E3C]">
                Shikkha Nova সম্পর্কিত ইনবক্স ইমেইল{" "}
                {inboxMeta.gmailUser ? `(${inboxMeta.gmailUser})` : ""}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                আপনার ব্যক্তিগত ইমেইল বাদ দিয়ে শুধুমাত্র Shikkha Nova কীওয়ার্ড, নিবন্ধিত ইউজার ও ইনকোয়ারির উত্তরগুলোই এখানে দেখানো হচ্ছে
                {inboxMeta.scannedCount
                  ? ` (সর্বশেষ ${inboxMeta.scannedCount}টি ইমেইল স্ক্যান করা হয়েছে)`
                  : ""}
                ।
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={fetchInboxEmails}
                disabled={inboxLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaRotateRight
                  className={`w-3 h-3 ${inboxLoading ? "animate-spin" : ""}`}
                />
                <span>ইনবক্স রিফ্রেশ</span>
              </button>
              {inboxEmails.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeleteAllConfirmBox("inbox")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
                >
                  <FaTrashCan className="w-3 h-3" />
                  <span>সব ইনবক্স ডিলিট (১ ক্লিক)</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs">
            <div className="relative max-w-md">
              <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={emailSearch}
                onChange={(e) => setEmailSearch(e.target.value)}
                placeholder="প্রেরক, বিষয় বা বার্তা খুঁজুন..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0d6efd] focus:bg-white"
              />
            </div>
          </div>

          {inboxLoading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
              <FaClock className="w-7 h-7 text-[#0d6efd] animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                Gmail থেকে Shikkha Nova ইমেইল লোড হচ্ছে...
              </p>
            </div>
          ) : inboxError ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-2">
              <p className="text-sm font-black text-rose-800">{inboxError}</p>
              <p className="text-xs text-rose-700">
                Gmail-এ IMAP চালু আছে এবং .env ফাইলে GMAIL_USER ও GMAIL_PASS (App Password) সঠিক আছে কিনা যাচাই করুন।
              </p>
            </div>
          ) : filteredInbox.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <FaInbox className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-700">
                Shikkha Nova সম্পর্কিত কোনো ইনবক্স ইমেইল পাওয়া যায়নি
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredInbox.map((mail) => {
                const isExpanded = expandedInboxUid === mail.uid;
                return (
                  <div
                    key={mail.uid}
                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-[#0d6efd] border border-blue-200">
                            {mail.matchReason}
                          </span>
                          {!mail.seen && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700">
                              অপঠিত
                            </span>
                          )}
                          <span className="text-[11px] text-slate-500 font-semibold">
                            {new Date(mail.date).toLocaleString("bn-BD")}
                          </span>
                        </div>
                        <h4 className="text-sm font-black text-[#0A1E3C]">
                          {mail.subject}
                        </h4>
                        <p className="text-xs text-slate-600 font-semibold">
                          প্রেরক: <strong className="text-slate-800">{mail.fromName}</strong> ({mail.fromEmail})
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedInboxUid(isExpanded ? null : mail.uid)
                          }
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          {isExpanded ? "সংক্ষেপ দেখুন" : "পুরো ইমেইল পড়ুন"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setInboxReplyTarget(mail);
                            setInboxReplyText("");
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-bold cursor-pointer"
                        >
                          <FaReply className="w-3 h-3" />
                          <span>উত্তর দিন</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === `inbox-${mail.uid}`}
                          onClick={() => handleDeleteInboxEmail(mail.uid)}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer disabled:opacity-50"
                          title="ডিলিট করুন"
                        >
                          <FaTrashCan className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                      {isExpanded ? mail.textBody || mail.snippet : mail.snippet || "(খালি বার্তা)"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== SENT EMAILS TAB ==================== */}
      {activeBox === "sent" && (
        <div className="space-y-4">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-emerald-950">
                Shikkha Nova থেকে পাঠানো ইমেইলসমূহ (Sent Log)
              </p>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                শুধুমাত্র এই ওয়েবসাইট থেকে পাঠানো ইমেইলগুলো (ইনকোয়ারি রিপ্লাই, OTP/2FA, রসিদ, কুইজ/PDF নোটিফিকেশন) এখানে সংরক্ষিত থাকে।
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={fetchSentEmails}
                disabled={sentLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <FaRotateRight
                  className={`w-3 h-3 ${sentLoading ? "animate-spin" : ""}`}
                />
                <span>রিফ্রেশ</span>
              </button>
              {sentEmails.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeleteAllConfirmBox("sent")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
                >
                  <FaTrashCan className="w-3 h-3" />
                  <span>সব পাঠানো ইমেইল ডিলিট (১ ক্লিক)</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs">
            <div className="relative max-w-md">
              <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={emailSearch}
                onChange={(e) => setEmailSearch(e.target.value)}
                placeholder="প্রাপক বা বিষয় খুঁজুন..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0d6efd] focus:bg-white"
              />
            </div>
          </div>

          {sentLoading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
              <FaClock className="w-7 h-7 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                পাঠানো ইমেইল লোড হচ্ছে...
              </p>
            </div>
          ) : filteredSent.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <FaPaperPlane className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-700">
                এখনো কোনো পাঠানো ইমেইল রেকর্ড নেই
              </p>
              <p className="text-xs text-slate-500">
                সিস্টেম থেকে নতুন কোনো ইমেইল পাঠানো হলে স্বয়ংক্রিয়ভাবে এখানে জমা হবে।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSent.map((mail) => (
                <div
                  key={mail.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          mail.status === "sent"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {mail.status === "sent" ? "সফলভাবে পাঠানো হয়েছে" : "ব্যর্থ"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                        {mail.provider}
                      </span>
                      <span className="text-[11px] text-slate-500 font-semibold">
                        {new Date(mail.createdAt).toLocaleString("bn-BD")}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-[#0A1E3C]">
                      {mail.subject}
                    </h4>
                    <p className="text-xs text-slate-600 font-semibold">
                      প্রাপক: <strong className="text-slate-800">{mail.to}</strong>
                    </p>
                    {mail.textPreview && (
                      <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                        {mail.textPreview}
                      </p>
                    )}
                    {mail.error && (
                      <p className="text-[11px] text-rose-600 font-bold">
                        ত্রুটি: {mail.error}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={busyId === `sent-${mail.id}`}
                    onClick={() => handleDeleteSentEmail(mail.id)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer self-start disabled:opacity-50"
                    title="ডিলিট করুন"
                  >
                    <FaTrashCan className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Inbox Email Reply Modal */}
      {inboxReplyTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInboxReplyTarget(null)}
        >
          <form
            onSubmit={handleSendInboxReply}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-base font-black text-[#0A1E3C]">
                  ইনবক্স ইমেইলের উত্তর পাঠান
                </h4>
                <p className="text-xs text-slate-500">
                  প্রাপক: {inboxReplyTarget.fromName} ({inboxReplyTarget.fromEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInboxReplyTarget(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <FaXmark className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 max-h-28 overflow-y-auto">
              <strong className="text-slate-800">বিষয়:</strong>{" "}
              {inboxReplyTarget.subject}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                আপনার উত্তর *
              </label>
              <textarea
                rows={5}
                required
                value={inboxReplyText}
                onChange={(e) => setInboxReplyText(e.target.value)}
                placeholder="আপনার উত্তর লিখুন..."
                className="w-full p-3 rounded-xl border border-slate-300 bg-white focus:border-[#0d6efd] focus:outline-none text-sm resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setInboxReplyTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={sendingReply || !inboxReplyText.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <FaPaperPlane className="w-3 h-3" />
                <span>{sendingReply ? "পাঠানো হচ্ছে..." : "উত্তর পাঠান"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 1-Click Delete All Confirm Modal */}
      {deleteAllConfirmBox && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteAllConfirmBox(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-base font-black text-rose-700">
              সবগুলো এক ক্লিকে মুছে ফেলবেন?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {deleteAllConfirmBox === "inquiries"
                ? "সব ওয়েবসাইট ইনকোয়ারি বার্তা স্থায়ীভাবে মুছে যাবে।"
                : deleteAllConfirmBox === "inbox"
                  ? "ইনবক্সে থাকা শুধুমাত্র Shikkha Nova সম্পর্কিত সব ইমেইল Gmail Trash-এ পাঠানো হবে। আপনার ব্যক্তিগত ইমেইল অক্ষত থাকবে।"
                  : "সিস্টেমে সংরক্ষিত সব পাঠানো ইমেইল (Sent Log) স্থায়ীভাবে মুছে যাবে।"}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteAllConfirmBox(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                না, থাকুক
              </button>
              <button
                type="button"
                disabled={deletingAll}
                onClick={handleDeleteAllInBox}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {deletingAll ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, সব মুছুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
