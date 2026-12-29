import { prisma } from '@/lib/prisma/client';
import { createClient } from '@/lib/supabase/server';

export async function loginService(email: string, password: string, headers: Headers) {
  const pendingWrites: (() => void)[] = [];
  const supabase = await createClient((apply, cacheHeaders) => {
    pendingWrites.push(apply);
    Object.entries(cacheHeaders).forEach(([name, value]) => headers.set(name, value));
  });

  const result = await supabase.auth.signInWithPassword({ email, password });
  if (result.error) return false;

  try {
    const admin = await prisma.adminUser.findUnique({
      where: { supabaseUserId: result.data.user.id },
      select: { id: true },
    });
    if (admin) {
      pendingWrites.forEach((apply) => apply());
      return true;
    }
  } catch (error) {
    await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
    throw error;
  }

  // Unapproved cookies stay buffered even if session revocation fails.
  await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
  return false;
}

export async function logoutService(headers: Headers) {
  const supabase = await createClient((apply, cacheHeaders) => {
    apply();
    Object.entries(cacheHeaders).forEach(([name, value]) => headers.set(name, value));
  });
  return supabase.auth.signOut();
}
