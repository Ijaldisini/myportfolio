import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma/client';
import { NextResponse } from 'next/server';

export type AdminSession = {
  userId: string;
  adminUserId: string;
};

export async function verifyAdmin(): Promise<{
  session: AdminSession | null;
  response: NextResponse | null;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { session: null, response: NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 }) };
  }

  let adminUser;
  try {
    adminUser = await prisma.adminUser.findUnique({
      where: { supabaseUserId: user.id },
      select: { id: true },
    });
  } catch {
    return { session: null, response: adminError('Unable to verify admin access', 500) };
  }

  if (!adminUser) {
    return { session: null, response: NextResponse.json({ success: false, message: 'Forbidden: Admin access required' }, { status: 403 }) };
  }

  return { session: { userId: user.id, adminUserId: adminUser.id }, response: null };
}

export function adminError(message: string, status: number): NextResponse {
  return NextResponse.json({ success: false, message }, { status });
}
