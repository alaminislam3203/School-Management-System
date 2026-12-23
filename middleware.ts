import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;
    const adminEmail = (process.env.ADMIN_EMAIL || 'ncasn2019@gmail.com').toLowerCase().trim();
    const userRole = String(token?.role || '').toUpperCase().trim();
    const userEmail = String(token?.email || '').toLowerCase().trim();
    const isAdmin = userRole === 'ADMIN' || userEmail === adminEmail;
    const isTeacher = userRole === 'TEACHER';

    // Redirect legacy /admin -> /dashboard
    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // Redirect /teacher root -> /dashboard/teacher
    if (pathname === '/teacher') {
      return NextResponse.redirect(new URL('/dashboard/teacher', req.url));
    }

    // Block TEACHER role from entering /student/*
    if (pathname.startsWith('/student') && isTeacher) {
      return NextResponse.redirect(new URL('/dashboard/teacher', req.url));
    }

    // Protect /dashboard/teacher (ADMIN or TEACHER allowed)
    if (pathname.startsWith('/dashboard/teacher')) {
      if (!token) {
        const loginUrl = new URL('/login', req.url);
        loginUrl.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(loginUrl);
      }
      if (!isAdmin && !isTeacher) {
        return NextResponse.redirect(new URL('/student', req.url));
      }
      return NextResponse.next();
    }

    // Protect /dashboard (ADMIN only; TEACHER goes to /dashboard/teacher)
    if (pathname.startsWith('/dashboard')) {
      if (!token) {
        const loginUrl = new URL('/login', req.url);
        loginUrl.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(loginUrl);
      }
      if (!isAdmin) {
        return NextResponse.redirect(
          new URL(isTeacher ? '/dashboard/teacher' : '/student', req.url)
        );
      }
      return NextResponse.next();
    }

    // Protect /teacher/* studio routes (ADMIN or TEACHER allowed)
    if (pathname.startsWith('/teacher/')) {
      if (!token) {
        const loginUrl = new URL('/login', req.url);
        loginUrl.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(loginUrl);
      }
      if (!isAdmin && !isTeacher) {
        return NextResponse.redirect(new URL('/student', req.url));
      }
      return NextResponse.next();
    }

    // Protect all /api/admin endpoints
    if (pathname.startsWith('/api/admin') && !isAdmin) {
      return NextResponse.json(
        { error: 'অননুমোদিত: শুধুমাত্র অ্যাডমিন অ্যাক্সেস করতে পারেন' },
        { status: 403 }
      );
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;
        if (
          pathname.startsWith('/dashboard') ||
          pathname.startsWith('/admin') ||
          pathname.startsWith('/api/admin') ||
          pathname.startsWith('/teacher/')
        ) {
          return !!token;
        }
        return true;
      },
    },
    pages: {
      signIn: '/login',
    },
    secret: process.env.NEXTAUTH_SECRET,
    cookies: {
      sessionToken: {
        name:
          process.env.NODE_ENV === 'production'
            ? '__Secure-next-auth.session-token'
            : 'next-auth.session-token',
      },
    },
  }
);

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/api/admin/:path*',
    '/teacher/:path*',
    '/student/:path*',
  ],
};
