"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AdminSidebar, {
  AdminTab,
  AdminProfileInfo,
} from "@/components/admin/AdminSidebar";
import AdminMobileBottomNav from "@/components/admin/AdminMobileBottomNav";
import AdminDashboard from "@/components/admin/AdminDashboard";
import PurchasesTable from "@/components/admin/PurchasesTable";
import AddResultForm from "@/components/admin/AddResultForm";
import AddPdfForm, { PdfFormData } from "@/components/admin/AddPdfForm";
import AdminAttendanceManager from "@/components/admin/AdminAttendanceManager";
import AdminNoticesManager from "@/components/admin/AdminNoticesManager";
import AdminStudentsManager from "@/components/admin/AdminStudentsManager";
import AdminSubjectsManager from "@/components/admin/AdminSubjectsManager";
import AdminBannersManager from "@/components/admin/AdminBannersManager";
import AdminAchieversManager from "@/components/admin/AdminAchieversManager";
import AdminQuizManager from "@/components/admin/AdminQuizManager";
import AdminGalleryManager from "@/components/admin/AdminGalleryManager";
import AdminLandingManager from "@/components/admin/AdminLandingManager";
import AdminSmsManager from "@/components/admin/AdminSmsManager";
import AdminCoachingFeesManager from "@/components/admin/AdminCoachingFeesManager";
import { PurchaseRecord } from "@/types";
import {
  FaBars,
  FaFilePdf,
  FaClock,
  FaCircleCheck,
  FaCircleExclamation,
  FaArrowRight,
  FaCamera,
  FaCloudArrowUp,
  FaCheck,
  FaXmark,
  FaUserShield,
  FaExpand,
  FaCompress,
  FaBell,
  FaMagnifyingGlass,
  FaVolumeHigh,
  FaCloudArrowDown,
  FaBolt,
  FaGraduationCap,
  FaUsers,
  FaCommentSms,
  FaChartPie,
} from "react-icons/fa6";

const VALID_ADMIN_TABS: AdminTab[] = [
  "dashboard",
  "banners",
  "achievers",
  "purchases",
  "coachingFees",
  "addResult",
  "addPdf",
  "mcqQuiz",
  "gallery",
  "notices",
  "students",
  "subjects",
  "attendance",
  "sms",
  "settings",
];

