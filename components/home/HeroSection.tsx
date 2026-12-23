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

  // 3. Chairman (সভাপতি), Principal (প্রধান শিক্ষক) & Marquee Announcement State
  const [chairman, setChairman] = useState<LandingDirectorInfo>(
    DEFAULT_LANDING_CONTENT.chairman || DEFAULT_LANDING_CONTENT.director,
  );
  const [director, setDirector] = useState<LandingDirectorInfo>(
    DEFAULT_LANDING_CONTENT.director,
  );
  const [marqueeText, setMarqueeText] = useState<string>(
    DEFAULT_LANDING_CONTENT.marqueeAnnouncement || "",
  );
  const [marqueeEnabled, setMarqueeEnabled] = useState<boolean>(
    DEFAULT_LANDING_CONTENT.marqueeEnabled !== false,
  );

  useEffect(() => {
    try {
      const stored = getStoredLandingContent();
      if (stored?.chairman) setChairman(stored.chairman);
      if (stored?.director) setDirector(stored.director);
      if (typeof stored?.marqueeAnnouncement === "string")
        setMarqueeText(stored.marqueeAnnouncement);
      if (typeof stored?.marqueeEnabled === "boolean")
        setMarqueeEnabled(stored.marqueeEnabled);
    } catch {}

    fetch("/api/landing", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.content?.chairman) {
          setChairman({
            ...(DEFAULT_LANDING_CONTENT.chairman ||
              DEFAULT_LANDING_CONTENT.director),
            ...data.content.chairman,
          });
        }
        if (data?.content?.director) {
          setDirector({
            ...DEFAULT_LANDING_CONTENT.director,
            ...data.content.director,
          });
        }
        if (typeof data?.content?.marqueeAnnouncement === "string") {
          setMarqueeText(data.content.marqueeAnnouncement);
        }
        if (typeof data?.content?.marqueeEnabled === "boolean") {
          setMarqueeEnabled(data.content.marqueeEnabled);
        }
      })
      .catch(() => {});

    const onLandingUpdated = (e: Event) => {
      const detail = (e as CustomEvent<any>)?.detail;
      if (detail?.chairman) {
        setChairman({
          ...(DEFAULT_LANDING_CONTENT.chairman ||
            DEFAULT_LANDING_CONTENT.director),
          ...detail.chairman,
        });
      }
      if (detail?.director) {
        setDirector({
          ...DEFAULT_LANDING_CONTENT.director,
          ...detail.director,
        });
      }
      if (typeof detail?.marqueeAnnouncement === "string") {
        setMarqueeText(detail.marqueeAnnouncement);
      }
      if (typeof detail?.marqueeEnabled === "boolean") {
        setMarqueeEnabled(detail.marqueeEnabled);
      }
    };
    window.addEventListener("sn-landing-updated", onLandingUpdated);
    return () =>
      window.removeEventListener("sn-landing-updated", onLandingUpdated);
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
    <div className="pt-2 sm:pt-3 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch" suppressHydrationWarning>
      {/* Primary H1 Heading for Googlebot & AI Search Crawlers */}
      <h1 className="sr-only">
        নীলফামারী ক্যাডেট একাডেমি (Nilphamari Cadet Academy) — প্লে থেকে ১০ম শ্রেণি
        ডিজিটাল স্কুল ম্যানেজমেন্ট | আনন্দবাবুর পুল, নীলফামারী সদর
      </h1>
      {/* 2. Marquee + বিজ্ঞপ্তি (Mobile Order 2, Desktop Row 2 Left 9 Cols) */}
      <div className="contents">
        <div className="order-2 lg:order-3 lg:col-span-9 space-y-3 flex flex-col justify-between">
          {marqueeEnabled && marqueeText.trim() && (
            <div className="bg-slate-100/95 border-2 border-slate-300 rounded-sm px-3 py-2 overflow-hidden flex items-center gap-2 shadow-2xs">
              <span className="text-[#C8102E] font-black text-base leading-none shrink-0">
                *
              </span>
              <div className="flex-1 overflow-hidden">
                <div className="animate-notice-marquee text-xs sm:text-sm font-bold text-[#772B91]">
                  {marqueeText}
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 bg-slate-50/90 rounded-sm border-2 border-slate-300 shadow-sm px-4 sm:px-6 py-4 sm:py-5 relative overflow-hidden flex flex-col justify-between">
            {/* Decorative Corner Globe / Crest Accent */}
            <svg
              viewBox="0 0 100 100"
              className="w-24 h-24 sm:w-28 sm:h-28 text-[#772B91]/15 absolute -top-5 -left-5 pointer-events-none select-none"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="50" cy="50" r="46" />
              <ellipse
                cx="50"
                cy="50"
                rx="24"
                ry="46"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
              />
              <line
                x1="4"
                y1="50"
                x2="96"
                y2="50"
                stroke="white"
                strokeWidth="2.5"
              />
              <line
                x1="12"
                y1="28"
                x2="88"
                y2="28"
                stroke="white"
                strokeWidth="2"
              />
              <line
                x1="12"
                y1="72"
                x2="88"
                y2="72"
                stroke="white"
                strokeWidth="2"
              />
            </svg>

            <div className="relative z-10 sm:pl-14 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg sm:text-xl font-black text-[#772B91] tracking-tight">
                  বিজ্ঞপ্তি
                </h2>
              </div>

              <ul className="space-y-2">
                {totalNotices === 0 ? (
                  <li>
                    <Link
                      href="/notices"
                      className="inline-flex items-start gap-2 text-sm sm:text-[15px] font-semibold text-slate-700 hover:text-[#772B91] transition"
                    >
                      <span className="text-[#772B91] text-base sm:text-lg leading-none mt-0.5 shrink-0">
                        ▸
                      </span>
                      <span>
                        নীলফামারী ক্যাডেট একাডেমির অফিসিয়াল নোটিশ বোর্ডে স্বাগতম
                      </span>
                    </Link>
                  </li>
                ) : (
                  pinnedNotices.slice(0, 4).map((notice) => (
                    <li key={notice.id}>
                      <Link
                        href="/notices"
                        className="inline-flex items-start gap-2 text-sm sm:text-[15px] font-semibold text-slate-700 hover:text-[#772B91] transition group/notice"
                      >
                        <span className="text-[#772B91] text-base sm:text-lg leading-none mt-0.5 shrink-0 group-hover/notice:translate-x-0.5 transition-transform">
                          ▸
                        </span>
                        <span>
                          {notice.title}
                          {notice.date ? (
                            <span className="ml-1.5 text-slate-500 font-medium">
                              ( {notice.date} )
                            </span>
                          ) : null}
                        </span>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="relative z-10 flex justify-end pt-3">
              <Link
                href="/notices"
                className="inline-flex items-center gap-1.5 bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-extrabold px-4 py-2 rounded-lg shadow-xs transition"
              >
                <span>আরও পড়ুন</span>
                <FaArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Side Row 2: প্রধান শিক্ষক (Head Teacher) Card — Mobile Order 4 (below সভাপতি), Desktop Row 2 Right */}
        <aside className="order-4 lg:order-4 lg:col-span-3 bg-white rounded-sm border-2 border-slate-300 shadow-md overflow-hidden flex flex-col justify-between">
          <div className="bg-[#772B91] text-white px-3.5 py-2 text-xs sm:text-sm font-black tracking-wide text-center lg:text-left shrink-0">
            প্রধান শিক্ষক
          </div>

          <div className="flex-1 bg-slate-50/70 p-2.5 flex items-center justify-center overflow-hidden min-h-[160px] lg:min-h-0">
            <img
              src={director.image || "/chairman.webp"}
              alt={director.name || "প্রধান শিক্ষক"}
              className="w-full h-full max-h-[200px] object-cover object-top rounded-sm border border-slate-200/80 shadow-xs"
            />
          </div>

          <div className="px-3 py-2 text-center bg-white border-t border-slate-100 shrink-0">
            <h3 className="text-xs sm:text-sm font-black text-slate-900 truncate">
              {director.name || "মোঃ সুজন হোসেন"}
            </h3>
            <p className="text-[11px] font-bold text-[#772B91] truncate">
              {director.designation || "প্রধান শিক্ষক ও পরিচালক"}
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

      {/* 1. Hero Banner (Mobile Order 1, Desktop Row 1 Left 9 Cols) + সভাপতি Card (Mobile Order 3, Desktop Row 1 Right 3 Cols) */}
      <div className="contents">
        <section
          onTouchStart={(e) => handleTouchStart(e.touches[0].clientX)}
          onTouchEnd={(e) => handleTouchEnd(e.changedTouches[0].clientX)}
          onMouseDown={(e) => handleTouchStart(e.clientX)}
          onMouseUp={(e) => handleTouchEnd(e.clientX)}
          className="order-1 lg:order-1 lg:col-span-9 rounded-sm overflow-hidden bg-[#061226] select-none shadow-md flex items-center"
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

        {/* Right Side Row 1: সভাপতি (Chairman) Card — Mobile Order 3 (right below Notice Board), Desktop Row 1 Right */}
        <aside className="order-3 lg:order-2 lg:col-span-3 bg-white rounded-sm border-2 border-slate-300 shadow-md overflow-hidden flex flex-col justify-between">
          <div className="bg-[#772B91] text-white px-3.5 py-2 text-xs sm:text-sm font-black tracking-wide text-center lg:text-left shrink-0">
            সভাপতি
          </div>

          <div className="flex-1 bg-slate-50/70 p-2.5 flex items-center justify-center overflow-hidden min-h-[160px] lg:min-h-0">
            <img
              src={chairman.image || "/chairman.webp"}
              alt={chairman.name || "সভাপতি"}
              className="w-full h-full max-h-[210px] lg:max-h-[220px] object-cover object-top rounded-sm border border-slate-200/80 shadow-xs"
            />
          </div>

          <div className="px-3 py-2 text-center bg-white border-t border-slate-100 shrink-0">
            <h3 className="text-xs sm:text-sm font-black text-slate-900 truncate">
              {chairman.name || "মোঃ সুজন হোসেন"}
            </h3>
            <p className="text-[11px] font-bold text-[#772B91] truncate">
              {chairman.designation || "সভাপতি — নীলফামারী ক্যাডেট একাডেমি"}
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
