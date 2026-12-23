"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FaPalette,
  FaFont,
  FaCheck,
  FaRotateLeft,
  FaFloppyDisk,
  FaCircleCheck,
  FaClock,
  FaEye,
  FaSliders,
} from "react-icons/fa6";
import {
  BUILTIN_BANGLA_FONTS,
  BUILTIN_ENGLISH_FONTS,
  DEFAULT_APPEARANCE,
  LocalFontFaceSpec,
  LocalFontFamilyOption,
  SiteAppearanceSettings,
  THEME_PRESETS,
  resolveBanglaFontStack,
  resolveEnglishFontStack,
} from "@/lib/appearance";

export default function AdminAppearanceManager() {
  const router = useRouter();
  const [settings, setSettings] =
    useState<SiteAppearanceSettings>(DEFAULT_APPEARANCE);
  const [localFaces, setLocalFaces] = useState<LocalFontFaceSpec[]>([]);
  const [localFamilies, setLocalFamilies] = useState<LocalFontFamilyOption[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const dispatchLiveUpdate = (nextSettings: SiteAppearanceSettings) => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent("sn-appearance-updated", {
        detail: {
          settings: nextSettings,
          localFonts: {
            faces: localFaces,
            families: localFamilies,
          },
        },
      })
    );
  };

  useEffect(() => {
    fetch("/api/appearance", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data?.settings) {
          setSettings(data.settings);
        }
        if (data?.localFonts) {
          setLocalFaces(data.localFonts.faces || []);
          setLocalFamilies(data.localFonts.families || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleApplyPreset = async (presetId: string) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const next: SiteAppearanceSettings = {
      ...settings,
      themePreset: preset.id,
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
      accentColor: preset.accentColor,
      highlightColor: preset.highlightColor,
      backgroundColor: preset.backgroundColor,
      sidebarColor: preset.sidebarColor,
    };
    setSettings(next);
    dispatchLiveUpdate(next);

    // 1-Click auto-save & publish across the full website
    setSaving(true);
    try {
      const res = await fetch("/api/appearance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setSettings(data.settings);
        dispatchLiveUpdate(data.settings);
        router.refresh();
        toast.success(`"${preset.name}" থিম ১ ক্লিকে পুরো ওয়েবসাইটে সেট হয়েছে!`);
      }
    } catch {
      toast.error("থিম সেভ করতে সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  };

  const handleColorChange = (
    key: keyof Pick<
      SiteAppearanceSettings,
      | "primaryColor"
      | "secondaryColor"
      | "accentColor"
      | "highlightColor"
      | "backgroundColor"
      | "sidebarColor"
    >,
    value: string
  ) => {
    const next: SiteAppearanceSettings = {
      ...settings,
      themePreset: "custom",
      [key]: value,
    };
    setSettings(next);
    dispatchLiveUpdate(next);
  };

  const handleFontChange = (nextPatch: Partial<SiteAppearanceSettings>) => {
    const next: SiteAppearanceSettings = {
      ...settings,
      ...nextPatch,
    };
    setSettings(next);
    dispatchLiveUpdate(next);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/appearance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "সেভ করা যায়নি");
        return;
      }
      setSettings(data.settings);
      dispatchLiveUpdate(data.settings);
      router.refresh();
      toast.success("থিম ও ফন্ট পুরো ওয়েবসাইটে সফলভাবে পাবলিশ হয়েছে!");
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/appearance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "রিসেট করা যায়নি");
        return;
      }
      setSettings(data.settings);
      dispatchLiveUpdate(data.settings);
      router.refresh();
      toast.success("ডিফল্ট থিম ও ফন্টে ফিরিয়ে আনা হয়েছে!");
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  };

  const extraDetectedBanglaFonts = useMemo(
    () =>
      localFamilies.filter(
        (f) =>
          !f.family.toLowerCase().includes("ador") &&
          !f.family.toLowerCase().includes("exo") &&
          !BUILTIN_BANGLA_FONTS.some(
            (b) => b.id === f.id || b.label.includes(f.family)
          )
      ),
    [localFamilies]
  );

  const previewBnFont = resolveBanglaFontStack(settings, localFamilies);
  const previewEnFont = resolveEnglishFontStack(settings);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
        <FaClock className="w-7 h-7 text-[#772B91] animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-500">
          থিম ও ফন্ট সেটিংস লোড হচ্ছে...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;600;700&family=Poppins:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap"
      />
      {/* Top Action Bar */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#772B91] border border-blue-200 flex items-center justify-center shrink-0">
            <FaPalette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-[#772B91]">
              গ্লোবাল থিম ও ফন্ট কাস্টমাইজার (সব পেজ ও ড্যাশবোর্ড)
            </h2>
            <p className="text-xs text-slate-500">
              পাবলিক ওয়েবসাইট, টিচার প্যানেল ও অ্যাডমিন প্যানেল—সব জায়গায় সাথে সাথে প্রিভিউ দেখুন ও পাবলিশ করুন।
            </p>
            {settings.updatedAt && (
              <p className="text-[10px] font-bold text-emerald-700 mt-1">
                সর্বশেষ পাবলিশ:{" "}
                {new Date(settings.updatedAt).toLocaleString("bn-BD", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer disabled:opacity-60"
          >
            <FaRotateLeft className="w-3 h-3" />
            <span>ডিফল্ট রিসেট</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs sm:text-sm font-black shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            <FaFloppyDisk className="w-3.5 h-3.5" />
            <span>{saving ? "সেভ হচ্ছে..." : "সেভ ও পাবলিশ করুন"}</span>
          </button>
        </div>
      </div>

      {/* Section 1: Theme Presets */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#772B91]">
              ১. ১-ক্লিক রেডিমেড থিম প্যালেট
            </h3>
            <p className="text-xs text-slate-500">
              যেকোনো থিম ক্লিক করলেই রঙ সাথে সাথে প্রিভিউ হবে।
            </p>
          </div>
          {settings.themePreset === "custom" && (
            <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              কাস্টম কালার সক্রিয়
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {THEME_PRESETS.map((preset) => {
            const isSelected = settings.themePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset.id)}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? "border-2 border-[#772B91] bg-blue-50/30 shadow-sm"
                    : "border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    {[
                      preset.primaryColor,
                      preset.accentColor,
                      preset.highlightColor,
                      preset.backgroundColor,
                    ].map((hex, i) => (
                      <span
                        key={i}
                        className="w-5 h-5 rounded-full border border-slate-300/80 shadow-2xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#772B91]">
                      <FaCircleCheck className="w-3.5 h-3.5" /> নির্বাচিত
                    </span>
                  )}
                </div>

                <h4 className="text-xs sm:text-sm font-black text-[#772B91]">
                  {preset.name}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {preset.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 2: Custom Color Pickers */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <FaSliders className="w-4 h-4 text-[#772B91]" />
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#772B91]">
              ২. কাস্টম কালার টিউনিং
            </h3>
            <p className="text-xs text-slate-500">
              পছন্দমতো যেকোনো কালার কোড বা পিকার দিয়ে সূক্ষ্ম পরিবর্তন করুন।
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              key: "primaryColor" as const,
              label: "Primary (হেডিং)",
            },
            {
              key: "secondaryColor" as const,
              label: "Secondary (ব্যানার)",
            },
            {
              key: "accentColor" as const,
              label: "Accent ও অ্যাড্রেসবার",
            },
            {
              key: "highlightColor" as const,
              label: "Highlight / ব্যাজ",
            },
            {
              key: "backgroundColor" as const,
              label: "Page ব্যাকগ্রাউন্ড",
            },
            {
              key: "sidebarColor" as const,
              label: "ড্যাশবোর্ড সাইডবার",
            },
          ].map((item) => (
            <label
              key={item.key}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 block cursor-pointer hover:border-slate-300 transition"
            >
              <span className="text-[11px] font-bold text-slate-700 block truncate">
                {item.label}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={settings[item.key]}
                  onChange={(e) => handleColorChange(item.key, e.target.value)}
                  className="w-8 h-8 rounded-lg border border-slate-300 cursor-pointer shrink-0 bg-transparent p-0"
                />
                <span className="text-[11px] font-mono font-bold text-slate-600 uppercase">
                  {settings[item.key]}
                </span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Section 3: Bangla & English Font Selector (Including Li Ador Noirrit) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-2xs">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <FaFont className="w-4 h-4 text-[#772B91]" />
            <div>
              <h3 className="text-sm sm:text-base font-black text-[#772B91]">
                ৩. বাংলা ও ইংরেজি ফন্ট নির্বাচন
              </h3>
              <p className="text-xs text-slate-500">
                বিল্ট-ইন ও লোকাল ফোল্ডারের ফন্ট থেকে সরাসরি পছন্দমতো নির্বাচন করুন।
              </p>
            </div>
          </div>

          {/* Bangla Fonts */}
          <div className="space-y-2.5">
            <label className="text-xs font-black text-slate-700 block">
              বাংলা ফন্ট (Bangla Typography)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BUILTIN_BANGLA_FONTS.map((font) => {
                const active = settings.banglaFont === font.id;
                const isAdor = font.id === "li-ador-noirrit";
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => handleFontChange({ banglaFont: font.id })}
                    className={`p-3.5 rounded-xl border text-left transition cursor-pointer space-y-1 ${
                      active
                        ? "border-2 border-[#772B91] bg-blue-50/40"
                        : "border-slate-200 bg-slate-50/60 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#772B91]">
                        {font.label}
                      </span>
                      {active && (
                        <FaCheck className="w-3.5 h-3.5 text-[#772B91] shrink-0" />
                      )}
                    </div>
                    {isAdor && (
                      <div>
                        <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          সেট করা আছে (app/fonts/Li Ador Noirrit — ১০টি স্টাইল)
                        </span>
                      </div>
                    )}
                    <p
                      className="text-xs text-slate-600 pt-0.5"
                      style={{ fontFamily: font.cssValue }}
                    >
                      {font.previewSample}
                    </p>
                  </button>
                );
              })}

              {extraDetectedBanglaFonts.map((font) => {
                const active = settings.banglaFont === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => handleFontChange({ banglaFont: font.id })}
                    className={`p-3.5 rounded-xl border text-left transition cursor-pointer space-y-1 ${
                      active
                        ? "border-2 border-[#772B91] bg-blue-50/40"
                        : "border-slate-200 bg-slate-50/60 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#772B91]">
                        {font.label}
                      </span>
                      {active && (
                        <FaCheck className="w-3.5 h-3.5 text-[#772B91] shrink-0" />
                      )}
                    </div>
                    <p
                      className="text-xs text-slate-600"
                      style={{ fontFamily: `'${font.family}', sans-serif` }}
                    >
                      নীলফামারী ক্যাডেট একাডেমি — কাস্টম ফন্ট প্রিভিউ
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* English Fonts */}
          <div className="space-y-2.5">
            <label className="text-xs font-black text-slate-700 block">
              ইংরেজি ফন্ট (English & Numbers)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {BUILTIN_ENGLISH_FONTS.map((font) => {
                const active = settings.englishFont === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => handleFontChange({ englishFont: font.id })}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? "border-2 border-[#772B91] bg-blue-50/40"
                        : "border-slate-200 bg-slate-50/60 hover:bg-white"
                    }`}
                  >
                    <p className="text-xs font-black text-[#772B91]">
                      {font.label}
                    </p>
                    <p
                      className="text-xs text-slate-500 mt-1"
                      style={{ fontFamily: font.cssValue }}
                    >
                      Nilphamari Cadet Academy 2026
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scale, Card Radius & Clear '১' Toggle */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">
                  ফন্টের আকার (Font Scale)
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "compact" as const, label: "ছোট (৯৪%)" },
                    { id: "normal" as const, label: "সাধারণ (১০০%)" },
                    { id: "large" as const, label: "বড় (১০৬%)" },
                  ].map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleFontChange({ fontScale: sc.id })}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                        settings.fontScale === sc.id
                          ? "bg-[#772B91] text-white border-[#772B91]"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">
                  কার্ড ও বাটন স্টাইল (UI Radius)
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "rounded" as const, label: "আধুনিক" },
                    { id: "pill" as const, label: "সফট পিল" },
                    { id: "sharp" as const, label: "কর্পোরেট" },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleFontChange({ cardStyle: st.id })}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                        (settings.cardStyle || "rounded") === st.id
                          ? "bg-[#772B91] text-white border-[#772B91]"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="pr-2">
                <p className="text-xs font-bold text-slate-800">
                  স্পষ্ট বাংলা &ldquo;১&rdquo; (ClearBanglaOne)
                </p>
                <p className="text-[10px] text-slate-500">
                  বাংলা &ldquo;১&rdquo; সংখ্যা আলাদাভাবে স্পষ্ট দেখায়
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleFontChange({
                    useClearBanglaOne: !settings.useClearBanglaOne,
                  })
                }
                className={`px-3 py-1.5 rounded-full text-xs font-black transition cursor-pointer shrink-0 ${
                  settings.useClearBanglaOne
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {settings.useClearBanglaOne ? "চালু" : "বন্ধ"}
              </button>
            </div>
          </div>
        </div>

        {/* Live Preview Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <FaEye className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm sm:text-base font-black text-[#772B91]">
              লাইভ থিম ও ফন্ট প্রিভিউ
            </h3>
          </div>

          <div
            className="rounded-2xl p-5 border border-slate-200 space-y-4"
            style={{
              backgroundColor: settings.backgroundColor,
              fontFamily: previewBnFont,
            }}
          >
            <div
              className="rounded-xl p-4 text-white space-y-1.5"
              style={{
                background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.secondaryColor})`,
              }}
            >
              <span
                className="inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full text-white"
                style={{ backgroundColor: settings.highlightColor }}
              >
                ১০০% ডিজিটাল শিক্ষা প্ল্যাটফর্ম
              </span>
              <h4 className="text-base sm:text-lg font-black">
                নীলফামারী ক্যাডেট একাডেমি ও টিচার পোর্টাল
              </h4>
              <p
                className="text-xs opacity-90"
                style={{ fontFamily: previewEnFont }}
              >
                Nilphamari Cadet Academy • Smart OMR & Question Studio
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5">
              <p className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                ১, ২, ৩, ৪, ৫ — বাংলা ও ইংরেজি ফন্ট, কার্ড ও বাটনের রঙ এখানে যেভাবে দেখা যাচ্ছে ঠিক সেভাবেই পুরো ওয়েবসাইটে প্রদর্শিত হবে।
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-4 py-2 rounded-xl text-white text-xs font-bold"
                  style={{ backgroundColor: settings.accentColor }}
                >
                  প্রাথমিক বাটন
                </span>
                <span
                  className="px-4 py-2 rounded-xl text-white text-xs font-bold"
                  style={{ backgroundColor: settings.highlightColor }}
                >
                  হাইলাইট বাটন
                </span>
              </div>

              <div className="pt-2.5 border-t border-slate-100 space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  ফন্ট ওয়েট ও স্টাইল প্রিভিউ
                </p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-slate-700">
                  <span className="font-light">হালকা (300) — নীলফামারী ক্যাডেট একাডেমি</span>
                  <span className="font-normal">সাধারণ (400) — নীলফামারী ক্যাডেট একাডেমি</span>
                  <span className="font-semibold">সেমি-বোল্ড (600) — নীলফামারী ক্যাডেট একাডেমি</span>
                  <span className="font-bold">বোল্ড (700) — নীলফামারী ক্যাডেট একাডেমি</span>
                  <span className="italic col-span-2 text-slate-600">
                    ইটালিক স্টাইল — আধুনিক ডিজিটাল শিক্ষা প্ল্যাটফর্ম
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
