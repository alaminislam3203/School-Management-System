"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { DEFAULT_NOTICES, NoticeItem } from "@/lib/defaultNotices";
import { DEFAULT_BANNERS, BannerItem } from "@/lib/defaultBanners";
import {
  DEFAULT_LANDING_CONTENT,
  getStoredLandingContent,
  LandingDirectorInfo,
} from "@/lib/defaultLandingContent";
import {
  FaArrowRight,
  FaThumbtack,
  FaChevronUp,
  FaChevronDown,
} from "react-icons/fa6";

export function getOptimizedBannerSrc(
  imageUrl: string,
  isMobile: boolean,
): string {
  if (!imageUrl)
    return isMobile ? "/banners/banner1-mobile.webp" : "/banners/banner1.webp";

  // 1. First Banner (Local or Cloudinary uploaded copy)
  if (
    imageUrl.includes("banner1") ||
    imageUrl.includes("1794223199909") ||
    imageUrl.includes("-----------_--------------------")
  ) {
    return isMobile ? "/banners/banner1-mobile.webp" : "/banners/banner1.webp";
  }

  // 2. Second Banner (Local or Cloudinary uploaded copy)
  if (
    imageUrl.includes("banner2") ||
    imageUrl.includes("1794223305333") ||
    imageUrl.includes("----------_---------------------")
  ) {
    return isMobile ? "/banners/banner2-mobile.webp" : "/banners/banner2.webp";
  }

  // 3. Dynamic Cloudinary Optimization (forces WebP/AVIF and proper responsive width)
  if (
    imageUrl.includes("res.cloudinary.com") &&
    imageUrl.includes("/upload/")
  ) {
    const transform = isMobile
      ? "f_auto,q_auto,w_640,c_limit"
      : "f_auto,q_auto,w_1280,c_limit";
    if (!imageUrl.includes("f_auto")) {
      return imageUrl.replace("/upload/", `/upload/${transform}/`);
    }
    return imageUrl;
  }

  // 4. Default: convert local extensions to .webp
  return imageUrl.replace(/\.(png|jpg|jpeg)$/i, ".webp");
}

