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
    xs: 'h-8 sm:h-9 w-auto',
    sm: 'h-10 sm:h-11 w-auto',
    md: 'h-11 sm:h-12 lg:h-[46px] w-auto lg:w-[132px]',
    lg: 'h-16 sm:h-20 w-auto',
  };

  const content = (
    <div className={`relative inline-flex items-center group select-none ${className}`}>
      <img
        src="/logo.svg"
        alt="শিক্ষা নোভা - শিখবো, জিতবো"
        width={132}
        height={46}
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
