import { createBrowserClient } from '@supabase/ssr';
import { validateSupabaseConfig } from '@/lib/env';

// If used, the browser client needs JS access to its SSR session cookies.
// The CMS auth UI uses server routes instead; keep SDK cookie options unchanged until live verification.
export function createClient() {
  return createBrowserClient(
    ...validateSupabaseConfig(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
  );
}