export default function HeroSection() {
  // 1. Pinned Top Notices State (Vertical Swipe-Up)
  const [pinnedNotices, setPinnedNotices] = useState<NoticeItem[]>([]);

  const [noticeIndex, setNoticeIndex] = useState<number>(0);
  const [noticeTransitioning, setNoticeTransitioning] = useState<boolean>(true);
  const [noticePaused, setNoticePaused] = useState<boolean>(false);

  // 2. Hero Banners State (Horizontal Full-Width Auto-Swipe, No Buttons)
  const [banners, setBanners] = useState<BannerItem[]>(
    DEFAULT_BANNERS.filter((b) => b.isActive),
  );
  const [bannerIndex, setBannerIndex] = useState<number>(0);
  const [bannerTransitioning, setBannerTransitioning] = useState<boolean>(true);
  const touchStartXRef = useRef<number | null>(null);

  // 3. Principal / Director Card State (Right side of Hero Banner)
  const [director, setDirector] = useState<LandingDirectorInfo>(
    DEFAULT_LANDING_CONTENT.director,
  );

  useEffect(() => {
    try {
      const stored = getStoredLandingContent();
      if (stored?.director) {
        setDirector(stored.director);
      }
    } catch {}

    fetch("/api/landing", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.content?.director) {
          setDirector({
            ...DEFAULT_LANDING_CONTENT.director,
            ...data.content.director,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchLatestNotices = () => {
      fetch(`/api/notices?_t=${Date.now()}`, { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (data.notices && Array.isArray(data.notices)) {
            const all: NoticeItem[] = data.notices;
            const pinned = all.filter((n) => Boolean(n.isPinned));
            const unpinned = all.filter((n) => !n.isPinned);
            const topNotices = [...pinned, ...unpinned].slice(0, 5);
            setPinnedNotices(topNotices);
          }
        })
        .catch(() => {});
    };

    fetchLatestNotices();

    const handleUpdate = () => {
      fetchLatestNotices();
    };
    window.addEventListener("noticesUpdated", handleUpdate);

    fetch("/api/banners", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.banners && Array.isArray(data.banners)) {
          const activeList = data.banners
            .filter((b: BannerItem) => b.isActive)
            .map((b: BannerItem) => {
              if (
                b.imageUrl.includes("banner1") ||
                b.imageUrl.includes("1794223199909") ||
                b.imageUrl.includes("-----------_--------------------")
              ) {
                return { ...b, imageUrl: "/banners/banner1.webp" };
              }
              if (
                b.imageUrl.includes("banner2") ||
                b.imageUrl.includes("1794223305333") ||
                b.imageUrl.includes("----------_---------------------")
              ) {
                return { ...b, imageUrl: "/banners/banner2.webp" };
              }
              return b;
            });

          if (activeList.length > 0) {
            setBanners((prev) => {
              if (JSON.stringify(prev) === JSON.stringify(activeList))
                return prev;
              return activeList;
            });
          }
        }
      })
      .catch(() => {});

    return () => {
      window.removeEventListener("noticesUpdated", handleUpdate);
    };
  }, []);

  // --- Notice Vertical Swipe-Up Logic ---
  const totalNotices = pinnedNotices.length;
  const extendedNotices =
    totalNotices > 1 ? [...pinnedNotices, pinnedNotices[0]] : pinnedNotices;

  useEffect(() => {
    if (totalNotices <= 1 || noticePaused) return;
    const initialDelay = setTimeout(() => {
      const timer = setInterval(() => {
        setNoticeTransitioning(true);
        setNoticeIndex((prev) => prev + 1);
      }, 3500);
      return () => clearInterval(timer);
    }, 1000);
    return () => clearTimeout(initialDelay);
  }, [totalNotices, noticePaused]);

  useEffect(() => {
    if (totalNotices <= 1) return;
    if (noticeIndex === totalNotices) {
      const timeout = setTimeout(() => {
        setNoticeTransitioning(false);
        setNoticeIndex(0);
      }, 650);
      return () => clearTimeout(timeout);
    }
  }, [noticeIndex, totalNotices]);

  const handleNextNotice = () => {
    if (totalNotices <= 1 || noticeIndex >= totalNotices) return;
    setNoticeTransitioning(true);
    setNoticeIndex((prev) => prev + 1);
  };

  const handlePrevNotice = () => {
    if (totalNotices <= 1) return;
    setNoticeTransitioning(true);
    setNoticeIndex((prev) => (prev <= 0 ? totalNotices - 1 : prev - 1));
  };

  const activeNoticeDot = totalNotices > 0 ? noticeIndex % totalNotices : 0;

  // --- Banner Horizontal Auto-Swipe Logic (No Buttons) ---
  const totalBanners = banners.length;
  const extendedBanners = totalBanners > 1 ? [...banners, banners[0]] : banners;

  useEffect(() => {
    if (totalBanners <= 1) return;
    const timer = setInterval(() => {
      setBannerTransitioning(true);
      setBannerIndex((prev) => prev + 1);
    }, 4000);
    return () => clearInterval(timer);
  }, [totalBanners]);

  useEffect(() => {
    if (totalBanners <= 1) return;
    if (bannerIndex === totalBanners) {
      const timeout = setTimeout(() => {
        setBannerTransitioning(false);
        setBannerIndex(0);
      }, 750);
      return () => clearTimeout(timeout);
    }
  }, [bannerIndex, totalBanners]);

  // Touch & Mouse Drag Swipe Support (Buttonless Natural Swipe)
  const handleTouchStart = (clientX: number) => {
    touchStartXRef.current = clientX;
  };

  const handleTouchEnd = (clientX: number) => {
    if (touchStartXRef.current === null || totalBanners <= 1) return;
    const diff = touchStartXRef.current - clientX;
    touchStartXRef.current = null;

    if (Math.abs(diff) > 40) {
      setBannerTransitioning(true);
      if (diff > 0) {
        // Swiped left -> next banner
        if (bannerIndex < totalBanners) {
          setBannerIndex((prev) => prev + 1);
        }
      } else {
        // Swiped right -> previous banner
        setBannerIndex((prev) => (prev <= 0 ? totalBanners - 1 : prev - 1));
      }
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5" suppressHydrationWarning>
      {/* Primary H1 Heading for Googlebot & AI Search Crawlers */}
      <h1 className="sr-only">
        নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy) — শ্রেণি ৪-১২ শিক্ষা ও অনলাইন কোচিং
        প্ল্যাটফর্ম | আনন্দবাবুর পুল, নীলফামারী সদর
      </h1>
      {/* 2. Smooth Vertical Swipe-Up Pinned Notice Board (Shown right after Hero Banner) */}
      <div
        onMouseEnter={() => setNoticePaused(true)}
        onMouseLeave={() => setNoticePaused(false)}
        className="order-2 bg-white rounded-2xl border border-slate-200/95 shadow-sm px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex items-center gap-2.5 sm:gap-3.5 overflow-hidden relative group"
      >
        <Link
          href="/notices"
          className="bg-[#772B91] hover:bg-[#A60D26] text-white text-xs font-extrabold px-3 sm:px-3.5 py-2 rounded-xl shrink-0 flex items-center gap-1.5 shadow-xs uppercase tracking-wider transition"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300"></span>
          </span>
          <span>নোটিশ বোর্ড</span>
        </Link>

        <div className="relative h-9 sm:h-10 flex-1 overflow-hidden">
          <div
            style={{
              transform: `translateY(-${noticeIndex * 100}%)`,
              transition: noticeTransitioning
                ? "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "none",
            }}
            className="w-full h-full"
          >
            {totalNotices === 0 ? (
              <div className="w-full h-9 sm:h-10 flex items-center pr-1">
                <Link
                  href="/notices"
                  className="flex items-center gap-2 min-w-0 flex-1 group/item"
                >
                  <span className="inline-flex items-center gap-1 bg-red-50 text-[#C8102E] border border-red-200/80 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0">
                    <FaThumbtack className="w-2.5 h-2.5 -rotate-45 text-[#C8102E]" />
                    <span className="hidden xs:inline">নোটিশ</span>
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-600 truncate">
                    নীলফামারী ক্যাডেট একাডেমির অফিসিয়াল নোটিশ বোর্ডে স্বাগতম
                  </span>
                </Link>
              </div>
            ) : (
              extendedNotices.map((notice, idx) => (
                <div
                  key={`${notice.id}-${idx}`}
                  className="w-full h-9 sm:h-10 flex items-center justify-between gap-3 pr-1"
                >
                  <Link
                    href="/notices"
                    className="flex items-center gap-2 min-w-0 flex-1 group/item"
                  >
                    <span className="inline-flex items-center gap-1 bg-red-50 text-[#C8102E] border border-red-200/80 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0">
                      <FaThumbtack className="w-2.5 h-2.5 -rotate-45 text-[#C8102E]" />
                      <span className="hidden xs:inline">
                        {notice.categoryLabel || "জরুরি নোটিশ"}
                      </span>
                    </span>

                    <span className="text-xs sm:text-sm font-bold text-[#772B91] group-hover/item:text-[#C8102E] truncate transition-colors">
                      {notice.title}
                    </span>
                  </Link>

                  {notice.date && (
                    <span className="hidden lg:inline-block text-[11px] font-semibold text-slate-600 bg-slate-50 px-2.5 py-0.5 rounded-md border border-slate-200/70 shrink-0">
                      {notice.date}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 pl-1 border-l border-slate-100">
          {totalNotices > 1 && (
            <div className="hidden sm:flex flex-col items-center justify-center gap-1 px-1">
              {pinnedNotices.map((n, i) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setNoticeTransitioning(true);
                    setNoticeIndex(i);
                  }}
                  aria-label={`নোটিশ ${i + 1}`}
                  className={`rounded-full transition-all duration-300 ${
                    activeNoticeDot === i
                      ? "w-1.5 h-3.5 bg-[#772B91]"
                      : "w-1.5 h-1.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          )}

          {totalNotices > 1 && (
            <div className="hidden md:flex flex-col gap-0.5">
              <button
                type="button"
                onClick={handlePrevNotice}
                aria-label="পূর্ববর্তী নোটিশ"
                title="পূর্ববর্তী নোটিশ"
                className="w-5 h-4 rounded bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-[#C8102E] flex items-center justify-center transition"
              >
                <FaChevronUp className="w-2.5 h-2.5" />
              </button>
              <button
                type="button"
                onClick={handleNextNotice}
                aria-label="পরবর্তী নোটিশ"
                title="পরবর্তী নোটিশ"
                className="w-5 h-4 rounded bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-[#C8102E] flex items-center justify-center transition"
              >
                <FaChevronDown className="w-2.5 h-2.5" />
              </button>
            </div>
          )}

          <Link
            href="/notices"
            aria-label="সকল নোটিশ দেখুন"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#C8102E] hover:text-white bg-red-50 hover:bg-[#772B91] px-2.5 sm:px-3 py-1.5 rounded-xl border border-red-200/70 transition shrink-0"
          >
            <span className="hidden sm:inline">সকল নোটিশ</span>
            <FaArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* 1. Hero Banner (Left) + Principal / Head Teacher Card (Right) */}
      <div className="order-1 pt-2 sm:pt-3 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
        <section
          onTouchStart={(e) => handleTouchStart(e.touches[0].clientX)}
          onTouchEnd={(e) => handleTouchEnd(e.changedTouches[0].clientX)}
          onMouseDown={(e) => handleTouchStart(e.clientX)}
          onMouseUp={(e) => handleTouchEnd(e.clientX)}
          className="lg:col-span-9 rounded-xl sm:rounded-2xl overflow-hidden bg-[#061226] select-none shadow-md flex items-center"
        >
          <div
            style={{
              transform: `translateX(-${bannerIndex * 100}%)`,
              transition: bannerTransitioning
                ? "transform 750ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "none",
            }}
            className="flex w-full"
          >
            {extendedBanners.map((banner, idx) => {
              const isFirst = idx === 0;
              const mobileSrc = getOptimizedBannerSrc(banner.imageUrl, true);
              const desktopSrc = getOptimizedBannerSrc(banner.imageUrl, false);

              const imgElement = (
                <div className="w-full aspect-[3/1] relative overflow-hidden bg-[#061226]">
                  <picture className="w-full h-full block">
                    <source
                      media="(max-width: 768px)"
                      srcSet={mobileSrc}
                      type="image/webp"
                    />
                    <source srcSet={desktopSrc} type="image/webp" />
                    <img
                      src={desktopSrc}
                      alt={banner.title || "নীলফামারী ক্যাডেট একাডেমি ব্যানার"}
                      draggable={false}
                      loading={isFirst ? "eager" : "lazy"}
                      // @ts-expect-error React 18 / HTML fetchPriority
                      fetchpriority={isFirst ? "high" : "auto"}
                      fetchPriority={isFirst ? "high" : "auto"}
                      decoding={isFirst ? "sync" : "async"}
                      className="w-full h-full object-cover block"
                    />
                  </picture>
                </div>
              );

              return (
                <div key={`${banner.id}-${idx}`} className="w-full shrink-0">
                  {banner.linkUrl ? (
                    <Link href={banner.linkUrl} className="block w-full">
                      {imgElement}
                    </Link>
                  ) : (
                    imgElement
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Side: Principal / Head Teacher Card */}
        <aside className="lg:col-span-3 bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-md overflow-hidden flex flex-col justify-between">
          <div className="bg-[#772B91] text-white px-3.5 py-2 text-xs sm:text-sm font-black tracking-wide text-center lg:text-left shrink-0">
            প্রধান শিক্ষক
          </div>

          <div className="flex-1 bg-slate-50/70 p-2.5 flex items-center justify-center overflow-hidden min-h-[160px] lg:min-h-0">
            <img
              src={director.image || "/chairman.webp"}
              alt={director.name || "প্রধান শিক্ষক"}
              className="w-full h-full max-h-[210px] lg:max-h-[220px] object-cover object-top rounded-lg border border-slate-200/80 shadow-xs"
            />
          </div>

          <div className="px-3 py-2 text-center bg-white border-t border-slate-100 shrink-0">
            <h3 className="text-xs sm:text-sm font-black text-slate-900 truncate">
              {director.name || "মোঃ সুজন হোসেন"}
            </h3>
            <p className="text-[11px] font-bold text-[#772B91] truncate">
              প্রধান শিক্ষক ও পরিচালক
            </p>
          </div>

          <Link
            href="/chairman-message"
            className="block w-full text-center py-2 text-xs font-extrabold bg-[#772B91] hover:bg-[#5e2173] text-white transition shrink-0"
          >
            বিস্তারিত
          </Link>
        </aside>
      </div>
    </div>
  );
}
