import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';
import { logoutController } from '@/controllers/auth.controller';

export async function POST(request: Request) {
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;
  const headers = new Headers({ 'Cache-Control': 'private, no-store' });
  try {
    const { error } = await logoutController(headers);
    if (error) throw error;
    return NextResponse.json({ success: true, message: 'Logout successful.' }, { headers });
  } catch {
    return NextResponse.json({ success: false, message: 'Logout failed.' }, { status: 500, headers });
  }
}
