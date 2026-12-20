import React from "react";
import dynamic from "next/dynamic";
import HeroSection from "@/components/home/HeroSection";
import AboutPreviewSection from "@/components/home/AboutPreviewSection";
import ClassSelector from "@/components/home/ClassSelector";
import ModelTestShowcaseSection from "@/components/home/ModelTestShowcaseSection";
import TeacherPortalShowcase from "@/components/home/TeacherPortalShowcase";
import OneClickQuestionDemoSection from "@/components/home/OneClickQuestionDemoSection";
import OmrEvaluatorShowcaseSection from "@/components/home/OmrEvaluatorShowcaseSection";
import SuccessStoriesSection from "@/components/home/SuccessStoriesSection";
import WhyChooseUsSection from "@/components/home/WhyChooseUsSection";
import FeaturesGrid from "@/components/home/FeaturesGrid";

// Dynamically import client-only animated stats counter
const StatsCounterSection = dynamic(
  () => import("@/components/home/StatsCounterSection"),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 py-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-36 sm:h-44 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-6 shadow-xs animate-pulse"
          />
        ))}
      </div>
    ),
  },
);

// Deep below-the-fold sections client-hydrated to minimize initial mobile HTML size from 215KB to ~60KB
const HomeCoursesSection = dynamic(
  () => import("@/components/home/HomeCoursesSection"),
  {
    ssr: false,
    loading: () => <div className="min-h-[250px]" />,
  },
);

const HomeShopShowcase = dynamic(
  () => import("@/components/home/HomeShopShowcase"),
  {
    ssr: false,
    loading: () => <div className="min-h-[220px]" />,
  },
);

const HomeGallerySection = dynamic(
  () => import("@/components/home/HomeGallerySection"),
  {
    ssr: false,
    loading: () => <div className="min-h-[200px]" />,
  },
);

const FaqSection = dynamic(() => import("@/components/home/FaqSection"), {
  ssr: false,
  loading: () => <div className="min-h-[200px]" />,
});

const BranchContactSection = dynamic(
  () => import("@/components/home/BranchContactSection"),
  {
    ssr: false,
    loading: () => <div className="min-h-[200px]" />,
  },
);

export default function HomePage() {
  return (
    <div className="space-y-12 sm:space-y-16">
      {/* 1. Hero Dynamic Banners & Notice Board */}
      <HeroSection />

      {/* 2. Institutional About Showcase */}
      <AboutPreviewSection />

      {/* 3. Live Impact Stats Counter (Dynamic Social Proof) */}
      <StatsCounterSection />

      {/* 4. Class 4 to 12 Academic Section Selector */}
      <ClassSelector />

      {/* 5. Model Test & Quiz Challenge Showcase */}
      <ModelTestShowcaseSection />

      {/* 5.5. Popular Skills & Academic Courses Showcase */}
      <HomeCoursesSection />

      {/* 5.6. Nilphamari Cadet Academy Shop (Books, Stationery & Study Gear) */}
      <HomeShopShowcase />

      {/* 5.8. Dedicated Teacher & Institution Smart Portal Showcase */}
      <TeacherPortalShowcase />

      {/* 5.9. Interactive 1-Click Question Builder Live Demo */}
      <OneClickQuestionDemoSection />

      {/* 5.10. OMR Evaluator Showcase Section */}
      <OmrEvaluatorShowcaseSection />

      {/* 6. Success Stories & Achievers Showcase */}
      <SuccessStoriesSection />

      {/* 7. Why Choose Us / Key USPs */}
      <WhyChooseUsSection />

      {/* 8. Key Features & Academic Infrastructure Grid */}
      <FeaturesGrid />

      {/* 9. Campus Life & Event Photo Gallery */}
      <HomeGallerySection />

      {/* 10. Frequently Asked Questions (Accordion) */}
      <FaqSection />

      {/* 11. Contact Us & Campus Location CTA */}
      <BranchContactSection />
    </div>
  );
}
