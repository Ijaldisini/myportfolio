import { createServerClient } from '@supabase/ssr';
import { validateSupabaseConfig } from '@/lib/env';
import { cookies } from 'next/headers';

type CookieWrite = (apply: () => void, headers: Record<string, string>) => void;

export async function createClient(onCookieWrite?: CookieWrite) {
  const cookieStore = await cookies();

  return createServerClient(
    ...validateSupabaseConfig(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet, headers) {
          const apply = () => {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, { ...options, secure: process.env.NODE_ENV === 'production' });
            });
          };
          if (onCookieWrite) {
            onCookieWrite(apply, headers);
            return;
          }
          try {
            apply();
          } catch {
            // Server Components cannot set cookies. Proxy handles their refresh.
          }
        },
      },
    },
  );
}
