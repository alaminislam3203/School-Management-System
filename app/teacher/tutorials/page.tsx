"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  FaBookOpen,
  FaChevronDown,
  FaChevronRight,
  FaCopy,
  FaCheck,
  FaMagnifyingGlass,
  FaArrowRight,
  FaArrowLeft,
  FaTriangleExclamation,
  FaBullseye,
  FaPenToSquare,
  FaBars,
  FaXmark,
  FaCircleCheck,
  FaLightbulb,
  FaStar,
  FaCircleQuestion,
  FaArrowUp,
  FaArrowUpRightFromSquare,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  TUTORIAL_CATEGORIES,
  TUTORIAL_ARTICLES,
  type TutorialArticle,
} from "@/lib/teacherTutorialsData";
import TutorialMockupPreview from "@/components/teacher/TutorialMockupPreview";

export default function TeacherTutorialsPage() {
  const [selectedId, setSelectedId] = useState<string>(TUTORIAL_ARTICLES[0].id);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(
    () => {
      const init: Record<string, boolean> = {};
      TUTORIAL_CATEGORIES.forEach((c) => {
        init[c.id] = true;
      });
      return init;
    },
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>("sec-intro");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TUTORIAL_ARTICLES;
    return TUTORIAL_ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.heading.toLowerCase().includes(q) ||
        a.categoryLabel.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const activeArticle: TutorialArticle = useMemo(() => {
    return (
      TUTORIAL_ARTICLES.find((a) => a.id === selectedId) || TUTORIAL_ARTICLES[0]
    );
  }, [selectedId]);

  const activeIndex = TUTORIAL_ARTICLES.findIndex(
    (a) => a.id === activeArticle.id,
  );
  const prevArticle =
    activeIndex > 0 ? TUTORIAL_ARTICLES[activeIndex - 1] : null;
  const nextArticle =
    activeIndex < TUTORIAL_ARTICLES.length - 1
      ? TUTORIAL_ARTICLES[activeIndex + 1]
      : null;

  const tocItems = useMemo(() => {
    const list: {
      id: string;
      label: string;
      kind: "intro" | "benefits" | "warning" | "step" | "best" | "faq";
    }[] = [{ id: "sec-intro", label: activeArticle.title, kind: "intro" }];
    if (activeArticle.benefits?.length) {
      list.push({
        id: "sec-benefits",
        label: "এই ফিচারের সুবিধা",
        kind: "benefits",
      });
    }
    if (activeArticle.warning) {
      list.push({
        id: "sec-warning",
        label: activeArticle.warning.title,
        kind: "warning",
      });
    }
    activeArticle.steps.forEach((s, idx) => {
      list.push({ id: `sec-step-${idx}`, label: s.title, kind: "step" });
    });
    if (activeArticle.bestPractices?.length || activeArticle.tips?.length) {
      list.push({ id: "sec-best", label: "সেরা চর্চা ও টিপস", kind: "best" });
    }
    if (activeArticle.faqs?.length) {
      list.push({ id: "sec-faq", label: "সাধারণ জিজ্ঞাসা (FAQ)", kind: "faq" });
    }
    return list;
  }, [activeArticle]);

  useEffect(() => {
    setActiveSectionId("sec-intro");
    const ids = tocItems.map((t) => t.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0.05 },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [tocItems]);

  const scrollToSection = (id: string) => {
    setActiveSectionId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectArticle = (id: string) => {
    setSelectedId(id);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopyPage = async () => {
    const lines = [
      `${activeArticle.categoryLabel} > ${activeArticle.title}`,
      `# ${activeArticle.heading}`,
      "",
      activeArticle.summary,
      "",
      `> ${activeArticle.callout}`,
      "",
      "## এই নির্দেশিকায় যা শিখবেন",
      ...activeArticle.learnPoints.map((p) => `- ${p}`),
      "",
      ...activeArticle.steps.flatMap((s) => [
        `### ${s.title}`,
        s.description,
        "",
      ]),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      toast.success("টিউটোরিয়াল কপি হয়েছে!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("কপি করা যায়নি");
    }
  };

  const renderSidebarTree = () => (
    <div className="space-y-2.5">
      {TUTORIAL_CATEGORIES.map((cat) => {
        const items = filteredArticles.filter((a) => a.categoryId === cat.id);
        if (items.length === 0) return null;
        const isOpen =
          Boolean(openCategories[cat.id]) || Boolean(searchQuery.trim());

        return (
          <div key={cat.id} className="space-y-1">
            <button
              type="button"
              onClick={() =>
                setOpenCategories((prev) => ({
                  ...prev,
                  [cat.id]: !prev[cat.id],
                }))
              }
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-black text-slate-800 hover:bg-slate-100 transition cursor-pointer"
            >
              <span>{cat.label}</span>
              <FaChevronDown
                className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${
                  isOpen ? "" : "-rotate-90"
                }`}
              />
            </button>

            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100 mt-1"
                  : "grid-rows-[0fr] opacity-0 pointer-events-none"
              }`}
            >
              <div className="overflow-hidden">
                <div className="pl-2 space-y-1 border-l-2 border-slate-100 ml-2.5 py-0.5">
                  {items.map((item) => {
                    const isActive = item.id === activeArticle.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectArticle(item.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                          isActive
                            ? "bg-blue-50 text-[#772B91] border border-blue-200 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                        }`}
                      >
                        {item.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="w-full space-y-5 pb-12">
      {/* Top Docs Header (Light Mode matching screenshot layout) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#772B91] text-white flex items-center justify-center shrink-0">
              <FaBookOpen className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black text-slate-900">
                নীলফামারী ক্যাডেট একাডেমি গাইড ও টিউটোরিয়াল
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">
                টিচার প্যানেলের প্রতিটি ফিচার ব্যবহারের ধাপে ধাপে নির্দেশিকা
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
          >
            {mobileNavOpen ? <FaXmark /> : <FaBars />}
            <span>মেনু</span>
          </button>
        </div>

        {/* Search Documentation + Ctrl K */}
        <div className="relative w-full sm:w-80">
          <FaMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ডকুমেন্টেশন অনুসন্ধান করুন..."
            className="w-full pl-9 pr-16 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
          <span className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded-md">
            CTRL K
          </span>
        </div>
      </div>

      {/* Mobile Docs Sidebar Drawer */}
      <div
        className={`lg:hidden grid transition-all duration-300 ease-in-out ${
          mobileNavOpen
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            {renderSidebarTree()}
          </div>
        </div>
      </div>

      {/* Main 3-Column Documentation Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Navigation Tree (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-3 bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs sticky top-4 max-h-[82vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {renderSidebarTree()}
        </aside>

        {/* Center Article Body (Light Mode) */}
        <article className="lg:col-span-9 xl:col-span-6 bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-8 space-y-7">
          {/* Breadcrumb + Copy Page */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
              <span>{activeArticle.categoryLabel}</span>
              <FaChevronRight className="w-2.5 h-2.5 text-slate-400" />
              <span className="text-[#772B91]">{activeArticle.title}</span>
            </div>

            <button
              type="button"
              onClick={handleCopyPage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <FaCheck className="w-3 h-3 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <FaCopy className="w-3 h-3 text-slate-500" />
                  <span>Copy page</span>
                </>
              )}
            </button>
          </div>

          {/* Heading & Summary */}
          <div id="sec-intro" className="space-y-3 scroll-mt-6">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
              {activeArticle.heading}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              {activeArticle.summary}
            </p>
          </div>

          {/* Callout Quote Box */}
          <div className="border-l-4 border-[#772B91] bg-blue-50/60 rounded-r-2xl px-4 py-3.5 text-xs sm:text-sm text-slate-700 italic leading-relaxed">
            {activeArticle.callout}
          </div>

          {/* What you'll learn */}
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              এই নির্দেশিকায় যা শিখবেন
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-medium">
              {activeArticle.learnPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#772B91] mt-2 shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Where is it useful Table */}
          {activeArticle.usageTable && activeArticle.usageTable.length > 0 && (
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <FaBullseye className="w-4 h-4 text-[#772B91]" />
                <span>কোথায় কাজে লাগবে?</span>
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-800 font-black">
                      <th className="py-2.5 px-4 w-1/3">প্রয়োজন</th>
                      <th className="py-2.5 px-4">কীভাবে ব্যবহার করবেন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {activeArticle.usageTable.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-4 font-bold text-slate-900">
                          {row.need}
                        </td>
                        <td className="py-2.5 px-4">{row.how}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Feature Benefits (ফিচারের সুবিধা) */}
          {activeArticle.benefits && activeArticle.benefits.length > 0 && (
            <div
              id="sec-benefits"
              className="space-y-3 border-t border-slate-100 pt-5 scroll-mt-6"
            >
              <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <FaBullseye className="w-4 h-4 text-emerald-600" />
                <span>এই ফিচারের সুবিধা</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-medium">
                {activeArticle.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <FaCircleCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Warning Box */}
          {activeArticle.warning && (
            <div
              id="sec-warning"
              className="p-4 sm:p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2 scroll-mt-6"
            >
              <div className="flex items-center gap-2 text-sm font-black text-amber-900">
                <FaTriangleExclamation className="w-4 h-4 text-amber-600" />
                <span>{activeArticle.warning.title}</span>
              </div>
              <ul className="space-y-1 text-xs sm:text-sm text-amber-900/90 pl-5 list-disc">
                {activeArticle.warning.points.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Numbered Steps with Visual UI Mockups / Screenshots */}
          <div className="space-y-6 border-t border-slate-100 pt-5">
            {activeArticle.steps.map((step, sIdx) => (
              <div
                key={sIdx}
                id={`sec-step-${sIdx}`}
                className="space-y-3 scroll-mt-6"
              >
                <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                  <FaPenToSquare className="w-4 h-4 text-[#772B91]" />
                  <span>{step.title}</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {step.description}
                </p>
                {Array.isArray(step.bullets) && step.bullets.length > 0 && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 pl-5 list-disc">
                    {step.bullets.map((bl, bIdx) => (
                      <li key={bIdx}>{bl}</li>
                    ))}
                  </ul>
                )}
                {step.mockupId && (
                  <TutorialMockupPreview
                    mockupId={step.mockupId}
                    caption={step.caption}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Best Practices (সেরা চর্চা) & Tips (টিপস) */}
          <div
            id="sec-best"
            className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-5 scroll-mt-6"
          >
            {activeArticle.bestPractices &&
              activeArticle.bestPractices.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <FaStar className="w-4 h-4 text-amber-500" />
                    <span>সেরা চর্চা (Best Practices)</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed pl-4 list-disc">
                    {activeArticle.bestPractices.map((bp, i) => (
                      <li key={i}>{bp}</li>
                    ))}
                  </ul>
                </div>
              )}

            {activeArticle.tips && activeArticle.tips.length > 0 && (
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2.5">
                <h3 className="text-sm font-black text-emerald-900 flex items-center gap-2">
                  <FaLightbulb className="w-4 h-4 text-emerald-600" />
                  <span>টিপস (Pro Tips)</span>
                </h3>
                <ul className="space-y-1.5 text-xs text-emerald-900/90 leading-relaxed pl-4 list-disc">
                  {activeArticle.tips.map((tp, i) => (
                    <li key={i}>{tp}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* FAQ Section (সাধারণ জিজ্ঞাসা) */}
          {activeArticle.faqs && activeArticle.faqs.length > 0 && (
            <div
              id="sec-faq"
              className="space-y-3 border-t border-slate-100 pt-5 scroll-mt-6"
            >
              <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <FaCircleQuestion className="w-4 h-4 text-[#772B91]" />
                <span>সাধারণ জিজ্ঞাসা (FAQ)</span>
              </h3>
              <div className="space-y-2.5">
                {activeArticle.faqs.map((faq, fIdx) => (
                  <div
                    key={fIdx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1"
                  >
                    <div className="text-xs sm:text-sm font-black text-slate-900">
                      প্রশ্ন: {faq.q}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      উত্তর: {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Direct Action CTA + Prev / Next Navigation */}
          <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Link
              href={activeArticle.ctaHref}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-black shadow-xs transition"
            >
              <span>{activeArticle.ctaLabel}</span>
              <FaArrowRight className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center gap-2">
              {prevArticle && (
                <button
                  type="button"
                  onClick={() => handleSelectArticle(prevArticle.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition"
                >
                  <FaArrowLeft className="w-3 h-3" />
                  <span className="truncate max-w-[130px]">
                    {prevArticle.title}
                  </span>
                </button>
              )}
              {nextArticle && (
                <button
                  type="button"
                  onClick={() => handleSelectArticle(nextArticle.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition"
                >
                  <span className="truncate max-w-[130px]">
                    {nextArticle.title}
                  </span>
                  <FaArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </article>

        {/* Right Sticky "এই পৃষ্ঠায় যা আছে " TOC */}
        <aside className="hidden xl:block xl:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs sticky top-4 max-h-[82vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] space-y-4">
          <div className="text-xs font-black text-slate-900 tracking-wide">
            এই পৃষ্ঠায় যা আছে
          </div>

          <nav className="space-y-1">
            {tocItems.map((item) => {
              const isCur = activeSectionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-start gap-2 transition cursor-pointer ${
                    isCur
                      ? "bg-blue-50 text-[#772B91] font-black"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-semibold"
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    {item.kind === "intro" && (
                      <FaPenToSquare className="w-3 h-3 text-slate-500" />
                    )}
                    {item.kind === "benefits" && (
                      <FaBullseye className="w-3 h-3 text-emerald-600" />
                    )}
                    {item.kind === "warning" && (
                      <FaTriangleExclamation className="w-3 h-3 text-amber-500" />
                    )}
                    {item.kind === "step" && (
                      <FaPenToSquare className="w-3 h-3 text-blue-600" />
                    )}
                    {item.kind === "best" && (
                      <FaStar className="w-3 h-3 text-amber-500" />
                    )}
                    {item.kind === "faq" && (
                      <FaCircleQuestion className="w-3 h-3 text-indigo-600" />
                    )}
                  </span>
                  <span className="leading-snug">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <Link
              href="/contact-us?tab=feedback"
              className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-[#772B91] transition"
            >
              <span>কোনো প্রশ্ন আছে ? আমাদের মতামত দিন।</span>
              <FaArrowUpRightFromSquare className="w-2.5 h-2.5" />
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-slate-900 transition cursor-pointer"
            >
              <span>উপরে স্ক্রোল করুন</span>
              <FaArrowUp className="w-3 h-3 rounded-full border border-slate-300 p-0.5" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
