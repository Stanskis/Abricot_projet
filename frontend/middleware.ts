import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  const authRoutes = ['/auth/login', '/auth/signup'];
  const isAuthRoute = authRoutes.includes(pathname);

  // if (token && isAuthRoute) {
  //   return NextResponse.redirect(new URL('/dashboard', request.url));
  // }

  // if (!token && !isAuthRoute) {
  //   return NextResponse.redirect(new URL('/auth/login', request.url));
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ['/auth/login', '/auth/signup', '/dashboard/:path*', '/projects/:path*'],
};
