"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AdminSidebar, {
  AdminTab,
  AdminProfileInfo,
} from "@/components/admin/AdminSidebar";
import AdminTopNav from "@/components/admin/AdminTopNav";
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
import AdminCoursesManager from "@/components/admin/AdminCoursesManager";
import AdminAchieversManager from "@/components/admin/AdminAchieversManager";
import AdminQuizManager from "@/components/admin/AdminQuizManager";
import AdminGalleryManager from "@/components/admin/AdminGalleryManager";
import AdminLandingManager from "@/components/admin/AdminLandingManager";
import AdminSmsManager from "@/components/admin/AdminSmsManager";
import AdminCoachingFeesManager from "@/components/admin/AdminCoachingFeesManager";
import AdminVisitorsManager from "@/components/admin/AdminVisitorsManager";
import AdminLiveChatManager from "@/components/admin/AdminLiveChatManager";
import AdminInquiriesManager from "@/components/admin/AdminInquiriesManager";
import AdminContentAnalytics from "@/components/admin/AdminContentAnalytics";
import AdminRemindersManager from "@/components/admin/AdminRemindersManager";
import AdminAppearanceManager from "@/components/admin/AdminAppearanceManager";
import AdminUsersManager from "@/components/admin/AdminUsersManager";
import AdminTeachersManager from "@/components/admin/AdminTeachersManager";
import TwoFactorSettingsCard from "@/components/common/TwoFactorSettingsCard";
import AdminEnvSettingsCard from "@/components/admin/AdminEnvSettingsCard";
import AdminQuestionBankManager from "@/components/admin/AdminQuestionBankManager";
import AdminAdmissionManager from "@/components/admin/school/AdminAdmissionManager";
import AdminSchoolStudentsManager from "@/components/admin/school/AdminSchoolStudentsManager";
import AdminSchoolTeachersManager from "@/components/admin/school/AdminSchoolTeachersManager";
import AdminSchoolExamsManager from "@/components/admin/school/AdminSchoolExamsManager";
import AdminSchoolFeesManager from "@/components/admin/school/AdminSchoolFeesManager";
import TeacherMyHrPage from "@/app/teacher/my-hr/page";
import TeacherTabRenderer from "@/components/teacher/TeacherTabRenderer";
import { playAdminAlertSound, playUrgentAdminRing } from "@/lib/chatSound";
import { PurchaseRecord } from "@/types";
import {
  DEFAULT_LANDING_CONTENT,
  LandingContent,
  normalizeLandingContent,
} from "@/lib/defaultLandingContent";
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
  FaGlobe,
  FaComments,
  FaUsersGear,
  FaBuildingColumns,
  FaInbox,
  FaPalette,
  FaImages,
  FaBookOpen,
  FaAward,
} from "react-icons/fa6";

const VALID_ADMIN_TABS: AdminTab[] = [
  "dashboard",
  "banners",
  "courses",
  "achievers",
  "addResult",
  "addPdf",
  "mcqQuiz",
  "mcqBulkImport",
  "mcqCustomExams",
  "questionBank",
  "gallery",
  "notices",
  "students",
  "users",
  "teachers",
  "subjects",
  "attendance",
  "sms",
  "visitors",
  "visitorsBlocked",
  "liveChat",
  "liveChatAiBrain",
  "inquiries",
  "contentAnalytics",
  "appearance",
  "settings",
  "settingsBackup",
  "settingsSecurity",
  "settingsEnv",
  "settingsLanding",
  "schoolAdmission",
  "schoolStudents",
  "schoolStudentsPromote",
  "schoolTeachers",
  "schoolTeachersAttendance",
  "schoolTeachersLeaves",
  "schoolTeachersRoutine",
  "schoolTeachersSalary",
  "schoolExams",
  "schoolExamsSeatPlan",
  "schoolExamsAdmit",
  "schoolExamsMarks",
  "schoolExamsMerit",
  "schoolFees",
  "schoolFeesDues",
  "schoolFeesStructures",
  "schoolFeesLedger",
  "myHr",
  "teacherNewQuestion",
  "teacherMyQuestions",
  "teacherPersonalDb",
  "teacherExams",
  "teacherRoutine",
  "teacherOmr",
  "teacherOmrEvaluate",
  "teacherSmartboard",
  "teacherPdfProtect",
];

