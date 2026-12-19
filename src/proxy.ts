import { NextRequest, NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/middleware';

export async function proxy(request: NextRequest) {
  console.log('Proxy:', request.nextUrl.pathname);
  const { supabase, response } = createClient(request);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  const isLoginPage = pathname === '/myadmin/login';
  const isAdminPage = pathname.startsWith('/myadmin') && !isLoginPage;

  if (isAdminPage && !user) {
    return NextResponse.redirect(new URL('/myadmin/login', request.url));
  }

  if (isLoginPage && user) {
    return NextResponse.redirect(new URL('/myadmin/dashboard', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/myadmin/:path*'],
};
