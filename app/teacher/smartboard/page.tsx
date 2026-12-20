"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  FaArrowLeft,
  FaArrowRight,
  FaPlus,
  FaEye,
  FaEyeSlash,
  FaRotateLeft,
  FaRotateRight,
  FaArrowPointer,
  FaPen,
  FaSquare,
  FaCircle,
  FaArrowRightLong,
  FaEraser,
  FaPrint,
  FaMagnifyingGlassPlus,
  FaMagnifyingGlassMinus,
  FaExpand,
  FaCompress,
  FaXmark,
  FaCheck,
  FaTrashCan,
  FaPalette,
  FaFileLines,
  FaLayerGroup,
  FaPlay,
  FaAngleLeft,
  FaAngleRight,
  FaFolderOpen,
  FaClock,
  FaDownload,
  FaSpinner,
} from "react-icons/fa6";
import toast from "react-hot-toast";

// Helper for Bangla numbers
const BANGLA_NUMS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnNum(num: number | string): string {
  return String(num).replace(/\d/g, (d) => BANGLA_NUMS[parseInt(d, 10)] || d);
}

// 9 Questions from previous exam / screenshot
export interface SmartboardQuestion {
  id: string;
  questionNumber: number;
  questionText: string;
  options: { label: string; text: string }[];
  correctAnswer: number; // 0 for ক, 1 for খ, 2 for গ, 3 for ঘ
  boardTag?: string;
}

const DEFAULT_QUESTIONS: SmartboardQuestion[] = [
  {
    id: "q-1",
    questionNumber: 1,
    questionText: "'বৃষ্টি' কবিতায় তৃষিত বনের সাথে কী জেগে ওঠে?",
    options: [
      { label: "ক", text: "বিদগ্ধ আকাশ" },
      { label: "খ", text: "অরণ্যের কেয়া" },
      { label: "গ", text: "রৌদ্রদগ্ধ ধানক্ষেত" },
      { label: "ঘ", text: "তৃষাতপ্ত মন" },
    ],
    correctAnswer: 3,
    boardTag: "এসএসসি ২০২৬",
  },
  {
    id: "q-2",
    questionNumber: 2,
    questionText: "কপোতাক্ষ নদের জলকে কবি কীসের সাথে তুলনা করেছেন?",
    options: [
      { label: "ক", text: "নিশার স্বপন" },
      { label: "খ", text: "স্নেহের তৃষ্ণা" },
      { label: "গ", text: "মাতৃদুগ্ধ" },
      { label: "ঘ", text: "মায়ামন্ত্রধ্বনি" },
    ],
    correctAnswer: 2,
    boardTag: "এসএসসি ২০২৬",
  },
  {
    id: "q-3",
    questionNumber: 3,
    questionText: "'বোশেখ' কবিতায় ঝড়ো হাওয়া কার ঘর উড়িয়ে নিয়ে যায়?",
    options: [
      { label: "ক", text: "চাষির" },
      { label: "খ", text: "দুঃখী মায়ের" },
      { label: "গ", text: "টুনটুনি পাখির" },
      { label: "ঘ", text: "বাবুই পাখির" },
    ],
    correctAnswer: 2,
    boardTag: "এসএসসি ২০২৬",
  },
  {
    id: "q-4",
    questionNumber: 4,
    questionText:
      "'তোমাকে পাওয়ার জন্যে, হে স্বাধীনতা' কবিতায় বর্ণিত মাঝির নাম কী?",
    options: [
      { label: "ক", text: "সগীর আলী" },
      { label: "খ", text: "করিম শেখ" },
      { label: "গ", text: "মতলব মিয়া" },
      { label: "ঘ", text: "রুস্তম শেখ" },
    ],
    correctAnswer: 2,
    boardTag: "এসএসসি ২০২৬",
  },
  {
    id: "q-5",
    questionNumber: 5,
    questionText: "'আমি কোনো আগন্তুক নই' কবিতায় ডুমুরের ডালে কোন পাখি বসে আছে?",
    options: [
      { label: "ক", text: "শালিক" },
      { label: "খ", text: "দোয়েল" },
      { label: "গ", text: "টুনটুনি" },
      { label: "ঘ", text: "মাছরাঙা" },
    ],
    correctAnswer: 3,
    boardTag: "এসএসসি ২০২৬",
  },
  {
    id: "q-6",
    questionNumber: 6,
    questionText: "'বৃষ্টি' কবিতায় কবি কোথায় শিহরণ দেখতে পাচ্ছেন?",
    options: [
      { label: "ক", text: "মাঠে" },
      { label: "খ", text: "পথে" },
      { label: "গ", text: "অরণ্যে" },
      { label: "ঘ", text: "প্রান্তরে" },
    ],
    correctAnswer: 2,
    boardTag: "এসএসসি ২০২৬",
  },
  {
    id: "q-7",
    questionNumber: 7,
    questionText: "আসমানের তারাকে কবি সাক্ষী মেনেছেন কেন?",
    options: [
      { label: "ক", text: "সৌন্দর্যের কারণে" },
      { label: "খ", text: "উজ্জ্বলতার কারণে" },
      { label: "গ", text: "শাশ্বত অবস্থানের কারণে" },
      { label: "ঘ", text: "কবির খুব পছন্দের কারণে" },
    ],
    correctAnswer: 2,
    boardTag: "এসএসসি ২০২৬",
  },
  {
    id: "q-8",
    questionNumber: 8,
    questionText:
      "'তোমাকে পাওয়ার জন্যে, হে স্বাধীনতা' কবিতায় তেজি তরুণদের পদভারে ব্যক্ত হয়েছে —",
    options: [
      { label: "ক", text: "i ও ii" },
      { label: "খ", text: "i ও iii" },
      { label: "গ", text: "ii ও iii" },
      { label: "ঘ", text: "i, ii ও iii" },
    ],
    correctAnswer: 3,
    boardTag: "এসএসসি ২০২৬",
  },
  {
    id: "q-9",
    questionNumber: 9,
    questionText:
      "সকলের তরে সকলে আমরা প্রত্যেকে মোরা পরের তরে — উদ্দীপক ও 'উমর ফারুক' কবিতায় ফুটে উঠেছে —",
    options: [
      { label: "ক", text: "i ও ii" },
      { label: "খ", text: "i ও iii" },
      { label: "গ", text: "ii ও iii" },
      { label: "ঘ", text: "i, ii ও iii" },
    ],
    correctAnswer: 3,
    boardTag: "এসএসসি ২০২৬",
  },
];

// Available Board Background Types
export type BoardBgType =
  | "whiteboard"
  | "chalkboard"
  | "darkboard"
  | "grid"
  | "graphpaper"
  | "coordinate"
  | "isometric"
  | "circuit"
  | "chemistry"
  | "notebook"
  | "handwriting";

interface SlideItem {
  id: string;
  type: "question" | "blank";
  question?: SmartboardQuestion;
  canvasDataUrl?: string;
  selectedOption?: number | null;
  revealedAnswer?: boolean;
}

