'use client';

import React, { useState, useEffect } from 'react';
import {
  LandingContent,
  DEFAULT_LANDING_CONTENT,
  getStoredLandingContent,
  normalizeLandingContent,
  saveStoredLandingContent,
} from '@/lib/defaultLandingContent';
import {
  FaSliders,
  FaCheck,
  FaPlus,
  FaTrashCan,
  FaChartLine,
  FaUserTie,
  FaCircleQuestion,
  FaPhoneVolume,
  FaRotateLeft,
  FaChalkboardUser,
  FaLightbulb,
} from 'react-icons/fa6';

type LandingSubTab = 'stats' | 'about_director' | 'teacher_why' | 'contact' | 'faqs';

export default function AdminLandingManager() {
  const [content, setContent] = useState<LandingContent>(DEFAULT_LANDING_CONTENT);
  const [activeSubTab, setActiveSubTab] = useState<LandingSubTab>('stats');
  const [saving, setSaving] = useState(false);
  const [uploadingChairmanImg, setUploadingChairmanImg] = useState(false);
  const [uploadingDirectorImg, setUploadingDirectorImg] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // New FAQ inputs
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  // New WhyUs inputs
  const [newWhyTitle, setNewWhyTitle] = useState('');
  const [newWhyDesc, setNewWhyDesc] = useState('');

  useEffect(() => {
    try {
      const stored = getStoredLandingContent();
      if (stored) {
        setContent(stored);
      }
    } catch {}

    fetch('/api/landing', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data?.content) {
          setContent(normalizeLandingContent(data.content));
        }
      })
      .catch(() => {});
  }, []);

  const broadcastUpdate = (nextContent: LandingContent) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('sn-landing-updated', { detail: nextContent })
      );
    }
  };

  const handleSave = async (updatedContent?: LandingContent | any) => {
    const isRealLandingContent =
      updatedContent &&
      typeof updatedContent === 'object' &&
      !('nativeEvent' in updatedContent) &&
      !('target' in updatedContent) &&
      'stats' in updatedContent;

    const payload: LandingContent = normalizeLandingContent(
      isRealLandingContent ? updatedContent : content
    );
    setSaving(true);
    setStatusMsg(null);

    try {
      saveStoredLandingContent(payload);

      const res = await fetch('/api/landing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.content) {
        const synced = normalizeLandingContent(data.content);
        setContent(synced);
        saveStoredLandingContent(synced);
        broadcastUpdate(synced);
        setStatusMsg({ text: 'ল্যান্ডিং পেজ কন্টেন্ট সফলভাবে আপডেট হয়েছে!', type: 'success' });
      } else {
        broadcastUpdate(payload);
        setStatusMsg({
          text: data?.error || 'সার্ভারে সংরক্ষণ ব্যর্থ, তবে ব্রাউজারে সংরক্ষিত হয়েছে।',
          type: 'error',
        });
      }
    } catch {
      broadcastUpdate(payload);
      setStatusMsg({ text: 'নেটওয়ার্ক সমস্যা, কন্টেন্ট লোকাল স্টোরেজে সংরক্ষিত হয়েছে।', type: 'error' });
    } finally {
      setSaving(false);
      setTimeout(() => setStatusMsg(null), 4500);
    }
  };

  const handleResetDefaults = async () => {
    if (!confirm('আপনি কি বর্তমান ওয়েবসাইটের ডিফল্ট কন্টেন্টে রিসেট করতে চান?')) return;
    setSaving(true);
    try {
      const res = await fetch('/api/landing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true }),
      });
      const data = await res.json().catch(() => ({}));
      const next = normalizeLandingContent(data?.content || DEFAULT_LANDING_CONTENT);
      setContent(next);
      saveStoredLandingContent(next);
      broadcastUpdate(next);
      setStatusMsg({ text: 'বর্তমান ওয়েবসাইটের ডিফল্ট তথ্য ফিরিয়ে আনা হয়েছে!', type: 'success' });
    } catch {
      setContent(DEFAULT_LANDING_CONTENT);
      saveStoredLandingContent(DEFAULT_LANDING_CONTENT);
      broadcastUpdate(DEFAULT_LANDING_CONTENT);
    } finally {
      setSaving(false);
      setTimeout(() => setStatusMsg(null), 4000);
    }
  };

  // Add FAQ Item
  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;

    const updatedFaqs = [
      ...content.faqs,
      {
        id: 'faq_' + Date.now(),
        question: newQuestion.trim(),
        answer: newAnswer.trim(),
      },
    ];

    const updated = { ...content, faqs: updatedFaqs };
    setContent(updated);
    setNewQuestion('');
    setNewAnswer('');
    handleSave(updated);
  };

  // Delete FAQ Item
  const handleDeleteFaq = (id: string) => {
    const updatedFaqs = content.faqs.filter((f) => f.id !== id);
    const updated = { ...content, faqs: updatedFaqs };
    setContent(updated);
    handleSave(updated);
  };

  // Add WhyUs Item
  const handleAddWhyUs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWhyTitle.trim() || !newWhyDesc.trim()) return;
    const updated = {
      ...content,
      whyUs: [
        ...content.whyUs,
        {
          id: 'why_' + Date.now(),
          title: newWhyTitle.trim(),
          description: newWhyDesc.trim(),
          icon: 'award',
        },
      ],
    };
    setContent(updated);
    setNewWhyTitle('');
    setNewWhyDesc('');
    handleSave(updated);
  };

  const handleDeleteWhyUs = (id: string) => {
    if (content.whyUs.length <= 1) return;
    const updated = {
      ...content,
      whyUs: content.whyUs.filter((w) => w.id !== id),
    };
    setContent(updated);
    handleSave(updated);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full mb-1">
            <FaSliders /> ল্যান্ডিং পেজ ডায়নামিক কন্ট্রোল (বর্তমান সংস্করণ)
          </span>
          <h2 className="text-xl font-black text-slate-800">
            ল্যান্ডিং পেজ কন্টেন্ট ও তথ্য ব্যবস্থাপনা
          </h2>
          <p className="text-xs text-slate-500">
            হোমপেজের পরিসংখ্যান, পরিচিতি, চেয়ারম্যানের বাণী, টিচার পোর্টাল, ফুটার ও FAQ—সবকিছু এখান থেকেই ডায়নামিকভাবে নিয়ন্ত্রণ করুন।
          </p>
          {content.updatedAt && (
            <p className="text-[10px] font-bold text-emerald-700 mt-1">
              সর্বশেষ আপডেট:{' '}
              {new Date(content.updatedAt).toLocaleString('bn-BD', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer disabled:opacity-50"
            title="বর্তমান ডিফল্ট মান ফিরিয়ে আনুন"
          >
            <FaRotateLeft className="w-3 h-3" />
            <span>রিসেট</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#772B91] hover:bg-[#772B91] rounded-xl shadow-xs transition disabled:opacity-50 cursor-pointer"
          >
            <FaCheck className="w-3.5 h-3.5" />
            <span>{saving ? 'সংরক্ষণ হচ্ছে...' : 'সব পরিবর্তন সেভ করুন'}</span>
          </button>
        </div>
      </div>

      {/* Notification Banner */}
      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100/80 rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveSubTab('stats')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
            activeSubTab === 'stats'
              ? 'bg-white text-[#772B91] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FaChartLine className="w-3.5 h-3.5" />
          <span>পরিসংখ্যান কাউন্টার</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('about_director')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
            activeSubTab === 'about_director'
              ? 'bg-white text-[#772B91] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FaUserTie className="w-3.5 h-3.5" />
          <span>পরিচিতি ও পরিচালকের বাণী</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('teacher_why')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
            activeSubTab === 'teacher_why'
              ? 'bg-white text-[#772B91] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FaChalkboardUser className="w-3.5 h-3.5" />
          <span>টিচার পোর্টাল ও বিশেষত্ব</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('contact')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
            activeSubTab === 'contact'
              ? 'bg-white text-[#772B91] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FaPhoneVolume className="w-3.5 h-3.5" />
          <span>ব্রাঞ্চ, ফুটার ও হেল্পলাইন</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('faqs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
            activeSubTab === 'faqs'
              ? 'bg-white text-[#772B91] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FaCircleQuestion className="w-3.5 h-3.5" />
          <span>সচরাচর জিজ্ঞাসা (FAQs)</span>
          <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded-full">
            {content.faqs?.length || 0}
          </span>
        </button>
      </div>

      {/* SubTab 1: Live Stats Counter */}
      {activeSubTab === 'stats' && (
        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-600">
            হোমপেজের ৪টি পরিসংখ্যান কার্ডের সংখ্যা, সাফিক্স (+ / %), শিরোনাম এবং নিচের সংক্ষিপ্ত বর্ণনা সরাসরি এখান থেকে সেট করুন।
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.stats.map((st, idx) => (
              <div
                key={st.id || idx}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-400">
                    স্ট্যাটাস কার্ড #{idx + 1}
                  </span>
                  <span className="text-[10px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-bold">
                    লাইভ কাউন্টার
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    লেবেল / বিষয়
                  </label>
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) => {
                      const copy = [...content.stats];
                      copy[idx] = { ...copy[idx], label: e.target.value };
                      setContent({ ...content, stats: copy });
                    }}
                    className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      সংখ্যা (কাউন্টার ভ্যালু)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={Number(st.value) || 0}
                      onChange={(e) => {
                        const copy = [...content.stats];
                        copy[idx] = { ...copy[idx], value: Number(e.target.value) || 0 };
                        setContent({ ...content, stats: copy });
                      }}
                      className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-800 font-mono focus:outline-none focus:border-[#772B91] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      সাফিক্স (+ / %)
                    </label>
                    <input
                      type="text"
                      value={st.suffix || '+'}
                      onChange={(e) => {
                        const copy = [...content.stats];
                        copy[idx] = { ...copy[idx], suffix: e.target.value };
                        setContent({ ...content, stats: copy });
                      }}
                      className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    সংক্ষিপ্ত বর্ণনা
                  </label>
                  <input
                    type="text"
                    value={st.description || ''}
                    onChange={(e) => {
                      const copy = [...content.stats];
                      copy[idx] = { ...copy[idx], description: e.target.value };
                      setContent({ ...content, stats: copy });
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SubTab 2: Homepage About Preview & Chairman / Director Info */}
      {activeSubTab === 'about_director' && (
        <div className="space-y-6">
          {/* Homepage AboutPreviewSection */}
          <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-4">
            <div>
              <h3 className="text-sm font-black text-[#772B91]">
                হোমপেজ পরিচিতি সেকশন (About Preview)
              </h3>
              <p className="text-xs text-slate-500">
                হোমপেজের ব্যানারের নিচের পরিচিতি অংশের শিরোনাম ও লেখা পরিবর্তন করুন।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  শিরোনামের প্রথম অংশ
                </label>
                <input
                  type="text"
                  value={content.aboutPreview.titlePrefix}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      aboutPreview: { ...content.aboutPreview, titlePrefix: e.target.value },
                    })
                  }
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  হাইলাইট অংশ (লাল রঙ)
                </label>
                <input
                  type="text"
                  value={content.aboutPreview.titleHighlight}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      aboutPreview: { ...content.aboutPreview, titleHighlight: e.target.value },
                    })
                  }
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-[#C8102E] focus:outline-none focus:border-[#772B91]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                বিস্তারিত পরিচিতি প্যারাগ্রাফ
              </label>
              <textarea
                rows={4}
                value={content.aboutPreview.description}
                onChange={(e) =>
                  setContent({
                    ...content,
                    aboutPreview: { ...content.aboutPreview, description: e.target.value },
                  })
                }
                className="w-full text-xs leading-relaxed bg-white border border-slate-300 rounded-xl p-3.5 text-slate-800 focus:outline-none focus:border-[#772B91]"
              />
            </div>

            <div className="max-w-xs">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                বাটনের টেক্সট
              </label>
              <input
                type="text"
                value={content.aboutPreview.ctaLabel}
                onChange={(e) =>
                  setContent({
                    ...content,
                    aboutPreview: { ...content.aboutPreview, ctaLabel: e.target.value },
                  })
                }
                className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-slate-800 focus:outline-none focus:border-[#772B91]"
              />
            </div>
          </div>

          {/* Marquee Announcement (Below Hero Banner) */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-[#772B91]">
                  হোমপেজ স্ক্রলিং মার্কি ঘোষণা (Marquee Bar)
                </h3>
                <p className="text-xs text-slate-500">
                  হিরো ব্যানার ও প্রধান শিক্ষক কার্ডের ঠিক নিচে চলমান ঘোষণাটি এখান থেকে পরিবর্তন করুন।
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={content.marqueeEnabled !== false}
                  onChange={(e) =>
                    setContent({ ...content, marqueeEnabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#772B91] rounded"
                />
                <span>মার্কি চালু রাখুন</span>
              </label>
            </div>
            <textarea
              rows={2}
              value={content.marqueeAnnouncement || ''}
              onChange={(e) =>
                setContent({ ...content, marqueeAnnouncement: e.target.value })
              }
              placeholder="সম্মানিত অভিভাবকবৃন্দ, ..."
              className="w-full text-xs leading-relaxed bg-white border border-slate-300 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-[#772B91]"
            />
          </div>

          {/* Chairman / সভাপতি Card (Right side of Hero Banner) */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-[#772B91]">
                  সভাপতির তথ্য (হিরো ব্যানারের ডান পাশের কার্ড)
                </h3>
                <p className="text-xs text-slate-500">
                  হোমপেজের হিরো ব্যানারের পাশে প্রদর্শিত সভাপতির নাম, পদবি ও ছবি এখান থেকে ম্যানেজ করুন।
                </p>
              </div>
              {content.chairman?.image && (
                <img
                  src={content.chairman.image}
                  alt={content.chairman.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-[#772B91]/30 shrink-0"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  সভাপতির নাম
                </label>
                <input
                  type="text"
                  value={content.chairman?.name || ''}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      chairman: {
                        ...(content.chairman || content.director),
                        name: e.target.value,
                      },
                    })
                  }
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  পদবি ও একাডেমি
                </label>
                <input
                  type="text"
                  value={content.chairman?.designation || ''}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      chairman: {
                        ...(content.chairman || content.director),
                        designation: e.target.value,
                      },
                    })
                  }
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                সভাপতির ছবি আপলোড বা পাথ / ইউআরএল (ডিফল্ট: /chairman.webp)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="/chairman.webp"
                  value={content.chairman?.image || ''}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      chairman: {
                        ...(content.chairman || content.director),
                        image: e.target.value,
                      },
                    })
                  }
                  className="flex-1 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold cursor-pointer transition shrink-0">
                  <span>{uploadingChairmanImg ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড করুন'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingChairmanImg}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingChairmanImg(true);
                      try {
                        const fd = new FormData();
                        fd.append('image', file);
                        fd.append('folder', 'nilphamari_cadet_academy/chairman');
                        const res = await fetch('/api/upload', { method: 'POST', body: fd });
                        const data = await res.json();
                        if (res.ok && data?.url) {
                          const next = {
                            ...content,
                            chairman: {
                              ...(content.chairman || content.director),
                              image: data.url,
                            },
                          };
                          setContent(next);
                          await handleSave(next);
                        } else {
                          setStatusMsg({
                            text: data?.error || 'ছবি আপলোড ব্যর্থ হয়েছে।',
                            type: 'error',
                          });
                        }
                      } catch {
                        setStatusMsg({ text: 'ছবি আপলোড করতে সমস্যা হয়েছে।', type: 'error' });
                      } finally {
                        setUploadingChairmanImg(false);
                        e.target.value = '';
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Chairman / Director Info (/chairman-message & Hero Principal Card) */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-[#772B91]">
                  প্রধান শিক্ষক ও পরিচালকের তথ্য (হিরো কার্ড ও /chairman-message)
                </h3>
                <p className="text-xs text-slate-500">
                  হোমপেজের প্রধান শিক্ষক কার্ড ও চেয়ারম্যানের বার্তা পেজের নাম, ছবি, পদবি ও বার্তা সিঙ্ক করুন।
                </p>
              </div>
              {content.director.image && (
                <img
                  src={content.director.image}
                  alt={content.director.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-amber-300 shrink-0"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  পরিচালকের নাম
                </label>
                <input
                  type="text"
                  value={content.director.name}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      director: { ...content.director, name: e.target.value },
                    })
                  }
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  পদবি ও একাডেমি
                </label>
                <input
                  type="text"
                  value={content.director.designation}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      director: { ...content.director, designation: e.target.value },
                    })
                  }
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ফোন নম্বর
                </label>
                <input
                  type="text"
                  value={content.director.phone}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      director: { ...content.director, phone: e.target.value },
                    })
                  }
                  className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ইমেইল
                </label>
                <input
                  type="email"
                  value={content.director.email}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      director: { ...content.director, email: e.target.value },
                    })
                  }
                  className="w-full text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রধান বাণী / উক্তি (Quotation)
              </label>
              <input
                type="text"
                value={content.director.quote}
                onChange={(e) =>
                  setContent({
                    ...content,
                    director: { ...content.director, quote: e.target.value },
                  })
                }
                className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                বিস্তারিত বার্তা (Full Message)
              </label>
              <textarea
                rows={4}
                value={content.director.message}
                onChange={(e) =>
                  setContent({
                    ...content,
                    director: { ...content.director, message: e.target.value },
                  })
                }
                className="w-full text-xs leading-relaxed bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রধান শিক্ষকের ছবি আপলোড বা পাথ / ইউআরএল (ডিফল্ট: /chairman.webp)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="/chairman.webp"
                  value={content.director.image || ''}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      director: { ...content.director, image: e.target.value },
                    })
                  }
                  className="flex-1 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#772B91] hover:bg-[#5e2173] text-white text-xs font-bold cursor-pointer transition shrink-0">
                  <span>{uploadingDirectorImg ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড করুন'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingDirectorImg}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingDirectorImg(true);
                      try {
                        const fd = new FormData();
                        fd.append('image', file);
                        fd.append('folder', 'nilphamari_cadet_academy/principal');
                        const res = await fetch('/api/upload', { method: 'POST', body: fd });
                        const data = await res.json();
                        if (res.ok && data?.url) {
                          const next = {
                            ...content,
                            director: { ...content.director, image: data.url },
                          };
                          setContent(next);
                          await handleSave(next);
                        } else {
                          setStatusMsg({
                            text: data?.error || 'ছবি আপলোড ব্যর্থ হয়েছে।',
                            type: 'error',
                          });
                        }
                      } catch {
                        setStatusMsg({ text: 'ছবি আপলোড করতে সমস্যা হয়েছে।', type: 'error' });
                      } finally {
                        setUploadingDirectorImg(false);
                        e.target.value = '';
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 3: Teacher Portal Showcase & Why Choose Us */}
      {activeSubTab === 'teacher_why' && (
        <div className="space-y-6">
          {/* Teacher Portal Showcase Copy */}
          <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-4">
            <div className="flex items-center gap-2">
              <FaChalkboardUser className="w-4 h-4 text-[#772B91]" />
              <div>
                <h3 className="text-sm font-black text-[#772B91]">
                  হোমপেজ টিচার পোর্টাল ও প্ল্যান সেকশন (TeacherPortalShowcase)
                </h3>
                <p className="text-xs text-slate-500">
                  টিচার পোর্টাল সেকশনের ব্যাজ, ফ্রি ট্রায়াল হাইলাইট, শিরোনাম ও ধাপের হেডিং নিয়ন্ত্রণ করুন।
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  টপ ব্যাজ টেক্সট
                </label>
                <input
                  type="text"
                  value={content.teacherShowcase.badge}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      teacherShowcase: { ...content.teacherShowcase, badge: e.target.value },
                    })
                  }
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ফ্রি ট্রায়াল ব্যাজ
                </label>
                <input
                  type="text"
                  value={content.teacherShowcase.trialBadge}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      teacherShowcase: { ...content.teacherShowcase, trialBadge: e.target.value },
                    })
                  }
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-amber-800 focus:outline-none focus:border-[#772B91]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  শিরোনামের প্রথম অংশ
                </label>
                <input
                  type="text"
                  value={content.teacherShowcase.headingPrefix}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      teacherShowcase: { ...content.teacherShowcase, headingPrefix: e.target.value },
                    })
                  }
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  শিরোনামের হাইলাইট অংশ
                </label>
                <input
                  type="text"
                  value={content.teacherShowcase.headingHighlight}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      teacherShowcase: {
                        ...content.teacherShowcase,
                        headingHighlight: e.target.value,
                      },
                    })
                  }
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-[#C8102E] focus:outline-none focus:border-[#772B91]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                টিচার পোর্টাল বিবরণ
              </label>
              <textarea
                rows={2}
                value={content.teacherShowcase.description}
                onChange={(e) =>
                  setContent({
                    ...content,
                    teacherShowcase: { ...content.teacherShowcase, description: e.target.value },
                  })
                }
                className="w-full text-xs bg-white border border-slate-300 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-[#772B91]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ৩ ধাপ উইজার্ড শিরোনাম
                </label>
                <input
                  type="text"
                  value={content.teacherShowcase.stepsHeading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      teacherShowcase: { ...content.teacherShowcase, stepsHeading: e.target.value },
                    })
                  }
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-slate-800 focus:outline-none focus:border-[#772B91]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  সাবস্ক্রিপশন প্ল্যান শিরোনাম
                </label>
                <input
                  type="text"
                  value={content.teacherShowcase.plansHeading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      teacherShowcase: { ...content.teacherShowcase, plansHeading: e.target.value },
                    })
                  }
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-slate-800 focus:outline-none focus:border-[#772B91]"
                />
              </div>
            </div>
          </div>

          {/* Why Choose Us Editor */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="flex items-center gap-2">
              <FaLightbulb className="w-4 h-4 text-amber-500" />
              <div>
                <h3 className="text-sm font-black text-[#772B91]">
                  কেন নীলফামারী ক্যাডেট একাডেমি (Why Choose Us কার্ডসমূহ)
                </h3>
                <p className="text-xs text-slate-500">
                  হোমপেজের বিশেষত্ব কার্ডগুলো সরাসরি এডিট বা নতুন কার্ড যুক্ত করুন।
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {content.whyUs.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-slate-500">
                      বৈশিষ্ট্য #{idx + 1}
                    </span>
                    {content.whyUs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteWhyUs(item.id)}
                        className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <FaTrashCan className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const copy = [...content.whyUs];
                      copy[idx] = { ...copy[idx], title: e.target.value };
                      setContent({ ...content, whyUs: copy });
                    }}
                    className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#772B91]"
                  />
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => {
                      const copy = [...content.whyUs];
                      copy[idx] = { ...copy[idx], description: e.target.value };
                      setContent({ ...content, whyUs: copy });
                    }}
                    className="w-full text-xs bg-white border border-slate-300 rounded-xl p-2.5 text-slate-700 focus:outline-none focus:border-[#772B91]"
                  />
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddWhyUs}
              className="p-4 rounded-2xl bg-blue-50/40 border border-blue-200/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
            >
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  নতুন বৈশিষ্ট্য শিরোনাম
                </label>
                <input
                  type="text"
                  required
                  value={newWhyTitle}
                  onChange={(e) => setNewWhyTitle(e.target.value)}
                  placeholder="যেমন: লাইভ মনিটরিং ও রিপোর্ট"
                  className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>
              <div className="sm:col-span-6">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  বিবরণ
                </label>
                <input
                  type="text"
                  required
                  value={newWhyDesc}
                  onChange={(e) => setNewWhyDesc(e.target.value)}
                  placeholder="সংক্ষিপ্ত বিবরণ লিখুন..."
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer"
                >
                  <FaPlus className="w-3 h-3" />
                  <span>যোগ</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SubTab 4: Contact, Footer & Branch Info */}
      {activeSubTab === 'contact' && (
        <div className="space-y-4 max-w-3xl">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-600">
            এখানকার হেল্পলাইন, হোয়াটসঅ্যাপ, ঠিকানা, সময়সূচী ও ট্রেড লাইসেন্স পরিবর্তন করলে ওয়েবসাইটের **Footer** ও **যোগাযোগ পেজ (/contact-us)**—সব জায়গায় সাথে সাথে আপডেট হবে।
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রধান হেল্পলাইন ও পেমেন্ট নম্বর
              </label>
              <input
                type="text"
                value={content.contact.helpline}
                onChange={(e) =>
                  setContent({
                    ...content,
                    contact: { ...content.contact, helpline: e.target.value },
                  })
                }
                className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                হোয়াটসঅ্যাপ নম্বর
              </label>
              <input
                type="text"
                value={content.contact.whatsapp}
                onChange={(e) =>
                  setContent({
                    ...content,
                    contact: { ...content.contact, whatsapp: e.target.value },
                  })
                }
                className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                যোগাযোগের অফিসিয়াল ইমেইল
              </label>
              <input
                type="email"
                value={content.contact.email}
                onChange={(e) =>
                  setContent({
                    ...content,
                    contact: { ...content.contact, email: e.target.value },
                  })
                }
                className="w-full text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                অফিস খোলার সময়সূচি
              </label>
              <input
                type="text"
                value={content.contact.hours}
                onChange={(e) =>
                  setContent({
                    ...content,
                    contact: { ...content.contact, hours: e.target.value },
                  })
                }
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                শাখার পূর্ণাঙ্গ ঠিকানা
              </label>
              <input
                type="text"
                value={content.contact.address}
                onChange={(e) =>
                  setContent({
                    ...content,
                    contact: { ...content.contact, address: e.target.value },
                  })
                }
                className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ট্রেড লাইসেন্স (Footer ব্যাজ)
              </label>
              <input
                type="text"
                value={content.contact.tradeLicense || 'Trade License : 06891'}
                onChange={(e) =>
                  setContent({
                    ...content,
                    contact: { ...content.contact, tradeLicense: e.target.value },
                  })
                }
                className="w-full text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Facebook পেজ লিংক (হোমপেজের "আমাদের সাথে থাকুন" লাইভ প্রিভিউ)
            </label>
            <input
              type="url"
              placeholder="https://www.facebook.com/ncasn2019"
              value={content.contact.facebookPageUrl || 'https://www.facebook.com/ncasn2019'}
              onChange={(e) =>
                setContent({
                  ...content,
                  contact: { ...content.contact, facebookPageUrl: e.target.value },
                })
              }
              className="w-full text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Google Maps লোকেশন লিংক
            </label>
            <input
              type="url"
              value={content.contact.mapUrl || ''}
              onChange={(e) =>
                setContent({
                  ...content,
                  contact: { ...content.contact, mapUrl: e.target.value },
                })
              }
              className="w-full text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ফুটার একাডেমি সংক্ষিপ্ত বিবরণ (Footer Bio)
            </label>
            <textarea
              rows={2}
              value={content.contact.academyBio || ''}
              onChange={(e) =>
                setContent({
                  ...content,
                  contact: { ...content.contact, academyBio: e.target.value },
                })
              }
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-[#772B91] focus:bg-white"
            />
          </div>
        </div>
      )}

      {/* SubTab 5: Interactive FAQs */}
      {activeSubTab === 'faqs' && (
        <div className="space-y-6">
          {/* Add new FAQ Form */}
          <form
            onSubmit={handleAddFaq}
            className="p-5 bg-gradient-to-r from-slate-50 to-blue-50/30 rounded-2xl border border-slate-200 space-y-3"
          >
            <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
              <FaPlus className="w-3 h-3 text-[#772B91]" /> নতুন সাধারণ প্রশ্ন ও উত্তর যোগ করুন
            </h4>

            <div>
              <input
                type="text"
                required
                placeholder="প্রশ্ন (যেমন: মডেল টেস্টের ফলাফল কীভাবে দেখতে পাব?)"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="w-full text-xs font-bold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#772B91]"
              />
            </div>

            <div>
              <textarea
                required
                rows={2}
                placeholder="উত্তর লিখুন..."
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-[#772B91]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#772B91] hover:bg-[#772B91] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer"
            >
              <FaPlus className="w-3 h-3" />
              <span>প্রশ্ন যোগ করুন</span>
            </button>
          </form>

          {/* Current FAQ List (Editable Inline) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500">
              বর্তমান প্রশ্নাবলী ({content.faqs?.length || 0})
            </h4>

            {content.faqs.map((faq, index) => {
              const isTeacherFaq =
                faq.id?.startsWith('faq-t') ||
                /শিক্ষক|omr|ট্রায়াল|প্রতিষ্ঠান|ওয়াটারমার্ক/i.test(faq.question);

              return (
                <div
                  key={faq.id || index}
                  className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/90 flex items-start justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="w-5 h-5 rounded-full bg-blue-100 text-[#772B91] text-[10px] font-black flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          isTeacherFaq
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {isTeacherFaq ? 'টিচার ও OMR' : 'শিক্ষার্থী ও কোচিং'}
                      </span>
                    </div>

                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const copy = [...content.faqs];
                        copy[index] = { ...copy[index], question: e.target.value };
                        setContent({ ...content, faqs: copy });
                      }}
                      className="w-full text-xs sm:text-sm font-black bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#772B91]"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const copy = [...content.faqs];
                        copy[index] = { ...copy[index], answer: e.target.value };
                        setContent({ ...content, faqs: copy });
                      }}
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2.5 text-slate-600 leading-relaxed focus:outline-none focus:border-[#772B91]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteFaq(faq.id)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition shrink-0 cursor-pointer"
                    title="মুছে ফেলুন"
                  >
                    <FaTrashCan className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
