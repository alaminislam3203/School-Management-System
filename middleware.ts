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

    // Block TEACHER role from entering /student/*
    if (pathname.startsWith('/student') && userRole === 'TEACHER') {
      return NextResponse.redirect(new URL('/teacher', req.url));
    }

    // Protect all /admin web pages
    if (pathname.startsWith('/admin') && !isAdmin) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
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
        // Require login token for /admin and /api/admin
        if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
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
  matcher: ['/admin/:path*', '/api/admin/:path*', '/student/:path*'],
};

