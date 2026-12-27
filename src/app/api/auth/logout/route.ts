import { NextResponse } from 'next/server';
import { logoutController } from '@/controllers/auth.controller';

export async function POST() {
  const headers = new Headers({ 'Cache-Control': 'private, no-store' });
  try {
    const { error } = await logoutController(headers);
    if (error) throw error;
    return NextResponse.json({ success: true, message: 'Logout successful.' }, { headers });
  } catch {
    return NextResponse.json({ success: false, message: 'Logout failed.' }, { status: 500, headers });
  }
}