export default function AdminPage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Client-side Admin Security Guard (ADMIN only; TEACHER goes to /teacher)
  useEffect(() => {
    if (status === "loading") return;
    const adminEmail = "ncasn2019@gmail.com";
    const userRole = String(session?.user?.role || "")
      .toUpperCase()
      .trim();
    const userEmail = String(session?.user?.email || "")
      .toLowerCase()
      .trim();
    const isAdmin = userRole === "ADMIN" || userEmail === adminEmail;

    if (!session) {
      router.replace("/login?callbackUrl=/dashboard");
    } else if (!isAdmin) {
      router.replace(
        userRole === "TEACHER" ? "/dashboard/teacher" : "/login?callbackUrl=/dashboard"
      );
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
  const [chatAlertCount, setChatAlertCount] = useState<number>(0);
  const [aiApiAlerts, setAiApiAlerts] = useState<
    Array<{
      id: string;
      provider: string;
      message: string;
      count: number;
      lastOccurredAt: string;
    }>
  >([]);
  const prevAiAlertCountRef = useRef<number | null>(null);
  const [inquiriesNewCount, setInquiriesNewCount] = useState<number>(0);
  const [onlineVisitorsCount, setOnlineVisitorsCount] = useState<number>(0);
  const [focusedChatSessionId, setFocusedChatSessionId] = useState<
    string | null
  >(null);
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
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange,
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange,
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange,
      );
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
      const AudioCtx =
        window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const playTone = (
        freq: number,
        start: number,
        duration: number,
        gainVal: number,
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        gain.gain.setValueAtTime(gainVal, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          ctx.currentTime + start + duration,
        );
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
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [commandQuery, setCommandQuery] = useState<string>("");

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playNotificationChime(false);
    }
  };

  const prevPendingPurchasesRef = useRef<number | null>(null);
  const prevPendingFeesRef = useRef<number | null>(null);
  const prevChatUnreadRef = useRef<number | null>(null);
  const prevChatHumanRef = useRef<number | null>(null);
  const prevInquiriesRef = useRef<number | null>(null);

  // Poll for live incoming purchases, fees, visitors, inquiries & live chat alerts every 15 seconds
  useEffect(() => {
    const checkLiveTelemetry = async () => {
      try {
        const [pRes, fRes, cRes, vRes, iRes, eRes] = await Promise.all([
          fetch("/api/admin/purchases", { cache: "no-store" }),
          fetch("/api/coaching-fees?limit=1", { cache: "no-store" }),
          fetch("/api/admin/chat", { cache: "no-store" }),
          fetch("/api/admin/visitors?filter=online", { cache: "no-store" }),
          fetch("/api/admin/inquiries", { cache: "no-store" }),
          fetch("/api/admin/env-settings", { cache: "no-store" }),
        ]);
        const pData = await pRes.json().catch(() => ({}));
        const fData = await fRes.json().catch(() => ({}));
        const cData = await cRes.json().catch(() => ({}));
        const vData = await vRes.json().catch(() => ({}));
        const iData = await iRes.json().catch(() => ({}));
        const eData = await eRes.json().catch(() => ({}));
        const activeAiAlerts = Array.isArray(eData?.alerts)
          ? eData.alerts.filter((a: any) => !a.resolved)
          : [];
        if (
          prevAiAlertCountRef.current !== null &&
          activeAiAlerts.length > prevAiAlertCountRef.current
        ) {
          if (soundEnabled) playNotificationChime(true);
        }
        prevAiAlertCountRef.current = activeAiAlerts.length;
        setAiApiAlerts(activeAiAlerts);

        const curPendingPurchases = Array.isArray(pData?.purchases)
          ? pData.purchases.filter((p: any) => p.status === "PENDING").length
          : 0;
        const curPendingFees =
          typeof fData?.stats?.pendingCount === "number"
            ? fData.stats.pendingCount
            : 0;

        const curChatUnread =
          typeof cData?.totalUnread === "number" ? cData.totalUnread : 0;
        const curChatHuman =
          typeof cData?.needsHumanCount === "number"
            ? cData.needsHumanCount
            : 0;
        const curOnlineVisitors =
          typeof vData?.stats?.onlineNow === "number"
            ? vData.stats.onlineNow
            : 0;
        const curInquiriesNew =
          typeof iData?.newCount === "number" ? iData.newCount : 0;

        if (
          prevPendingPurchasesRef.current !== null &&
          curPendingPurchases > prevPendingPurchasesRef.current
        ) {
          if (soundEnabled) playNotificationChime(true);
          setMsg({
            text: `নতুন শিট ক্রয় অনুরোধ এসেছে (${curPendingPurchases - prevPendingPurchasesRef.current}টি)!`,
            type: "success",
          });
        } else if (
          prevPendingFeesRef.current !== null &&
          curPendingFees > prevPendingFeesRef.current
        ) {
          if (soundEnabled) playNotificationChime(true);
          setMsg({
            text: `নতুন কোচিং ফি পেমেন্ট জমা পড়েছে (${curPendingFees - prevPendingFeesRef.current}টি)!`,
            type: "success",
          });
        } else if (
          prevChatHumanRef.current !== null &&
          curChatHuman > prevChatHumanRef.current
        ) {
          if (soundEnabled) playUrgentAdminRing();
          setMsg({
            text: `লাইভ চ্যাটে একজন শিক্ষার্থী সরাসরি টিমের সাথে কথা বলতে চাইছেন!`,
            type: "success",
          });
        } else if (
          prevChatUnreadRef.current !== null &&
          curChatUnread > prevChatUnreadRef.current
        ) {
          if (soundEnabled) playAdminAlertSound();
        } else if (
          prevInquiriesRef.current !== null &&
          curInquiriesNew > prevInquiriesRef.current
        ) {
          if (soundEnabled) playNotificationChime(false);
          setMsg({
            text: `নতুন ইনকোয়ারি বার্তা জমা পড়েছে (${curInquiriesNew - prevInquiriesRef.current}টি)!`,
            type: "success",
          });
        }

        prevPendingPurchasesRef.current = curPendingPurchases;
        prevPendingFeesRef.current = curPendingFees;
        prevChatUnreadRef.current = curChatUnread;
        prevChatHumanRef.current = curChatHuman;
        prevInquiriesRef.current = curInquiriesNew;

        setChatAlertCount(curChatUnread + curChatHuman);
        setInquiriesNewCount(curInquiriesNew);
        setOnlineVisitorsCount(curOnlineVisitors);
        if (Array.isArray(pData?.purchases)) setPurchases(pData.purchases);
        if (typeof fData?.stats?.pendingCount === "number")
          setFeePendingCount(fData.stats.pendingCount);
      } catch {}
    };

    checkLiveTelemetry();
    const pollInterval = setInterval(checkLiveTelemetry, 15000);

    return () => clearInterval(pollInterval);
  }, [soundEnabled]);

  // Keyboard shortcut for Command Palette: Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCommandOpen(false);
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
    email: "ncasn2019@gmail.com",
    image: "",
    phone: "01723464173",
  });
  const [academyLanding, setAcademyLanding] = useState<LandingContent>(
    DEFAULT_LANDING_CONTENT,
  );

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

    fetch("/api/landing", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.content) {
          setAcademyLanding(normalizeLandingContent(data.content));
        }
      })
      .catch(() => {});

    const onLandingUpdated = (e: Event) => {
      const detail = (e as CustomEvent<LandingContent>)?.detail;
      if (detail) {
        setAcademyLanding(normalizeLandingContent(detail));
      }
    };
    window.addEventListener("sn-landing-updated", onLandingUpdated);

    return () => {
      window.removeEventListener("popstate", syncTabFromUrl);
      window.removeEventListener("sn-landing-updated", onLandingUpdated);
    };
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
          email: data.user.email || "ncasn2019@gmail.com",
          image: data.user.image || session?.user?.image || "",
          phone: data.user.phone || "01723464173",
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

  const adminEmail = "ncasn2019@gmail.com";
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
      className="admin-layout w-full max-w-full flex h-screen h-[100dvh] overflow-hidden bg-slate-100/80"
      style={{ height: "100vh", overflow: "hidden" }}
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
        chatAlertCount={chatAlertCount}
        inquiriesCount={inquiriesNewCount}
        onlineVisitorsCount={onlineVisitorsCount}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        adminProfile={adminProfile}
        onTriggerPhotoUpload={() => photoInputRef.current?.click()}
      />

      {/* Main Content Column with Permanently Sticky TopNav (Exact MerxoDev Layout Shell) */}
      <div
        className="flex-1 flex flex-col min-w-0 h-screen h-[100dvh] overflow-hidden"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <AdminTopNav
          activeTab={activeTab}
          onSelectTab={handleTabChange}
          pendingCount={pendingPurchases.length}
          feePendingCount={feePendingCount}
          totalRevenue={totalRevenue}
          adminProfile={adminProfile}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onOpenMobileMenu={() => setSidebarOpen(true)}
          onOpenCommandPalette={() => setCommandOpen(true)}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />

        <main
          className="admin-main admin-main-responsive flex-1 w-full max-w-full min-w-0 p-2 sm:p-6 lg:p-8 pb-24 sm:pb-28 lg:pb-8 space-y-3 sm:space-y-6 overflow-y-auto relative"
          style={{
            flex: 1,
            overflowY: "auto",
            minHeight: 0,
            position: "relative",
          }}
        >
          {/* Executive Greeting Header Card (Clean & Compact on Mobile) */}
          <div
            className={`${activeTab === "dashboard" ? "hidden md:flex" : "flex"} bg-gradient-to-r from-white via-white to-slate-50/80 rounded-2xl sm:rounded-3xl p-3 sm:p-6 border border-slate-200/90 shadow-xs flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-yellow-50 text-yellow-700 border border-yellow-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                  সিস্টেম সক্রিয়
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-xs font-bold text-[#C8102E]">
                  {activeTab === "dashboard" && "ড্যাশবোর্ড"}
                  {activeTab === "banners" && "ব্যানার স্লাইডার"}
                  {activeTab === "courses" && "কোর্স ও অনলাইন ব্যাচ"}
                  {activeTab === "achievers" && "সাফল্য গাঁথা"}
                  {activeTab === "purchases" && "শিট পেমেন্ট"}
                  {activeTab === "coachingFees" && "কোচিং মাসিক ফি"}
                  {activeTab === "addPdf" && "পিডিএফ শিট"}
                  {activeTab === "addResult" && "রেজাল্ট"}
                  {activeTab === "mcqQuiz" && "অনলাইন কুইজ"}
                  {activeTab === "gallery" && "ফটো গ্যালারি"}
                  {activeTab === "notices" && "নোটিশ বোর্ড"}
                  {activeTab === "students" && "শিক্ষার্থী তালিকা"}
                  {activeTab === "users" && "ইউজার ও ২FA"}
                  {activeTab === "teachers" && "শিক্ষক ও প্রতিষ্ঠান"}
                  {activeTab === "subjects" && "বিষয় ও পাঠ্যবই"}
                  {activeTab === "attendance" && "উপস্থিতি"}
                  {activeTab === "sms" && "এসএমএস সেন্টার"}
                  {activeTab === "visitors" && "Visitors & IP Track"}
                  {activeTab === "liveChat" && "Live Chat & AI"}
                  {activeTab === "inquiries" && "ইনকোয়ারি ইনবক্স"}
                  {activeTab === "appearance" && "থিম ও ফন্ট স্টুডিও"}
                  {activeTab === "settings" && "সিস্টেম সেটিংস"}
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                {activeTab === "dashboard" &&
                  "লাইভ ড্যাশবোর্ড ও একাডেমিক পরিসংখ্যান"}
                {activeTab === "banners" &&
                  "হোমপেজ ব্যানার স্লাইডার ম্যানেজমেন্ট"}
                {activeTab === "courses" &&
                  "কোর্সসমূহ ও অনলাইন ব্যাচ ম্যানেজমেন্ট"}
                {activeTab === "achievers" &&
                  "আমাদের সাফল্য গাঁথা (৪র্থ - ১২শ শ্রেণি)"}
                {activeTab === "purchases" && "বিকাশ ও নগদ শিট পেমেন্ট যাচাই"}
                {activeTab === "coachingFees" &&
                  "কোচিং মাসিক ফি ও ডিজিটাল মানি রসিদ"}
                {activeTab === "addPdf" &&
                  "পিডিএফ শিট আপলোড ও কার্ড কাস্টমাইজেশন"}
                {activeTab === "addResult" && "কোচিং পরীক্ষার রেজাল্ট আপলোড"}
                {activeTab === "mcqQuiz" &&
                  "অনলাইন কুইজ, MCQ প্রশ্ন ও মডেল টেস্ট"}
                {activeTab === "gallery" &&
                  "ফটো গ্যালারি আপলোড ও অ্যালবাম ব্যবস্থাপনা"}
                {activeTab === "notices" && "ডায়নামিক নোটিশ প্রকাশ ও সম্পাদন"}
                {activeTab === "students" &&
                  "শিক্ষার্থী ভর্তি ও ডাটাবেজ ব্যবস্থাপনা"}
                {activeTab === "users" && "ইউজার ম্যানেজমেন্ট ও ২FA নিরাপত্তা"}
                {activeTab === "teachers" &&
                  "টিচার প্যানেল, প্রতিষ্ঠান ও সাবস্ক্রিপশন ম্যানেজমেন্ট"}
                {activeTab === "subjects" &&
                  "শ্রেণিভিত্তিক বিষয় ও NCTB পাঠ্যবই"}
                {activeTab === "attendance" &&
                  "রোল উপস্থিতি ও ক্লাসের ডিজিটাল হাজিরা"}
                {activeTab === "sms" && "বাল্ক এসএমএস সেন্টার (BulkSMSBD)"}
                {activeTab === "visitors" && "রিয়েল-টাইম ভিজিটর ও IP ফায়ারওয়াল"}
                {activeTab === "liveChat" && "লাইভ চ্যাট ও Nova AI সাপোর্ট"}
                {activeTab === "inquiries" &&
                  "যোগাযোগ ও ইনকোয়ারি বার্তা ইনবক্স"}
                {activeTab === "appearance" &&
                  "গ্লোবাল থিম কালার ও ফন্ট স্টুডিও (সকল পেজ)"}
                {activeTab === "settings" && "প্রোফাইল ও একাডেমি সেটিংস"}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                {activeTab === "dashboard" &&
                  "কোচিং কার্যক্রম, পেমেন্ট ও শিক্ষার্থীদের রিয়েল-টাইম তথ্য একনজরে।"}
                {activeTab === "banners" &&
                  "ওয়েবসাইটের মূল স্লাইডারে প্রদর্শিত ব্যানার যোগ বা পরিবর্তন করুন।"}
                {activeTab === "courses" &&
                  "সকল কোর্সের তথ্য, ফি, ডিসকাউন্ট, ভর্তি স্ট্যাটাস ও কন্টেন্ট নিয়ন্ত্রণ করুন।"}
                {activeTab === "achievers" &&
                  "কৃতি শিক্ষার্থীদের ছবি, বোর্ড ও স্কুলের সাফল্য প্রদর্শন করুন।"}
                {activeTab === "purchases" &&
                  "শিক্ষার্থীদের জমা দেওয়া ট্রানজেকশন আইডি চেক করে শিট অনুমোদন করুন।"}
                {activeTab === "coachingFees" &&
                  "কোচিং মাসিক ফি ট্রানজেকশন যাচাই ও ডিজিটাল মানি রসিদ জেনারেট করুন।"}
                {activeTab === "addPdf" &&
                  "নতুন পিডিএফ শিট আপলোড ও বিষয়ভিত্তিক কার্ড সাজান।"}
                {activeTab === "addResult" &&
                  "পরীক্ষার নাম, শ্রেণি, রোল ও প্রাপ্ত নম্বর সংরক্ষণ করুন।"}
                {activeTab === "mcqQuiz" &&
                  "টাইমার যুক্ত অনলাইন কুইজ তৈরি ও প্রশ্ন সাজান।"}
                {activeTab === "gallery" &&
                  "কোচিং ও উৎসবের মুহূর্তগুলোর ছবি অ্যালবাম পরিচালনা করুন।"}
                {activeTab === "notices" &&
                  "জরুরি বিজ্ঞপ্তি তৈরি করুন যা শিক্ষার্থী ও অভিভাবকদের ড্যাশবোর্ডে ভাসবে।"}
                {activeTab === "students" &&
                  "নতুন শিক্ষার্থী নিবন্ধন, রোল নম্বর প্রদান ও তথ্য হালনাগাদ করুন।"}
                {activeTab === "users" &&
                  "অ্যাডমিন, শিক্ষক ও শিক্ষার্থীদের রোল, পাসওয়ার্ড, সাসপেনশন এবং ২FA নিয়ন্ত্রণ করুন।"}
                {activeTab === "teachers" &&
                  "নিবন্ধিত শিক্ষক, শিক্ষাপ্রতিষ্ঠান অনুমোদন, ফ্রি ট্রায়াল ও প্রো সাবস্ক্রিপশন নিয়ন্ত্রণ করুন।"}
                {activeTab === "subjects" &&
                  "শ্রেণি ৪-১২ এর পাঠ্যবই ও বিষয়ভিত্তিক কভার ছবি পরিচালনা করুন।"}
                {activeTab === "attendance" &&
                  "প্রতিদিনের ক্লাসের রোলভিত্তিক উপস্থিতি শিট গ্রহণ করুন।"}
                {activeTab === "sms" &&
                  "অভিভাবকদের কাছে ফি রিমাইন্ডার ও ফলাফল এসএমএস পাঠান।"}
                {activeTab === "visitors" &&
                  "ভিজিটরদের IP, দেশ, ডিভাইস, পেজ ভ্রমণ দেখুন এবং ক্ষতিকর IP ব্লক করুন।"}
                {activeTab === "liveChat" &&
                  "শিক্ষার্থী ও অভিভাবকদের সাথে রিয়েল-টাইম লাইভ চ্যাট ও AI Brain পরিচালনা করুন।"}
                {activeTab === "inquiries" &&
                  "হোমপেজ ও Contact Us থেকে আসা সকল শিক্ষার্থী ও শিক্ষক ইনকোয়ারি দেখুন এবং উত্তর দিন।"}
                {activeTab === "appearance" &&
                  "এক ক্লিকে ওয়েবসাইট, টিচার ও অ্যাডমিন প্যানেলের থিম কালার এবং Li Ador Noirrit সহ ফন্ট পরিবর্তন করুন।"}
                {activeTab === "settings" &&
                  "অ্যাডমিন পাসওয়ার্ড, প্রোফাইল ছবি ও হেল্পলাইন নাম্বার পরিবর্তন করুন।"}
              </p>
            </div>

            {/* Quick telemetry badges */}
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <button
                type="button"
                onClick={() => handleTabChange("addPdf")}
                className="bg-slate-50 hover:bg-slate-100 border border-slate-200/90 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold text-slate-700 transition cursor-pointer"
              >
                <FaFilePdf className="text-[#C8102E]" />
                <span>{pdfCount}টি শিট</span>
              </button>
            </div>
          </div>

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

          {/* Global AI API Limit / Quota Alert Banner (Admin Only) */}
          {aiApiAlerts.length > 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-rose-50 border border-rose-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 animate-pulse">
                  <FaCircleExclamation className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs sm:text-sm font-black text-rose-900">
                    AI চ্যাট API Key লিমিট / এরর অ্যালার্ট ({aiApiAlerts.length}
                    টি)
                  </div>
                  <p className="text-xs font-semibold text-rose-800">
                    {aiApiAlerts[0]?.message}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    handleTabChange("settingsEnv");
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition cursor-pointer shadow-xs"
                >
                  API Key পরিবর্তন করুন →
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await fetch("/api/admin/env-settings", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "resolve_alert" }),
                      });
                      setAiApiAlerts([]);
                    } catch {}
                  }}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold transition cursor-pointer"
                >
                  সমাধান হয়েছে
                </button>
              </div>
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

          {/* TAB 0.6: Courses Manager */}
          {activeTab === "courses" && <AdminCoursesManager />}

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
          {activeTab === "mcqQuiz" && <AdminQuizManager initialTab="list" />}
          {activeTab === "mcqBulkImport" && <AdminQuizManager initialTab="import-json" />}
          {activeTab === "mcqCustomExams" && <AdminQuizManager initialTab="custom-exams" />}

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

          {/* SCHOOL ERP MODULES */}
          {activeTab === "schoolAdmission" && <AdminAdmissionManager />}
          {activeTab === "schoolStudents" && <AdminSchoolStudentsManager />}
          {activeTab === "schoolStudentsPromote" && <AdminSchoolStudentsManager initialPromote />}
          {activeTab === "schoolTeachers" && <AdminSchoolTeachersManager initialSubTab="list" />}
          {activeTab === "schoolTeachersAttendance" && <AdminSchoolTeachersManager initialSubTab="attendance" />}
          {activeTab === "schoolTeachersLeaves" && <AdminSchoolTeachersManager initialSubTab="leaves" />}
          {activeTab === "schoolTeachersRoutine" && <AdminSchoolTeachersManager initialSubTab="assignments" />}
          {activeTab === "schoolTeachersSalary" && <AdminSchoolTeachersManager initialSubTab="salary" />}
          {activeTab === "schoolExams" && <AdminSchoolExamsManager initialSubTab="setup" />}
          {activeTab === "schoolExamsSeatPlan" && <AdminSchoolExamsManager initialSubTab="seatplan" />}
          {activeTab === "schoolExamsAdmit" && <AdminSchoolExamsManager initialSubTab="admit" />}
          {activeTab === "schoolExamsMarks" && <AdminSchoolExamsManager initialSubTab="marks" />}
          {activeTab === "schoolExamsMerit" && <AdminSchoolExamsManager initialSubTab="merit" />}
          {activeTab === "schoolFees" && <AdminSchoolFeesManager initialSubTab="collect" />}
          {activeTab === "schoolFeesDues" && <AdminSchoolFeesManager initialSubTab="dues" />}
          {activeTab === "schoolFeesStructures" && <AdminSchoolFeesManager initialSubTab="structures" />}
          {activeTab === "schoolFeesLedger" && <AdminSchoolFeesManager initialSubTab="ledger" />}
          {activeTab === "myHr" && <TeacherMyHrPage />}
          {activeTab === "teacherNewQuestion" && <TeacherTabRenderer tab="new-question" />}
          {activeTab === "teacherMyQuestions" && <TeacherTabRenderer tab="my-questions" />}
          {activeTab === "teacherPersonalDb" && <TeacherTabRenderer tab="personal-database" />}
          {activeTab === "teacherExams" && <TeacherTabRenderer tab="exams" />}
          {activeTab === "teacherRoutine" && <TeacherTabRenderer tab="routine" />}
          {activeTab === "teacherOmr" && <TeacherTabRenderer tab="omr" />}
          {activeTab === "teacherOmrEvaluate" && <TeacherTabRenderer tab="omr-evaluate" />}
          {activeTab === "teacherSmartboard" && <TeacherTabRenderer tab="smartboard" />}
          {activeTab === "teacherPdfProtect" && <TeacherTabRenderer tab="pdf-protect" />}

          {/* TAB 4.1: Admin User Management & 2FA Controls */}
          {activeTab === "users" && <AdminUsersManager />}

          {/* TAB 4.2: Teacher Portal & Access Management */}
          {activeTab === "teachers" && <AdminTeachersManager />}

          {/* TAB 4.5: Manage Class-wise Subjects & NCTB Books */}
          {activeTab === "subjects" && <AdminSubjectsManager />}

          {/* TAB 4.8: Admin Roll Attendance Manager */}
          {activeTab === "attendance" && <AdminAttendanceManager />}

          {/* TAB 4.9: BulkSMSBD Notification & SMS Center */}
          {activeTab === "sms" && <AdminSmsManager />}

          {/* TAB 4.95: Visitors & IP Tracker */}
          {activeTab === "visitors" && (
            <AdminVisitorsManager
              initialTab="all"
              onOpenChatSession={(sid) => {
                setFocusedChatSessionId(sid);
                handleTabChange("liveChat");
              }}
            />
          )}
          {activeTab === "visitorsBlocked" && (
            <AdminVisitorsManager
              initialTab="blocked"
              onOpenChatSession={(sid) => {
                setFocusedChatSessionId(sid);
                handleTabChange("liveChat");
              }}
            />
          )}

          {/* TAB 4.96: Live Chat & AI Console */}
          {activeTab === "liveChat" && (
            <AdminLiveChatManager initialSessionId={focusedChatSessionId} />
          )}
          {activeTab === "liveChatAiBrain" && (
            <AdminLiveChatManager
              initialSessionId={focusedChatSessionId}
              initialAiModal
            />
          )}

          {/* TAB 4.97: Contact & Inquiry Messages Inbox */}
          {activeTab === "inquiries" && (
            <AdminInquiriesManager onCountChange={setInquiriesNewCount} />
          )}

          {/* TAB 4.975: Content & Search Analytics */}
          {activeTab === "contentAnalytics" && <AdminContentAnalytics />}

          {/* TAB 4.976: Auto Trial Expiry & Due Reminders */}
          {activeTab === "reminders" && <AdminRemindersManager />}

          {/* TAB 4.98: Global Theme & Font Studio */}
          {activeTab === "appearance" && <AdminAppearanceManager />}

          {/* TAB 4.99: Teacher Question Bank Bulk Upload */}
          {activeTab === "questionBank" && <AdminQuestionBankManager />}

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
                        <div
                          className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-brand-600 bg-brand-50 flex items-center justify-center shadow-md shrink-0"
                          style={{
                            width: "80px",
                            height: "80px",
                            minWidth: "80px",
                            minHeight: "80px",
                            maxWidth: "80px",
                            maxHeight: "80px",
                          }}
                        >
                          {adminProfile.image ? (
                            <img
                              src={adminProfile.image}
                              alt={adminProfile.name}
                              width={80}
                              height={80}
                              className="w-full h-full object-cover"
                              style={{
                                width: "80px",
                                height: "80px",
                                minWidth: "80px",
                                minHeight: "80px",
                                maxWidth: "80px",
                                maxHeight: "80px",
                                objectFit: "cover",
                              }}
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
                      নীলফামারী ক্যাডেট একাডেমি তথ্য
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
                        নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy)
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
                        {academyLanding.contact.address}
                      </p>
                      <p className="text-[11px] font-bold text-slate-500">
                        {academyLanding.contact.tradeLicense ||
                          "Trade License : 06891"}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                      <span className="text-slate-400 text-xs font-bold">
                        বিকাশ, নগদ ও হেল্পলাইন নম্বর
                      </span>
                      <p className="font-black font-bn-normal text-brand-700 text-base">
                        {academyLanding.contact.helpline}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                      <span className="text-slate-400 text-xs font-bold">
                        অফিশিয়াল ও লগইন ইমেইল
                      </span>
                      <p className="font-mono font-bold text-slate-800">
                        {academyLanding.contact.email || adminProfile.email}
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
                        শিক্ষার্থী, ফলাফল, ফি রেকর্ড এবং সকল ডাটাবেজ তথ্য নিরাপদ
                        JSON ফাইলে ডাউনলোড করুন।
                      </p>
                      <a
                        href="/api/admin/backup"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#772B91] hover:bg-slate-900 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer shadow-xs"
                      >
                        <FaCloudArrowDown className="w-3.5 h-3.5 text-amber-400" />
                        <span>সম্পূর্ণ ব্যাকআপ ডাউনলোড করুন</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5.1: Two-Factor Authentication Settings */}
          {activeTab === "settingsSecurity" && <TwoFactorSettingsCard />}

          {/* TAB 5.2: System API Keys & .env Manager */}
          {activeTab === "settingsEnv" && (
            <AdminEnvSettingsCard
              onAlertsUpdated={(count) => {
                if (count === 0) setAiApiAlerts([]);
              }}
            />
          )}

          {/* TAB 5.3: Dynamic Landing Page Content Manager */}
          {activeTab === "settingsLanding" && <AdminLandingManager />}

          {/* TAB 5.4: System Database Backup */}
          {activeTab === "settingsBackup" && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-2xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#772B91]/10 text-[#772B91] flex items-center justify-center">
                  <FaCloudArrowDown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800">
                    ওয়ান-ক্লিক সিস্টেম ডাটা ব্যাকআপ (JSON)
                  </h3>
                  <p className="text-xs text-slate-500">
                    শিক্ষার্থী, শিক্ষক, ভর্তি, ফলাফল, ফি রেকর্ড এবং সকল ডাটাবেজ তথ্য নিরাপদ JSON ফাইলে ডাউনলোড করুন।
                  </p>
                </div>
              </div>
              <a
                href="/api/admin/backup"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#772B91] hover:bg-[#5e2173] text-white font-bold text-xs px-5 py-3 rounded-xl transition cursor-pointer shadow-sm"
              >
                <FaCloudArrowDown className="w-4 h-4 text-amber-300" />
                <span>সম্পূর্ণ ডাটাবেজ ব্যাকআপ ডাউনলোড করুন</span>
              </a>
            </div>
          )}
        </main>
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
                    <span className="text-[10px] font-bold text-slate-400">
                      Backup
                    </span>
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
                    <span className="text-[10px] font-bold text-slate-400">
                      Audio Chime
                    </span>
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
                    <span className="text-[10px] font-bold text-slate-400">
                      Fullscreen
                    </span>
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
                    {
                      id: "dashboard",
                      label: "ড্যাশবোর্ড ওভারভিউ ও চার্ট",
                      icon: FaChartPie,
                      desc: "সার্বিক পরিসংখ্যান ও আয়",
                    },
                    {
                      id: "students",
                      label: "শিক্ষার্থী তালিকা ও প্রোফাইল",
                      icon: FaUsers,
                      desc: "ভর্তি, রোল ও আইডি কার্ড",
                    },
                    {
                      id: "users",
                      label: "ইউজার ও ২FA ম্যানেজমেন্ট",
                      icon: FaUsersGear,
                      desc: "রোল, সাসপেন্ড, পাসওয়ার্ড ও ২FA",
                    },
                    {
                      id: "teachers",
                      label: "শিক্ষক ও প্রতিষ্ঠান প্যানেল",
                      icon: FaBuildingColumns,
                      desc: "টিচার প্ল্যান ও প্রতিষ্ঠান অনুমোদন",
                    },
                    {
                      id: "courses",
                      label: "কোর্স ও অনলাইন ব্যাচ",
                      icon: FaGraduationCap,
                      desc: "কোর্স তৈরি ও ব্যাচ ম্যানেজমেন্ট",
                    },
                    {
                      id: "attendance",
                      label: "দৈনিক রোল উপস্থিতি",
                      icon: FaUserShield,
                      desc: "উপস্থিতি গ্রহণ ও শিট",
                    },
                    {
                      id: "subjects",
                      label: "বিষয় ও NCTB বই (৪র্থ-১২শ)",
                      icon: FaBookOpen,
                      desc: "বই ও সিলেবাস পরিচালনা",
                    },
                    {
                      id: "addResult",
                      label: "রেজাল্ট আপলোড ও মার্কশিট",
                      icon: FaAward,
                      desc: "পরীক্ষার নম্বর ও গ্রেড প্রকাশ",
                    },
                    {
                      id: "sms",
                      label: "বাল্ক ও সিঙ্গেল এসএমএস",
                      icon: FaCommentSms,
                      desc: "অভিভাবকদের নোটিফিকেশন",
                    },
                    {
                      id: "inquiries",
                      label: "ইনকোয়ারি ও যোগাযোগ বার্তা",
                      icon: FaInbox,
                      desc: "ভিজিটরদের মেসেজ ও ফলো-আপ",
                    },
                    {
                      id: "visitors",
                      label: "Visitors & IP Track",
                      icon: FaGlobe,
                      desc: "রিয়েল-টাইম ভিজিটর ও IP ফায়ারওয়াল",
                    },
                    {
                      id: "liveChat",
                      label: "Live Chat & AI কনসোল",
                      icon: FaComments,
                      desc: "শিক্ষার্থী চ্যাট ও Nova AI Brain",
                    },
                    {
                      id: "addPdf",
                      label: "নতুন শিট আপলোড",
                      icon: FaFilePdf,
                      desc: "ফ্রি ও পেইড লেকচার শিট",
                    },
                    {
                      id: "mcqQuiz",
                      label: "অনলাইন কুইজ ও প্রশ্ন",
                      icon: FaGraduationCap,
                      desc: "ক্লাস ভিত্তিক পরীক্ষা",
                    },
                    {
                      id: "notices",
                      label: "নোটিশ বোর্ড ও ঘোষণা",
                      icon: FaBell,
                      desc: "পাবলিক নোটিশ প্রকাশ ও আপডেট",
                    },
                    {
                      id: "banners",
                      label: "হিরো ব্যানার ও গ্যালারি",
                      icon: FaImages,
                      desc: "হোমপেজ স্লাইডার পরিচালনা",
                    },
                    {
                      id: "appearance",
                      label: "থিম ও ফন্ট স্টুডিও (Theme & Font)",
                      icon: FaPalette,
                      desc: "পুরো সাইটের রঙ, Li Ador Noirrit ও লেআউট",
                    },
                    {
                      id: "settings",
                      label: "অ্যাডমিন প্রোফাইল ও সেটিংস",
                      icon: FaBolt,
                      desc: "ছবি, পাসওয়ার্ড ও ব্যাকআপ",
                    },
                  ]
                    .filter(
                      (item) =>
                        !commandQuery.trim() ||
                        item.label
                          .toLowerCase()
                          .includes(commandQuery.toLowerCase()) ||
                        item.desc
                          .toLowerCase()
                          .includes(commandQuery.toLowerCase()),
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
                          <span className="text-[11px] text-slate-400">
                            {item.desc}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>যেকোনো অপশনে ক্লিক করলেই সাথে সাথে সেই পেজে চলে যাবে</span>
              <span className="font-mono">Nilphamari Cadet Academy ERP</span>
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
