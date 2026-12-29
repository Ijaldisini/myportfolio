export function managedObjectPath(value: string, bucket: string): string | null {
  try {
    const configured = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '');
    if (/[\\\u0000-\u0020]/u.test(value) || /\/(?:\.|%2e){1,2}(?=\/|[?#]|$)/iu.test(value)) return null;
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.origin !== configured.origin ||
        url.username || url.password || url.search || url.hash) return null;
    const prefix = `/storage/v1/object/public/${bucket}/`;
    if (!url.pathname.startsWith(prefix)) return null;
    const path = url.pathname.slice(prefix.length);
    const segments = path.split('/').map(decodeURIComponent);
    if (segments.some((segment) => !segment || segment === '.' || segment === '..' || /[/\\%\u0000-\u001f\u007f]/u.test(segment))) return null;
    return segments.join('/');
  } catch {
    return null;
  }
}
