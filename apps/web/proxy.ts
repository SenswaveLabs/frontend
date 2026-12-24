import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const publicRoutes = ['/sign-in', '/sign-up', '/confirm-email'];
// Open to everyone: a signed-in person can also follow a reset link from the email, or ask for a new one.
const openRoutes = ['/forgot-password', '/reset-password'];
const protectedRoutes = ['/'];

export function proxy(request: NextRequest) {
  const isAuthenticated = !!request.cookies.get('accessToken')?.value;
  
  const path = request.nextUrl.pathname;
  if (openRoutes.some((route) => path.startsWith(route))) {
    return NextResponse.next();
  }

  if (!isAuthenticated && !publicRoutes.some((route) => path.startsWith(route))) {
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }

  if (isAuthenticated && publicRoutes.some((route) => path.startsWith(route))) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (isAuthenticated && protectedRoutes.some((route) => path.startsWith(route))) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|signalr|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
