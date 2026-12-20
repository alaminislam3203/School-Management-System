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
    xs: 'h-7 sm:h-8 w-auto',
    sm: 'h-8 sm:h-9 w-auto',
    md: 'h-9 sm:h-10 lg:h-[39px] w-auto',
    lg: 'h-14 sm:h-16 w-auto',
  };

  const content = (
    <div className={`relative inline-flex items-center group select-none ${className}`}>
      <img
        src="/logo.svg"
        alt="নীলফামারী ক্যাডেট একাডেমি - শিখবো, জিতবো"
        width={125}
        height={39}
        decoding="async"
        className={`${sizeClasses[size]} object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-xs`}
      />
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