export default function SmartboardPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Slides State: Initial clean whiteboard slide (no questions pre-loaded)
  const [slides, setSlides] = useState<SlideItem[]>([
    {
      id: "slide-1",
      type: "blank",
    },
  ]);
  const [currentSlideIdx, setCurrentSlideIdx] = useState<number>(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [paperTitle, setPaperTitle] = useState<string>("স্মার্টবোর্ড");
  const [authorBrand, setAuthorBrand] = useState<string>("নীলফামারী ক্যাডেট একাডেমি");

  // Modals & Popovers
  const [showLoadModal, setShowLoadModal] = useState<boolean>(false);
  const [showBgPopover, setShowBgPopover] = useState<boolean>(false);
  const [boardBg, setBoardBg] = useState<BoardBgType>("whiteboard");

  // Drawing Tools State
  const [activeTool, setActiveTool] = useState<
    "pointer" | "pen" | "rect" | "circle" | "arrow" | "eraser"
  >("pen");
  const [penColor, setPenColor] = useState<string>("#dc2626"); // Default red like screenshot 1 & 4
  const [penWidth, setPenWidth] = useState<number>(4);
  const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
  const [showStrokePicker, setShowStrokePicker] = useState<boolean>(false);

  // Canvas Undo/Redo Stacks
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const isDrawingRef = useRef(false);
  const startPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const snapshotDataRef = useRef<ImageData | null>(null);

  // Zoom & Screen
  const [zoomLevel, setZoomLevel] = useState<number>(80);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Search in Load Modal
  const [searchPaperQuery, setSearchPaperQuery] = useState<string>("");
  const [searchedQuestions, setSearchedQuestions] = useState<any[]>([]);
  const [isLoadingSearch, setIsLoadingSearch] = useState<boolean>(false);
  const [currentStudioPaper, setCurrentStudioPaper] = useState<any | null>(
    null,
  );

  const currentSlide = slides[currentSlideIdx];

  // ─── CANVAS RESIZE & SYNC (COVERS FULL BOARD STAGE) ───
  const syncCanvasWithCurrentSlide = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Use parent container's actual dimensions so canvas covers full width and full height
    const rect = parent.getBoundingClientRect();
    const targetW = Math.max(1, Math.round(rect.width));
    const targetH = Math.max(1, Math.round(rect.height));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentSlide?.canvasDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = currentSlide.canvasDataUrl;
    }
  }, [currentSlide]);

  useEffect(() => {
    syncCanvasWithCurrentSlide();
  }, [currentSlideIdx, syncCanvasWithCurrentSlide]);

  // Window resize handler for canvas
  useEffect(() => {
    const handleResize = () => syncCanvasWithCurrentSlide();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [syncCanvasWithCurrentSlide]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Fetch institution name for branding
  useEffect(() => {
    async function loadInst() {
      try {
        const res = await fetch("/api/teacher/institution");
        const data = await res.json();
        if (data.success && data.institution?.institutionName) {
          setAuthorBrand(data.institution.institutionName);
        }
      } catch {}
    }
    loadInst();
  }, []);

  // Load question paper from QuestionStudio / URL query params
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const paper = params.get("paper");
      const loadParam = params.get("load");

      try {
        const saved = localStorage.getItem("teacher_smartboard_current_paper");
        if (saved) {
          const parsed = JSON.parse(saved);
          setCurrentStudioPaper(parsed);

          if (
            (loadParam === "current" || (paper && paper === parsed.title)) &&
            parsed &&
            Array.isArray(parsed.questions) &&
            parsed.questions.length > 0
          ) {
            setPaperTitle(parsed.title || "মডেল টেস্ট");
            if (parsed.author) setAuthorBrand(parsed.author);

            const loadedSlides: SlideItem[] = parsed.questions.map(
              (q: any, i: number) => ({
                id: "slide-" + (q.id || i + 1),
                type: "question",
                question: {
                  id: q.id || `q-${i + 1}`,
                  questionNumber: i + 1,
                  questionText: q.questionText || q.q,
                  options: Array.isArray(q.options)
                    ? q.options.map((opt: any, oIdx: number) => ({
                        label:
                          typeof opt === "string"
                            ? ["ক", "খ", "গ", "ঘ"][oIdx]
                            : opt.label || ["ক", "খ", "গ", "ঘ"][oIdx],
                        text: typeof opt === "string" ? opt : opt.text || "",
                      }))
                    : (q.opts || []).map((optText: string, oIdx: number) => ({
                        label: ["ক", "খ", "গ", "ঘ"][oIdx] || String(oIdx + 1),
                        text: optText,
                      })),
                  correctAnswer:
                    typeof q.correctAnswer === "number"
                      ? q.correctAnswer
                      : typeof q.ans === "number"
                        ? q.ans
                        : 0,
                  boardTag: q.boardTag || q.info || parsed.subject || "",
                },
                selectedOption: null,
                revealedAnswer: false,
              }),
            );

            setSlides(loadedSlides);
            setCurrentSlideIdx(0);
            toast.success(
              `${loadedSlides.length}টি প্রশ্ন নিয়ে স্মার্টবোর্ড প্রস্তুত!`,
            );
            return;
          }
        }
      } catch (err) {
        console.warn("Error reading teacher_smartboard_current_paper:", err);
      }

      if (paper) {
        setPaperTitle(decodeURIComponent(paper));
      }
    }
  }, []);

  // Live question search in Load Modal
  useEffect(() => {
    if (!searchPaperQuery.trim()) {
      setSearchedQuestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsLoadingSearch(true);
      try {
        const res = await fetch(
          `/api/teacher/questions?search=${encodeURIComponent(
            searchPaperQuery.trim(),
          )}&limit=15`,
        );
        const data = await res.json();
        if (data.success && Array.isArray(data.questions)) {
          setSearchedQuestions(data.questions);
        }
      } catch (err) {
        console.warn("Failed to fetch questions:", err);
      } finally {
        setIsLoadingSearch(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchPaperQuery]);

  // Save drawing state helper
  const saveCanvasSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL();
    setUndoStack((prev) => [...prev.slice(-15), dataUrl]);
    setRedoStack([]);

    // Update slide data
    setSlides((prev) =>
      prev.map((s, idx) =>
        idx === currentSlideIdx ? { ...s, canvasDataUrl: dataUrl } : s,
      ),
    );
  };

  // Undo / Redo
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const currentData = canvas.toDataURL();
    const prevData = undoStack[undoStack.length - 1];
    setRedoStack((r) => [currentData, ...r]);
    setUndoStack((u) => u.slice(0, -1));

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (prevData) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = prevData;
      setSlides((prev) =>
        prev.map((s, idx) =>
          idx === currentSlideIdx ? { ...s, canvasDataUrl: prevData } : s,
        ),
      );
    } else {
      setSlides((prev) =>
        prev.map((s, idx) =>
          idx === currentSlideIdx ? { ...s, canvasDataUrl: undefined } : s,
        ),
      );
    }
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const nextData = redoStack[0];
    const currentData = canvas.toDataURL();
    setUndoStack((u) => [...u, currentData]);
    setRedoStack((r) => r.slice(1));

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0);
    img.src = nextData;
    setSlides((prev) =>
      prev.map((s, idx) =>
        idx === currentSlideIdx ? { ...s, canvasDataUrl: nextData } : s,
      ),
    );
  };

  // ─── DRAWING EVENT HANDLERS ───
  const getCanvasCoords = (
    e:
      | React.MouseEvent<HTMLCanvasElement>
      | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / (rect.width || 1);
    const scaleY = canvas.height / (rect.height || 1);

    if ("touches" in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (
    e:
      | React.MouseEvent<HTMLCanvasElement>
      | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    if (activeTool === "pointer") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCanvasCoords(e);
    isDrawingRef.current = true;
    startPosRef.current = { x, y };

    // Save snapshot for shapes (rect, circle, arrow)
    snapshotDataRef.current = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height,
    );

    ctx.beginPath();
    ctx.moveTo(x, y);

    if (activeTool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = penWidth * 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = penColor;
      ctx.lineWidth = penWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    }
  };

  const drawMove = (
    e:
      | React.MouseEvent<HTMLCanvasElement>
      | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCanvasCoords(e);

    if (activeTool === "pen" || activeTool === "eraser") {
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (snapshotDataRef.current) {
      // Restore previous image data before drawing live shape preview
      ctx.putImageData(snapshotDataRef.current, 0, 0);
      ctx.beginPath();
      ctx.strokeStyle = penColor;
      ctx.lineWidth = penWidth;

      if (activeTool === "rect") {
        ctx.strokeRect(
          startPosRef.current.x,
          startPosRef.current.y,
          x - startPosRef.current.x,
          y - startPosRef.current.y,
        );
      } else if (activeTool === "circle") {
        const radius = Math.hypot(
          x - startPosRef.current.x,
          y - startPosRef.current.y,
        );
        ctx.arc(
          startPosRef.current.x,
          startPosRef.current.y,
          radius,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      } else if (activeTool === "arrow") {
        drawArrow(ctx, startPosRef.current.x, startPosRef.current.y, x, y);
      }
    }
  };

  const endDrawing = (
    e?:
      | React.MouseEvent<HTMLCanvasElement>
      | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.closePath();
      ctx.globalCompositeOperation = "source-over";
    }

    // Detect if this was a quick single tap to select an option underneath
    if (e && currentSlide?.type === "question") {
      let clientX = 0;
      let clientY = 0;
      if ("touches" in e) {
        const t = e.changedTouches[0];
        if (t) {
          clientX = t.clientX;
          clientY = t.clientY;
        }
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      if (clientX && clientY) {
        const rect = canvas.getBoundingClientRect();
        const curX = (clientX - rect.left) * (canvas.width / (rect.width || 1));
        const curY =
          (clientY - rect.top) * (canvas.height / (rect.height || 1));
        const dist = Math.hypot(
          curX - startPosRef.current.x,
          curY - startPosRef.current.y,
        );

        if (dist < 10) {
          const elements = document.elementsFromPoint(clientX, clientY);
          for (const el of elements) {
            const optAttr = el.getAttribute("data-option-index");
            if (optAttr !== null) {
              handleSelectOption(Number(optAttr));
              return;
            }
          }
        }
      }
    }

    saveCanvasSnapshot();
  };

  // Clear drawings on current slide
  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSlides((prev) =>
      prev.map((s, idx) =>
        idx === currentSlideIdx ? { ...s, canvasDataUrl: undefined } : s,
      ),
    );
    setUndoStack([]);
    setRedoStack([]);
    toast.success("বোর্ড পরিষ্কার করা হয়েছে");
  };

  // Export current slide as image
  const handleExportSlideAsImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const link = document.createElement("a");
      link.download = `${paperTitle}-slide-${currentSlideIdx + 1}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast.success("স্লাইড ড্রয়িং ছবি হিসেবে ডাউনলোড হয়েছে!");
    } catch {
      toast.error("ছবি ডাউনলোড ব্যর্থ হয়েছে");
    }
  };

  // Draw arrow helper
  function drawArrow(
    ctx: CanvasRenderingContext2D,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
  ) {
    const headLen = 14;
    const angle = Math.atan2(toY - fromY, toX - fromX);
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(
      toX - headLen * Math.cos(angle - Math.PI / 6),
      toY - headLen * Math.sin(angle - Math.PI / 6),
    );
    ctx.lineTo(
      toX - headLen * Math.cos(angle + Math.PI / 6),
      toY - headLen * Math.sin(angle + Math.PI / 6),
    );
    ctx.lineTo(toX, toY);
    ctx.fillStyle = penColor;
    ctx.fill();
  }

  // ─── SLIDE CONTROLS ───
  const handlePrevSlide = () => {
    if (currentSlideIdx > 0) {
      setCurrentSlideIdx(currentSlideIdx - 1);
    }
  };

  const handleNextSlide = () => {
    if (currentSlideIdx < slides.length - 1) {
      setCurrentSlideIdx(currentSlideIdx + 1);
    }
  };

  const handleAddBlankSlide = () => {
    const newSlide: SlideItem = {
      id: "blank-" + Date.now(),
      type: "blank",
    };
    setSlides([...slides, newSlide]);
    setCurrentSlideIdx(slides.length);
    toast.success("নতুন ব্ল্যাঙ্ক স্লাইড যুক্ত করা হয়েছে");
  };

  const handleDeleteSlide = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (slides.length <= 1) {
      toast.error("কমপক্ষে একটি স্লাইড থাকতে হবে");
      return;
    }
    const updated = slides.filter((_, i) => i !== idx);
    setSlides(updated);
    if (currentSlideIdx >= updated.length) {
      setCurrentSlideIdx(updated.length - 1);
    }
    toast.success("স্লাইড মুছে ফেলা হয়েছে");
  };

  const handleToggleAnswer = () => {
    if (!currentSlide || currentSlide.type !== "question") return;
    setSlides((prev) =>
      prev.map((s, idx) =>
        idx === currentSlideIdx
          ? { ...s, revealedAnswer: !s.revealedAnswer }
          : s,
      ),
    );
  };

  const handleSelectOption = (optIdx: number) => {
    if (!currentSlide || currentSlide.type !== "question") return;
    setSlides((prev) =>
      prev.map((s, idx) =>
        idx === currentSlideIdx
          ? {
              ...s,
              selectedOption: s.selectedOption === optIdx ? null : optIdx,
            }
          : s,
      ),
    );
  };

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Print all slides
  const handlePrintAll = () => {
    window.print();
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.key === "ArrowLeft") handlePrevSlide();
      else if (e.key === "ArrowRight") handleNextSlide();
      else if (e.key === " ") {
        e.preventDefault();
        handleToggleAnswer();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentSlideIdx, slides.length]);

  // Load question paper from modal or API
  const handleLoadPaper = (
    title: string,
    customQList?: any[],
    brandName?: string,
  ) => {
    setPaperTitle(title);
    if (brandName) setAuthorBrand(brandName);

    const source =
      customQList && customQList.length > 0 ? customQList : DEFAULT_QUESTIONS;
    const newSlides: SlideItem[] = source.map((q: any, i: number) => ({
      id: "slide-" + (q.id || i + 1),
      type: "question",
      question: {
        id: String(q.id || `q-${i + 1}`),
        questionNumber: i + 1,
        questionText: q.questionText || q.q,
        options: Array.isArray(q.options)
          ? q.options.map((opt: any, oIdx: number) => ({
              label:
                typeof opt === "string"
                  ? ["ক", "খ", "গ", "ঘ"][oIdx]
                  : opt.label || ["ক", "খ", "গ", "ঘ"][oIdx],
              text: typeof opt === "string" ? opt : opt.text || "",
            }))
          : (q.opts || []).map((optText: string, oIdx: number) => ({
              label: ["ক", "খ", "গ", "ঘ"][oIdx] || String(oIdx + 1),
              text: optText,
            })),
        correctAnswer:
          typeof q.correctAnswer === "number"
            ? q.correctAnswer
            : typeof q.ans === "number"
              ? q.ans
              : 0,
        boardTag: q.boardTag || q.info || q.chapter || "",
      },
      selectedOption: null,
      revealedAnswer: false,
    }));

    setSlides(newSlides);
    setCurrentSlideIdx(0);
    setShowLoadModal(false);
    toast.success(`'${title}' থেকে ${newSlides.length}টি প্রশ্ন লোড হয়েছে!`);
  };

  // Helper to fetch ICT questions on demand
  const handleLoadIctPaper = async () => {
    try {
      const res = await fetch("/api/teacher/questions?subject=ICT&limit=25");
      const data = await res.json();
      if (
        data.success &&
        Array.isArray(data.questions) &&
        data.questions.length > 0
      ) {
        handleLoadPaper(
          "তথ্য ও যোগাযোগ প্রযুক্তি (ICT) মডেল টেস্ট",
          data.questions,
          "এইচএসসি ২০২৬",
        );
      } else {
        handleLoadPaper("তথ্য ও যোগাযোগ প্রযুক্তি (ICT)", DEFAULT_QUESTIONS);
      }
    } catch {
      handleLoadPaper("তথ্য ও যোগাযোগ প্রযুক্তি (ICT)", DEFAULT_QUESTIONS);
    }
  };

  // Get CSS background style for boardBg
  const getBoardBgStyle = (): React.CSSProperties => {
    switch (boardBg) {
      case "chalkboard":
        return {
          backgroundColor: "#163826",
          backgroundImage:
            "radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          color: "#f1f5f9",
        };
      case "darkboard":
        return {
          backgroundColor: "#0f172a",
          backgroundImage:
            "radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          color: "#ffffff",
        };
      case "grid":
        return {
          backgroundColor: "#ffffff",
          backgroundImage:
            "linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        };
      case "graphpaper":
        return {
          backgroundColor: "#f8fafc",
          backgroundImage:
            "linear-gradient(to right, #cbd5e1 1.5px, transparent 1.5px), linear-gradient(to bottom, #cbd5e1 1.5px, transparent 1.5px), linear-gradient(to right, #f1f5f9 1px, transparent 1px), linear-gradient(to bottom, #f1f5f9 1px, transparent 1px)",
          backgroundSize: "100px 100px, 100px 100px, 20px 20px, 20px 20px",
        };
      case "coordinate":
        return {
          backgroundColor: "#ffffff",
          backgroundImage:
            "linear-gradient(to right, #94a3b8 2px, transparent 2px), linear-gradient(to bottom, #94a3b8 2px, transparent 2px), linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)",
          backgroundPosition: "center center",
          backgroundSize: "100% 100%, 100% 100%, 25px 25px, 25px 25px",
        };
      case "isometric":
        return {
          backgroundColor: "#ffffff",
          backgroundImage: "radial-gradient(#94a3b8 1.2px, transparent 1.2px)",
          backgroundSize: "25px 25px",
        };
      case "circuit":
        return {
          backgroundColor: "#ffffff",
          backgroundImage:
            "radial-gradient(circle, #64748b 1.5px, transparent 1.5px)",
          backgroundSize: "40px 40px",
        };
      case "chemistry":
        return {
          backgroundColor: "#ffffff",
          backgroundImage: "radial-gradient(#cbd5e1 1.5px, transparent 1.5px)",
          backgroundSize: "32px 32px",
        };
      case "notebook":
        return {
          backgroundColor: "#ffffff",
          backgroundImage:
            "linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)",
          backgroundSize: "100% 32px",
          borderLeft: "60px solid #fee2e2",
        };
      case "handwriting":
        return {
          backgroundColor: "#ffffff",
          backgroundImage:
            "linear-gradient(to bottom, #93c5fd 1px, transparent 1px), linear-gradient(to bottom, #fca5a5 1px, transparent 1px)",
          backgroundSize: "100% 40px, 100% 20px",
        };
      case "whiteboard":
      default:
        return { backgroundColor: "#ffffff", color: "#0f172a" };
    }
  };

  const isDarkBoard = boardBg === "chalkboard" || boardBg === "darkboard";

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col w-full bg-slate-900 text-slate-800 overflow-hidden font-sans select-none ${
        isFullscreen
          ? "h-screen"
          : "h-[calc(100vh-100px)] min-h-[680px] rounded-2xl shadow-2xl border border-slate-700/80"
      }`}
    >
      {/* ─── 1. TOP HEADER (SCREENSHOT 1) ─── */}
      <header className="h-11 bg-[#0B1E38] text-white px-4 flex items-center justify-between border-b border-slate-700 shrink-0 z-30">
        <div className="flex items-center gap-3">
          <span className="text-xs sm:text-sm font-semibold tracking-wide text-slate-100">
            Interactive Smart Board
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* New Clean Board Button */}
          <button
            onClick={() => {
              setSlides([{ id: "blank-" + Date.now(), type: "blank" }]);
              setCurrentSlideIdx(0);
              setPaperTitle("স্মার্টবোর্ড");
              setUndoStack([]);
              setRedoStack([]);
              const canvas = canvasRef.current;
              if (canvas) {
                const ctx = canvas.getContext("2d");
                if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
              }
              toast.success("নতুন খালি বোর্ড প্রস্তুত করা হয়েছে");
            }}
            className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-bangla border border-white/20 transition-all flex items-center gap-1.5 shadow-2xs"
            title="সব ক্লিয়ার করে নতুন বোর্ড খুলুন"
          >
            <FaPlus className="w-3 h-3 text-yellow-400" />
            <span>নতুন বোর্ড</span>
          </button>

          {/* Load Question Paper Button */}
          <button
            onClick={() => setShowLoadModal(true)}
            className="px-3 py-1 rounded bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white text-xs font-bangla font-semibold transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <FaFileLines className="w-3 h-3 text-white" />
            <span>প্রশ্নপত্র লোড</span>
          </button>
        </div>
      </header>

      {/* ─── 2. MAIN WORKSPACE (SIDEBAR + BOARD STAGE) ─── */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* ─── LEFT SIDEBAR: SLIDES THUMBNAILS ─── */}
        <aside
          className={`bg-slate-100 border-r border-slate-200 transition-all duration-300 flex flex-col shrink-0 z-20 ${
            sidebarCollapsed ? "w-0 overflow-hidden" : "w-52 sm:w-60"
          }`}
        >
          {/* Sidebar Top: Title + +Blank */}
          <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-white">
            <span className="text-xs font-bold text-slate-700 font-sans">
              Slides ({slides.length})
            </span>
            <button
              onClick={handleAddBlankSlide}
              className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center gap-1 shadow-2xs transition-colors"
            >
              <FaPlus className="w-2.5 h-2.5" />
              <span>Blank</span>
            </button>
          </div>

          {/* Slides List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 no-scrollbar">
            {slides.length === 0 ? (
              <div className="p-4 text-center space-y-3">
                <button
                  onClick={() => setShowLoadModal(true)}
                  className="w-full py-2 px-3 rounded-lg bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white text-xs font-bold font-bangla transition-colors shadow-2xs"
                >
                  প্রশ্নপত্র লোড করুন
                </button>
                <button
                  onClick={handleAddBlankSlide}
                  className="w-full py-2 px-3 rounded-lg border-2 border-dashed border-slate-300 hover:border-slate-400 text-slate-600 text-xs font-medium transition-colors"
                >
                  + Add Blank Slide at End
                </button>
              </div>
            ) : (
              slides.map((s, idx) => {
                const isActive = idx === currentSlideIdx;
                return (
                  <div
                    key={s.id}
                    onClick={() => setCurrentSlideIdx(idx)}
                    className={`group relative rounded-xl border p-2.5 cursor-pointer transition-all bg-white text-left ${
                      isActive
                        ? "border-2 border-blue-500 shadow-xs"
                        : "border-slate-200 hover:border-slate-300 hover:shadow-2xs"
                    }`}
                  >
                    {/* Delete button on hover */}
                    <button
                      onClick={(e) => handleDeleteSlide(idx, e)}
                      title="মুছুন"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity"
                    >
                      <FaTrashCan className="w-3 h-3 text-rose-500" />
                    </button>

                    {/* Slide Header */}
                    <div className="text-[10px] text-slate-400 font-medium mb-1">
                      {s.type === "question"
                        ? `Question ${idx + 1}`
                        : "Blank Slide"}
                    </div>

                    {/* Preview Text */}
                    <div className="text-[11px] text-slate-700 font-bangla line-clamp-2 leading-relaxed min-h-[32px]">
                      {s.type === "question"
                        ? s.question?.questionText
                        : "ড্রয়িং বা নোট তৈরির জন্য খালি স্লাইড"}
                    </div>

                    {/* Footer badge */}
                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded bg-slate-700 text-white flex items-center justify-center font-bold text-[9px]">
                          {idx + 1}
                        </span>
                        <span className="flex items-center gap-1 text-slate-600">
                          <FaFileLines className="w-2.5 h-2.5 text-slate-400" />
                          <span>
                            {s.type === "question" ? "Question" : "Canvas"}
                          </span>
                        </span>
                      </div>
                      <span className="font-semibold text-slate-400">
                        {s.type === "question" ? "MCQ" : "Canvas"}
                      </span>
                    </div>
                  </div>
                );
              })
            )}

            {slides.length > 0 && (
              <button
                onClick={handleAddBlankSlide}
                className="w-full py-2.5 rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 text-slate-600 hover:text-blue-600 text-xs font-medium transition-all flex items-center justify-center gap-1.5"
              >
                <FaPlus className="w-3 h-3" />
                <span>Add Blank Slide at End</span>
              </button>
            )}
          </div>
        </aside>

        {/* Sidebar Toggle Handle Button */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? "সাইডবার খুলুন" : "সাইডবার লুকান"}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-30 w-5 h-10 bg-slate-800/90 hover:bg-slate-900 text-white flex items-center justify-center rounded-r-md shadow-md transition-all"
          style={{
            left: sidebarCollapsed ? "0" : undefined,
          }}
        >
          {sidebarCollapsed ? (
            <FaAngleRight className="w-3 h-3" />
          ) : (
            <FaAngleLeft className="w-3 h-3" />
          )}
        </button>

        {/* ─── MAIN BOARD STAGE ─── */}
        <main
          className="flex-1 relative flex flex-col justify-between overflow-hidden"
          style={getBoardBgStyle()}
        >
          {/* Top Decorative Chevron Ribbon Banners (Screenshot 1, 3, 4) */}
          <div className="flex items-center justify-between p-4 sm:p-6 select-none z-10 pointer-events-none">
            {/* Left Ribbon Banner */}
            <div
              className="bg-[#A30B37] text-white px-6 py-2 text-sm sm:text-base font-black tracking-wide font-bangla shadow-md flex items-center"
              style={{
                clipPath:
                  "polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%)",
              }}
            >
              <span>{paperTitle}</span>
            </div>

            {/* Right Ribbon Banner */}
            <div
              className="bg-[#A30B37] text-white px-6 py-2 text-sm sm:text-base font-bold tracking-wide shadow-md flex items-center font-sans"
              style={{
                clipPath:
                  "polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%)",
              }}
            >
              <span>{authorBrand}</span>
            </div>
          </div>

          {/* ─── SLIDE CONTENT (QUESTION OR BLANK) ─── */}
          <div className="flex-1 flex flex-col justify-center px-6 sm:px-16 lg:px-20 z-0 overflow-y-auto">
            {currentSlide?.type === "question" && currentSlide.question ? (
              <div
                className="w-full max-w-5xl mx-auto space-y-6 transition-transform duration-200 origin-center"
                style={{ transform: `scale(${zoomLevel / 100})` }}
              >
                {/* Question Label with Pill */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#0F2442] text-white flex items-center justify-center font-bold text-sm font-bangla">
                      {toBnNum(currentSlide.question.questionNumber)}
                    </span>
                    <span
                      className={`text-xs font-bold font-bangla ${
                        isDarkBoard ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      প্রশ্ন{" "}
                      {currentSlide.question.boardTag
                        ? `• ${currentSlide.question.boardTag}`
                        : ""}
                    </span>
                  </div>

                  {/* Mode Helper Badge */}
                  <div className="text-[11px] font-semibold font-bangla text-slate-400">
                    {activeTool === "pointer" ? (
                      <span className="text-blue-500 font-bold">
                        👆 পয়েন্টার মোড (অপশন নির্বাচন সক্রিয়)
                      </span>
                    ) : (
                      <span>
                        ✏️ ড্রয়িং মোড (সরাসরি লিখুন বা অপশনে ট্যাপ করুন)
                      </span>
                    )}
                  </div>
                </div>

                {/* 2-Column Question & Options Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Column: Question Text */}
                  <div className="lg:col-span-6">
                    <h2
                      className={`text-xl sm:text-2xl lg:text-3xl font-black leading-relaxed font-bangla ${
                        isDarkBoard ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {currentSlide.question.questionText}
                    </h2>
                  </div>

                  {/* Right Column: 4 Options List */}
                  <div className="lg:col-span-6 space-y-3">
                    {currentSlide.question.options.map((opt, optIdx) => {
                      const isCorrect =
                        currentSlide.question?.correctAnswer === optIdx;
                      const isRevealed =
                        currentSlide.revealedAnswer && isCorrect;
                      const isSelected = currentSlide.selectedOption === optIdx;
                      const isWrongSelected =
                        currentSlide.revealedAnswer && isSelected && !isCorrect;

                      return (
                        <div
                          key={optIdx}
                          data-option-index={optIdx}
                          onClick={() => handleSelectOption(optIdx)}
                          className={`w-full p-3.5 sm:p-4 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 shadow-2xs ${
                            isRevealed
                              ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold ring-2 ring-emerald-400"
                              : isWrongSelected
                                ? "bg-rose-50 border-rose-400 text-rose-900 font-bold ring-2 ring-rose-300"
                                : isSelected
                                  ? "bg-blue-50 border-blue-500 text-blue-900 font-semibold ring-1 ring-blue-300"
                                  : isDarkBoard
                                    ? "bg-slate-800/80 border-slate-700 text-slate-100 hover:bg-slate-700"
                                    : "bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <span
                            data-option-index={optIdx}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 font-bangla ${
                              isRevealed
                                ? "bg-emerald-600 text-white"
                                : isWrongSelected
                                  ? "bg-rose-600 text-white"
                                  : isSelected
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {opt.label}
                          </span>

                          <span
                            data-option-index={optIdx}
                            className="text-sm sm:text-base font-bangla flex-1"
                          >
                            {opt.text}
                          </span>

                          {isRevealed && (
                            <span className="text-emerald-600 font-bold text-xs bg-emerald-100 px-2 py-0.5 rounded-full font-bangla shrink-0">
                              সঠিক উত্তর ✓
                            </span>
                          )}

                          {isWrongSelected && (
                            <span className="text-rose-600 font-bold text-xs bg-rose-100 px-2 py-0.5 rounded-full font-bangla shrink-0">
                              ভুল উত্তর ✗
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* ─── TRANSPARENT HTML5 DRAWING CANVAS OVERLAY ─── */}
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={drawMove}
            onMouseUp={endDrawing}
            onMouseLeave={endDrawing}
            onTouchStart={startDrawing}
            onTouchMove={drawMove}
            onTouchEnd={endDrawing}
            className={`absolute inset-0 w-full h-full z-10 touch-none ${
              activeTool === "pointer"
                ? "cursor-default pointer-events-none"
                : "cursor-crosshair pointer-events-auto"
            }`}
            style={{ width: "100%", height: "100%", display: "block" }}
          />

          {/* ─── RIGHT FLOATING TOOLBARS (SCREENSHOT 1 & 4) ─── */}
          {/* Top-Right Palette Icon (Screenshot 1 & 5) */}
          <div className="absolute top-4 right-4 z-20">
            <button
              onClick={() => setShowBgPopover(!showBgPopover)}
              title="বোর্ড ব্যাকগ্রাউন্ড পরিবর্তন"
              className="w-10 h-10 rounded-2xl bg-white shadow-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-all"
            >
              <FaPalette className="w-4 h-4" />
            </button>
          </div>

          {/* Right Floating Vertical Control Pill (Screenshot 1, 4) */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-2 p-1.5 rounded-2xl bg-white/95 backdrop-blur-xs shadow-xl border border-slate-200">
            {/* Color Circle Trigger */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowColorPicker(!showColorPicker);
                  setShowStrokePicker(false);
                }}
                title="রং নির্বাচন করুন"
                className="w-8 h-8 rounded-full border-2 border-white shadow-xs transition-transform hover:scale-110 flex items-center justify-center"
                style={{ backgroundColor: penColor }}
              />

              {/* Color Picker Dropdown */}
              {showColorPicker && (
                <div className="absolute right-12 top-0 bg-white p-2.5 rounded-xl shadow-2xl border border-slate-200 grid grid-cols-4 gap-2 w-40 z-30">
                  {[
                    "#dc2626", // Red
                    "#06b6d4", // Cyan
                    "#2563eb", // Blue
                    "#facc15", // Green
                    "#f59e0b", // Amber
                    "#9333ea", // Purple
                    "#0f172a", // Black
                    "#ffffff", // White
                  ].map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setPenColor(c);
                        setShowColorPicker(false);
                      }}
                      className="w-7 h-7 rounded-full border border-slate-300 hover:scale-110 transition-transform"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Stroke Width Teardrop Icon */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowStrokePicker(!showStrokePicker);
                  setShowColorPicker(false);
                }}
                title="পেন্সিল সাইজ"
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <div
                  className="rounded-full bg-slate-800"
                  style={{
                    width: `${penWidth * 1.5}px`,
                    height: `${penWidth * 1.5}px`,
                  }}
                />
              </button>

              {/* Stroke Size Dropdown */}
              {showStrokePicker && (
                <div className="absolute right-12 top-0 bg-white p-2 rounded-xl shadow-2xl border border-slate-200 flex flex-col gap-1 w-28 z-30">
                  {[
                    { label: "চিকন", val: 2 },
                    { label: "মাঝারি", val: 5 },
                    { label: "মোটা", val: 10 },
                    { label: "বড়", val: 16 },
                  ].map((s) => (
                    <button
                      key={s.val}
                      onClick={() => {
                        setPenWidth(s.val);
                        setShowStrokePicker(false);
                      }}
                      className={`px-2.5 py-1 text-xs rounded-md font-bangla flex items-center justify-between ${
                        penWidth === s.val
                          ? "bg-blue-50 text-blue-700 font-bold"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span>{s.label}</span>
                      <span
                        className="rounded-full bg-slate-800"
                        style={{ width: `${s.val}px`, height: `${s.val}px` }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stroke Size Dot Indicator */}
            <div className="w-8 h-8 flex items-center justify-center text-slate-800">
              <span className="w-2 h-2 rounded-full bg-black" />
            </div>
          </div>
        </main>
      </div>

      {/* ─── 3. BOTTOM CONTROL TOOLBAR (SCREENSHOT 1) ─── */}
      <footer className="h-14 bg-white border-t border-slate-200 px-3 sm:px-6 flex items-center justify-between shrink-0 z-30">
        {/* Left Group: Slide Navigation + Show Answer */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Prev Slide */}
          <button
            onClick={handlePrevSlide}
            disabled={currentSlideIdx === 0}
            title="পূর্ববর্তী স্লাইড"
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <FaArrowLeft className="w-3 h-3" />
          </button>

          {/* Slide Count */}
          <div className="px-2 text-xs font-bold text-slate-800 font-bangla tracking-wide">
            {toBnNum(currentSlideIdx + 1)} / {toBnNum(slides.length)}
          </div>

          {/* Next Slide */}
          <button
            onClick={handleNextSlide}
            disabled={currentSlideIdx === slides.length - 1}
            title="পরবর্তী স্লাইড"
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <FaArrowRight className="w-3 h-3" />
          </button>

          {/* + Blank Slide Button */}
          <button
            onClick={handleAddBlankSlide}
            className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium font-sans transition-colors"
          >
            <FaPlus className="w-3 h-3 text-slate-500" />
            <span>Blank Slide</span>
          </button>

          {/* Show Answer Toggle Button */}
          <button
            onClick={handleToggleAnswer}
            disabled={currentSlide?.type !== "question"}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              currentSlide?.revealedAnswer
                ? "bg-yelllow-600 text-white border-yellow-600 shadow-2xs font-bold"
                : "border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {currentSlide?.revealedAnswer ? (
              <FaEyeSlash className="w-3.5 h-3.5" />
            ) : (
              <FaEye className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span className="font-sans">Show Answer</span>
          </button>
        </div>

        {/* Center Group: Canvas Drawing Tools */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Undo */}
          <button
            onClick={handleUndo}
            title="পূর্বাবস্থায় ফেরত (Undo)"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <FaRotateLeft className="w-3.5 h-3.5" />
          </button>

          {/* Redo */}
          <button
            onClick={handleRedo}
            title="পুনরায় করুন (Redo)"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <FaRotateRight className="w-3.5 h-3.5" />
          </button>

          {/* Pointer Tool */}
          <button
            onClick={() => setActiveTool("pointer")}
            title="কার্সর মোড"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              activeTool === "pointer"
                ? "bg-slate-800 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FaArrowPointer className="w-3.5 h-3.5" />
          </button>

          {/* Pen Tool (Screenshot 1: Active Navy Circle) */}
          <button
            onClick={() => setActiveTool("pen")}
            title="কলম / পেন"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              activeTool === "pen"
                ? "bg-[#0F2442] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FaPen className="w-3.5 h-3.5" />
          </button>

          {/* Rectangle Shape */}
          <button
            onClick={() => setActiveTool("rect")}
            title="আয়তক্ষেত্র"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              activeTool === "rect"
                ? "bg-slate-800 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FaSquare className="w-3.5 h-3.5" />
          </button>

          {/* Circle Shape */}
          <button
            onClick={() => setActiveTool("circle")}
            title="বৃত্ত"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              activeTool === "circle"
                ? "bg-slate-800 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FaCircle className="w-3.5 h-3.5" />
          </button>

          {/* Arrow Tool */}
          <button
            onClick={() => setActiveTool("arrow")}
            title="তীর চিহ্ন"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              activeTool === "arrow"
                ? "bg-slate-800 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FaArrowRightLong className="w-3.5 h-3.5" />
          </button>

          {/* Eraser Tool */}
          <button
            onClick={() => setActiveTool("eraser")}
            title="ইরেজার / রাবার"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              activeTool === "eraser"
                ? "bg-slate-800 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FaEraser className="w-3.5 h-3.5" />
          </button>

          {/* Clear Canvas */}
          <button
            onClick={handleClearCanvas}
            title="বোর্ডের ড্রয়িং মুছুন"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
          >
            <FaTrashCan className="w-3.5 h-3.5" />
          </button>

          {/* Download Slide Image */}
          <button
            onClick={handleExportSlideAsImage}
            title="স্লাইড ইমেজ ডাউনলোড করুন"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <FaDownload className="w-3.5 h-3.5" />
          </button>

          {/* Print All Slides Button (Screenshot 1) */}
          <button
            onClick={handlePrintAll}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F2442] hover:bg-slate-800 text-white text-xs font-bold font-bangla transition-colors shadow-2xs ml-1"
          >
            <FaPrint className="w-3 h-3" />
            <span>সব স্লাইড প্রিন্ট</span>
          </button>
        </div>

        {/* Right Group: Zoom & Fullscreen */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Zoom Out */}
          <button
            onClick={() => setZoomLevel((z) => Math.max(50, z - 10))}
            title="জুম আউট"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <FaMagnifyingGlassMinus className="w-3.5 h-3.5" />
          </button>

          {/* Zoom Level Indicator */}
          <span className="text-xs font-bold text-slate-700 font-sans min-w-[36px] text-center">
            {zoomLevel}%
          </span>

          {/* Zoom In */}
          <button
            onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
            title="জুম ইন"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <FaMagnifyingGlassPlus className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle Button */}
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? "নরমাল স্ক্রিন" : "ফুলস্ক্রিন"}
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors ml-1"
          >
            {isFullscreen ? (
              <FaCompress className="w-3.5 h-3.5" />
            ) : (
              <FaExpand className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </footer>

      {/* ─── 4. BOARD BACKGROUND POPOVER (SCREENSHOT 5) ─── */}
      {showBgPopover && (
        <div className="absolute right-6 top-16 z-50 bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 w-80 max-h-[80vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h4 className="text-sm font-bold text-slate-800 font-sans">
              Board Background
            </h4>
            <button
              onClick={() => setShowBgPopover(false)}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <FaXmark className="w-4 h-4" />
            </button>
          </div>

          {/* Group 1: GENERAL */}
          <div className="space-y-2 mb-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              GENERAL
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {/* Whiteboard */}
              <button
                onClick={() => {
                  setBoardBg("whiteboard");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-white ${
                  boardBg === "whiteboard"
                    ? "border-2 border-blue-600 shadow-xs ring-2 ring-blue-100"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                {boardBg === "whiteboard" && (
                  <span className="absolute top-2 right-2 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    Active
                  </span>
                )}
                <span className="text-[11px] font-semibold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Whiteboard
                </span>
              </button>

              {/* Chalkboard */}
              <button
                onClick={() => {
                  setBoardBg("chalkboard");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-[#1e382b] ${
                  boardBg === "chalkboard"
                    ? "border-2 border-blue-600 shadow-xs ring-2 ring-blue-100"
                    : "border-slate-700 hover:border-slate-500"
                }`}
              >
                {boardBg === "chalkboard" && (
                  <span className="absolute top-2 right-2 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    Active
                  </span>
                )}
                <span className="text-[11px] font-semibold text-slate-800 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Chalkboard
                </span>
              </button>

              {/* Dark Board */}
              <button
                onClick={() => {
                  setBoardBg("darkboard");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-[#111827] ${
                  boardBg === "darkboard"
                    ? "border-2 border-blue-600 shadow-xs ring-2 ring-blue-100"
                    : "border-slate-700 hover:border-slate-500"
                }`}
              >
                {boardBg === "darkboard" && (
                  <span className="absolute top-2 right-2 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    Active
                  </span>
                )}
                <span className="text-[11px] font-semibold text-slate-800 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Dark Board
                </span>
              </button>
            </div>
          </div>

          {/* Group 2: MATH */}
          <div className="space-y-2 mb-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              MATH
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {/* Grid */}
              <button
                onClick={() => {
                  setBoardBg("grid");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-white bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:12px_12px] ${
                  boardBg === "grid"
                    ? "border-2 border-blue-600 shadow-xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="text-[11px] font-semibold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Grid
                </span>
              </button>

              {/* Graph Paper */}
              <button
                onClick={() => {
                  setBoardBg("graphpaper");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-slate-50 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] ${
                  boardBg === "graphpaper"
                    ? "border-2 border-blue-600 shadow-xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="text-[11px] font-semibold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Graph Paper
                </span>
              </button>

              {/* Coordinate Plane */}
              <button
                onClick={() => {
                  setBoardBg("coordinate");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-white bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] ${
                  boardBg === "coordinate"
                    ? "border-2 border-blue-600 shadow-xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="text-[11px] font-semibold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Coordinate Plane
                </span>
              </button>

              {/* Isometric Grid */}
              <button
                onClick={() => {
                  setBoardBg("isometric");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-white bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:14px_14px] ${
                  boardBg === "isometric"
                    ? "border-2 border-blue-600 shadow-xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="text-[11px] font-semibold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Isometric Grid
                </span>
              </button>
            </div>
          </div>

          {/* Group 3: SCIENCE */}
          <div className="space-y-2 mb-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              SCIENCE
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {/* Circuit Workspace */}
              <button
                onClick={() => {
                  setBoardBg("circuit");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-white ${
                  boardBg === "circuit"
                    ? "border-2 border-blue-600 shadow-xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="absolute top-2 left-2 text-slate-400 text-xs font-mono">
                  + &nbsp; + &nbsp; +
                </div>
                <span className="text-[11px] font-semibold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Circuit Workspace
                </span>
              </button>

              {/* Chemistry Hexagon */}
              <button
                onClick={() => {
                  setBoardBg("chemistry");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-white ${
                  boardBg === "chemistry"
                    ? "border-2 border-blue-600 shadow-xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="absolute top-2 left-2 text-slate-300 text-[10px] font-mono">
                  • &nbsp; • &nbsp; •
                </div>
                <span className="text-[11px] font-semibold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Chemistry Hexagon
                </span>
              </button>
            </div>
          </div>

          {/* Group 4: WRITING */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              WRITING
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {/* Notebook */}
              <button
                onClick={() => {
                  setBoardBg("notebook");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-white border-l-4 border-l-red-300 ${
                  boardBg === "notebook"
                    ? "border-2 border-blue-600 shadow-xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="text-[11px] font-semibold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Notebook
                </span>
              </button>

              {/* Handwriting */}
              <button
                onClick={() => {
                  setBoardBg("handwriting");
                  setShowBgPopover(false);
                }}
                className={`relative h-20 rounded-xl border p-2 flex flex-col justify-end text-left transition-all bg-white ${
                  boardBg === "handwriting"
                    ? "border-2 border-blue-600 shadow-xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="absolute top-4 inset-x-0 border-b border-blue-300" />
                <span className="text-[11px] font-semibold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 inline-block w-fit">
                  Handwriting
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── 5. QUESTION PAPER SELECTION MODAL (SCREENSHOT 2) ─── */}
      {showLoadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="bg-[#1E293B] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-sm sm:text-base font-bangla">
                প্রশ্নপত্র সিলেক্ট করুন
              </h3>
              <button
                onClick={() => setShowLoadModal(false)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              <div>
                <h4 className="text-base font-bold text-slate-900 font-bangla">
                  সাম্প্রতিক প্রশ্নপত্র
                </h4>
                <p className="text-xs text-slate-500 font-bangla mt-0.5">
                  স্মার্টবোর্ডে প্রদর্শনের জন্য প্রশ্নপত্র নির্বাচন করুন
                </p>
              </div>

              {/* Search Box & Limit Dropdown */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <FaMagnifyingGlassPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchPaperQuery}
                    onChange={(e) => setSearchPaperQuery(e.target.value)}
                    placeholder="প্রশ্ন, শ্রেণি, বিষয় বা অধ্যায় খুঁজুন..."
                    className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bangla"
                  />
                </div>

                <div className="shrink-0 flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-700 bg-slate-50">
                  <span className="text-[11px] text-slate-500 font-bangla">
                    সর্বশেষ
                  </span>
                  <span className="font-bold font-bangla">১০টি</span>
                </div>
              </div>

              {/* Papers List */}
              <div className="space-y-3 pt-1">
                {/* When User is Searching */}
                {searchPaperQuery.trim() !== "" ? (
                  isLoadingSearch ? (
                    <div className="py-10 flex flex-col items-center justify-center text-slate-500 gap-2">
                      <FaSpinner className="w-6 h-6 animate-spin text-blue-600" />
                      <p className="text-xs font-bangla">
                        প্রশ্ন খোঁজা হচ্ছে...
                      </p>
                    </div>
                  ) : searchedQuestions.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-1">
                        <span className="text-xs font-bold text-slate-700 font-bangla">
                          {toBnNum(searchedQuestions.length)}টি প্রশ্ন পাওয়া
                          গেছে
                        </span>
                        <button
                          onClick={() =>
                            handleLoadPaper(
                              `অনুসন্ধান: ${searchPaperQuery}`,
                              searchedQuestions,
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white text-xs font-bold font-bangla shadow-2xs transition-colors flex items-center gap-1.5"
                        >
                          <FaCheck className="w-3 h-3" />
                          <span>সবগুলো লোড করুন</span>
                        </button>
                      </div>

                      {searchedQuestions.map((q, qIdx) => (
                        <div
                          key={q.id || qIdx}
                          className="bg-white rounded-xl border border-slate-200 p-3.5 hover:border-blue-400 hover:shadow-xs transition-all flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-slate-800 font-bangla line-clamp-2">
                              {toBnNum(qIdx + 1)}. {q.questionText || q.q}
                            </p>
                            <div className="text-[11px] text-slate-500 font-bangla flex items-center gap-2">
                              <span>{q.subject || "সাধারণ"}</span>
                              {q.chapter && (
                                <>
                                  <span>•</span>
                                  <span>{q.chapter}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              handleLoadPaper(
                                q.questionText?.slice(0, 20) ||
                                  "নির্বাচিত প্রশ্ন",
                                [q],
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold font-bangla shrink-0 transition-colors"
                          >
                            সিলেক্ট
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center text-slate-500">
                      <p className="text-sm font-bangla font-semibold">
                        কোনো প্রশ্ন পাওয়া যায়নি
                      </p>
                      <p className="text-xs text-slate-400 font-bangla mt-1">
                        অন্য কোনো বিষয় বা কীওয়ার্ড দিয়ে অনুসন্ধান করুন
                      </p>
                    </div>
                  )
                ) : (
                  <>
                    {/* Item 0: Question Studio Paper if Available */}
                    {currentStudioPaper &&
                      Array.isArray(currentStudioPaper.questions) &&
                      currentStudioPaper.questions.length > 0 && (
                        <div className="bg-gradient-to-r from-emerald-50/50 to-white rounded-xl border-2 border-emerald-300 p-4 flex items-center justify-between gap-4 hover:shadow-xs transition-all">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                              <FaFileLines className="w-5 h-5" />
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h5 className="text-sm font-bold text-slate-900 font-bangla">
                                  {currentStudioPaper.title ||
                                    "কাস্টম তৈরি প্রশ্নপত্র"}
                                </h5>
                                <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold font-bangla">
                                  প্রশ্ন মেকার থেকে
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 font-bangla flex items-center gap-2">
                                <span>
                                  {currentStudioPaper.className ||
                                    "কাস্টম শ্রেণি"}
                                </span>
                                <span>•</span>
                                <span>
                                  {currentStudioPaper.subject || "কাস্টম বিষয়"}
                                </span>
                              </div>
                              <div className="text-[11px] text-emerald-700 font-bangla font-semibold">
                                মোট প্রশ্ন:{" "}
                                {toBnNum(currentStudioPaper.questions.length)}টি
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() =>
                              handleLoadPaper(
                                currentStudioPaper.title || "কাস্টম প্রশ্নপত্র",
                                currentStudioPaper.questions,
                                currentStudioPaper.author,
                              )
                            }
                            className="px-4 py-2 rounded-lg bg-[#facc15] hover:bg-[#0A1E3C] text-slate-950 hover:text-white text-xs font-bold font-bangla flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
                          >
                            <FaCheck className="w-3 h-3" />
                            <span>Select</span>
                          </button>
                        </div>
                      )}

                    {/* Item 1: আইসিটি প্রশ্ন ব্যাংক */}
                    <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-4 hover:border-slate-300 hover:shadow-xs transition-all">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <FaFileLines className="w-5 h-5" />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h5 className="text-sm font-bold text-slate-900 font-bangla">
                              এইচএসসি তথ্য ও যোগাযোগ প্রযুক্তি (ICT) মডেল টেস্ট
                            </h5>
                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold font-bangla">
                              প্রশ্ন ব্যাংক
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 font-bangla flex items-center gap-2">
                            <span>এইচএসসি</span>
                            <span>•</span>
                            <span>আইসিটি (ICT)</span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-bangla">
                            অধ্যায়: কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold font-bangla">
                              ২৫টি বহুনির্বাচনী
                            </span>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1 font-sans">
                              <FaClock className="w-2.5 h-2.5" />
                              Active Bank
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={handleLoadIctPaper}
                        className="px-4 py-2 rounded-lg bg-[#0F2442] hover:bg-slate-800 text-white text-xs font-bold font-bangla flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
                      >
                        <FaCheck className="w-3 h-3" />
                        <span>Select</span>
                      </button>
                    </div>

                    {/* Item 2: মডেল টেস্ট (নবম/দশম বাংলা ১ম পত্র) */}
                    <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-4 hover:border-slate-300 hover:shadow-xs transition-all">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                          <FaFileLines className="w-5 h-5" />
                        </div>

                        <div className="space-y-1">
                          <h5 className="text-sm font-bold text-slate-900 font-bangla">
                            মডেল টেস্ট (এসএসসি ২০২৬)
                          </h5>
                          <div className="text-xs text-slate-500 font-bangla flex items-center gap-2">
                            <span>নবম/দশম</span>
                            <span>•</span>
                            <span>বাংলা ১ম পত্র</span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-bangla">
                            অধ্যায়: এসএসসি ২০২৬ প্রশ্ন
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold font-bangla">
                              বহুনির্বাচনী
                            </span>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1 font-sans">
                              <FaClock className="w-2.5 h-2.5" />
                              19 hours ago
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          handleLoadPaper("মডেল টেস্ট", DEFAULT_QUESTIONS)
                        }
                        className="px-4 py-2 rounded-lg bg-[#0F2442] hover:bg-slate-800 text-white text-xs font-bold font-bangla flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
                      >
                        <FaCheck className="w-3 h-3" />
                        <span>Select</span>
                      </button>
                    </div>

                    {/* Item 3: পদার্থবিজ্ঞান অর্ধ-বার্ষিক */}
                    <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-4 hover:border-slate-300 hover:shadow-xs transition-all">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                          <FaFileLines className="w-5 h-5" />
                        </div>

                        <div className="space-y-1">
                          <h5 className="text-sm font-bold text-slate-900 font-bangla">
                            পদার্থবিজ্ঞান চূড়ান্ত মডেল টেস্ট
                          </h5>
                          <div className="text-xs text-slate-500 font-bangla flex items-center gap-2">
                            <span>এইচএসসি</span>
                            <span>•</span>
                            <span>পদার্থবিজ্ঞান ১ম পত্র</span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-bangla">
                            অধ্যায়: ভেক্টর ও গতিবিদ্যা
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold font-bangla">
                              বহুনির্বাচনী
                            </span>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1 font-sans">
                              <FaClock className="w-2.5 h-2.5" />2 days ago
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          handleLoadPaper("পদার্থবিজ্ঞান চূড়ান্ত মডেল টেস্ট")
                        }
                        className="px-4 py-2 rounded-lg bg-[#0F2442] hover:bg-slate-800 text-white text-xs font-bold font-bangla flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
                      >
                        <FaCheck className="w-3 h-3" />
                        <span>Select</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500 font-bangla">
              <span>
                {toBnNum(
                  searchPaperQuery.trim()
                    ? searchedQuestions.length
                    : 3 + (currentStudioPaper ? 1 : 0),
                )}
                টি অপশন উপলব্ধ
              </span>
              <button
                onClick={() =>
                  toast.success("প্রশ্নপত্রের তালিকা আপডেট করা হয়েছে")
                }
                className="text-blue-600 hover:underline font-medium"
              >
                রিফ্রেশ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
