'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MobileBottomNav from '@/components/common/MobileBottomNav';
import RouteProgressBar from '@/components/common/RouteProgressBar';
import VisitorTracker from '@/components/common/VisitorTracker';
import AIChatbot from '@/components/common/AIChatbot';
import GlobalTextAnimations from '@/components/common/GlobalTextAnimations';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin') || pathname?.startsWith('/dashboard');
  const isTeacher = pathname?.startsWith('/teacher') || pathname?.startsWith('/dashboard/teacher');
  const isStudentPortal = pathname?.startsWith('/student');

  // If in Admin Panel, Teacher Portal, or Student Portal: No Public Navbar, No Public Footer, Full-width screen
  if (isAdmin || isTeacher || isStudentPortal) {
    return (
      <div className="min-h-screen bg-slate-100/90 text-slate-800 antialiased">
        <RouteProgressBar />
        {!isAdmin && <GlobalTextAnimations />}
        {children}
      </div>
    );
  }

  const isHome = pathname === '/';

  // Regular Website Layout: Sticky Navbar, Container, Premium Footer & Mobile Bottom Nav
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased overflow-x-clip print:overflow-visible print:bg-white print:block">
      <RouteProgressBar />
      <GlobalTextAnimations />
      <Navbar />
      <main
        className={`flex-1 max-w-8xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-24 lg:pb-8 ${
          isHome ? 'pt-0' : 'py-6 sm:py-8'
        }`}
      >
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
      <VisitorTracker />
      <AIChatbot />
    </div>
  );
}

