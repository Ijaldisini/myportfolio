export function requireOrigin(value: string | undefined, name: string): string {
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  const invalid = () => new Error(`Invalid ${name}: expected an HTTP(S) origin`);
  if (!/^https?:\/\/[^/?#\\@\s,%]+\/?$/.test(value)) throw invalid();

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw invalid();
  }
  if (value !== url.origin && value !== `${url.origin}/`) throw invalid();
  return url.origin;
}

export function validateSupabaseConfig(url: string | undefined, key: string | undefined, keyName = 'NEXT_PUBLIC_SUPABASE_ANON_KEY') {
  const origin = requireOrigin(url, 'NEXT_PUBLIC_SUPABASE_URL');
  if (!key || /[\s\u0000-\u001f\u007f-\u009f]/u.test(key)) {
    throw new Error(`Missing or invalid ${keyName}`);
  }
  return [origin, key] as const;
}
