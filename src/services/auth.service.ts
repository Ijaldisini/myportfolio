import { prisma } from '@/lib/prisma/client';
import { createClient } from '@/lib/supabase/server';

export async function loginService(email: string, password: string) {
  const supabase = await createClient();

  const result = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (result.error) {
    return result;
  }

  const admin = await prisma.adminUser.findUnique({
    where: {
      supabaseUserId: result.data.user.id,
    },
  });

  if (!admin) {
    await supabase.auth.signOut();

    return {
      data: null,
      error: {
        message: 'Unauthorized.',
      },
    };
  }

  return result;
}

export async function logoutService() {
  const supabase = await createClient();

  return supabase.auth.signOut();
}
