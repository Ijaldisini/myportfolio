import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/middleware';

export async function proxy(request: NextRequest) {
  const client = createClient(request);
  const { data: { user } } = await client.supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;
  const isLoginPage = pathname === '/myadmin/login';
  const destination = isLoginPage && user ? '/myadmin/dashboard'
    : !isLoginPage && !user ? '/myadmin/login' : null;
  const response = client.response;
  if (!destination) return response;

  const redirect = NextResponse.redirect(new URL(destination, request.url));
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  for (const name of ['Cache-Control', 'Expires', 'Pragma']) {
    const value = response.headers.get(name);
    if (value) redirect.headers.set(name, value);
  }
  if (!redirect.headers.has('Cache-Control')) redirect.headers.set('Cache-Control', 'private, no-store');
  return redirect;
}

export const config = {
  matcher: ['/myadmin/:path*'],
};
