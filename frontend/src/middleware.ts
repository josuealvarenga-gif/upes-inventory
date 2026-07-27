import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const AUTH_COOKIE = 'upes_token';
// No /register — the only way a user is created is an admin/super_admin via
// Gestión de usuarios, never a public self-service route.
const PUBLIC_ROUTES = ['/login', '/forgot-password', '/reset-password'];
// Of those, only /login makes sense to redirect away from when already
// logged in — forgot/reset-password must stay reachable even with a stale
// session open (e.g. clicking a reset link from an old email).
const REDIRECT_IF_AUTHENTICATED_ROUTES = ['/login'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE)?.value;

  const isPublicRoute = PUBLIC_ROUTES.some((route) => pathname.startsWith(route));
  const redirectsIfAuthenticated = REDIRECT_IF_AUTHENTICATED_ROUTES.some((route) => pathname.startsWith(route));

  if (pathname === '/') {
    return NextResponse.redirect(new URL(token ? '/dashboard' : '/login', request.url));
  }

  if (!token && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (token && redirectsIfAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
