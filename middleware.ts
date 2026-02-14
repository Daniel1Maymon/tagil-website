import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

const intlMiddleware = createMiddleware({
  locales: ['en', 'he'],
  defaultLocale: 'he',
  localePrefix: 'as-needed',
});

export async function middleware(request: NextRequest) {
  const response = intlMiddleware(request);

  // Protect admin routes
  if (request.nextUrl.pathname.match(/^\/(en|he)?\/admin/)) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token || token.role !== 'ADMIN') {
      const locale = request.nextUrl.pathname.split('/')[1];
      const loginUrl = new URL(`/${locale}/auth/login`, request.url);
      loginUrl.searchParams.set('callbackUrl', request.nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return response;
}

export const config = {
  matcher: ['/', '/(he|en)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)'],
};
