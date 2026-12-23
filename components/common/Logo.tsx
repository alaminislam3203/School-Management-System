'use client';

import React from 'react';
import Link from 'next/link';

interface LogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showSlogan?: boolean;
  clickable?: boolean;
  className?: string;
}

export default function Logo({
  size = 'md',
  clickable = true,
  className = '',
}: LogoProps) {
  const sizeClasses = {
    xs: 'h-8 w-8',
    sm: 'h-9 w-9',
    md: 'h-10 w-10 sm:h-11 sm:w-11',
    lg: 'h-14 w-14 sm:h-16 sm:w-16',
  };

  const titleClasses = {
    xs: 'text-xs sm:text-sm',
    sm: 'text-sm sm:text-base',
    md: 'text-sm sm:text-base lg:text-[17px]',
    lg: 'text-lg sm:text-xl',
  };

  const content = (
    <div className={`relative inline-flex items-center gap-2.5 group select-none ${className}`}>
      <img
        src="/logo.png"
        alt="নীলফামারী ক্যাডেট একাডেমি"
        width={48}
        height={48}
        decoding="async"
        className={`${sizeClasses[size]} object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 shrink-0`}
      />
      <div className="flex flex-col leading-tight text-left">
        <span className={`${titleClasses[size]} font-extrabold text-[#772B91] tracking-tight whitespace-nowrap`}>
          নীলফামারী ক্যাডেট একাডেমি
        </span>
        <span className="text-[10px] sm:text-[11px] font-semibold text-slate-600 whitespace-nowrap mt-0.5">
          আনন্দবাবুর পুল, নীলফামারী সদর
        </span>
      </div>
    </div>
  );

  if (clickable) {
    return (
      <Link href="/" className="inline-flex items-center focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