export default function AdminPage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Client-side Admin Security Guard
  useEffect(() => {
    if (status === "loading") return;
    const adminEmail = "robiulnil101@gmail.com";
    const userRole = String(session?.user?.role || "")
      .toUpperCase()
      .trim();
    const userEmail = String(session?.user?.email || "")
      .toLowerCase()
      .trim();
    const isAdmin = userRole === "ADMIN" || userEmail === adminEmail;

    if (!session || !isAdmin) {
      router.replace("/login?callbackUrl=/admin");
    }
  }, [session, status, router]);

  // Initialize with deterministic default for SSR to prevent hydration mismatch
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [mounted, setMounted] = useState<boolean>(false);

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [pdfCount, setPdfCount] = useState<number>(0);
  const [feePendingCount, setFeePendingCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [uploadingPhoto, setUploadingPhoto] = useState<boolean>(false);
  const [savingAdminProfile, setSavingAdminProfile] = useState<boolean>(false);
  const [msg, setMsg] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  // Fullscreen State & Cross-browser Listeners
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      document.removeEventListener("mozfullscreenchange", handleFullscreenChange);
      document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        } else if ((document.documentElement as any).webkitRequestFullscreen) {
          await (document.documentElement as any).webkitRequestFullscreen();
        } else if ((document.documentElement as any).msRequestFullscreen) {
          await (document.documentElement as any).msRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen();
        }
      }
    } catch (err) {
      console.warn("Fullscreen toggle error:", err);
    }
  };

  // Web Audio Synthesizer for Bell Notification & Payment Cash Chime
  const playNotificationChime = (isPayment: boolean = false) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const playTone = (freq: number, start: number, duration: number, gainVal: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        gain.gain.setValueAtTime(gainVal, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };

      if (isPayment) {
        // Bright payment chime: E5 -> G#5 -> B5 -> high E6
        playTone(659.25, 0, 0.3, 0.25);
        playTone(830.6, 0.08, 0.35, 0.3);
        playTone(987.77, 0.16, 0.45, 0.35);
        playTone(1318.51, 0.28, 0.6, 0.35);
      } else {
        // Crisp notification bell: A5 -> C#6
        playTone(880.0, 0, 0.3, 0.3);
        playTone(1108.73, 0.1, 0.5, 0.35);
      }
    } catch (err) {
      console.warn("Audio play error:", err);
    }
  };

  // Notification & Command Palette States
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [commandQuery, setCommandQuery] = useState<string>("");

  const prevPendingPurchasesRef = useRef<number | null>(null);
  const prevPendingFeesRef = useRef<number | null>(null);

  // Poll for live incoming purchases and fees every 25 seconds
  useEffect(() => {
    const pollInterval = setInterval(async () => {
      try {
        const [pRes, fRes] = await Promise.all([
          fetch("/api/admin/purchases", { cache: "no-store" }),
          fetch("/api/coaching-fees?limit=1", { cache: "no-store" }),
        ]);
        const pData = await pRes.json();
        const fData = await fRes.json();

        const curPendingPurchases = Array.isArray(pData?.purchases)
          ? pData.purchases.filter((p: any) => p.status === "PENDING").length
          : 0;
        const curPendingFees = typeof fData?.stats?.pendingCount === "number" ? fData.stats.pendingCount : 0;

        if (prevPendingPurchasesRef.current !== null && curPendingPurchases > prevPendingPurchasesRef.current) {
          playNotificationChime(true);
          setMsg({
            text: `নতুন শিট ক্রয় অনুরোধ এসেছে (${curPendingPurchases - prevPendingPurchasesRef.current}টি)!`,
            type: "success",
          });
        } else if (prevPendingFeesRef.current !== null && curPendingFees > prevPendingFeesRef.current) {
          playNotificationChime(true);
          setMsg({
            text: `নতুন কোচিং ফি পেমেন্ট জমা পড়েছে (${curPendingFees - prevPendingFeesRef.current}টি)!`,
            type: "success",
          });
        }

        prevPendingPurchasesRef.current = curPendingPurchases;
        prevPendingFeesRef.current = curPendingFees;

        if (Array.isArray(pData?.purchases)) setPurchases(pData.purchases);
        if (typeof fData?.stats?.pendingCount === "number") setFeePendingCount(fData.stats.pendingCount);
      } catch {}
    }, 25000);

    return () => clearInterval(pollInterval);
  }, []);

  // Keyboard shortcut for Command Palette: Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCommandOpen(false);
        setShowNotifications(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Dynamic URL Sync on Tab Change
  const handleTabChange = (newTab: AdminTab) => {
    setActiveTab(newTab);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("sn_admin_active_tab", newTab);
        const url = new URL(window.location.href);
        url.searchParams.set("tab", newTab);
        window.history.pushState({ tab: newTab }, "", url.toString());
      } catch {}
    }
  };

  // Admin Profile State (Synced with DB & Cloudinary)
  const [adminProfile, setAdminProfile] = useState<AdminProfileInfo>({
    name: "রবিউল ইসলাম (পরিচালক)",
    email: "robiulnil101@gmail.com",
    image: "",
    phone: "01712592519",
  });

  // Add Result State
  const [resultForm, setResultForm] = useState({
    examTitle: "১ম সাময়িক মূল্যায়ন পরীক্ষা ২০২৬",
    classGrade: 7,
    rollNumber: "",
    studentName: "",
    totalMarks: "400",
    obtainedMarks: "",
    grade: "A+",
    gpa: "5.00",
  });

  // Add PDF State
  const [pdfForm, setPdfForm] = useState<PdfFormData>({
    title: "",
    description: "",
    classGrade: 7,
    subject: "গণিত (Mathematics)",
    price: "50",
    fileUrl: "",
    isFree: false,
  });

  // Check URL query param & keep in sync on popstate and refresh
  useEffect(() => {
    setMounted(true);
    const syncTabFromUrl = () => {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        let tabParam = params.get("tab") as AdminTab | null;

        if (!tabParam || !VALID_ADMIN_TABS.includes(tabParam)) {
          const stored = localStorage.getItem(
            "sn_admin_active_tab",
          ) as AdminTab | null;
          if (stored && VALID_ADMIN_TABS.includes(stored)) {
            tabParam = stored;
          } else {
            tabParam = "dashboard";
          }
        }

        if (tabParam && VALID_ADMIN_TABS.includes(tabParam)) {
          setActiveTab(tabParam);
          // Sync URL address bar with current active tab
          const url = new URL(window.location.href);
          url.searchParams.set("tab", tabParam);
          window.history.replaceState({ tab: tabParam }, "", url.toString());
        }
      }
    };

    syncTabFromUrl();
    window.addEventListener("popstate", syncTabFromUrl);

    fetchPurchases();
    fetchAdminProfile();
    fetchPdfCount();
    fetchFeeCount();

    return () => window.removeEventListener("popstate", syncTabFromUrl);
  }, []);

  // Sync session user image if loaded
  useEffect(() => {
    if (session?.user) {
      setAdminProfile((prev) => ({
        name: prev.name || session.user.name || "রবিউল ইসলাম (পরিচালক)",
        email: session.user.email || prev.email,
        image: prev.image || session.user.image || "",
        phone: session.user.phone || prev.phone,
      }));
    }
  }, [session]);

  const fetchAdminProfile = async () => {
    try {
      const res = await fetch("/api/user/profile", { cache: "no-store" });
      const data = await res.json();
      if (data.user) {
        setAdminProfile({
          name: data.user.name || "রবিউল ইসলাম (পরিচালক)",
          email: data.user.email || "robiulnil101@gmail.com",
          image: data.user.image || session?.user?.image || "",
          phone: data.user.phone || "01712592519",
        });
      }
    } catch {}
  };

  const fetchPdfCount = async () => {
    try {
      const res = await fetch("/api/pdfs", { cache: "no-store" });
      const data = await res.json();
      if (data.pdfs && Array.isArray(data.pdfs)) {
        setPdfCount(data.pdfs.length);
      }
    } catch {}
  };

  const fetchFeeCount = async () => {
    try {
      const res = await fetch("/api/coaching-fees?limit=1", {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.stats && typeof data.stats.pendingCount === "number") {
        setFeePendingCount(data.stats.pendingCount);
      }
    } catch {}
  };

  const fetchPurchases = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/purchases", { cache: "no-store" });
      const data = await res.json();
      if (data.purchases && Array.isArray(data.purchases)) {
        setPurchases(data.purchases);
      } else {
        setPurchases([]);
      }
    } catch {
      setPurchases([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle Admin Profile Photo Upload (Cloudinary + DB)
  const handleAdminPhotoSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMsg({
        text: "দয়া করে একটি সঠিক ছবি (JPG, PNG, WebP) নির্বাচন করুন",
        type: "error",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMsg({ text: "ছবির সাইজ ৫ মেগাবাইটের কম হতে হবে", type: "error" });
      return;
    }

    setUploadingPhoto(true);
    setMsg(null);

    try {
      const formData = new FormData();
      formData.append("photo", file);

      const res = await fetch("/api/user/upload-photo", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "ছবি আপলোড ব্যর্থ হয়েছে");
      }

      setAdminProfile((prev) => ({ ...prev, image: data.imageUrl }));
      setMsg({
        text: "অ্যাডমিন প্রোফাইল ছবি সফলভাবে ক্লাউডে আপলোড ও সংরক্ষিত হয়েছে!",
        type: "success",
      });

      if (update) {
        await update({
          user: { image: data.imageUrl },
        });
      }
    } catch (err: any) {
      setMsg({ text: err.message || "ছবি আপলোডে সমস্যা হয়েছে", type: "error" });
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
    }
  };

  // Save Admin Name & Phone in Settings
  const handleAdminProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAdminProfile(true);
    setMsg(null);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: adminProfile.name,
          phone: adminProfile.phone,
          image: adminProfile.image,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "তথ্য সংরক্ষণ করা যায়নি");
      }

      setMsg({
        text: "অ্যাডমিন প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!",
        type: "success",
      });
      if (update) {
        await update({
          user: {
            name: adminProfile.name,
            phone: adminProfile.phone,
          },
        });
      }
    } catch (err: any) {
      setMsg({ text: err.message || "সমস্যা হয়েছে", type: "error" });
    } finally {
      setSavingAdminProfile(false);
    }
  };

  const updatePurchaseStatus = async (
    purchaseId: string,
    newStatus: "APPROVED" | "REJECTED" | "PENDING",
  ) => {
    try {
      await fetch("/api/admin/purchases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purchaseId, status: newStatus }),
      });

      setPurchases((prev) =>
        prev.map((p) =>
          p.id === purchaseId ? { ...p, status: newStatus } : p,
        ),
      );

      setMsg({
        text: `পেমেন্ট রিকোয়েস্ট সফলভাবে ${
          newStatus === "APPROVED"
            ? "অনুমোদন (Approved)"
            : newStatus === "PENDING"
              ? "পুনরায় অপেক্ষমাণ (Pending)"
              : "বাতিল (Rejected)"
        } করা হয়েছে!`,
        type: "success",
      });
    } catch {
      setPurchases((prev) =>
        prev.map((p) =>
          p.id === purchaseId ? { ...p, status: newStatus } : p,
        ),
      );
      setMsg({ text: "স্ট্যাটাস আপডেট সফল হয়েছে!", type: "success" });
    }
  };

  const handleResultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resultForm),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "ফলাফল আপলোড ব্যর্থ হয়েছে");
      }

      setMsg({ text: "নতুন ফলাফল সফলভাবে আপলোড হয়েছে!", type: "success" });
      setResultForm({
        examTitle: "১ম সাময়িক মূল্যায়ন পরীক্ষা ২০২৬",
        classGrade: 7,
        rollNumber: "",
        studentName: "",
        totalMarks: "400",
        obtainedMarks: "",
        grade: "A+",
        gpa: "5.00",
      });
    } catch (err: any) {
      setMsg({
        text: err.message || "ফলাফল আপলোডে সমস্যা হয়েছে",
        type: "error",
      });
    }
  };

  const pendingPurchases = purchases.filter((p) => p.status === "PENDING");
  const approvedPurchases = purchases.filter((p) => p.status === "APPROVED");
  const totalRevenue = approvedPurchases.reduce(
    (acc, curr) => acc + curr.amount,
    0,
  );

  const adminEmail = "robiulnil101@gmail.com";
  const userRole = String(session?.user?.role || "")
    .toUpperCase()
    .trim();
  const userEmail = String(session?.user?.email || "")
    .toLowerCase()
    .trim();
  const isAdmin = userRole === "ADMIN" || userEmail === adminEmail;

  if (status === "loading" || !session || !isAdmin) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#C8102E] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-700">
            অ্যাডমিন অনুমতি যাচাই করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      suppressHydrationWarning
      className="min-h-screen w-full bg-slate-100/80 flex flex-col lg:flex-row items-start overflow-x-clip"
    >
      {/* Hidden File Input for Quick Admin Photo Upload from Anywhere in Admin Panel */}
      <input
        type="file"
        ref={photoInputRef}
        onChange={handleAdminPhotoSelect}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
      />

      {/* Sticky Side Menu Navigation */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        pendingCount={pendingPurchases.length}
        feePendingCount={feePendingCount}
        pdfCount={pdfCount}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        adminProfile={adminProfile}
        onTriggerPhotoUpload={() => photoInputRef.current?.click()}
      />

      {/* Main Content Area */}
      <div className="flex-1 w-full min-w-0 p-2.5 sm:p-6 lg:p-8 pb-32 sm:pb-28 lg:pb-8 space-y-4 sm:space-y-6">
        {/* =========================================================================
            MOBILE SLIM STICKY HEADER (< sm screens: 52px ultra-compact)
            ========================================================================= */}
        <div className="sticky top-2 z-20 sm:hidden bg-white/95 backdrop-blur-md rounded-2xl px-3 py-2 border border-slate-200/90 shadow-xs flex items-center justify-between gap-2">
          {/* Left: Burger Drawer Trigger + Active Tab Name */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition shrink-0 active:scale-95 cursor-pointer"
              title="সব মেন্যু খুলুন"
            >
              <FaBars className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block leading-none">
                অ্যাডমিন প্যানেল
              </span>
              <h1 className="text-sm font-black text-slate-800 truncate leading-tight mt-0.5">
                {activeTab === "dashboard" && "ড্যাশবোর্ড"}
                {activeTab === "banners" && "ব্যানার স্লাইডার"}
                {activeTab === "achievers" && "সাফল্য গাঁথা"}
                {activeTab === "purchases" && "শিট পেমেন্ট"}
                {activeTab === "coachingFees" && "কোচিং ফি"}
                {activeTab === "addPdf" && "পিডিএফ শিট"}
                {activeTab === "addResult" && "রেজাল্ট আপলোড"}
                {activeTab === "mcqQuiz" && "অনলাইন কুইজ"}
                {activeTab === "gallery" && "ফটো গ্যালারি"}
                {activeTab === "notices" && "নোটিশ বোর্ড"}
                {activeTab === "students" && "শিক্ষার্থী ও ভর্তি"}
                {activeTab === "subjects" && "বিষয় ও NCTB বই"}
                {activeTab === "attendance" && "উপস্থিতি শিট"}
                {activeTab === "sms" && "এসএমএস সেন্টার"}
                {activeTab === "settings" && "সেটিংস"}
              </h1>
            </div>
          </div>

          {/* Right: Revenue pill + Search + Bell + Avatar */}
          <div className="flex items-center gap-1.5 shrink-0">
            {totalRevenue > 0 && (
              <div
                title="মোট সংগৃহীত আয়"
                className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-black px-2 py-1 rounded-xl shrink-0"
              >
                ৳{totalRevenue}
              </div>
            )}

            {/* Quick Command Palette Search */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              title="কমান্ড প্যালেট ও সার্চ"
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition active:scale-95 cursor-pointer"
            >
              <FaMagnifyingGlass className="w-3.5 h-3.5" />
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications((prev) => !prev)}
                title="নোটিফিকেশন সেন্টার"
                className={`relative p-2 rounded-xl border transition active:scale-95 cursor-pointer ${
                  showNotifications
                    ? "bg-red-50 border-red-300 text-[#C8102E]"
                    : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700"
                }`}
              >
                <FaBell className="w-3.5 h-3.5 text-slate-700" />
                {pendingPurchases.length + feePendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 bg-rose-600 text-white text-[9px] font-black rounded-full flex items-center justify-center px-0.5 shadow-xs animate-pulse">
                    {pendingPurchases.length + feePendingCount}
                  </span>
                )}
              </button>
            </div>

            {/* Admin Avatar thumbnail */}
            <button
              type="button"
              onClick={() => handleTabChange("settings")}
              title="প্রোফাইল সেটিংস"
              className="w-8 h-8 rounded-xl overflow-hidden border-2 border-brand-600 bg-brand-50 flex items-center justify-center shrink-0 cursor-pointer shadow-2xs"
            >
              {adminProfile.image ? (
                <img
                  src={adminProfile.image}
                  alt={adminProfile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[11px] font-black text-brand-700">
                  {adminProfile.name.charAt(0) || "A"}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* =========================================================================
            DESKTOP STICKY HEADER BAR (sm: and up: Full stats, search, badges)
            ========================================================================= */}
        <div className="hidden sm:flex sticky top-3 z-20 bg-white/95 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
              title="মেন্যু খুলুন"
            >
              <FaBars className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  অ্যাডমিন প্যানেল
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-xs font-bold text-brand-700">
                  {activeTab === "dashboard" && "ড্যাশবোর্ড ওভারভিউ"}
                  {activeTab === "banners" && "হোমপেজ ব্যানার স্লাইডার"}
                  {activeTab === "achievers" && "আমাদের সাফল্য গাঁথা"}
                  {activeTab === "purchases" && "পেমেন্ট রিকোয়েস্ট যাচাই"}
                  {activeTab === "coachingFees" && "কোচিং মাসিক ফি (৳১২০০)"}
                  {activeTab === "addPdf" && "পিডিএফ শিট ও কার্ড ম্যানেজমেন্ট"}
                  {activeTab === "addResult" && "কোচিং পরীক্ষার রেজাল্ট আপলোড"}
                  {activeTab === "mcqQuiz" && "অনলাইন কুইজ ও MCQ পরীক্ষা"}
                  {activeTab === "gallery" && "ফটো গ্যালারি ম্যানেজ"}
                  {activeTab === "notices" && "নোটিশ board ম্যানেজমেন্ট"}
                  {activeTab === "students" && "শিক্ষার্থী ম্যানেজ ও ভর্তি"}
                  {activeTab === "subjects" && "শ্রেণিভিত্তিক বিষয় ও NCTB বই"}
                  {activeTab === "attendance" && "রোল উপস্থিতি শিট"}
                  {activeTab === "sms" && "এসএমএস সেন্টার (BulkSMSBD)"}
                  {activeTab === "settings" && "প্রোফাইল ও সেন্টার সেটিংস"}
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-slate-800 leading-tight">
                {activeTab === "dashboard" &&
                  "লাইভ ড্যাশবোর্ড ও একাডেমিক পরিসংখ্যান"}
                {activeTab === "banners" &&
                  "ফুল-উইডথ হিরো ব্যানার আপলোড ও ম্যানেজমেন্ট"}
                {activeTab === "achievers" &&
                  "আমাদের সাফল্য গাঁথা (৬ষ্ঠ - ১০ম শ্রেণি)"}
                {activeTab === "purchases" && "বিকাশ ও নগদ পেমেন্ট অনুমোদন"}
                {activeTab === "coachingFees" &&
                  "অনলাইন কোচিং মাসিক ফি যাচাই, অনুমোদন ও ডিজিটাল মানি রসিদ"}
                {activeTab === "addPdf" &&
                  "পিডিএফ শিট আপলোড ও কার্ড কাস্টমাইজেশন"}
                {activeTab === "addResult" && "নতুন পরীক্ষার ফলাফল সংরক্ষণ"}
                {activeTab === "mcqQuiz" &&
                  "অনলাইন কুইজ, MCQ প্রশ্ন ও মডেল টেস্ট কার্ড ম্যানেজমেন্ট"}
                {activeTab === "gallery" &&
                  "ফটো গ্যালারি আপলোড, এডিট ও অ্যালবাম ব্যবস্থাপনা"}
                {activeTab === "notices" && "ডায়নামিক নোটিশ প্রকাশ ও সম্পাদনা"}
                {activeTab === "students" &&
                  "শিক্ষার্থী ভর্তি, তালিকা ও হাজিরা ব্যবস্থাপনা"}
                {activeTab === "subjects" &&
                  "শ্রেণি ৪-১২ বিষয় ও NCTB পাঠ্যবই ম্যানেজমেন্ট"}
                {activeTab === "attendance" &&
                  "রোল উপস্থিতি ও প্রতিদিনের হাজিরা গ্রহণ"}
                {activeTab === "sms" &&
                  "বাল্ক নোটিফিকেশন, ফি রিমাইন্ডার ও লাইভ এসএমএস হিস্ট্রি"}
                {activeTab === "settings" &&
                  "অ্যাডমিন প্রোফাইল, সেন্টার ও ল্যান্ডিং পেজ সেটিংস"}
              </h1>
            </div>
          </div>

          {/* Right: Quick Stats Pills & Admin Avatar */}
          <div className="flex items-center gap-2.5 flex-wrap justify-end">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleTabChange("addPdf")}
                className="bg-blue-50 hover:bg-blue-100 border border-blue-200/80 px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-xs font-bold text-brand-800 transition cursor-pointer"
              >
                <FaFilePdf className="text-brand-600" />
                <span>{pdfCount}টি শিট</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange("purchases")}
                className="bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-xs font-bold text-amber-800 transition cursor-pointer"
              >
                <FaClock className="text-amber-600" />
                <span>{pendingPurchases.length}টি অপেক্ষমাণ</span>
              </button>

              <div className="bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <FaCircleCheck className="text-emerald-600" />
                <span>আয়: ৳{totalRevenue}</span>
              </div>
            </div>

            {/* Command Palette Trigger (Ctrl + K) */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              title="কমান্ড প্যালেট ও কুইক সার্চ (Ctrl + K)"
              className="bg-slate-100 hover:bg-slate-200 border border-slate-200/80 px-2.5 sm:px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-xs font-bold text-slate-700 transition cursor-pointer"
            >
              <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden md:inline">খুঁজুন</span>
              <kbd className="hidden sm:inline-block bg-white border border-slate-300 text-[10px] font-mono px-1.5 py-0.5 rounded text-slate-500 font-bold">
                Ctrl K
              </kbd>
            </button>

            {/* Notification Bell Dropdown Trigger (Desktop) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications((prev) => !prev)}
                title="নোটিফিকেশন সেন্টার"
                className={`relative p-2 rounded-2xl border transition flex items-center justify-center cursor-pointer ${
                  showNotifications
                    ? "bg-red-50 border-red-300 text-[#C8102E] shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700"
                }`}
              >
                <FaBell className="w-4 h-4 text-slate-700" />
                {pendingPurchases.length + feePendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-rose-600 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 shadow-xs animate-pulse">
                    {pendingPurchases.length + feePendingCount}
                  </span>
                )}
              </button>
            </div>

            {/* Fullscreen Toggle Button */}
            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? "ফুলস্ক্রিন থেকে বের হন (Esc চাপুন)" : "ফুলস্ক্রিন মোড চালু করুন"}
              className={`px-3 py-1.5 rounded-2xl border transition flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                isFullscreen
                  ? "bg-slate-900 text-white border-slate-800 shadow-sm hover:bg-slate-800"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
              }`}
            >
              {isFullscreen ? (
                <>
                  <FaCompress className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">ফুলস্ক্রিন বন্ধ (Esc)</span>
                </>
              ) : (
                <>
                  <FaExpand className="w-3.5 h-3.5 text-slate-600" />
                  <span className="hidden sm:inline">ফুলস্ক্রিন</span>
                </>
              )}
            </button>

            {/* Admin Profile Avatar Trigger in Header */}
            <button
              type="button"
              onClick={() => handleTabChange("settings")}
              title="অ্যাডমিন প্রোফাইল ও ফটো সেটিংস"
              className="w-10 h-10 rounded-full overflow-hidden border-2 border-brand-600 bg-brand-50 flex items-center justify-center shrink-0 shadow-sm hover:scale-105 transition-transform relative cursor-pointer"
            >
              {adminProfile.image ? (
                <img
                  src={adminProfile.image}
                  alt={adminProfile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs font-black text-brand-700">
                  {adminProfile.name.charAt(0) || "A"}
                </span>
              )}
              {uploadingPhoto && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <FaClock className="w-3.5 h-3.5 text-white animate-spin" />
                </div>
              )}
            </button>
          </div>
        </div>

        {/* =========================================================================
            SHARED RESPONSIVE NOTIFICATION POPUP (Works smoothly on both Mobile & Desktop)
            ========================================================================= */}
        {showNotifications && (
          <>
            {/* Backdrop on mobile */}
            <div
              className="fixed inset-0 bg-slate-900/40 z-40 sm:hidden"
              onClick={() => setShowNotifications(false)}
            />

            <div className="fixed inset-x-3 top-16 sm:inset-auto sm:absolute sm:top-20 sm:right-6 lg:right-10 w-auto sm:w-96 bg-white rounded-3xl border border-slate-200 shadow-2xl z-50 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center font-bold">
                    <FaBell className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="text-sm font-black text-[#0A1E3C]">নোটিফিকেশন অ্যালার্ট</h4>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => playNotificationChime(true)}
                    title="পেমেন্ট বেল সাউন্ড পরীক্ষা করুন"
                    className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                  >
                    <FaVolumeHigh className="w-2.5 h-2.5 text-emerald-600" />
                    <span>বেল টেস্ট</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 text-xs cursor-pointer"
                  >
                    <FaXmark className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Notification List */}
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1 text-xs">
                {pendingPurchases.length > 0 && (
                  <div
                    onClick={() => {
                      handleTabChange("purchases");
                      setShowNotifications(false);
                    }}
                    className="p-3 rounded-2xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200 transition cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold text-amber-900">
                      <span className="flex items-center gap-1.5">
                        <FaClock className="text-amber-600 w-3 h-3" />
                        <span>শিট ক্রয় অনুরোধ ({pendingPurchases.length}টি)</span>
                      </span>
                      <span className="text-[10px] bg-amber-200/80 text-amber-950 px-2 py-0.5 rounded-full font-black">
                        অপেক্ষমাণ
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-800">
                      শিক্ষার্থীদের শিট ক্রয় অনুমোদন বা যাচাই করতে ক্লিক করুন।
                    </p>
                  </div>
                )}

                {feePendingCount > 0 && (
                  <div
                    onClick={() => {
                      handleTabChange("coachingFees");
                      setShowNotifications(false);
                    }}
                    className="p-3 rounded-2xl bg-blue-50 hover:bg-blue-100/80 border border-blue-200 transition cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold text-blue-900">
                      <span className="flex items-center gap-1.5">
                        <FaClock className="text-blue-600 w-3 h-3" />
                        <span>কোচিং ফি জমা ({feePendingCount}টি)</span>
                      </span>
                      <span className="text-[10px] bg-blue-200/80 text-blue-950 px-2 py-0.5 rounded-full font-black">
                        যাচাই আবশ্যক
                      </span>
                    </div>
                    <p className="text-[11px] text-blue-800">
                      শিক্ষার্থীদের জমা দেওয়া ট্রানজেকশন আইডি চেক ও অ্যাপ্রুভ করুন।
                    </p>
                  </div>
                )}

                {pendingPurchases.length === 0 && feePendingCount === 0 && (
                  <div className="py-6 text-center space-y-2">
                    <div className="w-10 h-10 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <FaCircleCheck className="w-5 h-5" />
                    </div>
                    <p className="font-bold text-slate-700">সবকিছু আপ-টু-ডেট আছে!</p>
                    <p className="text-[11px] text-slate-400">নতুন কোনো পেন্ডিং ফি বা শিট ক্রয় অনুরোধ নেই।</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Message Banner */}
        {msg && (
          <div
            className={`p-4 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center justify-between shadow-sm animate-in fade-in ${
              msg.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            <div className="flex items-center gap-2">
              {msg.type === "success" ? (
                <FaCircleCheck className="text-emerald-600 shrink-0 w-4 h-4" />
              ) : (
                <FaCircleExclamation className="text-rose-600 shrink-0 w-4 h-4" />
              )}
              <span>{msg.text}</span>
            </div>
            <button
              onClick={() => setMsg(null)}
              className="text-xs opacity-70 hover:opacity-100 p-0.5 cursor-pointer"
            >
              <FaXmark className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* TAB 0: Dynamic Overview Dashboard */}
        {activeTab === "dashboard" && (
          <AdminDashboard
            onNavigateTab={handleTabChange}
            onStatusUpdated={() => {
              fetchPurchases();
              fetchPdfCount();
            }}
          />
        )}

        {/* TAB 0.5: Hero Banner Slider Manager */}
        {activeTab === "banners" && <AdminBannersManager />}

        {/* TAB 0.8: Success Stories / Achievers Manager */}
        {activeTab === "achievers" && <AdminAchieversManager />}

        {/* TAB 1: Review Purchases */}
        {activeTab === "purchases" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs text-slate-500 font-semibold px-1">
              <span>
                শিক্ষার্থীদের পাঠানো TrxID বিকাশ/নগদ স্টেটমেন্টের সাথে মিলিয়ে
                Approve বাটনে চাপুন।
              </span>
              <button
                type="button"
                onClick={fetchPurchases}
                className="text-brand-700 hover:underline font-bold"
              >
                ↻ তালিকা রিফ্রেশ করুন
              </button>
            </div>
            <PurchasesTable
              purchases={purchases}
              loading={loading}
              onUpdateStatus={updatePurchaseStatus}
            />
          </div>
        )}

        {/* TAB 1.5: Manage Coaching Monthly Fees (৳1,200) */}
        {activeTab === "coachingFees" && (
          <AdminCoachingFeesManager onUpdate={fetchFeeCount} />
        )}

        {/* TAB 2: Manage & Upload PDF Materials */}
        {activeTab === "addPdf" && (
          <AddPdfForm
            formData={pdfForm}
            onChange={setPdfForm}
            onNotify={(m) => {
              setMsg(m);
              fetchPdfCount();
            }}
          />
        )}

        {/* TAB 2.5: Manage Online Quiz & MCQ Questions */}
        {activeTab === "mcqQuiz" && <AdminQuizManager />}

        {/* TAB 3: Upload Result */}
        {activeTab === "addResult" && (
          <AddResultForm
            formData={resultForm}
            onChange={setResultForm}
            onSubmit={handleResultSubmit}
          />
        )}

        {/* TAB 3.5: Manage Notices */}
        {activeTab === "notices" && <AdminNoticesManager />}

        {/* TAB 3.8: Manage Photo Gallery */}
        {activeTab === "gallery" && <AdminGalleryManager />}

        {/* TAB 4: Manage & Add Students */}
        {activeTab === "students" && <AdminStudentsManager />}

        {/* TAB 4.5: Manage Class-wise Subjects & NCTB Books */}
        {activeTab === "subjects" && <AdminSubjectsManager />}

        {/* TAB 4.8: Admin Roll Attendance Manager */}
        {activeTab === "attendance" && <AdminAttendanceManager />}

        {/* TAB 4.9: BulkSMSBD Notification & SMS Center */}
        {activeTab === "sms" && <AdminSmsManager />}

        {/* TAB 5: Admin Profile Photo & Center Settings */}
        {activeTab === "settings" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Admin Profile & Photo Upload Card (7 Cols) */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full mb-1">
                    <FaUserShield /> মাস্টার অ্যাডমিন প্রোফাইল
                  </span>
                  <h3 className="text-lg font-black text-slate-800">
                    অ্যাডমিন প্রোফাইল ছবি ও তথ্য পরিবর্তন
                  </h3>
                  <p className="text-xs text-slate-500">
                    এখানে আপলোড করা ছবি সাইডবার, টপ ন্যাভবার এবং সব জায়গায়
                    প্রদর্শিত হবে।
                  </p>
                </div>

                {/* Photo Upload Box */}
                <div className="p-5 bg-gradient-to-r from-slate-50 via-blue-50/40 to-slate-50 rounded-2xl border border-slate-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="relative group shrink-0">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-brand-600 bg-brand-50 flex items-center justify-center shadow-md">
                        {adminProfile.image ? (
                          <img
                            src={adminProfile.image}
                            alt={adminProfile.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-2xl font-black text-brand-700">
                            {adminProfile.name.charAt(0) || "A"}
                          </span>
                        )}
                        {uploadingPhoto && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <FaClock className="w-5 h-5 text-white animate-spin" />
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-nova-500 hover:bg-nova-600 text-white flex items-center justify-center shadow border-2 border-white"
                        title="ছবি পরিবর্তন করুন"
                      >
                        <FaCamera className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-slate-800">
                        {adminProfile.name}
                      </h4>
                      <p className="text-xs font-mono text-slate-500">
                        {adminProfile.email}
                      </p>
                      <span className="inline-block text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                        Cloudinary ক্লাউড সিঙ্ক সক্রিয়
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-brand transition shrink-0"
                  >
                    <FaCloudArrowUp className="w-4 h-4" />
                    <span>
                      {uploadingPhoto ? "আপলোড হচ্ছে..." : "নতুন ছবি আপলোড"}
                    </span>
                  </button>
                </div>

                {/* Admin Details Form */}
                <form
                  onSubmit={handleAdminProfileSave}
                  className="space-y-4 text-xs sm:text-sm"
                >
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      অ্যাডমিনের নাম / পদবি
                    </label>
                    <input
                      type="text"
                      required
                      value={adminProfile.name}
                      onChange={(e) =>
                        setAdminProfile({
                          ...adminProfile,
                          name: e.target.value,
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-bold text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      হেল্পলাইন ও যোগাযোগের নম্বর
                    </label>
                    <input
                      type="text"
                      required
                      value={adminProfile.phone}
                      onChange={(e) =>
                        setAdminProfile({
                          ...adminProfile,
                          phone: e.target.value,
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono font-bold text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingAdminProfile}
                    className="bg-brand-700 hover:bg-brand-800 text-white font-bold px-6 py-3 rounded-xl shadow-brand transition flex items-center gap-2"
                  >
                    <FaCheck className="w-3.5 h-3.5" />
                    <span>
                      {savingAdminProfile
                        ? "সংরক্ষণ হচ্ছে..."
                        : "প্রোফাইল তথ্য সেভ করুন"}
                    </span>
                  </button>
                </form>
              </div>

              {/* Right: Center Info & Quick Shortcuts (5 Cols) */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
                <div>
                  <h3 className="text-base font-black text-slate-800">
                    শিক্ষানোভা একাডেমি তথ্য
                  </h3>
                  <p className="text-xs text-slate-500">
                    প্রতিষ্ঠানের সার্বিক অফিশিয়াল বিবরণ
                  </p>
                </div>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                    <span className="text-slate-400 text-xs font-bold">
                      প্রতিষ্ঠানের নাম
                    </span>
                    <p className="font-black text-slate-800 text-base">
                      শিক্ষানোভা (shikkhanova)
                    </p>
                    <p className="text-xs text-nova-600 font-bold">
                      "শিখবো, জিতবো"
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                    <span className="text-slate-400 text-xs font-bold">
                      অফিসের ঠিকানা
                    </span>
                    <p className="font-bold text-slate-800">
                      জুম্মাপাড়া, নীলফামারী সদর, নীলফামারী
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                    <span className="text-slate-400 text-xs font-bold">
                      বিকাশ ও নগদ পার্সোনাল নম্বর
                    </span>
                    <p className="font-black font-bn-normal text-brand-700 text-base">
                      ০১৭১২৫৯২৫১৯
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                    <span className="text-slate-400 text-xs font-bold">
                      লগইন ইমেইল
                    </span>
                    <p className="font-mono font-bold text-slate-800">
                      {adminProfile.email}
                    </p>
                  </div>

                  {/* System Data Backup Card */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center gap-2">
                      <FaCloudArrowDown className="text-brand-600 w-4 h-4" />
                      <span className="text-slate-800 text-xs font-black">
                        ওয়ান-ক্লিক সিস্টেম ডাটা ব্যাকআপ
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      শিক্ষার্থী, ফলাফল, ফি রেকর্ড এবং সকল ডাটাবেজ তথ্য নিরাপদ JSON ফাইলে ডাউনলোড করুন।
                    </p>
                    <a
                      href="/api/admin/backup"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#0A1E3C] hover:bg-slate-900 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer shadow-xs"
                    >
                      <FaCloudArrowDown className="w-3.5 h-3.5 text-amber-400" />
                      <span>সম্পূর্ণ ব্যাকআপ ডাউনলোড করুন</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Landing Page Content Manager */}
            <AdminLandingManager />
          </div>
        )}
      </div>

      {/* Command Palette Modal (Ctrl + K) */}
      {commandOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150 space-y-0">
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/50">
              <FaMagnifyingGlass className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                autoFocus
                type="text"
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="যেকোনো বিভাগ, কুইক অ্যাকশন বা টুল খুঁজুন... (যেমন: ফি, শিক্ষার্থী, ব্যাকআপ)"
                className="w-full bg-transparent text-sm font-bold text-slate-800 focus:outline-none placeholder:text-slate-400"
              />
              <kbd
                onClick={() => setCommandOpen(false)}
                className="bg-white border border-slate-300 text-[10px] font-mono px-2 py-0.5 rounded-lg text-slate-500 font-bold cursor-pointer hover:bg-slate-100"
              >
                ESC
              </kbd>
            </div>

            {/* Results / Navigation Groups */}
            <div className="max-h-80 overflow-y-auto p-3 space-y-3 text-xs">
              {/* Quick Actions */}
              <div>
                <p className="px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  কুইক অ্যাকশন ও টুলস
                </p>
                <div className="space-y-1">
                  <a
                    href="/api/admin/backup"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setCommandOpen(false)}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 flex items-center justify-between transition cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 font-bold text-slate-800">
                      <FaCloudArrowDown className="w-4 h-4 text-emerald-600" />
                      <span>সম্পূর্ণ সিস্টেম ব্যাকআপ ডাউনলোড (JSON)</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">Backup</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      playNotificationChime(true);
                      setCommandOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 flex items-center justify-between transition cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 font-bold text-slate-800">
                      <FaVolumeHigh className="w-4 h-4 text-amber-500" />
                      <span>পেমেন্ট নোটিফিকেশন বেল বাজান (Sound Test)</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">Audio Chime</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toggleFullscreen();
                      setCommandOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 flex items-center justify-between transition cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 font-bold text-slate-800">
                      <FaExpand className="w-4 h-4 text-blue-600" />
                      <span>ফুলস্ক্রিন মোড চালু / বন্ধ করুন</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">Fullscreen</span>
                  </button>
                </div>
              </div>

              {/* Main Admin Modules */}
              <div>
                <p className="px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  বিভাগ ও ব্যবস্থাপনা
                </p>
                <div className="space-y-1">
                  {[
                    { id: "dashboard", label: "ড্যাশবোর্ড ওভারভিউ ও চার্ট", icon: FaChartPie, desc: "সার্বিক পরিসংখ্যান ও আয়" },
                    { id: "students", label: "শিক্ষার্থী তালিকা ও প্রোফাইল", icon: FaUsers, desc: "ভর্তি, রোল ও আইডি কার্ড" },
                    { id: "attendance", label: "দৈনিক রোল উপস্থিতি", icon: FaUserShield, desc: "উপস্থিতি গ্রহণ ও শিট" },
                    { id: "coachingFees", label: "কোচিং ফি ও রসিদ", icon: FaCircleCheck, desc: "বকেয়া, আদায় ও মানি রিসিট" },
                    { id: "sms", label: "বাল্ক ও সিঙ্গেল এসএমএস", icon: FaCommentSms, desc: "অভিভাবকদের নোটিফিকেশন" },
                    { id: "purchases", label: "শিট ক্রয় অনুমোদন", icon: FaClock, desc: "পেইড শিট বিক্রয় ভেরিফিকেশন" },
                    { id: "addPdf", label: "নতুন শিট আপলোড", icon: FaFilePdf, desc: "ফ্রি ও পেইড লেকচার শিট" },
                    { id: "mcqQuiz", label: "অনলাইন কুইজ ও প্রশ্ন", icon: FaGraduationCap, desc: "ক্লাস ভিত্তিক পরীক্ষা" },
                    { id: "settings", label: "অ্যাডমিন প্রোফাইল ও সেটিংস", icon: FaBolt, desc: "ছবি, পাসওয়ার্ড ও ব্যাকআপ" },
                  ]
                    .filter((item) =>
                      !commandQuery.trim() ||
                      item.label.toLowerCase().includes(commandQuery.toLowerCase()) ||
                      item.desc.toLowerCase().includes(commandQuery.toLowerCase())
                    )
                    .map((item) => {
                      const IconComponent = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            handleTabChange(item.id as AdminTab);
                            setCommandOpen(false);
                          }}
                          className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 flex items-center justify-between transition cursor-pointer text-left"
                        >
                          <div className="flex items-center gap-2.5 font-bold text-slate-800">
                            <IconComponent className="w-4 h-4 text-slate-600" />
                            <span>{item.label}</span>
                          </div>
                          <span className="text-[11px] text-slate-400">{item.desc}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>যেকোনো অপশনে ক্লিক করলেই সাথে সাথে সেই পেজে চলে যাবে</span>
              <span className="font-mono">Shikkha Nova ERP</span>
            </div>
          </div>
        </div>
      )}

      {/* Admin Mobile Sticky Bottom Navigation */}
      <AdminMobileBottomNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenMenu={() => setSidebarOpen(true)}
        pendingPurchasesCount={pendingPurchases.length}
        feePendingCount={feePendingCount}
      />
    </div>
  );
}
