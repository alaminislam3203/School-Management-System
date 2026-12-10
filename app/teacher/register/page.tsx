'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiEye,
  FiEyeOff,
  FiBook,
  FiHome,
} from 'react-icons/fi';
import Logo from '@/components/common/Logo';
import GoogleAuthButton from '@/components/auth/GoogleAuthButton';

export default function TeacherRegisterPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const isLoggedInStudent =
    status === 'authenticated' &&
    String((session?.user as { role?: string })?.role || '').toUpperCase() === 'STUDENT';

  const [existingRequest, setExistingRequest] = useState<{
    id: string;
    institutionName: string;
    designation?: string | null;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    note?: string | null;
    createdAt: string;
  } | null>(null);
  const [checkingReq, setCheckingReq] = useState(false);

  // If already logged in as teacher or admin, redirect to teacher portal
  useEffect(() => {
    if (status === 'authenticated') {
      const r = String((session?.user as { role?: string })?.role || '').toUpperCase();
      if (r === 'TEACHER' || r === 'ADMIN') {
        router.replace('/teacher');
      }
    }
  }, [status, session, router]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    institutionName: '',
    designation: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill student info and check existing approval request
  useEffect(() => {
    if (!isLoggedInStudent || !session?.user) return;
    setFormData((prev) => ({
      ...prev,
      name: prev.name || session.user.name || '',
      email: session.user.email || prev.email || '',
      phone: prev.phone || (session.user as { phone?: string }).phone || '',
    }));
    setCheckingReq(true);
    fetch('/api/teacher/request', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d?.request) setExistingRequest(d.request);
      })
      .catch(() => {})
      .finally(() => setCheckingReq(false));
  }, [isLoggedInStudent, session]);

  // Password strength calculation matching Merxo Hub & /register
  const passScore = useMemo(() => {
    let s = 0;
    if (formData.password.length >= 6) s++;
    if (/[A-Z]/.test(formData.password)) s++;
    if (/\d/.test(formData.password)) s++;
    if (/[^A-Za-z0-9]/.test(formData.password)) s++;
    return s;
  }, [formData.password]);

  const scoreLabel = ['দুর্বল', 'মোটামুটি', 'ভালো', 'শক্তিশালী', 'অত্যন্ত শক্তিশালী'][
    passScore
  ] || 'দুর্বল';

  const canSubmit = useMemo(() => {
    if (isLoggedInStudent) {
      return (
        !!formData.name.trim() &&
        !!formData.phone.trim() &&
        !!formData.institutionName.trim() &&
        !loading
      );
    }
    const validEmail = /\S+@\S+\.\S+/.test(formData.email);
    const strongPass = formData.password.length >= 6;
    const match = formData.password && formData.password === formData.confirmPassword;
    return (
      !!formData.name.trim() &&
      validEmail &&
      !!formData.phone.trim() &&
      !!formData.institutionName.trim() &&
      strongPass &&
      match &&
      !loading
    );
  }, [formData, loading, isLoggedInStudent]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('শিক্ষকের পূর্ণ নাম আবশ্যক');
      toast.error('নাম আবশ্যক');
      return;
    }

    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(formData.email)) {
      setError('সঠিক ইমেইল ঠিকানা প্রদান করুন');
      toast.error('সঠিক ইমেইল প্রয়োজন');
      return;
    }

    if (!formData.phone.trim()) {
      setError('মোবাইল নম্বর আবশ্যক');
      toast.error('মোবাইল নম্বর আবশ্যক');
      return;
    }

    if (!formData.institutionName.trim()) {
      setError('শিক্ষা প্রতিষ্ঠানের নাম আবশ্যক');
      toast.error('প্রতিষ্ঠানের নাম আবশ্যক');
      return;
    }

    if (isLoggedInStudent) {
      setLoading(true);
      try {
        const res = await fetch('/api/teacher/request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name.trim(),
            phone: formData.phone.trim(),
            institutionName: formData.institutionName.trim(),
            designation: formData.designation.trim() || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'আবেদন জমা দেওয়া যায়নি');
        }
        if (data.request) setExistingRequest(data.request);
        toast.success('আবেদন সফলভাবে অ্যাডমিনের কাছে পাঠানো হয়েছে!');
      } catch (err: any) {
        setError(err.message || 'সমস্যা হয়েছে');
        toast.error(err.message || 'সমস্যা হয়েছে');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (formData.password.length < 6) {
      setError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');
      toast.error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না');
      toast.error('পাসওয়ার্ড দুটি মেলেনি');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          phone: formData.phone.trim(),
          schoolName: formData.institutionName.trim(),
          designation: formData.designation.trim() || undefined,
          role: 'TEACHER',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'শিক্ষক রেজিস্ট্রেশন ব্যর্থ হয়েছে');
      }

      // Automatically sign in the newly created account (pending admin approval)
      const loginRes = await signIn('credentials', {
        redirect: false,
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      toast.success('রেজিস্ট্রেশন সম্পন্ন! অ্যাডমিন অনুমোদনের পর শিক্ষক প্যানেল সক্রিয় হবে।');

      if (loginRes?.ok) {
        router.push('/teacher');
        router.refresh();
      } else {
        router.push('/login');
      }
    } catch (err: any) {
      setError(err.message || 'সমস্যা হয়েছে');
      toast.error(err.message || 'সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full py-2 sm:py-4 bg-[#F4F6F9] font-sans">
      <div className="max-w-7xl mx-auto px-4 w-full">
        {/* Top Logo */}
        <div className="flex justify-center mb-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <Logo size="md" />
          </Link>
        </div>

        {/* Merxo-Hub style container with Shikkha Nova Theme matching /register */}
        <div className="max-w-[550px] lg:max-w-4xl mx-auto overflow-hidden bg-white rounded-2xl shadow-xl border border-slate-200/90">
          {/* Card Header matching /register */}
          <div className="px-6 pt-4 text-center">
            <div className="inline-block mb-3">
              <span className="text-xs font-bold tracking-widest text-white px-4 py-1.5 rounded-full bg-[#0F2C59] shadow-xs">
                শিক্ষক রেজিস্ট্রেশন
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0F2C59] font-bangla">
              শিক্ষক ও প্রতিষ্ঠান নিবন্ধন
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 text-center mt-1.5 font-bangla">
              প্রশ্ন তৈরি, OMR মূল্যায়ন ও স্মার্টবোর্ড • ৩ মাস ফ্রি ট্রায়াল
            </p>
          </div>

          {/* Form Body matching /register layout */}
          <div className="p-5 sm:p-6 border-t border-gray-100">
            {error && (
              <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-[5px] px-3.5 py-2.5 font-bangla">
                {error}
              </div>
            )}

            {checkingReq ? (
              <div className="py-8 text-center text-xs text-slate-500 font-bangla">
                আপনার আবেদনের অবস্থা যাচাই করা হচ্ছে...
              </div>
            ) : isLoggedInStudent && existingRequest?.status === 'PENDING' ? (
              <div className="space-y-4 font-bangla text-center py-3">
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
                  <p className="text-sm font-black">
                    ⏳ আপনার শিক্ষক আবেদন অ্যাডমিনের অনুমোদনের অপেক্ষায় রয়েছে
                  </p>
                  <p className="text-xs leading-relaxed text-amber-800">
                    প্রতিষ্ঠান: <strong>{existingRequest.institutionName}</strong>
                    {existingRequest.designation ? ` (${existingRequest.designation})` : ''}
                  </p>
                  <p className="text-xs text-amber-700">
                    অ্যাডমিন অনুমোদন করলে আপনার অ্যাকাউন্ট রোল স্বয়ংক্রিয়ভাবে{' '}
                    <strong>Teacher</strong> হয়ে যাবে এবং আপনি সব ফিচার ব্যবহার করতে পারবেন।
                  </p>
                </div>
                <Link
                  href="/teacher"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F2C59] hover:bg-[#0A1E3C] text-white text-xs font-bold transition shadow-xs"
                >
                  টিচার পোর্টাল ঘুরে দেখুন (ভিউ-অনলি)
                </Link>
              </div>
            ) : (
            <>
            {isLoggedInStudent && existingRequest?.status === 'REJECTED' && (
              <div className="mb-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 font-bangla">
                পূর্ববর্তী আবেদনটি বাতিল করা হয়েছিল
                {existingRequest.note ? ` (${existingRequest.note})` : ''}। সঠিক তথ্য দিয়ে পুনরায় আবেদন করুন।
              </div>
            )}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 font-bangla">
              {/* Section 1: Teacher Contact Info */}
              <div className="space-y-3.5">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  ১. শিক্ষকের ব্যক্তিগত বিবরণ
                </span>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                  {/* Full Name with FiUser */}
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                      <FiUser />
                    </span>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="শিক্ষকের পূর্ণ নাম *"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full border border-[#ccc] rounded-[5px] p-[10px] text-sm bg-transparent focus:outline-none focus:border-[#0F2C59] transition"
                      style={{ paddingLeft: '34px' }}
                    />
                  </div>

                  {/* Email with FiMail */}
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                      <FiMail />
                    </span>
                    <input
                      type="email"
                      name="email"
                      required
                      readOnly={isLoggedInStudent}
                      placeholder="ইমেইল ঠিকানা *"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full border border-[#ccc] rounded-[5px] p-[10px] text-sm focus:outline-none focus:border-[#0F2C59] transition font-sans ${
                        isLoggedInStudent ? 'bg-slate-100 text-slate-600 cursor-not-allowed' : 'bg-transparent'
                      }`}
                      style={{ paddingLeft: '34px' }}
                    />
                  </div>

                  {/* Mobile Phone with FiPhone */}
                  <div className="relative lg:col-span-2">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                      <FiPhone />
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      required
                      placeholder="মোবাইল নম্বর *"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full border border-[#ccc] rounded-[5px] p-[10px] text-sm bg-transparent focus:outline-none focus:border-[#0F2C59] transition font-mono"
                      style={{ paddingLeft: '34px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Institution & Designation */}
              <div className="space-y-3.5 pt-3 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  ২. শিক্ষা প্রতিষ্ঠান ও বিষয়ের বিবরণ
                </span>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                  {/* Institution Name with FiHome */}
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                      <FiHome />
                    </span>
                    <input
                      type="text"
                      name="institutionName"
                      required
                      placeholder="বিদ্যালয় / কলেজ / কোচিং সেন্টারের নাম *"
                      value={formData.institutionName}
                      onChange={handleChange}
                      className="w-full border border-[#ccc] rounded-[5px] p-[10px] text-sm bg-transparent focus:outline-none focus:border-[#0F2C59] transition"
                      style={{ paddingLeft: '34px' }}
                    />
                  </div>

                  {/* Designation / Subject with FiBook */}
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                      <FiBook />
                    </span>
                    <input
                      type="text"
                      name="designation"
                      placeholder="পদবি বা বিষয় (যেমন: সহকারী শিক্ষক / গণিত)"
                      value={formData.designation}
                      onChange={handleChange}
                      className="w-full border border-[#ccc] rounded-[5px] p-[10px] text-sm bg-transparent focus:outline-none focus:border-[#0F2C59] transition"
                      style={{ paddingLeft: '34px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Password & Security (only for new guest registration) */}
              {!isLoggedInStudent && (
              <div className="space-y-3.5 pt-3 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  ৩. একাউন্ট পাসওয়ার্ড
                </span>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 items-start">

                {/* Password with FiLock & strength bar */}
                <div className="relative">
                  <span className="absolute left-3 top-[22px] -translate-y-1/2 text-gray-500 pointer-events-none">
                    <FiLock />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full border border-[#ccc] rounded-[5px] p-[10px] text-sm bg-transparent focus:outline-none focus:border-[#0F2C59] transition font-sans"
                    style={{ paddingLeft: '34px', paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-[22px] -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>

                  {formData.password && (
                    <div className="mt-2">
                      <div className="h-1.5 bg-gray-200 rounded">
                        <div
                          className="h-1.5 rounded bg-[#0F2C59] transition-all duration-300"
                          style={{ width: `${(passScore / 4) * 100}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1">
                        পাসওয়ার্ডের শক্তি: <span className="font-semibold text-slate-700">{scoreLabel}</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password with FiLock */}
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                    <FiLock />
                  </span>
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    name="confirmPassword"
                    required
                    placeholder="কনফার্ম পাসওয়ার্ড *"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full border border-[#ccc] rounded-[5px] p-[10px] text-sm bg-transparent focus:outline-none focus:border-[#0F2C59] transition font-sans"
                    style={{ paddingLeft: '34px', paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                    onClick={() => setShowConfirm((s) => !s)}
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirm ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                </div>
              </div>
              )}

              {/* Free Trial / Approval Notice Banner */}
              <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-lg text-emerald-900 text-xs leading-relaxed">
                🎉 <span className="font-bold">অ্যাডমিন অনুমোদন ও ৩ মাস ফ্রি ট্রায়াল:</span> আবেদন করার পর অ্যাডমিন অনুমোদন করলেই আপনার রোল স্বয়ংক্রিয়ভাবে <strong>Teacher</strong> হয়ে যাবে এবং প্রশ্ন তৈরি, OMR মূল্যায়ন ও স্মার্টবোর্ড সক্রিয় হবে।
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!canSubmit}
                className="bg-[#0F2C59] hover:bg-[#0A1E3C] p-3 rounded-[5px] text-white w-full disabled:opacity-50 font-semibold transition cursor-pointer disabled:cursor-not-allowed mt-2 shadow-xs"
              >
                {loading
                  ? 'আবেদন জমা হচ্ছে...'
                  : isLoggedInStudent
                  ? 'শিক্ষক ও প্রতিষ্ঠান অনুমোদনের আবেদন করুন'
                  : 'শিক্ষক হিসেবে নিবন্ধন ও অনুমোদন আবেদন করুন'}
              </button>
            </form>
            </>
            )}

            {/* Divider */}
            {!isLoggedInStudent && (
              <>
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-xs text-gray-500">অথবা</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                <GoogleAuthButton
                  label="Google দিয়ে শিক্ষক নিবন্ধন করুন"
                  callbackUrl="/teacher"
                  intendedRole="TEACHER"
                />
              </>
            )}

            {/* Login Link */}
            <div className="flex items-center justify-center gap-2 mt-4 text-sm text-gray-600 font-bangla">
              <p>ইতোমধ্যে শিক্ষক অ্যাকাউন্ট রয়েছে?</p>
              <Link href="/login" className="text-[#C8102E] font-semibold hover:underline">
                লগইন করুন
              </Link>
            </div>

            {/* Back to Home Link */}
            <div className="text-center mt-5">
              <Link href="/" className="text-xs text-slate-500 hover:text-slate-800 font-bold transition-colors">
                ← হোমপেজে ফিরে যান
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
